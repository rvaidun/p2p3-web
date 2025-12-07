'use client';

import { useState, useCallback } from 'react';
import { generateKeyPair } from '@/lib/crypto/elgamal';
import type { P, KeyPair } from '@/types';

export function useCrypto() {
  const [keyPair, setKeyPair] = useState<KeyPair | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateKeys = useCallback(async (p: P) => {
    setIsGenerating(true);
    try {
      const keys = await generateKeyPair(p);
      setKeyPair(keys);
      return keys;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return {
    keyPair,
    generateKeys,
    isGenerating,
  };
}

