const express = require('express');
const { body } = require('express-validator');
const itemController = require('../controllers/itemController');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/', itemController.getItems);
router.get('/my-listings', protect, itemController.getMyListings);
router.get('/:id', itemController.getItemById);

router.post(
  '/',
  protect,
  [
    body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Title must be 2-120 characters'),
    body('description')
      .trim()
      .isLength({ min: 5, max: 2000 })
      .withMessage('Description must be at least 5 characters'),
    body('category').isIn(Item.CATEGORIES).withMessage('Please select a valid category'),
    body('condition').isIn(Item.CONDITIONS).withMessage('Condition must be New, Good, or Fair'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('availabilityStatus')
      .optional()
      .isIn(Item.AVAILABILITY_STATUSES)
      .withMessage('Invalid availability status'),
    body('image').optional().trim(),
    body('borrowingInstructions').optional().trim(),
  ],
  validate,
  itemController.createItem
);

router.put(
  '/:id',
  protect,
  [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Title must be 2-120 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 5, max: 2000 })
      .withMessage('Description must be at least 5 characters'),
    body('category').optional().isIn(Item.CATEGORIES).withMessage('Invalid category'),
    body('condition').optional().isIn(Item.CONDITIONS).withMessage('Invalid condition'),
    body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
    body('availabilityStatus')
      .optional()
      .isIn(Item.AVAILABILITY_STATUSES)
      .withMessage('Invalid availability status'),
    body('image').optional().trim(),
    body('borrowingInstructions').optional().trim(),
  ],
  validate,
  itemController.updateItem
);

router.delete('/:id', protect, itemController.deleteItem);

module.exports = router;
