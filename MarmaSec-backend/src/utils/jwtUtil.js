const jwt = require('jsonwebtoken');

const generateToken = (user) => {
    const payload = {
        id: user.id,
        email: user.Email
    };

    const options = {
        expiresIn: '1h'
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, options);
    return token;
};
const generateRefreshToken = (user) => {
    const payload = {
        id: user.id,
        email: user.Email
    };

    const options = {
        expiresIn: '6h'
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, options);
    return token;
};

function verifyRefreshToken(token) {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
}

module.exports = {
    generateToken,
    generateRefreshToken,
    verifyRefreshToken
};