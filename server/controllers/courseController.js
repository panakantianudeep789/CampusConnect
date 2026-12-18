const mongoose = require('mongoose');
const Course = require('../models/Course');

const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

/**
 * @desc    Create a new course
 * @route   POST /api/courses
 * @access  Private (Admin only)
 */
const createCourse = async (req, res, next) => {
    try {
        const { courseName, courseCode, department, credits, description } = req.body;

        if (!courseName || !courseCode || !department || credits === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Please provide courseName, courseCode, department, and credits.'
            });
        }

        const course = await Course.create({
            courseName,
            courseCode,
            department,
            credits: Number(credits),
            description: description || ''
        });

        res.status(201).json({
            success: true,
            message: 'Course created successfully.',
            data: course
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get all courses (with search, department filter, sort, pagination)
 * @route   GET /api/courses
 * @access  Private (Authenticated users)
 */
const getCourses = async (req, res, next) => {
    try {
        const { search, department, sort, page = 1, limit = 20 } = req.query;
        const filter = {};

        if (department) {
            filter.department = { $regex: new RegExp(`^${escapeRegex(department.trim())}$`, 'i') };
        }

        if (search && search.trim()) {
            const safeSearch = new RegExp(escapeRegex(search.trim()), 'i');
            filter.$or = [{ courseName: safeSearch }, { courseCode: safeSearch }];
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
        const skip = (pageNum - 1) * limitNum;

        let sortOption = { createdAt: -1 };
        if (sort === 'name') sortOption = { courseName: 1 };
        if (sort === 'code') sortOption = { courseCode: 1 };

        const [courses, total] = await Promise.all([
            Course.find(filter).sort(sortOption).skip(skip).limit(limitNum),
            Course.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            count: courses.length,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            data: courses
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single course by ID
 * @route   GET /api/courses/:id
 * @access  Private
 */
const getCourseById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid course ID format.' });
        }

        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found.' });
        }

        res.status(200).json({ success: true, data: course });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update a course
 * @route   PUT /api/courses/:id
 * @access  Private (Admin only)
 */
const updateCourse = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid course ID format.' });
        }

        const course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'Course updated successfully.',
            data: course
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete a course
 * @route   DELETE /api/courses/:id
 * @access  Private (Admin only)
 */
const deleteCourse = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid course ID format.' });
        }

        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'Course deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse
};
