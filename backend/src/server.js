const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const config = require('./config');
const db = require('./database');
const socketController = require('./sockets/socketController');
const authRoutes = require('./routes/authRoutes');

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: config.CORS_ORIGIN }));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', version: '1.0.0', mode: config.ENV }));
app.use('/api/auth', authRoutes);

const io = new Server(server, {
    cors: {
        origin: config.CORS_ORIGIN,
        methods: ["GET", "POST"]
    }
});

socketController(io);

async function start() {
    try {
        await db.connect();
        server.listen(config.PORT, () => {
            console.log(`Game server running on port ${config.PORT}`);
            console.log(`Environment: ${config.ENV}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

start();
