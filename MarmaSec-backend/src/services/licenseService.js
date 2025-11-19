const { Op } = require('sequelize');
const { License } = require('../models');
const { User, UserConfiguration } = require('../models');
const axios = require('axios');

class LicenseService {
    constructor(db) {
        this.db = db;
    }

    async createLicense(licenseData) {
        const existingLicense = await License.findOne({
            where: { LicenseKey: licenseData.LicenseKey },
        });

        if (existingLicense) {
            throw new Error('License key already exists');
        }

        const license = await License.create(licenseData);
        return license;
    }

    async getLicense(id) {
        const license = await License.findOne({
            where: { id: id },
            include: [
                {
                    model: User
                }
            ]
        });
        return license;
    }
    async getLicenseByLicenseKey(key) {
        const license = await License.findOne({
            where: { LicenseKey: key },
            include: [
                {
                    model: User,
                    include: {
                        model: UserConfiguration
                    }
                }
            ]
        });
        return license;
    }
    async getLicenses(searchvalue) {
        const whereClause = searchvalue && searchvalue.trim() ? {
            [Op.or]: [
                { FirstName: { [Op.iLike]: `%${searchvalue.trim()}%` } },
                { LastName: { [Op.iLike]: `%${searchvalue.trim()}%` } }
            ]
        } : {};
        const licenses = await License.findAll({
            include: [
                {
                    model: User,
                    where: whereClause
                }
            ]
        });
        return licenses;
    }

    async updateLicense(licenseId, licenseData) {
        await License.update(licenseData, {
            where: { id: licenseId },
        });
        const updatedLicense = await License.findByPk(licenseId);
        return updatedLicense;
    }

    async verifyLicense(licenseKey) {
        const license = await License.findOne({
            where: { LicenseKey: licenseKey },
        });

        if (!license) {
            throw new Error('License not found');
        }

        const currentDate = new Date();
        const licenseEndDate = new Date(license.End);

        if (currentDate > licenseEndDate) {
            return { isValid: false, message: 'License has expired' };
        }

        if (license.CurrentDeviceCount == license.DeviceLimit) {
            return { isValid: false, message: 'Device limit exceeded' };
        }

        return { isValid: true, message: 'License is valid' };
    }

    async assignLicenseToUser(licenseId, userId) {
        try {
            const license = await License.findByPk(licenseId);
            if (!license) {
                throw new Error('License not found');
            }

            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }

            const userlicense = await License.findOne({
                where: { UserId: userId },
            });

            if (userlicense) {
                throw new Error('User already has a license');
            }

            license.UserId = userId;
            await license.save();
        } catch (error) {
            throw new Error('Failed to assign license to user: ' + error.message);
        }
    }

    async deleteLicense(id) {
        const license = await License.findByPk(id);
        if (!license) {
            throw new Error('License not found');
        }
        await license.destroy();
        return license;
    }

    async addLicenseToMarmaDB(body) {
        try {
            const { phone, key } = body;
            const response = await axios.post(`${process.env.BASE_URL}/v1/acl/api-keys/add`,
                { phone, key },
                {
                    headers: {
                        Authorization: `Bearer ${process.env.OA_API_KEY}`
                    }
                });

            return response.data;
        } catch (error) {
            console.error('Error adding license:', error.message);
            throw error.response ? error.response.data : { error: 'Internal server error' };
        }
    }
}

module.exports = LicenseService;