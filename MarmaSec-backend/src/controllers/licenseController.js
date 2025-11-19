const UserService = require('../services/userService');
const LicenseInputDTO = require('../dtos/licenseInputDTO');
const LicenseUpdateDTO = require('../dtos/licenseUpdateDTO');
const LicenseService = require('../services/licenseService');
const { successResponse, errorResponse, failureResponse } = require('../utils/response');
const LicenseOutputDTO = require('../dtos/licenseOutputDTO');
const crypto = require('crypto');
const { SUCCESS_MESSAGES, ERROR_MESSAGES, FAILURE_MESSAGES, HTTP_STATUS_CODES } = require('../utils/constants');


class LicenseController {
    constructor(licenseService,userService) {
        this.userService = userService;
        this.licenseService = licenseService;
    }

    async createLicense(req, res) {
        try {
            LicenseInputDTO.validate(req.body);
            const licenseInput = new LicenseInputDTO(req.body);
            const newLicense = await this.licenseService.createLicense(licenseInput);
            if (newLicense) {
                for (const userId of licenseInput.UserList) {
                    await this.licenseService.assignLicenseToUser(newLicense.id, userId);
                    const user = await this.userService.getUser(userId);
                    let body = {
                        phone:user.PhoneNumber,
                        key:licenseInput.LicenseKey
                    }
                    await this.licenseService.addLicenseToMarmaDB(body);
                }
            }
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(null, HTTP_STATUS_CODES.CREATED, SUCCESS_MESSAGES.LICENSE_CREATED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_CREATION_FAILED));
        }
    }

    async getLicenses(req, res) {
        try {
            const searchvalue = req.query.searchvalue || '';
            const licenses = await this.licenseService.getLicenses(searchvalue);
            if (licenses.length === 0) {
                res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.NO_LICENSES_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSES_FOUND));
            } else {
                const licenseOutputDTOs = licenses.map(license => new LicenseOutputDTO(license));
                res.status(HTTP_STATUS_CODES.OK).json(successResponse(licenseOutputDTOs, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.LICENSES_RETRIEVED_SUCCESS));
            }
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_RETRIEVAL_FAILED));
        }
    }

    async getLicense(req, res) {
        try {
            const { id } = req.params;
            const license = await this.licenseService.getLicense(id);
            if (!license) {
                res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.NO_LICENSE_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSE_FOUND));
            } else {
                res.status(HTTP_STATUS_CODES.OK).json(successResponse(new LicenseOutputDTO(license), HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.LICENSE_RETRIEVED_SUCCESS));
            }
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_RETRIEVAL_FAILED));
        }
    }

    async updateLicense(req, res) {
        try {
            const { id } = req.params;
            LicenseUpdateDTO.validate(req.body);
            const updates = new LicenseUpdateDTO(req.body);
            const updatedLicense = await this.licenseService.updateLicense(id, updates);
            if (updatedLicense) {
                res.status(HTTP_STATUS_CODES.OK).json(successResponse(null, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.LICENSE_UPDATED_SUCCESS));
            } else {
                res.status(HTTP_STATUS_CODES.OK).json(errorResponse(FAILURE_MESSAGES.NO_LICENSE_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSE_FOUND));
            }
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_UPDATE_FAILED));
        }
    }

    async verifyLicense(req, res) {
        try {
            const { licenseKey } = req.params;
            const obj = await this.licenseService.verifyLicense(licenseKey);
            if (obj.isValid) {
                res.status(HTTP_STATUS_CODES.OK).json(successResponse(obj.message, HTTP_STATUS_CODES.OK, obj.message));
            } else {
                res.status(HTTP_STATUS_CODES.OK).json(failureResponse(obj.message, HTTP_STATUS_CODES.BAD_REQUEST, obj.message));
            }
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_VERIFICATION_FAILED));
        }
    }

    async generateLicense(req, res) {
        try {
            const licenseKey = crypto.randomBytes(32).toString('hex');
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(licenseKey, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.LICENSE_GENERATED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_GENERATION_FAILED));
        }
    }

    async revokeLicense(req, res) {
        try {
            const { id } = req.params;
            const deletedLicense = await this.licenseService.deleteLicense(id);
            if (deletedLicense) {
                res.status(HTTP_STATUS_CODES.OK).json(successResponse({}, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.LICENSE_REVOKED_SUCCESS));
            } else {
                res.status(HTTP_STATUS_CODES.OK).json(errorResponse(FAILURE_MESSAGES.NO_LICENSE_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSE_FOUND));
            }
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.LICENSE_REVOCATION_FAILED));
        }
    }

    async getLicenseInfo(req, res) {
        const { licensekey } = req.body;
        let license = await this.licenseService.getLicenseByLicenseKey(licensekey);
        if (!license) {
            return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.NO_LICENSES_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSES_FOUND));
        }
        const date = new Date(license.End);
        const onlyDate = date.toISOString().split('T')[0];
        return res.status(HTTP_STATUS_CODES.OK).json(successResponse(
            {
                lookup_file_interval: license.User.UserConfiguration.LookupFileInterval,
                license_expiry: onlyDate,
                endpoint_url: license.User.UserConfiguration.Endpoint
            },
            HTTP_STATUS_CODES.OK,
            SUCCESS_MESSAGES.LICENSES_RETRIEVED_SUCCESS));
    }
}

module.exports = new LicenseController(new LicenseService(),new UserService());