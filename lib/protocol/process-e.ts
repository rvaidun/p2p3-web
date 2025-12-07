import type { DecryptionPath } from '@/types';
import { generateRandomPath } from '@/lib/crypto/utils';

/**
 * Process E: Betting
 * 
 * 1. Betting limits, blinds values, and other betting settings are broadcast by the dealer to all players.
 * 2. If not yet established, the dealer establishes a random path for the betting order, including blinds, and broadcasts it to all players.
 * 3. Betting initiates at the first blind and completes at the dealer. Each player maintains betting statistics for other players to properly render bet, call, and raise functionality. Once a bet is committed, the next player in the betting path is given control via a broadcast.
 * 4. Each player takes a turn to bet, call, raise, or fold in the specified path order. Any players that fold are flagged and skipped during subsequent betting operations, in effect becoming observes for the remaining duration of the game.
 * 5. When a betting round completes the dealer initiates Process D to determine the next community card(s).
 * 6. When all community cards have been dealt and the final betting round has completed, all players broadcast their KCs for analysis and display of the winning hand. This step may also involve a submission of both KCs and game logs to third-party verification services.
 * 7. If a new game is initiated, all values are re-generated starting with Process A with the exception of the betting order, as established in step 2, which remains in place until the game is terminated or a winning player is established.
 */

export interface BettingSettings {
  smallBlind: number;
  bigBlind: number;
  minBet?: number;
  maxBet?: number;
}

export interface BettingAction {
  playerId: string;
  action: 'bet' | 'call' | 'raise' | 'fold' | 'check';
  amount?: number;
}

export interface ProcessEState {
  bettingOrder?: DecryptionPath;
  currentPlayerIndex?: number;
  bettingRound?: number;
  pot?: number;
  currentBet?: number;
  playerBets?: Map<string, number>; // playerId -> bet amount
  foldedPlayers?: Set<string>;
  actions?: BettingAction[];
}

/**
 * Step 1: Betting settings
 */
export function createBettingSettings(
  smallBlind: number,
  bigBlind: number,
  minBet?: number,
  maxBet?: number
): BettingSettings {
  return {
    smallBlind,
    bigBlind,
    minBet,
    maxBet,
  };
}

/**
 * Step 2: Establish betting order
 */
export function establishBettingOrderPath(
  playerIds: string[],
  dealerId: string
): DecryptionPath {
  // Betting order terminates at dealer
  return generateRandomPath(playerIds, dealerId);
}

/**
 * Step 3-4: Process betting action
 */
export function processBettingAction(
  action: BettingAction,
  state: ProcessEState,
  settings: BettingSettings
): ProcessEState {
  const { playerBets = new Map(), foldedPlayers = new Set(), pot = 0, currentBet = 0 } = state;
  
  if (action.action === 'fold') {
    foldedPlayers.add(action.playerId);
    return {
      ...state,
      foldedPlayers,
    };
  }
  
  let newBet = 0;
  let newPot = pot;
  
  switch (action.action) {
    case 'bet':
      if (!action.amount) throw new Error('Bet amount required');
      newBet = action.amount;
      newPot += action.amount;
      playerBets.set(action.playerId, action.amount);
      break;
    case 'call':
      newBet = currentBet;
      const currentPlayerBet = playerBets.get(action.playerId) || 0;
      const callAmount = currentBet - currentPlayerBet;
      newPot += callAmount;
      playerBets.set(action.playerId, currentBet);
      break;
    case 'raise':
      if (!action.amount) throw new Error('Raise amount required');
      if (action.amount <= currentBet) throw new Error('Raise must be greater than current bet');
      newBet = action.amount;
      const currentPlayerBet2 = playerBets.get(action.playerId) || 0;
      const raiseAmount = action.amount - currentPlayerBet2;
      newPot += raiseAmount;
      playerBets.set(action.playerId, action.amount);
      break;
    case 'check':
      // No change to bet or pot
      break;
  }
  
  return {
    ...state,
    pot: newPot,
    currentBet: newBet,
    playerBets,
  };
}

/**
 * Check if betting round is complete
 */
export function isBettingRoundComplete(
  state: ProcessEState,
  playerIds: string[]
): boolean {
  const { bettingOrder = [], playerBets = new Map(), foldedPlayers = new Set(), currentBet = 0 } = state;
  
  // Get active players (not folded)
  const activePlayers = bettingOrder.filter(id => !foldedPlayers.has(id));
  
  // Check if all active players have matched the current bet
  return activePlayers.every(playerId => {
    const playerBet = playerBets.get(playerId) || 0;
    return playerBet === currentBet;
  });
}

/**
 * Get next player in betting order
 */
export function getNextBettingPlayer(
  state: ProcessEState,
  playerIds: string[]
): string | null {
  const { bettingOrder = [], currentPlayerIndex = 0, foldedPlayers = new Set() } = state;
  
  let nextIndex = (currentPlayerIndex + 1) % bettingOrder.length;
  let attempts = 0;
  
  while (foldedPlayers.has(bettingOrder[nextIndex]) && attempts < bettingOrder.length) {
    nextIndex = (nextIndex + 1) % bettingOrder.length;
    attempts++;
  }
  
  if (attempts >= bettingOrder.length) {
    return null; // All players folded
  }
  
  return bettingOrder[nextIndex];
}

