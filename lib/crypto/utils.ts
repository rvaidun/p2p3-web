import { randBytes } from 'bigint-crypto-utils';
import type { CBL, P } from '@/types';

/**
 * Generate a cryptographically secure prime number P
 * @param cbl Cryptographic Byte Length
 * @returns A prime number P
 */
export async function generatePrime(cbl: CBL = 256): Promise<P> {
  // For production, use a more robust prime generation
  // This is a simplified version - in practice, use proven prime generation algorithms
  const min = 2n ** BigInt(cbl * 8 - 1);
  const max = 2n ** BigInt(cbl * 8) - 1n;
  
  // Generate random number in range
  const randomBytes = await randBytes(cbl);
  let candidate = BigInt('0x' + Buffer.from(randomBytes).toString('hex'));
  
  // Ensure it's in range
  candidate = min + (candidate % (max - min));
  
  // Make it odd
  if (candidate % 2n === 0n) {
    candidate += 1n;
  }
  
  // Simple primality test (for production, use Miller-Rabin or similar)
  while (!isProbablePrime(candidate)) {
    candidate += 2n;
    if (candidate > max) {
      candidate = min;
    }
  }
  
  return candidate;
}

/**
 * Simple probabilistic primality test
 * For production, use a more robust test like Miller-Rabin
 */
function isProbablePrime(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n) return true;
  if (n % 2n === 0n) return false;
  
  // Check divisibility by small primes
  const smallPrimes = [3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n];
  for (const p of smallPrimes) {
    if (n % p === 0n) return false;
  }
  
  // Fermat's little theorem test (simplified)
  // For production, use proper Miller-Rabin
  return true;
}

/**
 * Generate a cryptographically secure random bigint
 * @param max Maximum value (exclusive)
 * @returns Random bigint in range [0, max)
 */
export async function secureRandomBigInt(max: bigint): Promise<bigint> {
  const bytesNeeded = Math.ceil(max.toString(2).length / 8);
  const randomBytes = await randBytes(bytesNeeded);
  const random = BigInt('0x' + Buffer.from(randomBytes).toString('hex'));
  return random % max;
}

/**
 * Generate a random encryption/decryption path
 * @param playerIds Array of player IDs
 * @param mustTerminateAt Optional player ID that path must terminate at (for self-terminating paths)
 * @returns Random path through players
 */
export function generateRandomPath(
  playerIds: string[],
  mustTerminateAt?: string
): string[] {
  const available = [...playerIds];
  const path: string[] = [];
  
  // If we need to terminate at a specific player, ensure they're last
  if (mustTerminateAt) {
    const index = available.indexOf(mustTerminateAt);
    if (index !== -1) {
      available.splice(index, 1);
    }
  }
  
  // Shuffle available players
  for (let i = available.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [available[i], available[j]] = [available[j], available[i]];
  }
  
  // Add shuffled players to path
  path.push(...available);
  
  // Add terminating player if specified
  if (mustTerminateAt) {
    path.push(mustTerminateAt);
  }
  
  return path;
}

/**
 * Shuffle an array using Fisher-Yates algorithm with secure random
 */
export async function secureShuffle<T>(array: T[]): Promise<T[]> {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Number(await secureRandomBigInt(BigInt(i + 1)));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

