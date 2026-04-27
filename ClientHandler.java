import java.io.*;
import java.net.*;
import java.util.List;

public class ClientHandler implements Runnable {
    private Socket socket;
    private PrintWriter out;
    private BufferedReader in;
    private String clientName;

    public ClientHandler(Socket socket) {
        this.socket = socket;
    }

    @Override
    public void run() {
        try {
            in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
            out = new PrintWriter(socket.getOutputStream(), true);

            // Ask for client name and ensure it's unique
            while (true) {
                out.println("Enter your name:");
                clientName = in.readLine();
                if (clientName == null || clientName.trim().isEmpty()) {
                    clientName = "Anonymous-" + socket.getPort();
                }
                
                if (ChatServer.getClientByName(clientName) == null) {
                    break;
                } else {
                    out.println("Username '" + clientName + "' is already taken. Please choose another.");
                }
            }
            
            String joinMessage = "[SERVER] " + clientName + " has joined the chat!";
            System.out.println(joinMessage);
            ChatServer.broadcast(joinMessage, this);

            String inputLine;
            while ((inputLine = in.readLine()) != null) {
                if (inputLine.equalsIgnoreCase("/exit")) {
                    break;
                } else if (inputLine.equalsIgnoreCase("/list")) {
                    handleList();
                } else if (inputLine.startsWith("/msg ")) {
                    handlePrivateMessage(inputLine);
                } else {
                    String formattedMessage = "[" + clientName + "]: " + inputLine;
                    System.out.println(formattedMessage);
                    ChatServer.broadcast(formattedMessage, this);
                }
            }
        } catch (IOException e) {
            System.err.println("Error handling client " + clientName + ": " + e.getMessage());
        } finally {
            cleanup();
        }
    }

    public String getClientName() {
        return clientName;
    }

    public void sendMessage(String message) {
        out.println(message);
    }

    private void handleList() {
        List<String> users = ChatServer.getAllUsernames();
        out.println("[SERVER] Connected users: " + String.join(", ", users));
    }

    private void handlePrivateMessage(String input) {
        // Expected format: /msg <username> <message>
        String[] parts = input.split(" ", 3);
        if (parts.length < 3) {
            out.println("[SERVER] Usage: /msg <username> <message>");
            return;
        }

        String targetName = parts[1];
        String message = parts[2];

        ClientHandler targetClient = ChatServer.getClientByName(targetName);
        if (targetClient != null) {
            targetClient.sendMessage("[Private from " + clientName + "]: " + message);
            out.println("[Private to " + targetName + "]: " + message);
        } else {
            out.println("[SERVER] User '" + targetName + "' not found.");
        }
    }

    private void cleanup() {
        try {
            ChatServer.removeClient(this);
            String leaveMessage = "[SERVER] " + clientName + " has left the chat.";
            System.out.println(leaveMessage);
            ChatServer.broadcast(leaveMessage, this);
            
            if (socket != null) socket.close();
            if (in != null) in.close();
            if (out != null) out.close();
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
