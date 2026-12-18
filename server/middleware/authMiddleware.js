const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication Middleware
 * Verifies the JWT Bearer token from the Authorization header
 * and attaches the authenticated user document to req.user.
 */
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // 1. Check if Authorization header exists and starts with "Bearer "
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // 2. Extract the token
        const token = authHeader.split(' ')[1];

        // 3. Verify the token signature and expiration
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Find the user in MongoDB (password is excluded by default via select: false)
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User belonging to this token no longer exists.'
            });
        }

        // 5. Attach user to request object for downstream middleware/controllers
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token has expired. Please log in again.'
            });
        }
        return res.status(401).json({
            success: false,
            message: 'Invalid authentication token.'
        });
    }
};

module.exports = { protect };
