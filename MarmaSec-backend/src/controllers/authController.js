const UserService = require('../services/userService');
const { successResponse, errorResponse, failureResponse } = require('../utils/response');
const { generateToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwtUtil');
const UserSignupDTO = require('../dtos/userSignUpDTO');
const LicenseService = require('../services/licenseService');
const SignInOutputDTO = require('../dtos/signInOutputDTO');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { SUCCESS_MESSAGES, ERROR_MESSAGES, FAILURE_MESSAGES, HTTP_STATUS_CODES, REQUIRED_MESSAGES } = require('../utils/constants');
const axios = require('axios');
const jwt = require('jsonwebtoken');

class AuthController {
    constructor(userService, licenseService) {
        this.userService = userService;
        this.licenseService = licenseService
        this.verificationCodes = {};
    }

    async signIn(req, res) {
        try {
            const { Email, Password } = req.body;

            // Validate user email
            const user = await this.userService.getUserByEmail(Email);
            if (!user) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND));
            }

            // Compare passwords
            const isMatch = await bcrypt.compare(Password, user.PasswordHash);
            if (!isMatch) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.INVALID_PASSWORD, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.INVALID_PASSWORD));
            }

            // Generate token
            const token = generateToken(user);
            const refreshToken = generateRefreshToken(user);
            user.Token = token;
            user.RefreshToken = refreshToken;
            await user.save();
            const outputDTO = new SignInOutputDTO(user, token, refreshToken);

            // Respond with success
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(outputDTO, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.SIGN_IN_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.SIGN_IN_FAILED));
        }
    }

    async signOut(req, res) {
        // Logic for user sign-out
        // Invalidate user session or token
        // Respond with success
    }

    async sendVerificationCode(req, res) {
        try {
            const { Email } = req.body;

            // Generate a 6-digit verification code
            const verificationCode = crypto.randomInt(100000, 999999).toString();
            this.verificationCodes[Email] = verificationCode;

            // Respond with success
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(verificationCode, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.VERIFICATION_CODE_SENT_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.VERIFICATION_CODE_SEND_FAILED));
        }
    }

    async verifyCode(req, res) {
        try {
            const { Email, Code } = req.body;

            // Check if the verification code matches the stored code
            if (this.verificationCodes[Email] && this.verificationCodes[Email] === Code) {
                // Verification successful
                delete this.verificationCodes[Email]; // Remove the code after successful verification
                res.status(HTTP_STATUS_CODES.OK).json(successResponse(SUCCESS_MESSAGES.VERIFICATION_SUCCESS, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.VERIFICATION_SUCCESS));
            } else {
                // Verification failed
                res.status(HTTP_STATUS_CODES.OK).json(errorResponse(FAILURE_MESSAGES.INVALID_VERIFICATION_CODE, HTTP_STATUS_CODES.BAD_REQUEST, FAILURE_MESSAGES.INVALID_VERIFICATION_CODE));
            }
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.VERIFICATION_FAILED));
        }
    }

    async signUp(req, res) {
        try {
            // Validate and create DTO
            UserSignupDTO.validate(req.body);
            const userSignupData = new UserSignupDTO(req.body);

            // Retrieve the role
            const role = await this.userService.getRoleByName('admin');
            const userData = {
                UserId: userSignupData.UserId,
                Email: userSignupData.Email,
                PhoneNumbeer: userSignupData.PhoneNumber,
                RoleId: role.id
            };
            const existingUser = await this.userService.getUserByEmail(userSignupData.Email);
            if (existingUser) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(FAILURE_MESSAGES.USER_ALREADY_EXISTS, HTTP_STATUS_CODES.BAD_REQUEST, FAILURE_MESSAGES.USER_ALREADY_EXISTS));
            }

            bcrypt.hash(userSignupData.Password, 12, async (err, hash) => {
                if (hash) {
                    userData.PasswordHash = hash;

                    // Create a new user
                    const user = await this.userService.addUser(userData);

                    const outputDTO = new SignInOutputDTO(user, "", "");
                    // Respond with success
                    res.status(HTTP_STATUS_CODES.OK).json(successResponse(outputDTO, HTTP_STATUS_CODES.CREATED, SUCCESS_MESSAGES.SIGN_UP_SUCCESS));
                }

                if (err) {
                    res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.SIGN_UP_FAILED));
                }
            });
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.SIGN_UP_FAILED));
        }
    }

    async changePassword(req, res) {
        try {
            const { Email, CurrentPassword, NewPassword } = req.body;

            // Validate user email
            const user = await this.userService.getUserByEmail(Email);
            if (!user) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND));
            }

            // Compare current password
            const isMatch = await bcrypt.compare(CurrentPassword, user.PasswordHash);
            if (!isMatch) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.INVALID_CURRENT_PASSWORD, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.INVALID_CURRENT_PASSWORD));
            }

            // Check if the new password is the same as the current password
            const isSamePassword = await bcrypt.compare(NewPassword, user.PasswordHash);
            if (isSamePassword) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(FAILURE_MESSAGES.NEW_PASSWORD_SAME_AS_OLD, HTTP_STATUS_CODES.BAD_REQUEST, FAILURE_MESSAGES.NEW_PASSWORD_SAME_AS_OLD));
            }

            // Hash the new password
            const newPasswordHash = await bcrypt.hash(NewPassword, 12);

            // Update the user's password
            user.PasswordHash = newPasswordHash;
            await user.save();

            // Respond with success
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(SUCCESS_MESSAGES.PASSWORD_CHANGED_SUCCESS, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.PASSWORD_CHANGED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.PASSWORD_CHANGE_FAILED));
        }
    }

    async RefreshToken(req, res) {
        try {
            const { accessToken, refreshToken } = req.body;

            // Verify the refresh token
            const decoded = verifyRefreshToken(refreshToken);
            if (!decoded) {
                return res.status(HTTP_STATUS_CODES.UNAUTHORIZED).json(errorResponse(ERROR_MESSAGES.INVALID_REFRESH_TOKEN, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.INVALID_REFRESH_TOKEN));
            }

            // Find the user by ID
            const user = await this.userService.getUser(decoded.id);
            if (!user) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND));
            }

            // Check if the refresh token matches the one stored for the user
            if (user.RefreshToken !== refreshToken) {
                return res.status(HTTP_STATUS_CODES.UNAUTHORIZED).json(errorResponse(ERROR_MESSAGES.REFRESH_TOKEN_MISMATCH, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.REFRESH_TOKEN_MISMATCH));
            }

            // Generate a new access token
            const newAccessToken = generateToken(user);

            user.Token = newAccessToken;
            await user.save();

            // Respond with the new access token
            res.status(HTTP_STATUS_CODES.OK).json(successResponse({ accessToken: newAccessToken, refreshToken: user.RefreshToken }, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.TOKEN_REFRESH_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.TOKEN_REFRESH_FAILED));
        }
    }

    async SetPassword(req, res) {
        try {
            const { userId } = req.params;
            const { NewPassword } = req.body;

            // Validate user email
            const user = await this.userService.getUser(userId);
            if (!user) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND));
            }

            // Hash the new password
            const newPasswordHash = await bcrypt.hash(NewPassword, 12);

            // Update the user's password
            user.PasswordHash = newPasswordHash;
            await user.save();

            // Respond with success
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(SUCCESS_MESSAGES.PASSWORD_CHANGED_SUCCESS, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.PASSWORD_CHANGED_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.PASSWORD_CHANGE_FAILED));
        }
    }

    async VerifyPassword(req, res) {
        try {
            const { password } = req.body;
            
            // Get token from auth header
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.TOKEN_REQUIRED, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.TOKEN_REQUIRED));
            }

            const token = authHeader.split(' ')[1];
            
            // Verify token and get user email
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            if (!decoded || !decoded.email) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.INVALID_TOKEN, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.INVALID_TOKEN));
            }

            // Get user by email
            const user = await this.userService.getUserByEmail(decoded.email);
            if (!user) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS_CODES.NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND));
            }

            // Compare passwords
            const isMatch = await bcrypt.compare(password, user.PasswordHash);
            if (!isMatch) {
                return res.status(HTTP_STATUS_CODES.OK).json(errorResponse(ERROR_MESSAGES.INVALID_PASSWORD, HTTP_STATUS_CODES.UNAUTHORIZED, ERROR_MESSAGES.INVALID_PASSWORD));
            }

            // Respond with success
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(SUCCESS_MESSAGES.PASSWORD_VERIFIED, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.PASSWORD_VERIFIED));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(error.message, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, ERROR_MESSAGES.PASSWORD_VERIFICATION_FAILED));
        }
    }

    async GetToken(req, res) {
        const { licensekey } = req.body;
        let license = await this.licenseService.getLicenseByLicenseKey(licensekey);
        if (!license) {
            return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(FAILURE_MESSAGES.NO_LICENSES_FOUND, HTTP_STATUS_CODES.NOT_FOUND, FAILURE_MESSAGES.NO_LICENSES_FOUND));
        }
        const token = generateToken(license.User);
        res.status(HTTP_STATUS_CODES.OK).json(successResponse(token, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.TOKEN_GENERATE_SUCCESS));
    }

    async SendOTP(req, res) {
        const { phoneNumber } = req.body;

        if (!phoneNumber) {
            return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(null, HTTP_STATUS_CODES.BAD_REQUEST, REQUIRED_MESSAGES.PHONE_NUMBER_REQUIRED));
        }

        try {
            const response = await axios.post(`${process.env.BASE_URL}/v1/auth/send-otp`, {
                phoneNumber
            });
            res.status(HTTP_STATUS_CODES.OK).json(successResponse(null, HTTP_STATUS_CODES.CREATED, response.data));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(null, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, error.response.data.message ?? error.message));
        }
    }
    async VerifyOTP(req, res) {
        const { phoneNumber, otp } = req.body;

        // { error: 'Phone number and OTP are required' }
        if (!phoneNumber) {
            return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(null, HTTP_STATUS_CODES.BAD_REQUEST, REQUIRED_MESSAGES.PHONE_NUMBER_REQUIRED));
        }
        if (!otp) {
            return res.status(HTTP_STATUS_CODES.OK).json(failureResponse(null, HTTP_STATUS_CODES.BAD_REQUEST, REQUIRED_MESSAGES.OTP_REQUIRED));
        }

        try {
            const response = await axios.post(`${process.env.BASE_URL}/v1/auth/verify-otp`, {
                phoneNumber,
                otp
            });

            res.status(HTTP_STATUS_CODES.OK).json(successResponse(response.data, HTTP_STATUS_CODES.OK, SUCCESS_MESSAGES.OTP_VERIFY_SUCCESS));
        } catch (error) {
            res.status(HTTP_STATUS_CODES.OK).json(errorResponse(null, HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR, error.response.data.message ?? error.message));
        }
    }
}

module.exports = new AuthController(new UserService(), new LicenseService());