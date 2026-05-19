const express = require('express');
const router = express.Router();
const { analyzeComplaint } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

/**
 * AI Routes
 * POST /api/ai/analyze — Analyze a complaint using OpenRouter AI
 * Body: { complaintId } to analyze a saved complaint (and store results)
 *    OR { title, description, category } for inline analysis
 */
router.post('/analyze', protect, analyzeComplaint);

module.exports = router;
