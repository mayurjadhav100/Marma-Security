class LicenseOutputDTO {
    constructor(license) {
        this.id = license.id;
        this.licenseKey = license.LicenseKey;
        this.start = license.Start;
        this.end = license.End;
        this.deviceLimit = license.DeviceLimit;
        this.currentDeviceCount = license.CurrentDeviceCount;
        this.userId = license.UserId;
        this.userName = license.User ? license.User.UserName : null;
        this.firstName = license.User ? license.User.FirstName : null;
        this.lastName = license.User ? license.User.LastName : null;
        this.email = license.User ? license.User.Email : null;
        this.phonenumber = license.User ? license.User.PhoneNumber : null;
    }
}

module.exports = LicenseOutputDTO;