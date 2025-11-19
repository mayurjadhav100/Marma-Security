const { Agent } = require('../models');

class AgentService {
    async createAgent(agentData) {
        try {
            const agent = await Agent.create(agentData);
            return agent;
        } catch (error) {
            throw new Error('Failed to create agent record: ' + error.message);
        }
    }

    async getAgentById(agentId) {
        const agent = await Agent.findByPk(agentId);
        return agent;
    }

    async deleteAgent(agentId) {
        const agent = await Agent.findByPk(agentId);
        await agent.destroy();
    }

    async getAllAgents() {
        const agents = await Agent.findAll();
        return agents;
    }
}

module.exports = AgentService;

