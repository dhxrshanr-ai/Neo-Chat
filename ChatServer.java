import java.io.*;
import java.net.*;
import java.util.*;

public class ChatServer {
    private static final int PORT = 12345;
    private static Set<ClientHandler> clientHandlers = Collections.synchronizedSet(new HashSet<>());

    public static void main(String[] args) {
        System.out.println("Chat Server started on port " + PORT);
        try (ServerSocket serverSocket = new ServerSocket(PORT)) {
            while (true) {
                Socket socket = serverSocket.accept();
                System.out.println("New client connected: " + socket.getInetAddress());
                
                ClientHandler clientHandler = new ClientHandler(socket);
                clientHandlers.add(clientHandler);
                new Thread(clientHandler).start();
            }
        } catch (IOException e) {
            System.err.println("Server error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Broadcasts a message to all connected clients except the sender.
     */
    public static void broadcast(String message, ClientHandler sender) {
        synchronized (clientHandlers) {
            for (ClientHandler client : clientHandlers) {
                if (client != sender) {
                    client.sendMessage(message);
                }
            }
        }
    }

    /**
     * Finds a client handler by username.
     */
    public static ClientHandler getClientByName(String name) {
        synchronized (clientHandlers) {
            for (ClientHandler client : clientHandlers) {
                if (client.getClientName().equalsIgnoreCase(name)) {
                    return client;
                }
            }
        }
        return null;
    }

    /**
     * Gets a list of all connected usernames.
     */
    public static List<String> getAllUsernames() {
        List<String> names = new ArrayList<>();
        synchronized (clientHandlers) {
            for (ClientHandler client : clientHandlers) {
                names.add(client.getClientName());
            }
        }
        return names;
    }

    /**
     * Removes a client handler when a client disconnects.
     */
    public static void removeClient(ClientHandler clientHandler) {
        clientHandlers.remove(clientHandler);
        System.out.println("Client disconnected: " + clientHandler.getClientName() + ". Total clients: " + clientHandlers.size());
    }
}
