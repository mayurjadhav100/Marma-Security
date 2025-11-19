const { DNS } = require('../models');
const { UserDNS } = require('../models');

class DnsService {
    async createDNS(dnsData) {
        try {
            const dns = await DNS.create(dnsData);
            return dns;
        } catch (error) {
            throw new Error('Failed to create DNS record: ' + error.message);
        }
    }

    async getDNSById(dnsId) {
        const dns = await DNS.findByPk(dnsId);
        return dns;
    }

    async getDNSByName(dnsName) {
        const dns = await DNS.findOne({
            where: { DNS: dnsName }
        });
        return dns;
    }

    async updateDNS(dnsId, updateData) {
        const dns = await DNS.findByPk(dnsId);
        await dns.update(updateData);
        return dns;
    }

    async deleteDNS(dnsId) {
        const dns = await DNS.findByPk(dnsId);
        await dns.destroy();
    }

    async getAllDNS() {
        const dnsRecords = await DNS.findAll();
        return dnsRecords;
    }

    async unassignDNSFromUser(dnsId, userId) {
        const userDns = await UserDNS.findOne({
            where: { UserId: userId, DNSId: dnsId }
        });
        await userDns.destroy();
    }

    async assignDNSToUser(dnsId, userId) {
        try {
            const dns = await DNS.findByPk(dnsId);
            if (!dns) {
                throw new Error('DNS record not found');
            }

            const userDns = await UserDNS.create({ UserId: userId, DNSId: dnsId });
            return userDns;
        } catch (error) {
            throw new Error('Failed to assign DNS to user: ' + error.message);
        }
    }

    async getUserDNSRecords(userId) {
        const userDnsRecords = await UserDNS.findAll({
            where: { UserId: userId }
        });
        return userDnsRecords;
    }
}

module.exports = DnsService;

