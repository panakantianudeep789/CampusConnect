/**
 * Role-Based Authorization Middleware
 * Restricts access to routes based on the authenticated user's role.
 * Must be used AFTER authMiddleware.protect so req.user is populated.
 *
 * @param  {...string} allowedRoles - Roles permitted to access the route (e.g., 'admin', 'student')
 */
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access forbidden. Role '${req.user.role}' is not authorized for this action.`
            });
        }

        next();
    };
};

module.exports = { authorizeRoles };
