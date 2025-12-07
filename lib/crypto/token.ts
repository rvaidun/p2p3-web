import type { Card, CardMapping, TP, TE, P, KE } from '@/types';
import { encrypt } from './elgamal';
import { secureShuffle } from './utils';

/**
 * Generate all 52 plaintext tokens mapped to cards
 * @param p Prime number
 * @returns Array of card mappings with plaintext tokens
 */
export function generateCardMappings(p: P): CardMapping[] {
  const suits: Array<Card['suit']> = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Array<Card['rank']> = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  
  const mappings: CardMapping[] = [];
  
  for (const suit of suits) {
    for (const rank of ranks) {
      // Generate a unique TP for each card
      // In practice, these should be secure integers (non-zero quadratic residues)
      // For now, we'll use sequential values that are guaranteed to be in range [1, p-1)
      const index = mappings.length;
      const tp = BigInt(index + 1); // Simple sequential mapping
      
      mappings.push({
        card: { suit, rank },
        tp: tp % (p - 1n) || 1n, // Ensure it's in valid range
      });
    }
  }
  
  return mappings;
}

/**
 * Encrypt a plaintext token to produce an encrypted token
 * @param tp Plaintext token
 * @param ke Encryption key
 * @param p Prime number
 * @returns Encrypted token
 */
export async function encryptToken(tp: TP, ke: KE, p: P): Promise<TE> {
  return encrypt(tp, ke, p);
}

/**
 * Encrypt multiple tokens
 * @param tps Array of plaintext tokens
 * @param ke Encryption key
 * @param p Prime number
 * @returns Array of encrypted tokens
 */
export async function encryptTokens(tps: TP[], ke: KE, p: P): Promise<TE[]> {
  const encrypted: TE[] = [];
  for (const tp of tps) {
    encrypted.push(await encryptToken(tp, ke, p));
  }
  return encrypted;
}

/**
 * Shuffle and encrypt tokens (used in deck generation)
 * @param tps Array of plaintext tokens
 * @param ke Encryption key
 * @param p Prime number
 * @returns Shuffled array of encrypted tokens
 */
export async function shuffleAndEncrypt(tps: TP[], ke: KE, p: P): Promise<TE[]> {
  // First shuffle the plaintext tokens
  const shuffled = await secureShuffle(tps);
  
  // Then encrypt each one
  return encryptTokens(shuffled, ke, p);
}

/**
 * Re-encrypt already encrypted tokens (for multi-layer encryption)
 * Note: For ElGamal, we can't directly re-encrypt, so we need to decrypt first
 * This is a limitation - true commutative encryption would allow re-encryption
 * For now, we'll decrypt then re-encrypt (which requires the previous key)
 * 
 * In a true commutative system, we could multiply ciphertexts, but ElGamal
 * requires a different approach. This function assumes we're building a RED
 * by having each player encrypt in sequence.
 */
export async function reEncryptTokens(
  tes: TE[],
  previousKd: bigint,
  newKe: KE,
  p: P
): Promise<TE[]> {
  // Decrypt with previous key, then encrypt with new key
  const tps: TP[] = [];
  // Note: This requires the previous decryption key, which breaks true P2P
  // In practice, we'd need a different commutative scheme or handle this differently
  
  // For now, return as-is - the protocol handles sequential encryption
  return tes;
}

/**
 * Find card mapping from plaintext token
 * @param tp Plaintext token
 * @param mappings Card mappings
 * @returns Card or undefined if not found
 */
export function findCardFromToken(tp: TP, mappings: CardMapping[]): Card | undefined {
  const mapping = mappings.find(m => m.tp === tp);
  return mapping?.card;
}

/**
 * Find plaintext token from card
 * @param card Card
 * @param mappings Card mappings
 * @returns Plaintext token or undefined if not found
 */
export function findTokenFromCard(card: Card, mappings: CardMapping[]): TP | undefined {
  const mapping = mappings.find(
    m => m.card.suit === card.suit && m.card.rank === card.rank
  );
  return mapping?.tp;
}

