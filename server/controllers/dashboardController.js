const Item = require('../models/Item');
const BorrowRequest = require('../models/BorrowRequest');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalListedItems,
      pendingIncomingRequests,
      activeLendingTransactions,
      activeBorrowingTransactions,
      completedReturns,
    ] = await Promise.all([
      Item.countDocuments({ owner: userId }),
      BorrowRequest.countDocuments({ lender: userId, status: 'Pending' }),
      BorrowRequest.countDocuments({
        lender: userId,
        status: { $in: ['Approved', 'Active'] },
      }),
      BorrowRequest.countDocuments({
        borrower: userId,
        status: { $in: ['Approved', 'Active'] },
      }),
      BorrowRequest.countDocuments({
        $or: [{ lender: userId }, { borrower: userId }],
        status: 'Returned',
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalListedItems,
          pendingIncomingRequests,
          activeLendingTransactions,
          activeBorrowingTransactions,
          completedReturns,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
