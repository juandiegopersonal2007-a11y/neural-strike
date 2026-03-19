const db = require('../database');
const crypto = require('crypto');

class User {
    static async create(userData) {
        const { email, password, username } = userData;
        
        const salt = crypto.randomBytes(16).toString('hex');
        const hashedPassword = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');

        return await db.insert('users', {
            email,
            username,
            password: hashedPassword,
            salt,
            coins: 1000,
            inventory: ['weapon_pistol'],
            stats: {
                kills: 0,
                deaths: 0,
                matchesPlayed: 0
            }
        });
    }

    static async findByEmail(email) {
        return await db.findOne('users', { email });
    }

    static validatePassword(user, password) {
        const hash = crypto.pbkdf2Sync(password, user.salt, 1000, 64, 'sha512').toString('hex');
        return user.password === hash;
    }
}

module.exports = User;