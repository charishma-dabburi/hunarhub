const express = require('express');
const router = express.Router();
const { aiSearch, aiGenerateDescription, aiSuggestCategory } = require('../controllers/aiController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/search', aiSearch);
router.post('/generate-description', protect, authorizeRoles('Entrepreneur'), aiGenerateDescription);
router.post('/suggest-category', protect, authorizeRoles('Entrepreneur'), aiSuggestCategory);

module.exports = router;
