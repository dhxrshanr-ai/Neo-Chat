const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const os = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

let db;

// Initialize Database
(async () => {
    db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT,
            user TEXT,
            text TEXT,
            target TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
})();

const users = new Map();

io.on('connection', (socket) => {
    socket.on('join', async (username) => {
        const isTaken = Array.from(users.values()).some(name => name.toLowerCase() === username.toLowerCase());
        if (isTaken) {
            socket.emit('error-msg', `Username "${username}" is already taken.`);
            return;
        }

        users.set(socket.id, username);
        socket.username = username;
        
        // Send chat history (last 50 messages)
        const history = await db.all('SELECT * FROM messages WHERE target IS NULL OR target = ? OR user = ? ORDER BY timestamp ASC LIMIT 50', [username, username]);
        socket.emit('history', history);

        io.emit('message', {
            type: 'server',
            text: `${username} joined the chat!`,
            timestamp: new Date().toLocaleTimeString()
        });

        io.emit('user-list', Array.from(users.values()));
        socket.emit('login-success', username);
    });

    socket.on('chat-message', async (msg) => {
        if (!socket.username) return;

        const messageData = {
            type: 'user',
            user: socket.username,
            text: msg,
            timestamp: new Date().toLocaleTimeString()
        };

        // Save to DB
        await db.run('INSERT INTO messages (type, user, text) VALUES (?, ?, ?)', ['user', socket.username, msg]);
        
        io.emit('message', messageData);
    });

    socket.on('private-message', async ({ to, msg }) => {
        if (!socket.username) return;

        const targetSocketId = Array.from(users.entries()).find(([id, name]) => name === to)?.[0];

        // Save to DB
        await db.run('INSERT INTO messages (type, user, text, target) VALUES (?, ?, ?, ?)', ['private', socket.username, msg, to]);

        if (targetSocketId) {
            io.to(targetSocketId).emit('message', {
                type: 'private',
                from: socket.username,
                text: msg,
                timestamp: new Date().toLocaleTimeString()
            });
        }
        
        socket.emit('message', {
            type: 'private-sent',
            to: to,
            text: msg,
            timestamp: new Date().toLocaleTimeString()
        });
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
    });
});

// Helper to get local IP
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (let iface in interfaces) {
        for (let alias of interfaces[iface]) {
            if (alias.family === 'IPv4' && !alias.internal) {
                return alias.address;
            }
        }
    }
    return 'localhost';
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    const ip = getLocalIP();
    console.log(`\x1b[36m%s\x1b[0m`, `-----------------------------------------`);
    console.log(`\x1b[32m%s\x1b[0m`, `  Neo Chat Server is LIVE!`);
    console.log(`  Local:   http://localhost:${PORT}`);
    console.log(`  Network: http://${ip}:${PORT}`);
    console.log(`\x1b[36m%s\x1b[0m`, `-----------------------------------------`);
});
