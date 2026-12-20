const BorrowRequest = require('../models/BorrowRequest');
const Item = require('../models/Item');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const { hasOverlappingBooking } = require('../services/requestService');

const populateRequest = (query) =>
  query
    .populate('item', 'title category image condition location availabilityStatus')
    .populate('borrower', 'name email phone location profileImage')
    .populate('lender', 'name email phone location profileImage');

exports.createRequest = async (req, res, next) => {
  try {
    const { itemId, startDate, returnDate, message } = req.body;

    const item = await Item.findById(itemId);
    if (!item) {
      throw new ApiError(404, 'Item not found.');
    }

    if (item.owner.toString() === req.user._id.toString()) {
      throw new ApiError(400, 'You cannot borrow your own item.');
    }

    if (item.availabilityStatus !== 'Available') {
      throw new ApiError(400, 'This item is currently unavailable for borrowing.');
    }

    const start = new Date(startDate);
    const end = new Date(returnDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new ApiError(400, 'Invalid start or return date.');
    }

    if (end <= start) {
      throw new ApiError(400, 'Expected return date must be after the start date.');
    }

    const overlapping = await hasOverlappingBooking(item._id, start, end);
    if (overlapping) {
      throw new ApiError(
        409,
        'This item already has an approved booking for the selected dates.'
      );
    }

    const request = await BorrowRequest.create({
      item: item._id,
      borrower: req.user._id,
      lender: item.owner,
      startDate: start,
      returnDate: end,
      message: message || '',
      status: 'Pending',
    });

    const populated = await populateRequest(BorrowRequest.findById(request._id));

    res.status(201).json({
      success: true,
      message: 'Borrowing request sent successfully.',
      data: { request: populated },
    });
  } catch (error) {
    next(error);
  }
};

exports.getSentRequests = async (req, res, next) => {
  try {
    const requests = await populateRequest(
      BorrowRequest.find({ borrower: req.user._id }).sort({ createdAt: -1 })
    );

    res.status(200).json({
      success: true,
      count: requests.length,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
};

exports.getReceivedRequests = async (req, res, next) => {
  try {
    const requests = await populateRequest(
      BorrowRequest.find({ lender: req.user._id }).sort({ createdAt: -1 })
    );

    res.status(200).json({
      success: true,
      count: requests.length,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
};

exports.getRequestById = async (req, res, next) => {
  try {
    const request = await populateRequest(BorrowRequest.findById(req.params.id));
    if (!request) {
      throw new ApiError(404, 'Borrowing request not found.');
    }

    const userId = req.user._id.toString();
    const isParty =
      request.borrower._id.toString() === userId ||
      request.lender._id.toString() === userId;

    if (!isParty) {
      throw new ApiError(403, 'You are not authorized to view this request.');
    }

    res.status(200).json({
      success: true,
      data: { request },
    });
  } catch (error) {
    next(error);
  }
};

exports.approveRequest = async (req, res, next) => {
  let session;
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) {
      throw new ApiError(404, 'Borrowing request not found.');
    }

    if (request.lender.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the lender can approve this request.');
    }

    if (request.status !== 'Pending') {
      throw new ApiError(400, `Cannot approve a request with status "${request.status}".`);
    }

    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      const currentRequest = await BorrowRequest.findById(req.params.id).session(session);
      if (!currentRequest) {
        throw new ApiError(404, 'Borrowing request not found.');
      }

      if (currentRequest.lender.toString() !== req.user._id.toString()) {
        throw new ApiError(403, 'Only the lender can approve this request.');
      }

      if (currentRequest.status !== 'Pending') {
        throw new ApiError(
          400,
          `Cannot approve a request with status "${currentRequest.status}".`
        );
      }

      const item = await Item.findById(currentRequest.item).session(session);
      if (!item) {
        throw new ApiError(404, 'Associated item no longer exists.');
      }

      const overlapping = await hasOverlappingBooking(
        currentRequest.item,
        currentRequest.startDate,
        currentRequest.returnDate,
        currentRequest._id,
        session
      );
      if (overlapping) {
        throw new ApiError(
          409,
          'Cannot approve: this item already has an overlapping approved booking.'
        );
      }

      const claimedItem = await Item.findOneAndUpdate(
        { _id: currentRequest.item, availabilityStatus: 'Available' },
        { $set: { availabilityStatus: 'Unavailable' } },
        { new: true, session }
      );
      if (!claimedItem) {
        throw new ApiError(409, 'This item is no longer available for approval.');
      }

      const approvedRequest = await BorrowRequest.findOneAndUpdate(
        {
          _id: currentRequest._id,
          lender: req.user._id,
          status: 'Pending',
        },
        { $set: { status: 'Approved' } },
        { new: true, runValidators: true, session }
      );
      if (!approvedRequest) {
        throw new ApiError(400, 'This borrowing request is no longer pending.');
      }
    });

    const populated = await populateRequest(BorrowRequest.findById(req.params.id));
    res.status(200).json({
      success: true,
      message: 'Borrowing request approved.',
      data: { request: populated },
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

exports.rejectRequest = async (req, res, next) => {
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) {
      throw new ApiError(404, 'Borrowing request not found.');
    }

    if (request.lender.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the lender can reject this request.');
    }

    if (request.status !== 'Pending') {
      throw new ApiError(400, `Cannot reject a request with status "${request.status}".`);
    }

    request.status = 'Rejected';
    await request.save();

    const populated = await populateRequest(BorrowRequest.findById(request._id));

    res.status(200).json({
      success: true,
      message: 'Borrowing request rejected.',
      data: { request: populated },
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelRequest = async (req, res, next) => {
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) {
      throw new ApiError(404, 'Borrowing request not found.');
    }

    if (request.borrower.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the borrower can cancel this request.');
    }

    if (request.status !== 'Pending') {
      throw new ApiError(400, 'Only pending requests can be cancelled.');
    }

    request.status = 'Cancelled';
    await request.save();

    const populated = await populateRequest(BorrowRequest.findById(request._id));

    res.status(200).json({
      success: true,
      message: 'Borrowing request cancelled.',
      data: { request: populated },
    });
  } catch (error) {
    next(error);
  }
};

exports.returnRequest = async (req, res, next) => {
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) {
      throw new ApiError(404, 'Borrowing request not found.');
    }

    const userId = req.user._id.toString();
    const isBorrower = request.borrower.toString() === userId;
    const isLender = request.lender.toString() === userId;

    if (!isBorrower && !isLender) {
      throw new ApiError(403, 'You are not authorized to update this return.');
    }

    if (!['Approved', 'Active'].includes(request.status)) {
      throw new ApiError(
        400,
        `Return cannot be processed for a request with status "${request.status}".`
      );
    }

    if (isBorrower) {
      if (request.status !== 'Approved' || request.returnRequested) {
        throw new ApiError(400, 'Only approved requests can initiate a return.');
      }

      request.status = 'Active';
      request.returnRequested = true;
      await request.save();

      const populated = await populateRequest(BorrowRequest.findById(request._id));
      return res.status(200).json({
        success: true,
        message: 'Return initiated. Waiting for lender confirmation.',
        data: { request: populated },
      });
    }

    const confirmedRequest = await BorrowRequest.findOneAndUpdate(
      {
        _id: request._id,
        lender: req.user._id,
        status: 'Active',
        returnRequested: true,
      },
      {
        $set: {
          status: 'Returned',
          returnRequested: false,
          returnedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!confirmedRequest) {
      throw new ApiError(400, 'The borrower must request a return before it can be confirmed.');
    }

    const otherActiveBooking = await BorrowRequest.findOne({
      item: request.item,
      _id: { $ne: confirmedRequest._id },
      status: { $in: ['Approved', 'Active'] },
    });

    if (!otherActiveBooking) {
      await Item.findByIdAndUpdate(confirmedRequest.item, {
        availabilityStatus: 'Available',
      });
    }

    const populated = await populateRequest(BorrowRequest.findById(confirmedRequest._id));

    return res.status(200).json({
      success: true,
      message: 'Item return confirmed and availability restored.',
      data: { request: populated },
    });
  } catch (error) {
    next(error);
  }
};
