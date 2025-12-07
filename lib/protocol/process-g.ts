import type { TE, TP, P, KE, KeyPair } from '@/types';
import { generateKeyPair, encrypt } from '@/lib/crypto/elgamal';
import { generateRandomPath, secureShuffle } from '@/lib/crypto/utils';
import { encryptTokens } from '@/lib/crypto/token';

/**
 * Process G: Rochambeau (Start Game) Protocol
 * 
 * The following protocol is used to determine the initial leader or dealer role and is invoked by each player when either a remote or local "start game" signal is received. This signal may be manually or automatically invoked, for example, when a specific number of players have joined a clique.
 * 
 * 1. Generate K and matching D using a predetermined shared prime value for a sufficiently secure, shared CBL
 * 2. Generate N+1 secure integer mappings that map sequentially to integers 1 through N+1
 * 3. Using K, encrypt and shuffle the mappings generated in step 2 and send the results to next player for encryption.
 * 4. The next player generates their own K* and uses it to encrypt the received values, shuffles the results, and sends them to the next player.
 * 5. Step 4 is repeated until all players have shuffled and encrypted the values. The final result is broadcast to all players.
 * 6. Select a multi-encrypted value and send the selection to the next player.
 * 7. The next player selects a multi-encrypted value that has not yet been selected and sends their selection to the next player.
 * 8. Step 7 is repeated until all multi-encrypted values except one have been selected.
 * 9. All players broadcast their K for this operation. The selected multi-encrypted values are decrypted and compared.
 */

export interface ProcessGState {
  p?: P;
  playerKeys?: Map<string, KeyPair>; // playerId -> key pair for this operation
  encryptedMappings?: TE[];
  selectedValues?: Map<string, TE>; // playerId -> selected encrypted value
  revealedKeys?: Map<string, KE>; // playerId -> revealed encryption key
  winner?: string;
}

/**
 * Step 1: Generate key pair for Rochambeau
 */
export async function generateRochambeauKeyPair(p: P): Promise<KeyPair> {
  return generateKeyPair(p);
}

/**
 * Step 2: Generate secure integer mappings (N+1 mappings for N players)
 */
export function generateSecureMappings(n: number, p: P): TP[] {
  // Generate N+1 secure integers mapped to 1 through N+1
  // These should be non-zero quadratic residues for security
  const mappings: TP[] = [];
  for (let i = 1; i <= n + 1; i++) {
    // Use i as base, but ensure it's a valid value mod p
    const mapping = BigInt(i) % (p - 1n) || 1n;
    mappings.push(mapping);
  }
  return mappings;
}

/**
 * Step 3-5: Encrypt and shuffle mappings
 */
export async function encryptAndShuffleMappings(
  mappings: TP[],
  ke: KE,
  p: P
): Promise<TE[]> {
  // Shuffle first
  const shuffled = await secureShuffle(mappings);
  
  // Then encrypt
  return encryptTokens(shuffled, ke, p);
}

/**
 * Step 6-8: Select multi-encrypted values
 */
export async function selectEncryptedValue(
  availableValues: TE[],
  alreadySelected: TE[]
): Promise<TE> {
  // Filter out already selected values
  const available = availableValues.filter(te => {
    const teString = `${te[0]},${te[1]}`;
    return !alreadySelected.some(selected => 
      `${selected[0]},${selected[1]}` === teString
    );
  });
  
  if (available.length === 0) {
    throw new Error('No available values to select');
  }
  
  // Randomly select one
  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex];
}

/**
 * Step 9: Determine winner based on Rochambeau rules
 * 
 * As with the game of Rochambeau, every sequential mapped integer from step 2 defeats the one before it and the first defeats the last.
 * For example, in a two player scenario the sequentially mapped integers are: 1, 2, 3
 * In this illustration 3 defeats 2, 2 defeats 1, and 1 defeats 3.
 */
export function determineRochambeauWinner(
  selectedValues: Map<string, TE>,
  revealedKeys: Map<string, KE>,
  n: number,
  p: P
): string {
  // This is a simplified version - in practice, we'd need to decrypt the selected values
  // and compare them according to Rochambeau rules
  
  // For now, return the first player as a placeholder
  // Full implementation would:
  // 1. Decrypt each selected value using all keys in reverse order
  // 2. Map back to original integer (1 through N+1)
  // 3. Apply Rochambeau comparison rules
  // 4. Determine winner(s)
  // 5. If multiple winners, repeat the process
  
  const playerIds = Array.from(selectedValues.keys());
  if (playerIds.length === 0) {
    throw new Error('No players selected values');
  }
  
  // Placeholder: return first player
  // TODO: Implement full decryption and comparison logic
  return playerIds[0];
}

/**
 * Compare two values according to Rochambeau rules
 * Returns: 1 if value1 defeats value2, -1 if value2 defeats value1, 0 if equal
 */
export function rochambeauCompare(value1: number, value2: number, n: number): number {
  // In Rochambeau: each value defeats the one before it, and the first defeats the last
  // For N+1 values (1 through N+1):
  // - value i defeats value i-1 (with wrap-around)
  // - value 1 defeats value N+1
  
  if (value1 === value2) return 0;
  
  // Check if value1 defeats value2
  const defeats = (v1: number, v2: number) => {
    if (v1 === 1 && v2 === n + 1) return true;
    if (v1 === v2 + 1) return true;
    return false;
  };
  
  if (defeats(value1, value2)) return 1;
  if (defeats(value2, value1)) return -1;
  
  // Should not reach here
  return 0;
}

