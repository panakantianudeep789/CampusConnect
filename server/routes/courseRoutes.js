const express = require('express');
const router = express.Router();
const {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All course routes require authentication
router.use(protect);

router.get('/', getCourses);
router.get('/:id', getCourseById);

// Only admins can create, update, or delete courses
router.post('/', authorizeRoles('admin'), createCourse);
router.put('/:id', authorizeRoles('admin'), updateCourse);
router.delete('/:id', authorizeRoles('admin'), deleteCourse);

module.exports = router;
