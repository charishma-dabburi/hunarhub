const express = require('express');
const router = express.Router();
const { getProducts, getProductById, getRelatedProducts, getTrendingProducts, createProduct, deleteProduct, getMyProducts } = require('../controllers/productController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.route('/')
  .get(getProducts)
  .post(protect, authorizeRoles('Entrepreneur', 'Admin'), createProduct);

router.get('/mine', protect, authorizeRoles('Entrepreneur'), getMyProducts);
router.get('/trending', getTrendingProducts);

router.route('/:id')
  .get(getProductById)
  .delete(protect, authorizeRoles('Entrepreneur', 'Admin'), deleteProduct);

router.route('/:id/related')
  .get(getRelatedProducts);

module.exports = router;
