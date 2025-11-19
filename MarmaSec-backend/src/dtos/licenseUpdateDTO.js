class LicenseUpdateDTO {
    constructor({ endTime, userLimit }) {
        this.End = new Date(endTime);
        this.DeviceLimit = userLimit;
    }

    static validate(data) {
        if (!data.endTime || !data.userLimit) {
            throw new Error('Invalid input data');
        }

        if (isNaN(new Date(data.endTime))) {
            throw new Error('Invalid date format');
        }
    }
}

module.exports = LicenseUpdateDTO;
