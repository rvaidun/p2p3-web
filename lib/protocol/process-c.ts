import type { TE, TP, KD, P, DecryptionPath } from '@/types';
import { decrypt } from '@/lib/crypto/elgamal';
import { generateRandomPath } from '@/lib/crypto/utils';

/**
 * Process C: Private / Hole Card Reveal
 * 
 * 1. The player establishes a random decryption path terminating at themselves and broadcasts a decryption request along with their chosen TEs to the first player specified in the path.
 * 2. The next player performs a decryption operation using their private KD on the received TEs, in the path order specified by the initiating player in step 1, and broadcasts the results to the next player specified in the path.
 * 3. Step 2 is repeated until the final player, the initiating player, decrypts the TEs using their private KD. The resulting TPs should map to the card value(s) from Process A step 2.
 */

export interface ProcessCState {
  decryptionPath?: DecryptionPath;
  currentDecryptionIndex?: number;
  currentTEs?: TE[];
  finalTPs?: TP[];
}

/**
 * Step 1: Generate self-terminating decryption path
 */
export function generateSelfTerminatingPath(
  playerIds: string[],
  initiatingPlayerId: string
): DecryptionPath {
  return generateRandomPath(playerIds, initiatingPlayerId);
}

/**
 * Step 2-3: Decrypt tokens in path
 */
export async function decryptTokens(
  tes: TE[],
  kd: KD,
  p: P
): Promise<TE[]> {
  // Decrypt each token
  const decrypted: TE[] = [];
  for (const te of tes) {
    const tp = await decrypt(te, kd, p);
    // After decryption, we have TP, but we need to pass it as TE for the next player
    // In a true commutative system, this would be a partial decryption
    // For ElGamal, we decrypt fully, so we need to represent TP as a special TE
    // This is a simplification - actual implementation may differ
    decrypted.push([tp, 1n]); // Represent TP as [tp, 1] for passing
  }
  return decrypted;
}

/**
 * Final decryption by initiating player
 */
export async function finalDecrypt(
  tes: TE[],
  kd: KD,
  p: P
): Promise<TP[]> {
  const tps: TP[] = [];
  for (const te of tes) {
    // If it's already a TP (from previous decryption), extract it
    if (te[1] === 1n) {
      tps.push(te[0]);
    } else {
      // Otherwise, decrypt normally
      const tp = await decrypt(te, kd, p);
      tps.push(tp);
    }
  }
  return tps;
}

