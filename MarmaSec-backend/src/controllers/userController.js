const UserService = require('../services/userService');
const UserConfigurationService = require('../services/userConfigurationService');
const { successResponse, errorResponse, failureResponse } = require('../utils/response');
const UserOutputDTO = require('../dtos/userOutputDTO');
const { SUCCESS_MESSAGES, ERROR_MESSAGES, FAILURE_MESSAGES, HTTP_STATUS_CODES } = require('../utils/constants');
const axios = require('axios');
const { sendMessageToAgent } = require('../websocket');

class UserController {
    constructor(userService, userConfigurationService) {
        this.userService = userService;
        this.userConfigurationService = userConfigurationService;
    }

    async addUser(req, res) {
        try {
            // Retrieve the role
            const role = await this.userService.getRoleByName('customer');
            req.body.RoleId = role.id;
            const user = await this.userService.addUser(req.body);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(user, HTTP_STATUS_CODES.CREATED, SUCCESS_MESSAGES.USER_CREATED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USER_CREATION_FAILED));
        }
    }

    async syncUser(req, res) {
        try {
            const role = await this.userService.getRoleByName('customer');
            const roleid = role.id;
            let marmaUserList = await this.getAllUsers();

            let mappedUsers = marmaUserList.map(user => ({
                RoleId: roleid || '',
                UserId: user.id || '',
                Email: user.email || '',
                FirstName: user.first_name || '',
                LastName: user.last_name || '',
                PhoneNumber: user.phone || ''
            }));
            // Store results of each addUser call (optional)
            let results = [];
            for (const mappedUser of mappedUsers) {
                try {
                    let result = await this.userService.addUser(mappedUser);
                    results.push({ user: mappedUser.Email, status: 'success' });
                } catch (err) {
                    results.push({ user: mappedUser.Email, status: 'failed', error: err.message });
                }
            }

            res.status(HTTP_STATUS_CODES.OK).json({
                message: 'User sync completed',
                results
            });
        }
        catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.SYNC_USER_FAILED));
        }
    }

    async deleteUser(req, res) {
        try {
            const { id } = req.params;
            const user = await this.userService.deleteUser(id);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(user, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.USER_DELETED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USER_DELETION_FAILED));
        }
    }

    async updateUser(req, res) {
        try {
            const { id } = req.params;
            const user = await this.userService.updateUser(id, req.body);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(user, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.USER_UPDATED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USER_UPDATE_FAILED));
        }
    }

    async getUser(req, res) {
        try {
            const { id } = req.params;
            const user = await this.userService.getUser(id);
            if (!user) {
                res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.USER_NOT_FOUND));
                return;
            }
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(new UserOutputDTO(user), HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.USER_RETRIEVED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USER_RETRIEVAL_FAILED));
        }
    }

    async getUsers(req, res) {
        try {
            const searchvalue = req.query.searchvalue || '';
            const users = await this.userService.getUsers(searchvalue);
            if (users.length === 0) {
                res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.NO_USERS_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_USERS_FOUND));
                return;
            }
            const userOutputDTOs = users.map(user => new UserOutputDTO(user));
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(userOutputDTOs, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.USERS_RETRIEVED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USERS_RETRIEVAL_FAILED));
        }
    }

    async updateLookupFileInterval(req, res) {
        try {
            const { id } = req.params;
            const { interval } = req.body;
            const configuration = await this.userConfigurationService.getConfiguration(id);
            const user = await this.userService.getUser(id);
            if (!configuration) {
                await this.userConfigurationService.addConfiguration({ LookupFileInterval: interval, UserId: id });
            }
            else {
                configuration.LookupFileInterval = interval;
                await configuration.save();
            }
            user.Agents.forEach(agent => {
                sendMessageToAgent(agent.id, { lookup_file_interval: interval });
            });
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(null, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.USER_UPDATED_SUCCESS));
        }
        catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USER_UPDATE_FAILED));
        }
    }

    async updateEndpoint(req, res) {
        try {
            const { id } = req.params;
            const { endpoint } = req.body;
            const configuration = await this.userConfigurationService.getConfiguration(id);
            const user = await this.userService.getUser(id);
            if (!configuration) {
                await this.userConfigurationService.addConfiguration({ Endpoint: endpoint, UserId: id });
            }
            else {
                configuration.Endpoint = endpoint;
                await configuration.save();
            }
            user.Agents.forEach(agent => {
                sendMessageToAgent(agent.id, { endpoint_url: endpoint });
            });
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(null, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.USER_UPDATED_SUCCESS));
        }
        catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.USER_UPDATE_FAILED));
        }
    }

    async getAllUsers() {
        try {
            const response = await axios.get(`${process.env.BASE_URL}/v1/auth/local/getAllUsers`, {
                headers: {
                    Authorization: `Bearer ${process.env.OA_API_KEY}`
                }
            });
            return response.data; // Assuming the user list is in response.data
        } catch (error) {
            console.error('Error fetching users:', error.message);
            throw error.response ? error.response.data : { error: 'Internal server error' };
        }
    }
}

module.exports = new UserController(new UserService(), new UserConfigurationService());