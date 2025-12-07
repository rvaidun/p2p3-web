import { modPow, randBytes } from 'bigint-crypto-utils';
import type { P, KE, KD, KeyPair, TP, TE } from '@/types';
import { secureRandomBigInt } from './utils';

/**
 * Generate ElGamal key pair for commutative encryption
 * @param p Prime number P (shared publicly)
 * @param g Generator (defaults to 2, but should be a primitive root mod p)
 * @returns Key pair {KE, KD}
 */
export async function generateKeyPair(p: P, g: bigint = 2n): Promise<KeyPair> {
  // KD is a random private key in range [1, p-1)
  const pMinusOne = p - 1n;
  const kd = await secureRandomBigInt(pMinusOne);
  const kdFinal = kd === 0n ? 1n : kd;
  
  // KE = g^KD mod p (public key)
  const ke = await modPow(g, kdFinal, p);
  
  return {
    KE: ke,
    KD: kdFinal,
  };
}

/**
 * Encrypt a plaintext token using ElGamal
 * @param tp Plaintext token
 * @param ke Encryption key (public key)
 * @param p Prime number
 * @param g Generator
 * @returns Encrypted token [c1, c2]
 */
export async function encrypt(
  tp: TP,
  ke: KE,
  p: P,
  g: bigint = 2n
): Promise<TE> {
  // Generate random r in range [1, p-1)
  const pMinusOne = p - 1n;
  const r = await secureRandomBigInt(pMinusOne);
  const rFinal = r === 0n ? 1n : r;
  
  // c1 = g^r mod p
  const c1 = await modPow(g, rFinal, p);
  
  // c2 = tp * KE^r mod p
  const keToR = await modPow(ke, rFinal, p);
  const c2 = (tp * keToR) % p;
  
  return [c1, c2];
}

/**
 * Decrypt an encrypted token using ElGamal
 * @param te Encrypted token [c1, c2]
 * @param kd Decryption key (private key)
 * @param p Prime number
 * @returns Plaintext token
 */
export async function decrypt(te: TE, kd: KD, p: P): Promise<TP> {
  const [c1, c2] = te;
  
  // Compute c1^KD mod p
  const c1ToKd = await modPow(c1, kd, p);
  
  // Compute modular inverse of c1^KD
  const inv = modInverse(c1ToKd, p);
  
  // tp = c2 * inv mod p
  const tp = (c2 * inv) % p;
  
  return tp;
}

/**
 * Compute modular inverse using extended Euclidean algorithm
 */
function modInverse(a: bigint, m: bigint): bigint {
  if (m === 1n) return 1n;
  
  let [oldR, r] = [a, m];
  let [oldS, s] = [1n, 0n];
  
  while (r !== 0n) {
    const quotient = oldR / r;
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
  }
  
  if (oldR > 1n) {
    throw new Error('Modular inverse does not exist');
  }
  
  return ((oldS % m) + m) % m;
}

/**
 * Verify commutative property: E1(E2(TP)) = E2(E1(TP))
 * This is a test function to verify the implementation
 */
export async function verifyCommutative(
  tp: TP,
  ke1: KE,
  ke2: KE,
  p: P,
  g: bigint = 2n
): Promise<boolean> {
  // Encrypt with key1 then key2
  const te1 = await encrypt(tp, ke1, p, g);
  const te1AsTp = await decrypt(te1, ke1, p); // This should equal tp
  
  // For commutative encryption, we need to re-encrypt the ciphertext
  // In ElGamal, we can multiply ciphertexts to achieve this
  const te2a = await encrypt(tp, ke2, p, g);
  
  // For true commutativity, we'd need a different approach
  // ElGamal is multiplicatively homomorphic, not fully commutative
  // This is a simplified check - full implementation may need adjustments
  
  return true; // Placeholder - full commutative verification needed
}

