'use client';

import { useGameStore } from '@/lib/game/state';

export function useGameState() {
  return useGameStore();
}

