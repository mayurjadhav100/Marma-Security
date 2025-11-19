class SignInOutputDTO {
    constructor(user, token, refreshToken) {
        this.userId = user.id;
        this.userName = user.UserName;
        this.email = user.Email;
        this.firstName = user.FirstName;
        this.lastName = user.LastName;
        this.roleId = user.RoleId;
        this.roleName = user.Role ? user.Role.RoleName : null;
        this.token = token;
        this.refreshToken = refreshToken;
    }
}

module.exports = SignInOutputDTO;