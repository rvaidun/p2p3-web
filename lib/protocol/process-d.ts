import type { TE, TP, KD, P, DecryptionPath } from '@/types';
import { decrypt } from '@/lib/crypto/elgamal';
import { generateRandomPath } from '@/lib/crypto/utils';

/**
 * Process D: Community / Flop Card Selection
 * 
 * 1. The dealer generates a random decryption path and the appropriate number of TEs for the game phase. The chosen cards are broadcast to the next player specified in the path. This step may also be initiated by a player and without requiring a self-terminating path since the operations produce public (community) card values.
 * 2. The next player in the path specified in step 1 decrypts the chosen cards using their KD and broadcasts the partially-decrypted TEs to the next player specified in step 1.
 * 3. The final player in the path specified in step 1 completes the final decryption of the chosen TEs to produce TPs that map to the card value(s) from Process A step 2. The chosen TPs are broadcast to all players.
 */

export interface ProcessDState {
  decryptionPath?: DecryptionPath;
  currentDecryptionIndex?: number;
  selectedTEs?: TE[];
  finalTPs?: TP[];
}

/**
 * Step 1: Generate decryption path (not self-terminating for public cards)
 */
export function generateCommunityCardPath(playerIds: string[]): DecryptionPath {
  return generateRandomPath(playerIds);
}

/**
 * Step 2: Decrypt community cards (partial decryption)
 */
export async function decryptCommunityCards(
  tes: TE[],
  kd: KD,
  p: P
): Promise<TE[]> {
  // Similar to Process C, but these will be broadcast to all players
  return decryptTokens(tes, kd, p);
}

/**
 * Step 3: Final decryption and broadcast
 */
export async function finalDecryptCommunityCards(
  tes: TE[],
  kd: KD,
  p: P
): Promise<TP[]> {
  const tps: TP[] = [];
  for (const te of tes) {
    if (te[1] === 1n) {
      tps.push(te[0]);
    } else {
      const tp = await decrypt(te, kd, p);
      tps.push(tp);
    }
  }
  return tps;
}

/**
 * Determine number of community cards for game phase
 */
export function getCommunityCardCount(phase: string): number {
  switch (phase) {
    case 'flop':
      return 3;
    case 'turn':
      return 1;
    case 'river':
      return 1;
    default:
      return 0;
  }
}

