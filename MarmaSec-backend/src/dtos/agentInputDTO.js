class AgentInputDTO {
    constructor({ userId, licensekey, cpuid }) {
        this.UserId = userId;
        this.CpuId = cpuid;
        this.LicenseKey = licensekey
    }

    static validate(data) {
        if (!data.cpuid) {
            throw new Error('Invalid cpuId');
        }

        if (!data.licensekey) {
            throw new Error('Invalid licenseKey');
        }
    }
}

module.exports = AgentInputDTO;
