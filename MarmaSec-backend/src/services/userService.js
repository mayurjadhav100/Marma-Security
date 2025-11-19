const { Op } = require('sequelize');
const { User, Role, License, DNS, UserConfiguration, Agent } = require('../models');

class UserService {
    async addUser(userData) {
        const user = await User.create(userData);
        return await User.findByPk(user.id, {
            include: [{ model: Role }]
        });
    }

    async deleteUser(id) {
        const user = await User.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }
        await user.destroy();
        return user;
    }

    async updateUser(id, userData) {
        const user = await User.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }
        await user.update(userData);
        return await User.findByPk(user.id, {
            include: [{ model: Role }]
        });
    }

    async getUser(id) {
        const user = await User.findByPk(id, {
            include: [
                {
                    model: Role
                },
                { model: License },
                { model: UserConfiguration },
                { model: Agent },
                { model: DNS, through: { attributes: [] } }
            ]
        });
        return user;
    }

    async getUserByEmail(email) {
        const user = await User.findOne({
            where: { Email: email }
        });
        return user;
    }
    async getUserByUserId(userId) {
        const user = await User.findOne({
            where: { UserId: userId }
        });
        return user;
    }

    async getUsers(searchvalue) {
        const whereClause = searchvalue && searchvalue.trim() ? {
            [Op.or]: [
                { FirstName: { [Op.iLike]: `%${searchvalue.trim()}%` } },
                { LastName: { [Op.iLike]: `%${searchvalue.trim()}%` } }
            ]
        } : {};
        const users = await User.findAll({
            where: whereClause,
            include: [
                {
                    model: Role,
                    where: { RoleName: 'customer' },
                    attributes: []
                },
                { model: License },
                { model: UserConfiguration },
                { model: DNS, through: { attributes: [] } }
            ]
        });
        return users;
    }

    async getRoleByName(roleName) {
        const role = await Role.findOne({
            where: { RoleName: roleName }
        });
        return role;
    }
}

module.exports = UserService;