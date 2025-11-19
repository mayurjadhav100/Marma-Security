const DNSService = require('../services/dnsService');
const UserService = require('../services/userService');
const { successResponse, errorResponse } = require('../utils/response');
const { SUCCESS_MESSAGES, ERROR_MESSAGES,HTTP_STATUS_CODES } = require('../utils/constants');

class DNSController {
    constructor(dnsService, userService) {
        this.userService = userService;
        this.dnsService = dnsService;
    }

    async createDNS(req, res) {
        try {
            const dnsData = req.body;
            const dns = await this.dnsService.createDNS(dnsData);
            res.status(HTTP_STATUS_CODES.CREATED).json(successResponse(dns, HTTP_STATUS_CODES.CREATED, SUCCESS_MESSAGES.DNS_CREATED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_CREATION_FAILED));
        }
    }

    async getDNS(req, res) {
        try {
            const dnsId = req.params.id;
            const dns = await this.dnsService.getDNSById(dnsId);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(dns, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_RETRIEVED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_RETRIEVAL_FAILED));
        }
    }

    async updateDNS(req, res) {
        try {
            const dnsId = req.params.id;
            const updateData = req.body;
            const dns = await this.dnsService.updateDNS(dnsId, updateData);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(dns, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_UPDATED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_UPDATE_FAILED));
        }
    }

    async deleteDNS(req, res) {
        try {
            const dnsId = req.params.id;
            await this.dnsService.deleteDNS(dnsId);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse({}, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_DELETED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_DELETION_FAILED));
        }
    }

    async getAllDNS(req, res) {
        try {
            const dnsRecords = await this.dnsService.getAllDNS();
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(dnsRecords, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_LIST_RETRIEVED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_LIST_RETRIEVAL_FAILED));
        }
    }

    async assignDNS(req, res) {
        try {
            const dnsId = req.params.dnsId;
            const userId = req.params.userId;
            const userDns = await this.dnsService.assignDNS(dnsId, userId);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(userDns, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_ASSIGNED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_ASSIGNMENT_FAILED));
        }
    }

    async unassignDNS(req, res) {
        try {
            const dnsId = req.params.dnsId;
            const userId = req.params.userId;
            await this.dnsService.unassignDNSFromUser(dnsId, userId);
            res.status(HTTP_STATUS_CODES.OK).json(successResponse({}, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_UNASSIGNED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_UNASSIGNMENT_FAILED));
        }
    }

    async assignDNSInBulk(req, res) {
        try {
            const { dnsList, userList } = req.body;
            let dnsIds = [];
            // Traverse through DNS list and create if not exist
            for (const dnsData of dnsList) {
                let dns = await this.dnsService.getDNSByName(dnsData);
                if (!dns) {
                    dns = await this.dnsService.createDNS({ DNS: dnsData });
                    if (dns) dnsIds.push(dns.id);
                }
                else {
                    dnsIds.push(dns.id);
                }
            }

            // Assign all DNS to incoming users list
            for (const userId of userList) {
                const user = await this.userService.getUser(userId);
                if (user) {
                    const userDnsRecords = await this.dnsService.getUserDNSRecords(userId);
                    const userDnsIds = userDnsRecords.map(record => record.DNSId);

                    // Remove DNS records that are not in the new dnsList
                    for (const dnsId of userDnsIds) {
                        if (!dnsIds.includes(dnsId)) {
                            await this.dnsService.unassignDNSFromUser(dnsId, userId);
                        }
                    }

                    // Assign new DNS records
                    for (const id of dnsIds) {
                        if (!userDnsIds.includes(id)) {
                            await this.dnsService.assignDNSToUser(id, userId);
                            userDnsIds.push(id); // Add to the user's DNS records
                            if (userDnsIds.length >= 2) {
                                break; // Stop if the user now has 2 DNS records
                            }
                        }
                    }
                }
            }

            res.status(HTTP_STATUS_CODES.OK).json(successResponse({}, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.DNS_BULK_ASSIGNMENT_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.DNS_BULK_ASSIGNMENT_FAILED));
        }
    }
}

module.exports = new DNSController(new DNSService(), new UserService());