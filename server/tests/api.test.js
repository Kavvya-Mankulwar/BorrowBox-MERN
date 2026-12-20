const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.NODE_ENV = 'test';

const app = require('../app');
const User = require('../models/User');
const Item = require('../models/Item');
const BorrowRequest = require('../models/BorrowRequest');

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
  });
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Item.deleteMany({}),
    BorrowRequest.deleteMany({}),
  ]);
});

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Alice Lender',
    email: 'alice@example.com',
    password: 'password123',
    location: 'Bengaluru',
    phone: '9876543210',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return res;
};

describe('BorrowBox API Integration Tests', () => {
  describe('Authentication & Profile', () => {
    it('registers a user, prevents duplicate email, logs in, and rejects bad credentials', async () => {
      const regRes = await registerUser();
      assert.equal(regRes.status, 201);
      assert.equal(regRes.body.success, true);
      assert.ok(regRes.body.data.token);
      assert.equal(regRes.body.data.user.email, 'alice@example.com');
      assert.equal(regRes.body.data.user.password, undefined);

      // Duplicate registration
      const dupRes = await registerUser();
      assert.equal(dupRes.status, 409);

      // Login success
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@example.com', password: 'password123' });
      assert.equal(loginRes.status, 200);
      assert.ok(loginRes.body.data.token);

      // Wrong password
      const badRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@example.com', password: 'wrongpassword' });
      assert.equal(badRes.status, 401);

      // Protected route without token
      const unauthRes = await request(app).get('/api/auth/me');
      assert.equal(unauthRes.status, 401);

      // Protected route with token
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.data.token}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.data.user.email, 'alice@example.com');
    });

    it('updates user profile', async () => {
      const regRes = await registerUser();
      const token = regRes.body.data.token;

      const updateRes = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Alice Updated', location: 'Mumbai' });

      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.data.user.name, 'Alice Updated');
      assert.equal(updateRes.body.data.user.location, 'Mumbai');
    });
  });

  describe('Item Management & Marketplace', () => {
    it('creates, searches, filters, updates, and deletes items with ownership checks', async () => {
      const alice = await registerUser();
      const bob = await registerUser({
        name: 'Bob Borrower',
        email: 'bob@example.com',
      });

      const aliceToken = alice.body.data.token;
      const bobToken = bob.body.data.token;

      // Create item
      const createRes = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({
          title: 'Canon EOS R50 Camera',
          description: 'Mirrorless camera with 18-45mm kit lens.',
          category: 'Cameras & Photography',
          condition: 'New',
          location: 'Bengaluru',
          borrowingInstructions: 'Handle lens carefully.',
        });

      assert.equal(createRes.status, 201);
      const itemId = createRes.body.data.item._id;

      // Search & filter
      const searchRes = await request(app).get('/api/items?search=Canon&category=Cameras%20%26%20Photography');
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.body.count, 1);

      const publicListItem = searchRes.body.data.items[0];
      const publicDetailRes = await request(app).get(`/api/items/${itemId}`);
      assert.equal(publicDetailRes.status, 200);

      for (const publicItem of [publicListItem, publicDetailRes.body.data.item]) {
        assert.equal(publicItem.owner.name, 'Alice Lender');
        assert.equal(publicItem.owner.location, 'Bengaluru');
        assert.equal(publicItem.owner.profileImage, '');
        assert.equal(publicItem.owner.email, undefined);
        assert.equal(publicItem.owner.phone, undefined);
      }

      // Unauthorized edit by Bob
      const unauthEdit = await request(app)
        .put(`/api/items/${itemId}`)
        .set('Authorization', `Bearer ${bobToken}`)
        .send({ title: 'Hacked Title' });
      assert.equal(unauthEdit.status, 403);

      // Authorized edit by Alice
      const editRes = await request(app)
        .put(`/api/items/${itemId}`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ condition: 'Good' });
      assert.equal(editRes.status, 200);
      assert.equal(editRes.body.data.item.condition, 'Good');

      // My listings
      const myRes = await request(app)
        .get('/api/items/my-listings')
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(myRes.status, 200);
      assert.equal(myRes.body.count, 1);

      // Delete item
      const delRes = await request(app)
        .delete(`/api/items/${itemId}`)
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(delRes.status, 200);

      // Invalid MongoDB ID error handling
      const invalidIdRes = await request(app).get('/api/items/not-a-valid-id');
      assert.equal(invalidIdRes.status, 400);
    });
  });

  describe('Borrowing Workflow & Business Rules', () => {
    it('allows only one of two simultaneous overlapping approvals', async () => {
      const alice = await registerUser();
      const bob = await registerUser({ name: 'Bob', email: 'bob@example.com' });
      const carol = await registerUser({ name: 'Carol', email: 'carol@example.com' });

      const itemRes = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${alice.body.data.token}`)
        .send({
          title: 'Shared Camera',
          description: 'Camera available for community borrowing.',
          category: 'Cameras & Photography',
          condition: 'Good',
          location: 'Bengaluru',
        });
      assert.equal(itemRes.status, 201);
      const itemId = itemRes.body.data.item._id;

      const [bobRequest, carolRequest] = await Promise.all([
        request(app)
          .post('/api/requests')
          .set('Authorization', `Bearer ${bob.body.data.token}`)
          .send({
            itemId,
            startDate: '2026-12-25',
            returnDate: '2026-12-28',
          }),
        request(app)
          .post('/api/requests')
          .set('Authorization', `Bearer ${carol.body.data.token}`)
          .send({
            itemId,
            startDate: '2026-12-26',
            returnDate: '2026-12-29',
          }),
      ]);
      assert.equal(bobRequest.status, 201);
      assert.equal(carolRequest.status, 201);

      const approvals = await Promise.all([
        request(app)
          .put(`/api/requests/${bobRequest.body.data.request._id}/approve`)
          .set('Authorization', `Bearer ${alice.body.data.token}`),
        request(app)
          .put(`/api/requests/${carolRequest.body.data.request._id}/approve`)
          .set('Authorization', `Bearer ${alice.body.data.token}`),
      ]);
      assert.deepEqual(
        approvals.map((response) => response.status).sort((a, b) => a - b),
        [200, 409]
      );

      const requests = await BorrowRequest.find({ item: itemId });
      assert.equal(requests.filter((entry) => entry.status === 'Approved').length, 1);
      assert.equal(requests.filter((entry) => entry.status === 'Pending').length, 1);

      const item = await Item.findById(itemId);
      assert.equal(item.availabilityStatus, 'Unavailable');
    });

    it('enforces self-borrow, date validation, overlap prevention, approval, return, and dashboard stats', async () => {
      const alice = await registerUser();
      const bob = await registerUser({ name: 'Bob', email: 'bob@example.com' });
      const carol = await registerUser({ name: 'Carol', email: 'carol@example.com' });

      const aliceToken = alice.body.data.token;
      const bobToken = bob.body.data.token;
      const carolToken = carol.body.data.token;

      const itemRes = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({
          title: 'Bosch Cordless Drill',
          description: '18V cordless drill with battery pack.',
          category: 'Tools & Hardware',
          condition: 'Good',
          location: 'Bengaluru',
        });
      const itemId = itemRes.body.data.item._id;

      // 1. Cannot borrow own item
      const selfBorrow = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({
          itemId,
          startDate: '2026-12-25',
          returnDate: '2026-12-28',
        });
      assert.equal(selfBorrow.status, 400);

      // 2. Return date must be after start date
      const badDates = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${bobToken}`)
        .send({
          itemId,
          startDate: '2026-12-28',
          returnDate: '2026-12-25',
        });
      assert.equal(badDates.status, 400);

      // 3. Bob sends valid request
      const bobReq = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${bobToken}`)
        .send({
          itemId,
          startDate: '2026-12-25',
          returnDate: '2026-12-28',
          message: 'Need it for weekend shelving.',
        });
      assert.equal(bobReq.status, 201);
      const bobReqId = bobReq.body.data.request._id;
      assert.equal(bobReq.body.data.request.lender.email, 'alice@example.com');
      assert.equal(bobReq.body.data.request.lender.phone, '9876543210');

      const unrelatedRequestAccess = await request(app)
        .get(`/api/requests/${bobReqId}`)
        .set('Authorization', `Bearer ${carolToken}`);
      assert.equal(unrelatedRequestAccess.status, 403);

      // Carol also sends overlapping request while Bob's is still Pending
      const carolReq = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${carolToken}`)
        .send({
          itemId,
          startDate: '2026-12-26',
          returnDate: '2026-12-29',
        });
      assert.equal(carolReq.status, 201);
      const carolReqId = carolReq.body.data.request._id;

      // 4. Bob cannot approve his own request
      const bobApprove = await request(app)
        .put(`/api/requests/${bobReqId}/approve`)
        .set('Authorization', `Bearer ${bobToken}`);
      assert.equal(bobApprove.status, 403);

      // 5. Alice approves Bob's request
      const approveRes = await request(app)
        .put(`/api/requests/${bobReqId}/approve`)
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(approveRes.status, 200);
      assert.equal(approveRes.body.data.request.status, 'Approved');

      const prematureConfirm = await request(app)
        .put(`/api/requests/${bobReqId}/return`)
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(prematureConfirm.status, 400);
      const requestAfterPrematureConfirm = await request(app)
        .get(`/api/requests/${bobReqId}`)
        .set('Authorization', `Bearer ${bobToken}`);
      assert.equal(requestAfterPrematureConfirm.body.data.request.status, 'Approved');
      assert.equal(requestAfterPrematureConfirm.body.data.request.returnRequested, false);
      const itemAfterPrematureConfirm = await request(app).get(`/api/items/${itemId}`);
      assert.equal(itemAfterPrematureConfirm.body.data.item.availabilityStatus, 'Unavailable');

      // Item should now be Unavailable
      const itemAfterApprove = await request(app).get(`/api/items/${itemId}`);
      assert.equal(itemAfterApprove.body.data.item.availabilityStatus, 'Unavailable');

      // 6. Overlapping approval for Carol is rejected with 409
      const carolApprove = await request(app)
        .put(`/api/requests/${carolReqId}/approve`)
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(carolApprove.status, 409);

      // Carol cancels her pending request
      const carolCancel = await request(app)
        .put(`/api/requests/${carolReqId}/cancel`)
        .set('Authorization', `Bearer ${carolToken}`);
      assert.equal(carolCancel.status, 200);
      assert.equal(carolCancel.body.data.request.status, 'Cancelled');

      // 7. Bob initiates return, Alice confirms return
      const bobReturn = await request(app)
        .put(`/api/requests/${bobReqId}/return`)
        .set('Authorization', `Bearer ${bobToken}`);
      assert.equal(bobReturn.status, 200);
      assert.equal(bobReturn.body.data.request.returnRequested, true);
      assert.equal(bobReturn.body.data.request.status, 'Active');

      const unrelatedConfirm = await request(app)
        .put(`/api/requests/${bobReqId}/return`)
        .set('Authorization', `Bearer ${carolToken}`);
      assert.equal(unrelatedConfirm.status, 403);

      const duplicateConfirmations = await Promise.all([
        request(app)
          .put(`/api/requests/${bobReqId}/return`)
          .set('Authorization', `Bearer ${aliceToken}`),
        request(app)
          .put(`/api/requests/${bobReqId}/return`)
          .set('Authorization', `Bearer ${aliceToken}`),
      ]);
      assert.deepEqual(
        duplicateConfirmations.map((res) => res.status).sort((a, b) => a - b),
        [200, 400]
      );

      const confirmedRequest = await request(app)
        .get(`/api/requests/${bobReqId}`)
        .set('Authorization', `Bearer ${bobToken}`);
      assert.equal(confirmedRequest.body.data.request.status, 'Returned');
      assert.equal(confirmedRequest.body.data.request.returnRequested, false);

      const duplicateConfirm = await request(app)
        .put(`/api/requests/${bobReqId}/return`)
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(duplicateConfirm.status, 400);

      // Item should be Available again
      const itemAfterReturn = await request(app).get(`/api/items/${itemId}`);
      assert.equal(itemAfterReturn.body.data.item.availabilityStatus, 'Available');

      // 8. Dashboard stats check
      const statsRes = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${aliceToken}`);
      assert.equal(statsRes.status, 200);
      assert.equal(statsRes.body.data.stats.totalListedItems, 1);
      assert.equal(statsRes.body.data.stats.completedReturns, 1);
    });
  });
});
