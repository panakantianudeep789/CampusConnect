const express = require('express');
const router = express.Router();
const {
    createRequest,
    getRequests,
    getRequestById,
    updateRequest,
    deleteRequest
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

// All service request routes require authentication
router.use(protect);

router.post('/', createRequest);
router.get('/', getRequests);
router.get('/:id', getRequestById);
router.put('/:id', updateRequest);
router.delete('/:id', deleteRequest);

module.exports = router;
