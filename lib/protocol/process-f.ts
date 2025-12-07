import type { TE, TP, P, KE, KeyPair, EncryptionPath } from '@/types';
import { generateKeyPair, encrypt } from '@/lib/crypto/elgamal';
import { generateRandomPath } from '@/lib/crypto/utils';
import { encryptTokens } from '@/lib/crypto/token';

/**
 * Process F: Dropout Handling / Re-keying
 * 
 * 1. When a peer disconnects from a clique or when a peer is virtually disconnected through group consensus or timeout, a re-keying operation is activated by all remaining peers.
 * 2. Each player stores their old K along with a timestamp, generates a new K using the established P, and encrypts all of the TPs established in Process A with the new K to produce a re-keying deck, RKD, which omits public cards and the cards in their hand. For example, if a player is holding 2 cards and 3 additional cards are publicly face-up from a 52 card deck they will encrypt the 47 remaining TPs. The player then generates a random encryption path and broadcasts their RKD to the next player for further encryption.
 * 3. The next player to receive a RKD encrypts the included TEs with their newly generated K and broadcasts the results to the next player in the path specified in step 2.
 * 4. Once the final player has encrypted the RKD they broadcast the result to all players.
 * 5. Once RKDs have been fully encrypted the are compared by players. Any TEs not found in all the RKDs are discarded and the remaining TEs become the new RED. The dealer can resume game play by resuming Process E (or whatever is appropriate to continue the game). Since each player keeps a log of transactions it is possible to verify that an individual player received specific cards simply by decrypting the pre-terminating broadcast (Process C, step 2) using their K at that time.
 */

export interface ProcessFState {
  droppedPlayerId?: string;
  oldKeys?: Map<string, { keyPair: KeyPair; timestamp: number }>; // playerId -> old key info
  newKeys?: Map<string, KeyPair>; // playerId -> new key pair
  rkds?: Map<string, TE[]>; // playerId -> RKD
  encryptionPath?: EncryptionPath;
  currentEncryptionIndex?: number;
  newRED?: TE[];
}

/**
 * Step 1: Initialize re-keying
 */
export function initRekeying(droppedPlayerId: string): ProcessFState {
  return {
    droppedPlayerId,
    oldKeys: new Map(),
    newKeys: new Map(),
    rkds: new Map(),
  };
}

/**
 * Step 2: Generate new key pair and create RKD
 */
export async function generateRKD(
  remainingTPs: TP[],
  p: P
): Promise<{ keyPair: KeyPair; rkd: TE[] }> {
  // Generate new key pair
  const keyPair = await generateKeyPair(p);
  
  // Encrypt remaining TPs
  const rkd = await encryptTokens(remainingTPs, keyPair.KE, p);
  
  return { keyPair, rkd };
}

/**
 * Step 3: Encrypt RKD from previous player
 */
export async function encryptRKD(
  rkd: TE[],
  ke: KE,
  p: P
): Promise<TE[]> {
  // Re-encrypt each token in the RKD
  // Note: This is simplified - true commutative encryption would allow direct re-encryption
  const encrypted: TE[] = [];
  for (const te of rkd) {
    // For ElGamal, we can't directly re-encrypt without decrypting first
    // This is a limitation - in practice, use a different commutative scheme
    // For now, we'll represent this conceptually
    encrypted.push(te); // Placeholder - actual implementation needed
  }
  return encrypted;
}

/**
 * Step 4-5: Compare RKDs and create new RED
 */
export function createNewREDFromRKDs(rkds: Map<string, TE[]>): TE[] {
  if (rkds.size === 0) {
    return [];
  }
  
  // Get all RKD arrays
  const rkdArrays = Array.from(rkds.values());
  
  if (rkdArrays.length === 0) {
    return [];
  }
  
  // Find intersection of all RKDs
  // TEs that appear in all RKDs become the new RED
  const firstRKD = rkdArrays[0];
  const newRED: TE[] = [];
  
  for (const te of firstRKD) {
    // Check if this TE appears in all other RKDs
    const teString = `${te[0]},${te[1]}`;
    const inAllRKDs = rkdArrays.every(rkd => 
      rkd.some(otherTe => `${otherTe[0]},${otherTe[1]}` === teString)
    );
    
    if (inAllRKDs) {
      newRED.push(te);
    }
  }
  
  return newRED;
}

/**
 * Get remaining TPs (excluding public cards and player's hole cards)
 */
export function getRemainingTPs(
  allTPs: TP[],
  publicCardTPs: TP[],
  holeCardTPs: TP[]
): TP[] {
  const excluded = new Set([...publicCardTPs, ...holeCardTPs]);
  return allTPs.filter(tp => !excluded.has(tp));
}

