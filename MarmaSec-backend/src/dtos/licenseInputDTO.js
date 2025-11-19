class LicenseInputDTO {
    constructor({ licenseKey, startTime, endTime, userLimit,currentDeviceCount,userList }) {
        this.LicenseKey = licenseKey;
        this.Start = new Date(startTime);
        this.End = new Date(endTime);
        this.DeviceLimit = userLimit;
        this.CurrentDeviceCount = currentDeviceCount;
        this.UserList = userList;
    }

    static validate(data) {
        if (!data.licenseKey || !data.startTime || !data.endTime || !data.userLimit) {
            throw new Error('Invalid input data');
        }

        if (isNaN(new Date(data.startTime)) || isNaN(new Date(data.endTime))) {
            throw new Error('Invalid date format');
        }
    }
}

module.exports = LicenseInputDTO;
