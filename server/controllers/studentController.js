const mongoose = require('mongoose');
const Student = require('../models/Student');
const User = require('../models/User');

/**
 * Helper to escape special regex characters for safe case-insensitive search.
 */
const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

/**
 * @desc    Create a new student profile
 * @route   POST /api/students
 * @access  Private (Admin, or Student creating their own profile)
 */
const createStudent = async (req, res, next) => {
    try {
        const { userId, studentId, department, year, phone, address } = req.body;

        const targetUserId = req.user.role === 'admin' && userId ? userId : req.user._id;

        if (!studentId || !department || !year) {
            return res.status(400).json({
                success: false,
                message: 'Please provide studentId, department, and year.'
            });
        }

        const yearNum = Number(year);
        if (Number.isNaN(yearNum) || yearNum < 1 || yearNum > 4) {
            return res.status(400).json({
                success: false,
                message: 'Year must be a number between 1 and 4.'
            });
        }

        const student = await Student.create({
            userId: targetUserId,
            studentId,
            department,
            year: yearNum,
            phone: phone || '',
            address: address || ''
        });

        const populated = await student.populate('userId', 'name email role');

        res.status(201).json({
            success: true,
            message: 'Student profile created successfully.',
            data: populated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get all students (with search, filtering, sorting, and pagination)
 * @route   GET /api/students
 * @access  Private (Admin gets all; Student gets only their own profile)
 */
const getStudents = async (req, res, next) => {
    try {
        const { search, department, year, sort, page = 1, limit = 10 } = req.query;

        const filter = {};

        // Ownership restriction: students can only view their own record
        if (req.user.role !== 'admin') {
            filter.userId = req.user._id;
        }

        if (department) {
            filter.department = { $regex: new RegExp(`^${escapeRegex(department.trim())}$`, 'i') };
        }

        if (year) {
            const yearNum = Number(year);
            if (Number.isNaN(yearNum) || yearNum < 1 || yearNum > 4) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid year filter. Must be between 1 and 4.'
                });
            }
            filter.year = yearNum;
        }

        // If search is provided, match against User.name or Student.studentId
        if (search && search.trim()) {
            const safeSearch = new RegExp(escapeRegex(search.trim()), 'i');
            const matchingUsers = await User.find({ name: safeSearch }).select('_id');
            const userIds = matchingUsers.map((u) => u._id);

            filter.$or = [
                { studentId: safeSearch },
                { userId: { $in: userIds } }
            ];
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
        const skip = (pageNum - 1) * limitNum;

        let sortOption = { createdAt: -1 };
        if (sort === 'studentId') sortOption = { studentId: 1 };
        if (sort === 'year') sortOption = { year: 1 };
        if (sort === 'oldest') sortOption = { createdAt: 1 };

        const [students, total] = await Promise.all([
            Student.find(filter)
                .populate('userId', 'name email role')
                .sort(sortOption)
                .skip(skip)
                .limit(limitNum),
            Student.countDocuments(filter)
        ]);

        // Optional in-memory sort by populated user name if requested
        if (sort === 'name') {
            students.sort((a, b) => (a.userId?.name || '').localeCompare(b.userId?.name || ''));
        }

        res.status(200).json({
            success: true,
            count: students.length,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            data: students
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single student by ID
 * @route   GET /api/students/:id
 * @access  Private (Admin or Owner)
 */
const getStudentById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID format.' });
        }

        const student = await Student.findById(req.params.id).populate('userId', 'name email role');
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found.' });
        }

        // Ownership check
        if (req.user.role !== 'admin' && student.userId._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. You can only view your own student profile.'
            });
        }

        res.status(200).json({ success: true, data: student });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update student profile
 * @route   PUT /api/students/:id
 * @access  Private (Admin or Owner)
 */
const updateStudent = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID format.' });
        }

        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found.' });
        }

        // Ownership check
        if (req.user.role !== 'admin' && student.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. You can only update your own student profile.'
            });
        }

        const { studentId, department, year, phone, address } = req.body;
        if (req.user.role === 'admin' && studentId) student.studentId = studentId;
        if (department) student.department = department;
        if (year !== undefined) {
            const yearNum = Number(year);
            if (Number.isNaN(yearNum) || yearNum < 1 || yearNum > 4) {
                return res.status(400).json({ success: false, message: 'Year must be between 1 and 4.' });
            }
            student.year = yearNum;
        }
        if (phone !== undefined) student.phone = phone;
        if (address !== undefined) student.address = address;

        const updated = await student.save();
        const populated = await updated.populate('userId', 'name email role');

        res.status(200).json({
            success: true,
            message: 'Student profile updated successfully.',
            data: populated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete student profile
 * @route   DELETE /api/students/:id
 * @access  Private (Admin only)
 */
const deleteStudent = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID format.' });
        }

        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'Student profile deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent
};
