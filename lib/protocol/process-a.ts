import type { P, TE, TP, KeyPair, EncryptionPath } from '@/types';
import { generatePrime } from '@/lib/crypto/utils';
import { generateCardMappings, shuffleAndEncrypt } from '@/lib/crypto/token';
import { generateKeyPair } from '@/lib/crypto/elgamal';
import { generateRandomPath } from '@/lib/crypto/utils';

/**
 * Process A: Deck Generation
 * 
 * 1. The dealer generates P. This value is broadcast to all players.
 * 2. The dealer generates 52 plaintext tokens, TPs, mapped sequentially to cards in a static "deck".
 * 3. All players generate their own K using P.
 * 4. The dealer establishes a random or algorithmically generated betting order, terminating at themselves, and broadcasts it to all players.
 * 5. The dealer randomly shuffles and encrypts all TPs with their K, establishes a random encryption path and broadcasts the resulting TEs to the next player specified in the path.
 * 6. The next player randomly shuffles and encrypts the received TEs, passing the results to the next player in the path established in step 5.
 * 7. Step 5 is repeated until all players have encrypted and shuffled the TEs from previous operations. The final result is a randomized, multi-encrypted token "deck", or RED (Randomized Encrypted Deck). The dealer broadcasts the RED to all players.
 */

export interface ProcessAState {
  p?: P;
  cardMappings?: Array<{ card: { suit: string; rank: string }; tp: TP }>;
  encryptionPath?: EncryptionPath;
  currentEncryptionIndex?: number;
  currentTEs?: TE[];
  red?: TE[];
}

/**
 * Step 1: Dealer generates P
 */
export async function generateP(cbl: number = 256): Promise<P> {
  return generatePrime(cbl);
}

/**
 * Step 2: Dealer generates 52 TPs mapped to cards
 */
export function generateCardTokens(p: P) {
  return generateCardMappings(p);
}

/**
 * Step 3: Player generates their own key pair
 */
export async function generatePlayerKeyPair(p: P): Promise<KeyPair> {
  return generateKeyPair(p);
}

/**
 * Step 4: Dealer establishes betting order
 * (This is actually part of Process E, but mentioned here)
 */
export function establishBettingOrder(playerIds: string[], dealerId: string): string[] {
  // Betting order terminates at dealer
  return generateRandomPath(playerIds, dealerId);
}

/**
 * Step 5-7: Multi-player encryption path
 */
export async function encryptDeck(
  tps: TP[],
  ke: bigint,
  p: P
): Promise<TE[]> {
  return shuffleAndEncrypt(tps, ke, p);
}

/**
 * Generate encryption path for deck generation
 */
export function generateEncryptionPath(playerIds: string[]): EncryptionPath {
  return generateRandomPath(playerIds);
}

/**
 * Process encrypted tokens from previous player
 * In a true commutative system, we'd re-encrypt directly
 * For ElGamal, we need to decrypt then re-encrypt (requires previous key)
 * This is a limitation - the protocol assumes we can re-encrypt
 * 
 * For now, this function represents the concept - actual implementation
 * may need adjustment based on the commutative cryptosystem used
 */
export async function processEncryptedDeck(
  tes: TE[],
  previousKd: bigint | null, // null if this is the first encryption
  newKe: bigint,
  p: P
): Promise<TE[]> {
  // If this is the first encryption, just encrypt
  if (previousKd === null) {
    // This shouldn't happen - tes should be TPs on first pass
    throw new Error('Invalid state: first encryption should use TPs');
  }
  
  // For true commutative encryption, we'd re-encrypt here
  // Since we're using ElGamal, we need to decrypt first then encrypt
  // This breaks true P2P - in practice, use a different commutative scheme
  // or handle this differently
  
  // For now, return shuffled version (shuffling is the key operation)
  const { secureShuffle } = await import('@/lib/crypto/utils');
  return secureShuffle(tes);
}

