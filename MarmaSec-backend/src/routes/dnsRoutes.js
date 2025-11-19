const express = require('express');
const DNSController = require('../controllers/dnsController');
const authorize = require('../middleware/authorize');
const dnsController =DNSController;
const router = express.Router();

router.post('/create', dnsController.createDNS.bind(dnsController));
router.get('/get', authorize(['admin', 'customer']), dnsController.getDNS.bind(dnsController));
router.put('/:id', dnsController.updateDNS.bind(dnsController));
router.delete('/:id', dnsController.deleteDNS.bind(dnsController));
router.get('/', dnsController.getAllDNS.bind(dnsController));
router.post('/assign/:userId/:dnsId', dnsController.assignDNS.bind(dnsController));
router.post('/create-assign', authorize(['admin']) ,dnsController.assignDNSInBulk.bind(dnsController));

module.exports = router;