const express = require('express');
const LicenseController = require('../controllers/licenseController');
const authorize = require('../middleware/authorize');
const router = express.Router();
const licenseController = LicenseController;

router.post('/generate-assign', authorize('admin'), licenseController.createLicense.bind(licenseController));
router.get('/generate-license-key', authorize('admin'), licenseController.generateLicense.bind(licenseController));
router.get('/get', authorize('admin'), licenseController.getLicenses.bind(licenseController));
router.get('/:id', authorize('admin'), licenseController.getLicense.bind(licenseController));
router.put('/:id', authorize('admin'), licenseController.updateLicense.bind(licenseController));
router.get('/revoke/:id', authorize('admin'), licenseController.revokeLicense.bind(licenseController));


router.get('/verify/:licenseKey', authorize('customer'), licenseController.verifyLicense.bind(licenseController));
router.post('/get-license-info', authorize('customer'), licenseController.getLicenseInfo.bind(licenseController));

module.exports = router;