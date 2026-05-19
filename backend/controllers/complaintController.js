const Complaint = require('../models/Complaint');

/**
 * @desc    Add a new complaint
 * @route   POST /api/complaints
 * @access  Private
 */
const addComplaint = async (req, res, next) => {
  try {
    const { name, email, title, description, category, location } = req.body;

    // Required field validation
    if (!name || !email || !title || !description || !category || !location) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: name, email, title, description, category, location.'
      });
    }

    // Email format check
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format.'
      });
    }

    const complaint = await Complaint.create({
      name,
      email,
      title,
      description,
      category,
      location,
      submittedBy: req.user ? req.user._id : null
    });

    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully.',
      data: complaint
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all complaints (with optional category filter)
 * @route   GET /api/complaints?category=Water+Supply
 * @access  Private
 */
const getAllComplaints = async (req, res, next) => {
  try {
    const { category, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (category) query.category = category;
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Complaint.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: complaints
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Search complaints by location
 * @route   GET /api/complaints/search?location=Ghaziabad
 * @access  Private
 */
const searchByLocation = async (req, res, next) => {
  try {
    const { location } = req.query;
    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a location query parameter.'
      });
    }

    const complaints = await Complaint.find({
      location: { $regex: location, $options: 'i' }
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: complaints.length,
      data: complaints
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get a single complaint by ID
 * @route   GET /api/complaints/:id
 * @access  Private
 */
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      'submittedBy',
      'name email'
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    res.status(200).json({ success: true, data: complaint });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update complaint status
 * @route   PUT /api/complaints/:id
 * @access  Private
 */
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint status updated.',
      data: complaint
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a complaint
 * @route   DELETE /api/complaints/:id
 * @access  Private
 */
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  addComplaint,
  getAllComplaints,
  searchByLocation,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint
};
