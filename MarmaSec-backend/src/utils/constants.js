// Success Messages
const SUCCESS_MESSAGES = {
    SIGN_IN_SUCCESS: 'Sign-in successful',
    SIGN_UP_SUCCESS: 'User created successfully',
    PASSWORD_CHANGED_SUCCESS: 'Password changed successfully',
    PASSWORD_VERIFIED: 'Password verified successfully',
    TOKEN_REFRESH_SUCCESS: 'Access token refreshed successfully',
    TOKEN_GENERATE_SUCCESS: 'Access token generated successfully',
    VERIFICATION_SUCCESS: 'Verification successful',
    USERS_RETRIEVED_SUCCESS: 'Users retrieved successfully',
    USER_RETRIEVED_SUCCESS: 'User retrieved successfully',
    VERIFICATION_CODE_SENT_SUCCESS: 'Verification code sent successfully',
    USER_CREATED_SUCCESS: 'User created successfully',
    USER_DELETED_SUCCESS: 'User deleted successfully',
    USER_UPDATED_SUCCESS: 'User updated successfully',
    USER_RETRIEVED_SUCCESS: 'User retrieved successfully',
    USERS_RETRIEVED_SUCCESS: 'Users retrieved successfully',

    LICENSES_RETRIEVED_SUCCESS: 'Licenses retrieved successfully',
    LICENSE_GENERATED_SUCCESS: 'License key generated successfully',
    LICENSE_REVOKED_SUCCESS: 'License revoked successfully',
    LICENSE_CREATED_SUCCESS: 'License created successfully',
    LICENSE_UPDATED_SUCCESS: 'License updated successfully',
    LICENSE_RETRIEVED_SUCCESS: 'License retrieved successfully',
    
    DNS_CREATED_SUCCESS: 'DNS record created successfully',
    DNS_RETRIEVED_SUCCESS: 'DNS record retrieved successfully',
    DNS_UPDATED_SUCCESS: 'DNS record updated successfully',
    DNS_DELETED_SUCCESS: 'DNS record deleted successfully',
    DNS_LIST_RETRIEVED_SUCCESS: 'DNS records retrieved successfully',
    DNS_ASSIGNED_SUCCESS: 'DNS assigned to user successfully',
    DNS_UNASSIGNED_SUCCESS: 'DNS unassigned from user successfully',
    DNS_BULK_ASSIGNMENT_SUCCESS: 'DNS records assigned to users successfully',
    
    Agent_CREATED_SUCCESS: 'Agent record created successfully',
    OTP_SEND_SUCCESS : 'OTP sent successfully.',
    OTP_VERIFY_SUCCESS : 'OTP verified successfully.'
};

// Error Messages
const ERROR_MESSAGES = {
    SIGN_IN_FAILED: 'Failed to sign in',
    SIGN_UP_FAILED: 'Failed to sign up',
    PASSWORD_CHANGE_FAILED: 'Failed to change password',
    PASSWORD_VERIFICATION_FAILED: 'Failed to verify password',
    TOKEN_REQUIRED: 'Authentication token is required',
    INVALID_TOKEN: 'Invalid authentication token',
    TOKEN_REFRESH_FAILED: 'Failed to refresh token',
    VERIFICATION_FAILED: 'Failed to verify code',
    VERIFICATION_CODE_SEND_FAILED: 'Failed to send verification code',
    USER_NOT_FOUND: 'User not found',
    INVALID_PASSWORD: 'Invalid password',
    INVALID_CURRENT_PASSWORD: 'Invalid current password',
    INVALID_REFRESH_TOKEN: 'Invalid refresh token',
    REFRESH_TOKEN_MISMATCH: 'Refresh token mismatch',
    USER_CREATION_FAILED: 'Failed to create user',
    USER_DELETION_FAILED: 'Failed to delete user',
    USER_UPDATE_FAILED: 'Failed to update user',
    USER_RETRIEVAL_FAILED: 'Failed to retrieve user',
    USERS_RETRIEVAL_FAILED: 'Failed to retrieve users',
    
    LICENSE_EXPIRED: 'License has expired',
    LICENSE_NOT_FOUND: 'License not found',
    LICENSE_KEY_EXISTS: 'License key already exists',
    LICENSE_CREATION_FAILED: 'Failed to create license',
    LICENSE_RETRIEVAL_FAILED: 'Failed to retrieve licenses',
    LICENSE_UPDATE_FAILED: 'Failed to update license',
    LICENSE_GENERATION_FAILED: 'Failed to generate license key',
    LICENSE_VERIFICATION_FAILED: 'Failed to verify license',
    LICENSE_REVOCATION_FAILED: 'Failed to revoke license',
    DEVICE_LIMIT_EXCEEDED: 'Device limit exceeded',

    DNS_CREATION_FAILED: 'Failed to create DNS record',
    DNS_RETRIEVAL_FAILED: 'Failed to retrieve DNS record',
    DNS_UPDATE_FAILED: 'Failed to update DNS record',
    DNS_DELETION_FAILED: 'Failed to delete DNS record',
    DNS_LIST_RETRIEVAL_FAILED: 'Failed to retrieve DNS records',
    DNS_ASSIGNMENT_FAILED: 'Failed to assign DNS to user',
    DNS_UNASSIGNMENT_FAILED: 'Failed to unassign DNS from user',
    DNS_BULK_ASSIGNMENT_FAILED: 'Failed to assign DNS records to users',
    
    Agent_CREATION_FAILED: 'Failed to create Agent record',

    UNAUTHORIZED:'Unauthorized',
    INTERNAL_SERVER_ERROR:'Internal server error',
    FORBIDDEN:'Forbidden',
    SYNC_USER_FAILED:'Sync users failed'
    
};

// Failure Messages
const FAILURE_MESSAGES = {
    NO_USERS_FOUND: 'No user found',
    NO_LICENSES_FOUND: 'No licenses found',
    USER_ALREADY_EXISTS: 'User already exists',
    INVALID_VERIFICATION_CODE: 'Invalid verification code',
    NEW_PASSWORD_SAME_AS_OLD: 'New password cannot be the same as the current password',
    USER_NOT_FOUND: 'User not found',
    NO_USERS_FOUND: 'No users found',
    NO_LICENSES_FOUND: 'No licenses found',
    NO_LICENSE_FOUND: 'No license found',
    NO_USER_CONFIGURATION_FOUND : 'No configuration found for user',
    OTP_SEND_FAILED : 'Failed to send OTP'
};

const REQUIRED_MESSAGES = {
    PHONE_NUMBER_REQUIRED : 'Phone number is required',
    OTP_REQUIRED : 'OTP is required',
}

//HTTP status code
const HTTP_STATUS_CODES = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
};

module.exports = {
    SUCCESS_MESSAGES,
    ERROR_MESSAGES,
    FAILURE_MESSAGES,
    HTTP_STATUS_CODES,
    REQUIRED_MESSAGES
};