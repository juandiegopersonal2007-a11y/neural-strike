const fs = require('fs').promises;
const path = require('path');
const config = require('./config');

class DatabaseService {
    constructor() {
        this.dbPath = path.resolve(config.DB_PATH);
        this.data = {
            users: [],
            matches: []
        };
        this.initialized = false;
    }

    async connect() {
        try {
            await fs.mkdir(path.dirname(this.dbPath), { recursive: true });
            
            try {
                const content = await fs.readFile(this.dbPath, 'utf-8');
                this.data = JSON.parse(content);
            } catch (err) {
                await this.save();
            }
            
            this.initialized = true;
            console.log('Database Connected');
        } catch (error) {
            console.error('Database Connection Failed:', error);
            process.exit(1);
        }
    }

    async save() {
        await fs.writeFile(this.dbPath, JSON.stringify(this.data, null, 2));
    }

    async findOne(collection, query) {
        if (!this.data[collection]) return null;
        return this.data[collection].find(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });
    }

    async insert(collection, item) {
        if (!this.data[collection]) this.data[collection] = [];
        const newItem = { _id: Date.now().toString(), createdAt: new Date(), ...item };
        this.data[collection].push(newItem);
        await this.save();
        return newItem;
    }

    async update(collection, query, updates) {
        const index = this.data[collection].findIndex(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });

        if (index !== -1) {
            this.data[collection][index] = { ...this.data[collection][index], ...updates };
            await this.save();
            return this.data[collection][index];
        }
        return null;
    }
}

module.exports = new DatabaseService();
