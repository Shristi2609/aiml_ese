const express = require('express');
const router = express.Router();
const {
  addComplaint,
  getAllComplaints,
  searchByLocation,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');

/**
 * Complaint Routes
 * All routes are protected (require JWT).
 *
 * POST   /api/complaints                     — Add a complaint
 * GET    /api/complaints                     — Get all complaints (filter by ?category=)
 * GET    /api/complaints/search?location=    — Search by location
 * GET    /api/complaints/:id                 — Get single complaint
 * PUT    /api/complaints/:id                 — Update complaint status
 * DELETE /api/complaints/:id                 — Delete complaint
 */

// IMPORTANT: /search must be defined BEFORE /:id to avoid being caught as an ID
router.get('/search', protect, searchByLocation);

router
  .route('/')
  .get(protect, getAllComplaints)
  .post(protect, addComplaint);

router
  .route('/:id')
  .get(protect, getComplaintById)
  .put(protect, updateComplaintStatus)
  .delete(protect, deleteComplaint);

module.exports = router;
