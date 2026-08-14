const express = require('express');
const router = express.Router();
const { getCategories, createCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.route('/')
  .get(getCategories)
  .post(protect, authorizeRoles('Admin'), createCategory);

router.route('/:id')
  .delete(protect, authorizeRoles('Admin'), deleteCategory);

module.exports = router;
