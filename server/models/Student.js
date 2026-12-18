const mongoose = require('mongoose');

/**
 * Student Schema
 * Stores academic profile details linked to a User account via ObjectId reference.
 */
const studentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User reference is required'],
            unique: true
        },
        studentId: {
            type: String,
            required: [true, 'Student ID is required'],
            unique: true,
            trim: true,
            uppercase: true
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            trim: true
        },
        year: {
            type: Number,
            required: [true, 'Academic year is required'],
            min: [1, 'Year must be between 1 and 4'],
            max: [4, 'Year must be between 1 and 4']
        },
        phone: {
            type: String,
            trim: true,
            default: ''
        },
        address: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

// Index for faster department and year filtering
studentSchema.index({ department: 1, year: 1 });

module.exports = mongoose.model('Student', studentSchema);
