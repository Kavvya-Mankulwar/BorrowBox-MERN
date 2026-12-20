const BorrowRequest = require('../models/BorrowRequest');

/**
 * Check whether an item already has an Approved or Active booking
 * that overlaps with [startDate, returnDate].
 */
const hasOverlappingBooking = async (
  itemId,
  startDate,
  returnDate,
  excludeRequestId = null,
  session = null
) => {
  const query = {
    item: itemId,
    status: { $in: ['Approved', 'Active'] },
    startDate: { $lte: new Date(returnDate) },
    returnDate: { $gte: new Date(startDate) },
  };

  if (excludeRequestId) {
    query._id = { $ne: excludeRequestId };
  }

  let conflictQuery = BorrowRequest.findOne(query);
  if (session) {
    conflictQuery = conflictQuery.session(session);
  }

  const conflict = await conflictQuery;
  return Boolean(conflict);
};

module.exports = { hasOverlappingBooking };
