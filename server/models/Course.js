const mongoose = require('mongoose');

/**
 * Course Schema
 * Represents university courses managed by administrators and viewed by students.
 */
const courseSchema = new mongoose.Schema(
    {
        courseName: {
            type: String,
            required: [true, 'Course name is required'],
            trim: true
        },
        courseCode: {
            type: String,
            required: [true, 'Course code is required'],
            unique: true,
            trim: true,
            uppercase: true
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            trim: true
        },
        credits: {
            type: Number,
            required: [true, 'Credits are required'],
            min: [1, 'Credits must be at least 1'],
            max: [10, 'Credits cannot exceed 10']
        },
        description: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Course', courseSchema);
