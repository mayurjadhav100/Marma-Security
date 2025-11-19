// filepath: /c:/Users/Admin/1_shubham_vsi/06Calsoft/Marma-desktop-client/MarmaSec-backend/src/utils/responseUtil.js
class ApiResponse {
    constructor(data = null, code = 200, status = true, message = '', error = null) {
        this.data = data;
        this.code = code;
        this.status = status;
        this.message = message;
        this.error = error;
    }
}

const successResponse = (data, code = 200, message = 'Success') => {
    return new ApiResponse(data, code, true, message);
};

const failureResponse = (data, code = 200, message = 'Failure') => {
    return new ApiResponse(data, code, false, message);
};

const errorResponse = (error, code = 500, message = 'Error') => {
    return new ApiResponse(null, code, false, message, error);
};

module.exports = {
    successResponse,
    errorResponse,
    failureResponse
};