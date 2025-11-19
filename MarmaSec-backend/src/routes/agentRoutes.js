const express = require('express');
const AgentController = require('../controllers/agentController');
const authorize = require('../middleware/authorize');
const agentController = AgentController;
const router = express.Router();

router.post('/register', authorize('customer'), agentController.createAgent.bind(agentController));

module.exports = router;