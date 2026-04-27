# Neo Chat

A robust, real-time communication platform built with Node.js and Java. This project features a high-performance backend and a premium, modern web interface.

## 🚀 Features
- **Modern Web Interface:** A sleek, glassmorphic Light Mode design optimized for office environments.
- **Advanced Glassmorphism:** Real-time backdrop-blur effects on containers and buttons for a premium feel.
- **SQLite Persistence:** All messages are saved permanently, ensuring no data loss on server restarts.
- **Multithreading:** Handles multiple simultaneous client connections efficiently.
- **Broadcast System:** Real-time message distribution across all connected users.
- **Private Messaging:** Secure direct messages using `/msg <username> <message>`.
- **Active User List:** Real-time visibility of online teammates.
- **Network Discovery:** Automatically displays your local IP so colleagues can join from the same network.

## 🎯 Purpose
The primary goal of this application is to demonstrate real-time network communication and concurrency in Java. It covers:
1. **TCP/IP Sockets:** Establishing persistent connections.
2. **Threads:** Managing individual client life-cycles without blocking the main process.
3. **Event-Driven UI:** Implementing a responsive interface using Java Swing.

## 🛠️ Use Cases
- **Educational Tool:** A foundational project for learning networking and distributed systems.
- **LAN Chat:** Secure, local-network-only communication for homes or small offices.
- **Gaming Lobbies:** The architectural basis for multiplayer game chat rooms.
- **IoT Monitoring:** Centralized server for broadcasting alerts from multiple devices.

## 🏃 How to Run

### 1. Compile all files
Ensure you have the JDK installed, then run:
```bash
javac ChatServer.java ClientHandler.java ChatClient.java ChatClientGUI.java
```

### 2. Start the Server
```bash
java ChatServer
```

### 3. Connect Clients
You can connect using either the GUI (recommended) or the Console:
- **For GUI:** `java ChatClientGUI`
- **For Console:** `java ChatClient`

## ⌨️ Commands
- `/list` : Shows all connected users.
- `/msg <username> <message>` : Sends a private message.
- `/exit` : Disconnects from the server.
