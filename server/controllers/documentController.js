const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const Student = require('../models/Student');
const { deleteFileIfExists, fileExists, readFileAsBuffer } = require('../utils/fileUtils');
const { generateStudentCSVReport } = require('../utils/reportUtils');

/**
 * @desc    Upload a document using Multer and save metadata to MongoDB
 * @route   POST /api/documents/upload
 * @access  Private
 */
const uploadDocument = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select a file to upload.'
            });
        }

        // Demonstrate reading file header as a Buffer
        const bufferInfo = await readFileAsBuffer(req.file.path);

        const doc = await Document.create({
            studentId: req.user._id,
            originalName: req.file.originalname,
            storedName: req.file.filename,
            filePath: req.file.path,
            fileType: req.file.mimetype,
            fileSize: req.file.size
        });

        res.status(201).json({
            success: true,
            message: 'Document uploaded successfully.',
            data: doc,
            bufferInfo
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    List uploaded documents (Admin sees all; Student sees own)
 * @route   GET /api/documents
 * @access  Private
 */
const getDocuments = async (req, res, next) => {
    try {
        const filter = req.user.role === 'admin' ? {} : { studentId: req.user._id };

        const docs = await Document.find(filter)
            .populate('studentId', 'name email role')
            .sort({ uploadedAt: -1 });

        res.status(200).json({
            success: true,
            count: docs.length,
            data: docs
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Download a document using Node.js Readable Stream (fs.createReadStream().pipe(res))
 * @route   GET /api/documents/:id/download
 * @access  Private (Admin or Owner)
 */
const downloadDocument = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid document ID format.' });
        }

        const doc = await Document.findById(req.params.id);
        if (!doc) {
            return res.status(404).json({ success: false, message: 'Document not found.' });
        }

        if (req.user.role !== 'admin' && doc.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. You can only download your own documents.'
            });
        }

        if (!(await fileExists(doc.filePath))) {
            return res.status(404).json({
                success: false,
                message: 'File no longer exists on server storage.'
            });
        }

        res.setHeader('Content-Disposition', `attachment; filename="${doc.originalName}"`);
        res.setHeader('Content-Type', doc.fileType || 'application/octet-stream');

        const readStream = fs.createReadStream(doc.filePath);
        readStream.on('error', (streamErr) => {
            console.error('Stream read error:', streamErr.message);
            if (!res.headersSent) {
                res.status(500).json({ success: false, message: 'Error streaming file.' });
            }
        });

        readStream.pipe(res);
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete a document from disk and MongoDB
 * @route   DELETE /api/documents/:id
 * @access  Private (Admin or Owner)
 */
const deleteDocument = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid document ID format.' });
        }

        const doc = await Document.findById(req.params.id);
        if (!doc) {
            return res.status(404).json({ success: false, message: 'Document not found.' });
        }

        if (req.user.role !== 'admin' && doc.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. You can only delete your own documents.'
            });
        }

        await deleteFileIfExists(doc.filePath);
        await doc.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Document deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Generate and stream a CSV report of all students (Admin only)
 * @route   GET /api/reports/students
 * @access  Private (Admin only)
 */
const downloadStudentReport = async (req, res, next) => {
    try {
        const students = await Student.find().populate('userId', 'name email');
        const reportPath = path.join(__dirname, '..', 'reports', `students_report_${Date.now()}.csv`);

        await generateStudentCSVReport(students, reportPath);

        res.setHeader('Content-Disposition', 'attachment; filename="students_report.csv"');
        res.setHeader('Content-Type', 'text/csv');

        const readStream = fs.createReadStream(reportPath);
        readStream.on('error', (err) => {
            console.error('Report stream error:', err.message);
            if (!res.headersSent) {
                res.status(500).json({ success: false, message: 'Failed to stream report.' });
            }
        });
        readStream.pipe(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadDocument,
    getDocuments,
    downloadDocument,
    deleteDocument,
    downloadStudentReport
};
