const mongoose = require('mongoose');
const ServiceRequest = require('../models/ServiceRequest');

/**
 * @desc    Submit a new campus service request
 * @route   POST /api/requests
 * @access  Private (Student or Admin)
 */
const createRequest = async (req, res, next) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Please provide both title and description.'
            });
        }

        const requestDoc = await ServiceRequest.create({
            studentId: req.user._id,
            title,
            description,
            status: 'pending'
        });

        const populated = await requestDoc.populate('studentId', 'name email role');

        res.status(201).json({
            success: true,
            message: 'Service request submitted successfully.',
            data: populated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get service requests (Admin sees all; Student sees only own)
 * @route   GET /api/requests
 * @access  Private
 */
const getRequests = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const filter = {};

        if (req.user.role !== 'admin') {
            filter.studentId = req.user._id;
        }

        if (status) {
            const validStatuses = ['pending', 'in-progress', 'approved', 'rejected'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
                });
            }
            filter.status = status;
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
        const skip = (pageNum - 1) * limitNum;

        const [requests, total] = await Promise.all([
            ServiceRequest.find(filter)
                .populate('studentId', 'name email role')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            ServiceRequest.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            count: requests.length,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get a single service request by ID
 * @route   GET /api/requests/:id
 * @access  Private (Admin or Owner)
 */
const getRequestById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid request ID format.' });
        }

        const requestDoc = await ServiceRequest.findById(req.params.id).populate('studentId', 'name email role');
        if (!requestDoc) {
            return res.status(404).json({ success: false, message: 'Service request not found.' });
        }

        if (req.user.role !== 'admin' && requestDoc.studentId._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. You can only view your own service requests.'
            });
        }

        res.status(200).json({ success: true, data: requestDoc });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update a service request (Admin updates status; Student can update own pending title/description)
 * @route   PUT /api/requests/:id
 * @access  Private (Admin or Owner)
 */
const updateRequest = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid request ID format.' });
        }

        const requestDoc = await ServiceRequest.findById(req.params.id);
        if (!requestDoc) {
            return res.status(404).json({ success: false, message: 'Service request not found.' });
        }

        const isOwner = requestDoc.studentId.toString() === req.user._id.toString();
        if (req.user.role !== 'admin' && !isOwner) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden.'
            });
        }

        const { title, description, status } = req.body;

        if (status !== undefined) {
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Only administrators can update request status.'
                });
            }
            requestDoc.status = status;
        }

        if (title !== undefined) requestDoc.title = title;
        if (description !== undefined) requestDoc.description = description;

        const updated = await requestDoc.save();
        const populated = await updated.populate('studentId', 'name email role');

        res.status(200).json({
            success: true,
            message: 'Service request updated successfully.',
            data: populated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete a service request
 * @route   DELETE /api/requests/:id
 * @access  Private (Admin or Owner)
 */
const deleteRequest = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid request ID format.' });
        }

        const requestDoc = await ServiceRequest.findById(req.params.id);
        if (!requestDoc) {
            return res.status(404).json({ success: false, message: 'Service request not found.' });
        }

        if (req.user.role !== 'admin' && requestDoc.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. You can only delete your own service requests.'
            });
        }

        await requestDoc.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Service request deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createRequest,
    getRequests,
    getRequestById,
    updateRequest,
    deleteRequest
};
