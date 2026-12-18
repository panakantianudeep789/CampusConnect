const mongoose = require('mongoose');

/**
 * ServiceRequest Schema
 * Tracks campus service requests submitted by students and managed by admins.
 */
const serviceRequestSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student user reference is required']
        },
        title: {
            type: String,
            required: [true, 'Request title is required'],
            trim: true,
            maxlength: [120, 'Title cannot exceed 120 characters']
        },
        description: {
            type: String,
            required: [true, 'Request description is required'],
            trim: true
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'approved', 'rejected'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

serviceRequestSchema.index({ studentId: 1, status: 1 });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
