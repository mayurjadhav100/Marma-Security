const express = require('express');
const AuthController = require('../controllers/authController');

const router = express.Router();
const authController = AuthController;

router.post('/signin', authController.signIn.bind(authController));
router.post('/signout', authController.signOut.bind(authController));
router.post('/signup', authController.signUp.bind(authController));
router.post('/send-verification-code', authController.sendVerificationCode.bind(authController));
router.post('/verify-verification-code', authController.verifyCode.bind(authController));
router.post('/change-password', authController.changePassword.bind(authController));
router.post('/refresh-token', authController.RefreshToken.bind(authController));
router.post('/set-password/:userId', authController.SetPassword.bind(authController));
router.post('/verify-password', authController.VerifyPassword.bind(authController));

router.post('/get-token', authController.GetToken.bind(authController));
router.post('/send-otp', authController.SendOTP.bind(authController));
router.post('/verify-otp', authController.VerifyOTP.bind(authController));

module.exports = router;