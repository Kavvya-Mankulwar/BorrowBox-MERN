const express = require('express');
const { body } = require('express-validator');
const requestController = require('../controllers/requestController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('itemId').isMongoId().withMessage('Valid itemId is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('returnDate').isISO8601().withMessage('Valid return date is required'),
    body('message').optional().trim().isLength({ max: 500 }).withMessage('Message max 500 chars'),
  ],
  validate,
  requestController.createRequest
);

router.get('/sent', requestController.getSentRequests);
router.get('/received', requestController.getReceivedRequests);
router.get('/:id', requestController.getRequestById);
router.put('/:id/approve', requestController.approveRequest);
router.put('/:id/reject', requestController.rejectRequest);
router.put('/:id/cancel', requestController.cancelRequest);
router.put('/:id/return', requestController.returnRequest);

module.exports = router;
