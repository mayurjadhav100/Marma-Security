class UserSignupDTO {
    constructor({ UserId, UserName, Email, Password,PhoneNumber ,PasswordHash = null }) {
        this.UserId = UserId;
        this.UserName = UserName;
        this.Email = Email;
        this.Password = Password;
        this.PhoneNumber = PhoneNumber;
        this.PasswordHash = PasswordHash;
    }

    static validate(data) {
        if (!data.Email || !data.Password) {
            throw new Error('Invalid input data');
        }
    }
}

module.exports = UserSignupDTO;