// filepath: /c:/Users/Admin/1_shubham_vsi/06Calsoft/Marma-desktop-client/MarmaSec-backend/src/middleware/authenticate.js
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');
const { SUCCESS_MESSAGES, FAILURE_MESSAGES,ERROR_MESSAGES,HTTP_STATUS_CODES } = require('../utils/constants');

const authenticate = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.id);

        if (!user) {
            res.status(HTTP_STATUS_CODES.NOT_FOUND).json(failureResponse(FAILURE_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.USER_NOT_FOUND));
        }

        req.userId = user.id;
        next();
    } catch (error) {
        res.status(HTTP_STATUS_CODES.UNAUTHORIZED).json(errorResponse(error.message, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.UNAUTHORIZED));
    }
};

module.exports = authenticate;