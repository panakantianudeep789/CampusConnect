const mongoose = require('mongoose');

/**
 * Document Schema
 * Stores metadata for files uploaded by students using Multer and Node.js fs.
 */
const documentSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Student user reference is required']
    },
    originalName: {
        type: String,
        required: [true, 'Original file name is required']
    },
    storedName: {
        type: String,
        required: [true, 'Stored file name is required']
    },
    filePath: {
        type: String,
        required: [true, 'File path is required']
    },
    fileType: {
        type: String,
        required: [true, 'File type is required']
    },
    fileSize: {
        type: Number,
        required: [true, 'File size is required']
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Document', documentSchema);
