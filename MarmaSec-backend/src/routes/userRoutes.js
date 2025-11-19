const express = require('express');
const UserController = require('../controllers/userController');
const authorize = require('../middleware/authorize');
const userController = UserController;
const router = express.Router();

router.post('/', authorize('admin'), userController.addUser.bind(userController));
router.get('/sync', authorize('admin'), userController.syncUser.bind(userController));
router.delete('/:id', authorize('admin'), userController.deleteUser.bind(userController));
router.put('/:id', authorize(['admin', 'customer']), userController.updateUser.bind(userController));
router.put('/:id/update-interval', authorize('admin'), userController.updateLookupFileInterval.bind(userController));
router.put('/:id/update-Endpoint', authorize('admin'), userController.updateEndpoint.bind(userController));
router.get('/:id', authorize(['admin', 'customer']), userController.getUser.bind(userController));
router.get('/', authorize(['admin', 'customer']), userController.getUsers.bind(userController));
module.exports = router;