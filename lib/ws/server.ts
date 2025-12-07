import { WebSocketServer, WebSocket } from 'ws';
import type { ProtocolMessage } from '@/lib/protocol/types';

export interface PlayerConnection {
  playerId: string;
  ws: WebSocket;
  gameId: string;
}

export class WSServer {
  private wss: WebSocketServer | null = null;
  private connections: Map<string, PlayerConnection> = new Map();
  private gameConnections: Map<string, Set<string>> = new Map(); // gameId -> Set of playerIds
  
  initialize(server: any) {
    this.wss = new WebSocketServer({ server });
    
    this.wss.on('connection', (ws: WebSocket, req: any) => {
      // Extract playerId and gameId from query params or headers
      const url = new URL(req.url || '', `http://${req.headers.host}`);
      const playerId = url.searchParams.get('playerId') || '';
      const gameId = url.searchParams.get('gameId') || '';
      
      if (!playerId || !gameId) {
        ws.close(1008, 'Missing playerId or gameId');
        return;
      }
      
      const connection: PlayerConnection = {
        playerId,
        ws,
        gameId,
      };
      
      this.connections.set(playerId, connection);
      
      // Add to game connections
      if (!this.gameConnections.has(gameId)) {
        this.gameConnections.set(gameId, new Set());
      }
      this.gameConnections.get(gameId)!.add(playerId);
      
      ws.on('message', (data: Buffer) => {
        try {
          const message: ProtocolMessage = JSON.parse(data.toString());
          this.handleMessage(playerId, message);
        } catch (error) {
          console.error('Error parsing message:', error);
          ws.send(JSON.stringify({ error: 'Invalid message format' }));
        }
      });
      
      ws.on('close', () => {
        this.connections.delete(playerId);
        const gameConnections = this.gameConnections.get(gameId);
        if (gameConnections) {
          gameConnections.delete(playerId);
          if (gameConnections.size === 0) {
            this.gameConnections.delete(gameId);
          }
        }
      });
      
      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.connections.delete(playerId);
      });
    });
  }
  
  /**
   * Broadcast message to all players in a game
   */
  broadcastToGame(gameId: string, message: ProtocolMessage): void {
    const gameConnections = this.gameConnections.get(gameId);
    if (!gameConnections) return;
    
    const messageStr = JSON.stringify(message);
    
    for (const playerId of gameConnections) {
      const connection = this.connections.get(playerId);
      if (connection && connection.ws.readyState === WebSocket.OPEN) {
        connection.ws.send(messageStr);
      }
    }
  }
  
  /**
   * Send message to a specific player
   */
  sendToPlayer(playerId: string, message: ProtocolMessage): void {
    const connection = this.connections.get(playerId);
    if (connection && connection.ws.readyState === WebSocket.OPEN) {
      connection.ws.send(JSON.stringify(message));
    }
  }
  
  /**
   * Handle incoming message
   */
  private handleMessage(playerId: string, message: ProtocolMessage): void {
    // Route message based on type
    // In a full implementation, this would call the game engine
    // For now, we'll broadcast to all players in the game
    
    const connection = this.connections.get(playerId);
    if (!connection) return;
    
    // Broadcast to all players in the game (as per protocol)
    this.broadcastToGame(connection.gameId, message);
  }
  
  /**
   * Get all players in a game
   */
  getGamePlayers(gameId: string): string[] {
    const gameConnections = this.gameConnections.get(gameId);
    return gameConnections ? Array.from(gameConnections) : [];
  }
  
  /**
   * Check if player is connected
   */
  isPlayerConnected(playerId: string): boolean {
    return this.connections.has(playerId);
  }
  
  close() {
    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
    this.connections.clear();
    this.gameConnections.clear();
  }
}

// Singleton instance
let wsServerInstance: WSServer | null = null;

export function getWSServer(): WSServer {
  if (!wsServerInstance) {
    wsServerInstance = new WSServer();
  }
  return wsServerInstance;
}

