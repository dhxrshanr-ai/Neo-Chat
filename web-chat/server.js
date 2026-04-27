const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
    }
});

app.use(express.static(path.join(__dirname, 'public')));

// Store active users: { socketId: username }
const users = new Map();

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('join', (username) => {
        // Check if username is taken
        const isTaken = Array.from(users.values()).some(name => name.toLowerCase() === username.toLowerCase());
        
        if (isTaken) {
            socket.emit('error-msg', `Username "${username}" is already taken.`);
            return;
        }

        users.set(socket.id, username);
        socket.username = username;
        
        // Broadcast join message
        io.emit('message', {
            type: 'server',
            text: `${username} joined the chat!`,
            timestamp: new Date().toLocaleTimeString()
        });

        // Update user list for everyone
        io.emit('user-list', Array.from(users.values()));
        socket.emit('login-success', username);
    });

    socket.on('chat-message', (msg) => {
        if (!socket.username) return;

        io.emit('message', {
            type: 'user',
            user: socket.username,
            text: msg,
            timestamp: new Date().toLocaleTimeString()
        });
    });

    socket.on('private-message', ({ to, msg }) => {
        if (!socket.username) return;

        const targetSocketId = Array.from(users.entries())
            .find(([id, name]) => name === to)?.[0];

        if (targetSocketId) {
            io.to(targetSocketId).emit('message', {
                type: 'private',
                from: socket.username,
                text: msg,
                timestamp: new Date().toLocaleTimeString()
            });
            socket.emit('message', {
                type: 'private-sent',
                to: to,
                text: msg,
                timestamp: new Date().toLocaleTimeString()
            });
        } else {
            socket.emit('error-msg', `User "${to}" not found.`);
        }
    });

    socket.on('disconnect', () => {
        if (socket.username) {
            io.emit('message', {
                type: 'server',
                text: `${socket.username} left the chat.`,
                timestamp: new Date().toLocaleTimeString()
            });
            users.delete(socket.id);
            io.emit('user-list', Array.from(users.values()));
        }
        console.log('User disconnected');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
