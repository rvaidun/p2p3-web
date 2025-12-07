import type { ProtocolMessage, GameState, Player } from '@/types';
import { useGameStore } from './state';
import * as ProcessA from '@/lib/protocol/process-a';
import * as ProcessB from '@/lib/protocol/process-b';
import * as ProcessC from '@/lib/protocol/process-c';
import * as ProcessD from '@/lib/protocol/process-d';
import * as ProcessE from '@/lib/protocol/process-e';
import * as ProcessF from '@/lib/protocol/process-f';
import * as ProcessG from '@/lib/protocol/process-g';
import { evaluateHand } from './poker-rules';

/**
 * Game Engine - Orchestrates all protocol processes
 */
export class GameEngine {
  private gameId: string;
  private state: GameState;
  
  constructor(gameId: string) {
    this.gameId = gameId;
    this.state = useGameStore.getState();
  }
  
  /**
   * Handle incoming protocol message
   */
  async handleMessage(message: ProtocolMessage): Promise<void> {
    // Validate message
    if (message.gameId !== this.gameId) {
      throw new Error('Message gameId does not match');
    }
    
    // Route to appropriate process handler
    switch (message.type) {
      case 'process-a':
        await this.handleProcessA(message);
        break;
      case 'process-b':
        await this.handleProcessB(message);
        break;
      case 'process-c':
        await this.handleProcessC(message);
        break;
      case 'process-d':
        await this.handleProcessD(message);
        break;
      case 'process-e':
        await this.handleProcessE(message);
        break;
      case 'process-f':
        await this.handleProcessF(message);
        break;
      case 'process-g':
        await this.handleProcessG(message);
        break;
      default:
        throw new Error(`Unknown message type: ${(message as any).type}`);
    }
  }
  
  private async handleProcessA(message: any): Promise<void> {
    const store = useGameStore.getState();
    
    switch (message.step) {
      case 'generate-p':
      case 'broadcast-p':
        if ('p' in message.data) {
          // P is broadcast to all players
          // Store it in game state (though it's public)
          this.logTransaction('process-a', message.playerId, 'Prime P broadcast', { p: message.data.p.toString() });
        }
        break;
      case 'encrypt-deck':
        // Player is encrypting deck
        this.logTransaction('process-a', message.playerId, 'Encrypting deck', { path: message.data.path });
        break;
      case 'broadcast-red':
        if ('red' in message.data) {
          store.setRED(message.data.red);
          store.setPhase('dealing');
          this.logTransaction('process-a', message.playerId, 'RED broadcast', { count: message.data.red.length });
        }
        break;
    }
  }
  
  private async handleProcessB(message: any): Promise<void> {
    const store = useGameStore.getState();
    
    switch (message.step) {
      case 'select-cards':
        // Player selected their cards
        this.logTransaction('process-b', message.playerId, 'Selected cards', { count: message.data.selectedTEs.length });
        store.setRED(message.data.remainingRED);
        break;
      case 'broadcast-remaining':
        if ('remainingRED' in message.data) {
          store.setRED(message.data.remainingRED);
          // Check if all players have selected
          // If so, move to pre-flop betting
          store.setPhase('pre-flop');
        }
        break;
    }
  }
  
  private async handleProcessC(message: any): Promise<void> {
    switch (message.step) {
      case 'decrypt-request':
        this.logTransaction('process-c', message.playerId, 'Decryption request', { path: message.data.path });
        break;
      case 'decrypt':
        this.logTransaction('process-c', message.playerId, 'Decrypting tokens', {});
        break;
      case 'reveal-complete':
        // Only the initiating player receives this
        if (message.playerId === this.getCurrentPlayerId()) {
          // Update player's hole cards
          const store = useGameStore.getState();
          const tps = message.data.tps;
          const cards = tps.map(tp => {
            const mapping = store.cardMappings.find(m => m.tp === tp);
            return mapping?.card;
          }).filter(Boolean) as any[];
          
          store.updatePlayer(message.playerId, { holeCards: cards });
          this.logTransaction('process-c', message.playerId, 'Hole cards revealed', { count: cards.length });
        }
        break;
    }
  }
  
  private async handleProcessD(message: any): Promise<void> {
    const store = useGameStore.getState();
    
    switch (message.step) {
      case 'select-community':
        this.logTransaction('process-d', message.playerId, 'Selecting community cards', { path: message.data.path });
        break;
      case 'decrypt':
        this.logTransaction('process-d', message.playerId, 'Decrypting community cards', {});
        break;
      case 'reveal-community':
        // Community cards are broadcast to all
        const tps = message.data.tps;
        const cards = tps.map(tp => {
          const mapping = store.cardMappings.find(m => m.tp === tp);
          return mapping?.card;
        }).filter(Boolean) as any[];
        
        store.setCommunityCards([...store.communityCards, ...cards]);
        
        // Determine next phase based on number of community cards
        if (cards.length === 3) {
          store.setPhase('flop');
        } else if (store.communityCards.length === 4) {
          store.setPhase('turn');
        } else if (store.communityCards.length === 5) {
          store.setPhase('river');
        }
        
        this.logTransaction('process-d', message.playerId, 'Community cards revealed', { cards });
        break;
    }
  }
  
  private async handleProcessE(message: any): Promise<void> {
    const store = useGameStore.getState();
    
    switch (message.step) {
      case 'betting-settings':
        this.logTransaction('process-e', message.playerId, 'Betting settings', message.data);
        break;
      case 'betting-order':
        if ('order' in message.data) {
          store.setBettingOrder(message.data.order);
          this.logTransaction('process-e', message.playerId, 'Betting order established', { order: message.data.order });
        }
        break;
      case 'bet-action':
        const action = message.data;
        store.updatePlayer(action.playerId, {
          currentBet: action.amount || 0,
          isFolded: action.action === 'fold',
        });
        
        if (action.action === 'fold') {
          store.updatePlayer(action.playerId, { isActive: false });
        }
        
        // Update pot and current bet
        if (action.amount) {
          store.addToPot(action.amount);
          if (action.action === 'raise' || action.action === 'bet') {
            store.setCurrentBet(action.amount);
          }
        }
        
        this.logTransaction('process-e', action.playerId, `Betting action: ${action.action}`, action);
        break;
      case 'round-complete':
        store.setBettingRound(store.bettingRound + 1);
        this.logTransaction('process-e', message.playerId, 'Betting round complete', message.data);
        break;
      case 'showdown':
        // Evaluate all hands and determine winner
        const hands = message.data.hands;
        const winner = message.data.winner;
        
        store.setPhase('showdown');
        store.updatePlayer(winner, { chips: store.players.find(p => p.id === winner)?.chips || 0 + store.pot });
        store.setPot(0);
        
        this.logTransaction('process-e', message.playerId, 'Showdown complete', { winner, hands });
        break;
    }
  }
  
  private async handleProcessF(message: any): Promise<void> {
    switch (message.step) {
      case 'rekey-init':
        this.logTransaction('process-f', message.playerId, 'Re-keying initiated', { droppedPlayer: message.data.droppedPlayerId });
        break;
      case 'rekey-encrypt':
        this.logTransaction('process-f', message.playerId, 'Encrypting RKD', {});
        break;
      case 'rekey-complete':
        const store = useGameStore.getState();
        if ('newRED' in message.data) {
          store.setRED(message.data.newRED);
          this.logTransaction('process-f', message.playerId, 'Re-keying complete', { newREDCount: message.data.newRED.length });
        }
        break;
    }
  }
  
  private async handleProcessG(message: any): Promise<void> {
    const store = useGameStore.getState();
    
    switch (message.step) {
      case 'encrypt-mappings':
        this.logTransaction('process-g', message.playerId, 'Encrypting Rochambeau mappings', {});
        break;
      case 'select-value':
        this.logTransaction('process-g', message.playerId, 'Selected Rochambeau value', {});
        break;
      case 'reveal-keys':
        this.logTransaction('process-g', message.playerId, 'Revealed Rochambeau key', {});
        break;
      case 'determine-winner':
        if ('dealer' in message.data) {
          store.setDealer(message.data.dealer);
          store.setPhase('deck-generation');
          this.logTransaction('process-g', message.playerId, 'Rochambeau complete', { dealer: message.data.dealer });
        }
        break;
    }
  }
  
  private logTransaction(process: string, playerId: string, message: string, data?: unknown): void {
    const store = useGameStore.getState();
    store.addTransactionLog({
      timestamp: Date.now(),
      process,
      playerId,
      message,
      data,
    });
  }
  
  private getCurrentPlayerId(): string {
    // This should be set based on the current user's session
    // For now, return first player as placeholder
    const store = useGameStore.getState();
    return store.players[0]?.id || '';
  }
}

