const jwt = require('jsonwebtoken');
const config = require('../config');
const db = require('../database');

module.exports = (io) => {
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) return next(new Error("Authentication error"));
        
        try {
            const decoded = jwt.verify(token, config.JWT_SECRET);
            socket.user = decoded;
            next();
        } catch (err) {
            next(new Error("Authentication error"));
        }
    });

    const rooms = new Map();

    io.on('connection', (socket) => {
        console.log(`Client Connected: ${socket.user.email} (${socket.id})`);

        socket.on('join_game', async (data) => {
            const roomId = data.map || 'urban';
            socket.join(roomId);
            
            const userProfile = await db.findOne('users', { email: socket.user.email });
            const username = userProfile?.username || data?.username || socket.user.email.split('@')[0];

            if (!rooms.has(roomId)) rooms.set(roomId, new Map());
            const roomPlayers = rooms.get(roomId);

            const playerData = { 
                id: socket.id, 
                username,
                skin: data?.skin || 'soldier_1',
                hp: 100,
                x: 0, 
                y: 10, 
                z: 0
            };

            roomPlayers.set(socket.id, playerData);

            socket.emit('current_players', Array.from(roomPlayers.values()));
            socket.to(roomId).emit('player_joined', playerData);
        });

        socket.on('player_input', (input) => {
            const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
            if (!roomId || !rooms.has(roomId)) return;

            const player = rooms.get(roomId).get(socket.id);
            if (player) {
                Object.assign(player, input);
                socket.to(roomId).emit('player_moved', player);
            }
        });

        socket.on('shoot', (data) => {
            const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
            if (!roomId) return;

            socket.to(roomId).emit('player_shoot', { id: socket.id, ...data });
        });

        socket.on('player_hit', (data) => {
            const roomId = Array.from(socket.rooms).find(r => r !== socket.id);
            if (!roomId) return;

            io.to(data.targetId).emit('player_hit', { 
                shooterId: socket.id, 
                damage: data.damage 
            });
        });

        socket.on('disconnect', () => {
            console.log(`Disconnected: ${socket.user.email}`);
            rooms.forEach((players, roomId) => {
                if (players.has(socket.id)) {
                    players.delete(socket.id);
                    io.to(roomId).emit('player_left', socket.id);
                }
            });
        });
    });
};
