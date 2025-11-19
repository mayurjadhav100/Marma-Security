const { Op } = require('sequelize');
const { User, Role, License, DNS, UserConfiguration } = require('../models');

class UserConfigurationService {
    async addConfiguration(data) {
        const configuration = await UserConfiguration.create(data);
        return await UserConfiguration.findByPk(configuration.id, {
            include: [{ model: User }]
        });
    }

    async getConfiguration(userId) {
        const configuration = await UserConfiguration.findOne(
            {
                where: { UserId: userId },
                include: [{ model: User }]
            });
        return configuration;
    }
}
module.exports = UserConfigurationService;