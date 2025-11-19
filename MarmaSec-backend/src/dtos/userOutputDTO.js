class UserOutputDTO {
    constructor(user) {
        this.id = user.id;
        this.userId = user.UserId;
        this.userName = user.UserName;
        this.email = user.Email;
        this.firstName = user.FirstName;
        this.lastName = user.LastName;
        this.phonenumber = user.PhoneNumber;
        // this.roleId = user.RoleId;
        // this.roleName = user.Role ? user.Role.RoleName : null;
        this.licenses = user.Licenses ? user.Licenses.map(license => ({
            id: license.id,
            licenseKey: license.LicenseKey,
            start: license.Start,
            end: license.End,
            deviceLimit: license.DeviceLimit,
            currentDeviceCount: license.CurrentDeviceCount,
        })) : [];
        this.dns = user.DNs ? user.DNs.map(dns => ({
            id: dns.id,
            name: dns.DNS
        })) : [];
        this.Configuration = user.UserConfiguration ? user.UserConfiguration.LookupFileInterval : null;
        this.Endpoint = user.UserConfiguration ? user.UserConfiguration.Endpoint : null;
    }
}

module.exports = UserOutputDTO;