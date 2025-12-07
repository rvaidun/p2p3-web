'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import NameModal from '@/components/layout/NameModal';
import TopBar from '@/components/layout/TopBar';
import { useClientStore } from '@/lib/game/state';

interface HomeClientProps {
  initialPlayerName: string;
}

export default function HomeClient({ initialPlayerName }: HomeClientProps) {
  const [gameId, setGameId] = useState('');
  const router = useRouter();
  const storePlayerName = useClientStore((state) => state.playerName);
  const setPlayerName = useClientStore((state) => state.setPlayerName);
  const logout = useClientStore((state) => state.logout);
  const hasInitializedRef = useRef(false);
  
  // Initialize store from prop on mount if store is empty
  useEffect(() => {
    if (!hasInitializedRef.current && initialPlayerName && !storePlayerName) {
      setPlayerName(initialPlayerName);
      hasInitializedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount
  
  // Use initialPlayerName on first render if store hasn't been initialized yet
  // Once initialized, always use store value (so logout works)
  const playerName = hasInitializedRef.current ? storePlayerName : (storePlayerName || initialPlayerName);

  const handleNameSubmit = (name: string) => {
    setPlayerName(name);
  };

  const handleLogout = () => {
    logout();
  };

  const handleCreateGame = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    
    
    
  };

  const handleJoinGame = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!gameId.trim()) {
      alert('Please enter a game ID');
      return;
    }
    
    router.push(`/game/${gameId}?playerName=${encodeURIComponent(playerName)}`);
  };

  return (
    <>
      {playerName && <TopBar playerName={playerName} onLogout={handleLogout} />}
      {!playerName && <NameModal onSubmit={handleNameSubmit} />}
      <div className={`min-h-screen bg-gradient-to-br from-green-900 to-green-700 flex items-center justify-center p-8 ${playerName ? 'pt-20' : ''}`}>
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
          <h1 className="text-4xl font-bold text-center mb-8 text-green-800">
            P2P3 Poker
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Peer-to-Peer Poker Protocol
          </p>

          <div className="space-y-6">
            <div>
              <label htmlFor="playerName" className="block text-sm font-medium text-gray-700 mb-2">
                Your Name
              </label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

