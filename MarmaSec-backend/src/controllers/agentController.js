const AgentService = require('../services/agentService');
const UserService = require('../services/userService');
const LicenseService = require('../services/licenseService');
const { successResponse, errorResponse, failureResponse } = require('../utils/response');
const { SUCCESS_MESSAGES, ERROR_MESSAGES, HTTP_STATUS_CODES, FAILURE_MESSAGES } = require('../utils/constants');
const AgentInputDTO = require('../dtos/agentInputDTO');

class AgentController {
    constructor(agentService, userService, licenseService) {
        this.userService = userService;
        this.agentService = agentService;
        this.licenseService = licenseService;
    }

    async createAgent(req, res) {
        try {
            AgentInputDTO.validate(req.body);
            const agentData = new AgentInputDTO(req.body);


            const obj = await this.licenseService.verifyLicense(agentData.LicenseKey);
            if (!obj.isValid) {
                return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(obj.message, HTTP_STATUS_CODES.BAD_REQUEST, obj.message));
            }

            var license = await this.licenseService.getLicenseByLicenseKey(agentData.LicenseKey);
            if (!license) {
                return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.NO_LICENSES_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSES_FOUND));
            }

            agentData.UserId = license.User.id;
            const agent = await this.agentService.createAgent(agentData);

            // Increment CurrentDeviceCount
            license.CurrentDeviceCount += 1;
            await license.save();

            return res.status(HTTP_STATUS_CODES.CREATED).json(successResponse({ agentId: agent.id, phone: license.User.PhoneNumber }, HTTP_STATUS_CODES.CREATED, SUCCESS_MESSAGES.Agent_CREATED_SUCCESS));
        } catch (error) {
            return res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.Agent_CREATION_FAILED));
        }
    }

}

module.exports = new AgentController(new AgentService(), new UserService(), new LicenseService());