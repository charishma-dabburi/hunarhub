const express = require('express');
const router = express.Router();
const { getAllUsers, bulkSetEntrepreneurApproval, bulkDeleteUsers, bulkDeleteProducts, getAllOrders } = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('Admin'));

router.get('/users', getAllUsers);
router.get('/orders', getAllOrders);
router.put('/entrepreneurs/approval', bulkSetEntrepreneurApproval);
router.delete('/users', bulkDeleteUsers);
router.delete('/products', bulkDeleteProducts);

module.exports = router;
