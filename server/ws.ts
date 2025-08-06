import { Server as HttpServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { IStorage } from "./storage";
import { WSEventType, WSMessage, WSMessagePayload, WSErrorPayload } from "@shared/schema";

interface ExtendedWebSocket extends WebSocket {
  userId?: number;
  isAlive?: boolean;
  requestCount?: number;
  lastRequestTime?: number;
  timeoutHandles?: Set<NodeJS.Timeout>;
}

export function setupWebSocket(httpServer: HttpServer, storage: IStorage) {
  // Create WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: "/api/ws" });
  
  // Store connected clients by user ID
  const connectedClients = new Map<number, ExtendedWebSocket>();
  
  // Handle WebSocket connection
  wss.on("connection", (ws: ExtendedWebSocket) => {
    console.log("WebSocket client connected");
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Инициализация состояния с защитой от cascade
    ws.isAlive = true;
    ws.requestCount = 0;
    ws.lastRequestTime = Date.now();
    ws.timeoutHandles = new Set();
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Handle messages with rate limiting и cascade protection
    ws.on("message", async (data: WebSocket.Data) => {
      try {
        // Rate limiting для предотвращения cascade эффектов
        const now = Date.now();
        if (!ws.requestCount) ws.requestCount = 0;
        if (!ws.lastRequestTime) ws.lastRequestTime = now;
        
        // Сброс счетчика каждую минуту
        if (now - ws.lastRequestTime > 60000) {
          ws.requestCount = 0;
          ws.lastRequestTime = now;
        }
        
        ws.requestCount++;
        
        // Ограничение: максимум 60 запросов в минуту
        if (ws.requestCount > 60) {
          sendError(ws, "Rate limit exceeded");
          return;
        }
        
        // Parse message
        const message: WSMessage = JSON.parse(data.toString());
        
        // Process message based on type
        switch (message.type) {
          case WSEventType.AUTH:
            await handleAuthentication(ws, message.payload, storage, connectedClients);
            break;
            
          case WSEventType.MESSAGE:
            await handleMessage(ws, message.payload, storage, connectedClients);
            break;
            
          default:
            sendError(ws, `Unknown message type: ${message.type}`);
        }
      } catch (error) {
        console.error("Error processing WebSocket message:", error);
        sendError(ws, "Failed to process message");
      }
    });
    
    // Handle ping/pong for connection health check
    ws.on("pong", () => {
      ws.isAlive = true;
    });
    
    // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Handle client disconnect с очисткой timeouts
    ws.on("close", async () => {
      try {
        // Очищаем все активные таймауты
        if (ws.timeoutHandles) {
          for (const handle of ws.timeoutHandles) {
            clearTimeout(handle);
          }
          ws.timeoutHandles.clear();
        }

        if (ws.userId) {
          // Remove from connected clients
          connectedClients.delete(ws.userId);
          
          // Update user online status
          await storage.setUserOnlineStatus(ws.userId, false);
          
          // Notify other clients
          broadcastUserStatus(ws.userId, false, connectedClients);
          
          console.log(`User ${ws.userId} disconnected`);
        }
      } catch (error) {
        console.error("Error handling WebSocket disconnect:", error);
      }
    });
  });
  
  // Set up interval to check for stale connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws: ExtendedWebSocket) => {
      if (ws.isAlive === false) {
        return ws.terminate();
      }
      
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);
  
  // Clean up interval when server closes
  wss.on("close", () => {
    clearInterval(interval);
  });
  
  // Log when server is ready
  console.log("WebSocket server initialized");
}

// Handler for authentication messages
async function handleAuthentication(
  ws: ExtendedWebSocket,
  payload: any,
  storage: IStorage,
  connectedClients: Map<number, ExtendedWebSocket>
) {
  try {
    // Validate token
    const { token } = payload;
    
    if (!token) {
      return sendError(ws, "No token provided");
    }
    
    // Get user from token
    const user = await storage.getUserByToken(token);
    
    if (!user) {
      return sendError(ws, "Invalid token");
    }
    
    // Set WebSocket user ID
    ws.userId = user.id;
    
    // Store connection
    connectedClients.set(user.id, ws);
    
    // Update user online status
    await storage.setUserOnlineStatus(user.id, true);
    
    // Notify other clients that user is online
    broadcastUserStatus(user.id, true, connectedClients);
    
    // Send confirmation to client
    ws.send(JSON.stringify({
      type: WSEventType.AUTH,
      payload: {
        success: true,
        userId: user.id,
        username: user.username
      }
    }));
    
    console.log(`User ${user.id} (${user.username}) authenticated via WebSocket`);
  } catch (error) {
    console.error("Authentication error:", error);
    sendError(ws, "Authentication failed");
  }
}

// Handler for message messages
async function handleMessage(
  ws: ExtendedWebSocket,
  payload: WSMessagePayload,
  storage: IStorage,
  connectedClients: Map<number, ExtendedWebSocket>
) {
  try {
    if (!ws.userId) {
      return sendError(ws, "Not authenticated");
    }
    
    const { text, receiverId } = payload;
    
    if (!text || !receiverId) {
      return sendError(ws, "Invalid message data");
    }
    
    // Create message in storage
    const message = await storage.createMessage({
      senderId: ws.userId,
      receiverId,
      text
    });
    
    // Get sender details
    const sender = await storage.getUser(ws.userId);
    
    if (!sender) {
      return sendError(ws, "Sender not found");
    }
    
    // Format message for client
    const formattedMessage = {
      ...message,
      sender: {
        ...sender,
        initials: sender.username
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .substring(0, 2)
      },
      time: new Date(message.timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
    
    // Send message to recipient if they're connected
    const recipientWs = connectedClients.get(receiverId);
    
    if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
      recipientWs.send(JSON.stringify({
        type: WSEventType.MESSAGE,
        payload: formattedMessage
      }));
      
      // Update message status to delivered
      // In a real app, we'd update the message status in storage too
    }
  } catch (error) {
    console.error("Message handling error:", error);
    sendError(ws, "Failed to send message");
  }
}

// Helper to send error messages
function sendError(ws: WebSocket, message: string) {
  const payload: WSErrorPayload = { message };
  
  ws.send(JSON.stringify({
    type: WSEventType.ERROR,
    payload
  }));
}

// Helper to broadcast user status changes
function broadcastUserStatus(
  userId: number,
  isOnline: boolean,
  connectedClients: Map<number, ExtendedWebSocket>
) {
  // Broadcast to all connected clients except the user
  connectedClients.forEach((clientWs, clientId) => {
    if (clientId !== userId && clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({
        type: isOnline ? WSEventType.USER_CONNECTED : WSEventType.USER_DISCONNECTED,
        payload: { userId }
      }));
    }
  });
}
