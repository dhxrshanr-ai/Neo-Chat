# Multithreaded Chat Application

A robust, real-time Java chat application using Socket programming and Multithreading. It supports both Command-Line (CLI) and Graphical User Interface (GUI) clients.

## 🚀 Features
- **Multithreading:** Handles multiple simultaneous client connections.
- **Broadcast System:** Messages sent by one client are visible to everyone.
- **Private Messaging:** Send direct messages using `/msg <username> <message>`.
- **Active User List:** View online users with the `/list` command.
- **Unique Usernames:** Prevents duplicate names for accurate messaging.
- **Dual Interface:** Choose between a sleek Swing-based GUI or a standard Console interface.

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
