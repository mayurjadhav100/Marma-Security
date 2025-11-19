const UserService = require('../services/userService');
const userService = new UserService();
const { successResponse, errorResponse } = require('../utils/response');
const { SUCCESS_MESSAGES, ERROR_MESSAGES,HTTP_STATUS_CODES } = require('../utils/constants');
const authorize = (roles = []) => {
    // roles param can be a single role string (e.g. 'admin') or an array of roles (e.g. ['admin', 'customer'])
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return async (req, res, next) => {
        try {
            const userId = req.userId; // Assuming userId is set in req object after authentication
            const user = await userService.getUser(userId);

            if (!user || !roles.includes(user.Role.RoleName)) {
                return res.status(HTTP_STATUS_CODES.FORBIDDEN).json(errorResponse(ERROR_MESSAGES.FORBIDDEN,HTTP_STATUS_CODES.FORBIDDEN,ERROR_MESSAGES.FORBIDDEN));
            }

            next();
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(ERROR_MESSAGES.INTERNAL_SERVER_ERROR,HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,ERROR_MESSAGES.INTERNAL_SERVER_ERROR));
        }
    };
};

module.exports = authorize;