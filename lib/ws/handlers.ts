import type { ProtocolMessage } from '@/lib/protocol/types';
import { GameEngine } from '@/lib/game/engine';
import { getWSServer } from './server';

const gameEngines: Map<string, GameEngine> = new Map();

/**
 * Get or create game engine for a game
 */
function getGameEngine(gameId: string): GameEngine {
  if (!gameEngines.has(gameId)) {
    gameEngines.set(gameId, new GameEngine(gameId));
  }
  return gameEngines.get(gameId)!;
}

/**
 * Handle incoming protocol message
 */
export async function handleProtocolMessage(
  playerId: string,
  message: ProtocolMessage
): Promise<void> {
  try {
    const engine = getGameEngine(message.gameId);
    await engine.handleMessage(message);
    
    // Broadcast to all players in the game (as per protocol)
    const wsServer = getWSServer();
    wsServer.broadcastToGame(message.gameId, message);
  } catch (error) {
    console.error('Error handling protocol message:', error);
    // Send error back to player
    const wsServer = getWSServer();
    wsServer.sendToPlayer(playerId, {
      type: 'process-e', // Use a generic type for errors
      step: 'bet-action',
      gameId: message.gameId,
      playerId: 'system',
      timestamp: Date.now(),
      data: {
        action: 'error',
        playerId,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    } as any);
  }
}

/**
 * Clean up game engine when game ends
 */
export function cleanupGame(gameId: string): void {
  gameEngines.delete(gameId);
}

