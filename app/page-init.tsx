'use client';

import { useLayoutEffect, useRef } from 'react';
import { useClientStore } from '@/lib/game/state';
import HomeClient from './page-client';

interface PageInitProps {
  initialPlayerName: string;
}

export default function PageInit({ initialPlayerName }: PageInitProps) {
  const initializedRef = useRef(false);
  
  // Initialize store in useLayoutEffect (runs synchronously before paint)
  // Only initialize once on mount - don't re-initialize after logout
  useLayoutEffect(() => {
    if (!initializedRef.current && initialPlayerName) {
      const currentName = useClientStore.getState().playerName;
      if (!currentName) {
        useClientStore.getState().initialize(initialPlayerName);
      }
      initializedRef.current = true;
    }
  }, [initialPlayerName]);

  return <HomeClient initialPlayerName={initialPlayerName} />;
}

