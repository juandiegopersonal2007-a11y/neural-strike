const User = require('../models/User');
const jwt = require('jsonwebtoken');
const config = require('../config');

class AuthService {
    async register(data) {
        const existing = await User.findByEmail(data.email);
        if (existing) {
            throw new Error('User already exists');
        }
        const user = await User.create(data);
        const token = this.generateToken(user);
        return { user: this.sanitize(user), token };
    }

    async login(email, password) {
        const user = await User.findByEmail(email);
        if (!user || !User.validatePassword(user, password)) {
            throw new Error('Invalid credentials');
        }
        const token = this.generateToken(user);
        return { user: this.sanitize(user), token };
    }

    generateToken(user) {
        return jwt.sign({ id: user._id, email: user.email }, config.JWT_SECRET, { expiresIn: '7d' });
    }

    sanitize(user) {
        const { password, salt, ...cleanUser } = user;
        return cleanUser;
    }
}

module.exports = new AuthService();