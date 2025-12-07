import type { TE, DecryptionPath } from '@/types';
import { generateRandomPath } from '@/lib/crypto/utils';
import { secureShuffle } from '@/lib/crypto/utils';

/**
 * Process B: Deal
 * 
 * 1. The dealer generates a random path and broadcasts a selection operation request to the first player in the path.
 * 2. The next player player selects two TEs from the RED as their private cards, either automatically or manually, and broadcasts the remaining RED values to the next player specified in the path created in step 1. At this point the player begins Process C asynchronously.
 * 3. Step 2 is repeated until the final player in the path specified in step 1 has completed step 2. This final player broadcasts the remaining RED to all players.
 */

export interface ProcessBState {
  selectionPath?: DecryptionPath;
  currentPlayerIndex?: number;
  remainingRED?: TE[];
  playerSelections?: Map<string, TE[]>; // playerId -> selected TEs
}

/**
 * Step 1: Generate random selection path
 */
export function generateSelectionPath(playerIds: string[]): DecryptionPath {
  return generateRandomPath(playerIds);
}

/**
 * Step 2: Player selects cards from RED
 */
export async function selectCards(
  red: TE[],
  count: number = 2
): Promise<{ selected: TE[]; remaining: TE[] }> {
  if (red.length < count) {
    throw new Error('Not enough cards in RED');
  }
  
  // Shuffle RED for random selection
  const shuffled = await secureShuffle(red);
  
  // Select first 'count' cards
  const selected = shuffled.slice(0, count);
  const remaining = shuffled.slice(count);
  
  return { selected, remaining };
}

/**
 * Check if all players have selected their cards
 */
export function allPlayersSelected(
  path: DecryptionPath,
  selections: Map<string, TE[]>
): boolean {
  return path.every(playerId => selections.has(playerId));
}

