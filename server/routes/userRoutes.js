const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/profile', protect, userController.getProfile);

router.put(
  '/profile',
  protect,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be 2-80 characters'),
    body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
    body('phone').optional().trim(),
    body('profileImage').optional().trim(),
  ],
  validate,
  userController.updateProfile
);

module.exports = router;
