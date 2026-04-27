const socket = io();

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const usernameInput = document.getElementById('username-input');
const joinBtn = document.getElementById('join-btn');
const loginError = document.getElementById('login-error');

const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messagesContainer = document.getElementById('messages-container');
const userListEl = document.getElementById('user-list');
const userCountEl = document.getElementById('user-count');
const myUsernameEl = document.getElementById('my-username');
const myAvatarEl = document.getElementById('my-avatar');
const logoutBtn = document.getElementById('logout-btn');

let currentUser = '';

// Login Logic
joinBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    if (username) {
        socket.emit('join', username);
    }
});

usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinBtn.click();
});

socket.on('login-success', (username) => {
    currentUser = username;
    loginScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');
    myUsernameEl.textContent = username;
    myAvatarEl.textContent = username[0].toUpperCase();
});

socket.on('history', (history) => {
    messagesContainer.innerHTML = '';
    history.forEach(data => {
        // Data from DB uses different property names for private messages
        const formattedData = {
            type: data.type,
            user: data.user,
            text: data.text,
            timestamp: new Date(data.timestamp).toLocaleTimeString(),
            from: data.user, // for private
            to: data.target   // for private
        };

        // Adjust type for private messages sent by me vs received
        if (data.type === 'private') {
            if (data.user === currentUser) {
                formattedData.type = 'private-sent';
            }
        }

        appendMessage(formattedData);
    });
    // Add a divider after history
    if (history.length > 0) {
        appendMessage({ type: 'server', text: '--- Chat History Loaded ---' });
    }
});

socket.on('error-msg', (msg) => {
    loginError.textContent = msg;
    // Also show as server message if already logged in
    if (currentUser) {
        appendMessage({ type: 'server', text: msg });
    }
});

// Chat Logic
messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = messageInput.value.trim();
    if (!msg) return;

    if (msg.startsWith('/msg ')) {
        const parts = msg.split(' ');
        if (parts.length >= 3) {
            const to = parts[1];
            const content = parts.slice(2).join(' ');
            socket.emit('private-message', { to, msg: content });
        } else {
            appendMessage({ type: 'server', text: 'Usage: /msg <username> <message>' });
        }
    } else {
        socket.emit('chat-message', msg);
    }

    messageInput.value = '';
    messageInput.focus();
});

socket.on('message', (data) => {
    appendMessage(data);
});

socket.on('user-list', (users) => {
    userListEl.innerHTML = '';
    userCountEl.textContent = users.length;
    users.forEach(user => {
        const li = document.createElement('li');
        li.className = 'user-item';
        li.innerHTML = `
            <div class="status-dot"></div>
            <span>${user}</span>
            ${user === currentUser ? '<small style="color: var(--text-dim); margin-left: auto;">(You)</small>' : ''}
        `;
        userListEl.appendChild(li);
    });
});

function appendMessage(data) {
    const div = document.createElement('div');
    div.classList.add('message');

    if (data.type === 'server') {
        div.classList.add('server');
        div.textContent = data.text;
    } else {
        const isMe = data.user === currentUser || data.type === 'private-sent';
        div.classList.add(isMe ? 'sent' : 'received');
        
        if (data.type === 'private' || data.type === 'private-sent') {
            div.classList.add('private');
        }

        let header = '';
        if (data.type === 'private') {
            header = `<span class="msg-user">Private from ${data.from}</span>`;
        } else if (data.type === 'private-sent') {
            header = `<span class="msg-user">Private to ${data.to}</span>`;
        } else if (!isMe) {
            header = `<span class="msg-user">${data.user}</span>`;
        }

        div.innerHTML = `
            ${header}
            <div class="msg-text">${data.text}</div>
            <span class="msg-time">${data.timestamp || new Date().toLocaleTimeString()}</span>
        `;
    }

    messagesContainer.appendChild(div);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

logoutBtn.addEventListener('click', () => {
    window.location.reload();
});
