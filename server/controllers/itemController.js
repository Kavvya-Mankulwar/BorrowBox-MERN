const Item = require('../models/Item');
const BorrowRequest = require('../models/BorrowRequest');
const ApiError = require('../utils/ApiError');

exports.getItems = async (req, res, next) => {
  try {
    const { search, category, availability, sort } = req.query;

    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (availability && availability !== 'All') {
      filter.availabilityStatus = availability;
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const items = await Item.find(filter)
      .populate('owner', 'name location profileImage')
      .sort(sortOption);

    res.status(200).json({
      success: true,
      count: items.length,
      data: { items },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyListings = async (req, res, next) => {
  try {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: { items },
    });
  } catch (error) {
    next(error);
  }
};

exports.getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      'owner',
      'name location profileImage'
    );

    if (!item) {
      throw new ApiError(404, 'Item not found.');
    }

    res.status(200).json({
      success: true,
      data: { item },
    });
  } catch (error) {
    next(error);
  }
};

exports.createItem = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      image,
      condition,
      location,
      availabilityStatus,
      borrowingInstructions,
    } = req.body;

    const item = await Item.create({
      owner: req.user._id,
      title,
      description,
      category,
      image: image || '',
      condition,
      location: location || req.user.location,
      availabilityStatus: availabilityStatus || 'Available',
      borrowingInstructions: borrowingInstructions || '',
    });

    const populated = await item.populate('owner', 'name email location profileImage');

    res.status(201).json({
      success: true,
      message: 'Item listed successfully.',
      data: { item: populated },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      throw new ApiError(404, 'Item not found.');
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You are not authorized to edit this item.');
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'image',
      'condition',
      'location',
      'availabilityStatus',
      'borrowingInstructions',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    await item.save();
    const populated = await item.populate('owner', 'name email location profileImage');

    res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      data: { item: populated },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      throw new ApiError(404, 'Item not found.');
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You are not authorized to delete this item.');
    }

    const activeBooking = await BorrowRequest.findOne({
      item: item._id,
      status: { $in: ['Approved', 'Active'] },
    });

    if (activeBooking) {
      throw new ApiError(
        400,
        'Cannot delete an item with an approved or active borrowing transaction.'
      );
    }

    await BorrowRequest.deleteMany({ item: item._id, status: 'Pending' });
    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Item deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
