'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import PokerTable from '@/components/game/PokerTable';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useGameStore, useClientStore } from '@/lib/game/state';
import { useCrypto } from '@/hooks/useCrypto';
import type { ProtocolMessage } from '@/lib/protocol/types';
import { GameEngine } from '@/lib/game/engine';

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.id as string;
  const playerName = useClientStore((state) => state.playerName);
  const [isDealer, setIsDealer] = useState(false);
  const [playerId] = useState(() => `player-${Math.random().toString(36).substring(2, 15)}`);
  const [engine] = useState(() => new GameEngine(gameId));
  
  const { isConnected, sendMessage, onMessage } = useWebSocket(playerId, gameId);
  const { generateKeys } = useCrypto();
  const addPlayer = useGameStore((state) => state.addPlayer);
  const setGameId = useGameStore((state) => state.setGameId);

  useEffect(() => {
    setGameId(gameId);
    
    // Add current player to game only if not already added
    const players = useGameStore.getState().players;
    const playerExists = players.some(p => p.id === playerId);
    
    if (!playerExists) {
      addPlayer({
        id: playerId,
        name: playerName,
        isDealer,
        chips: 1000,
        currentBet: 0,
        isFolded: false,
        isActive: true,
      });
    }

    // Set up message handler
    const unsubscribe = onMessage(async (message: ProtocolMessage) => {
      await engine.handleMessage(message);
    });

    return unsubscribe;
  }, [gameId, playerId, playerName, isDealer, addPlayer, setGameId, onMessage, engine]);

  const handleBet = (amount: number) => {
    const message: ProtocolMessage = {
      type: 'process-e',
      step: 'bet-action',
      gameId,
      playerId,
      timestamp: Date.now(),
      data: {
        action: 'bet',
        amount,
        playerId,
      },
    };
    sendMessage(message);
  };

  const handleCall = () => {
    const message: ProtocolMessage = {
      type: 'process-e',
      step: 'bet-action',
      gameId,
      playerId,
      timestamp: Date.now(),
      data: {
        action: 'call',
        playerId,
      },
    };
    sendMessage(message);
  };

  const handleRaise = (amount: number) => {
    const message: ProtocolMessage = {
      type: 'process-e',
      step: 'bet-action',
      gameId,
      playerId,
      timestamp: Date.now(),
      data: {
        action: 'raise',
        amount,
        playerId,
      },
    };
    sendMessage(message);
  };

  const handleFold = () => {
    const message: ProtocolMessage = {
      type: 'process-e',
      step: 'bet-action',
      gameId,
      playerId,
      timestamp: Date.now(),
      data: {
        action: 'fold',
        playerId,
      },
    };
    sendMessage(message);
  };

  const handleCheck = () => {
    const message: ProtocolMessage = {
      type: 'process-e',
      step: 'bet-action',
      gameId,
      playerId,
      timestamp: Date.now(),
      data: {
        action: 'check',
        playerId,
      },
    };
    sendMessage(message);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-purple-900 flex items-center justify-center">
        <div className="text-white text-xl">
          Connecting to game server...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-purple-900 flex flex-col relative">
      {/* Header Navigation */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-2">
        {/* Hamburger Menu */}
        <button
          onClick={() => {
            // TODO: Implement menu functionality
            console.log('Menu clicked');
          }}
          className="w-8 h-8 flex flex-col justify-center items-center gap-1 text-white hover:bg-purple-800 rounded p-1"
        >
          <div className="w-5 h-0.5 bg-white"></div>
          <div className="w-5 h-0.5 bg-white"></div>
          <div className="w-5 h-0.5 bg-white"></div>
        </button>
        
        {/* Lobby Button */}
        <button
          onClick={() => router.push('/')}
          className="bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
        >
          &lt; Lobby
        </button>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 overflow-hidden">
        <PokerTable
          currentPlayerId={playerId}
          onBet={handleBet}
          onCall={handleCall}
          onRaise={handleRaise}
          onFold={handleFold}
          onCheck={handleCheck}
        />
      </div>

      {/* Bottom Input/Chat Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-purple-800/90 border-t border-purple-700 p-4">
        <div className="max-w-7xl mx-auto flex gap-4">
          {/* Left side - Input fields */}
          <div className="flex flex-col gap-2 w-64">
            <input
              type="text"
              placeholder=""
              className="w-full bg-white/10 border border-white/20 rounded px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-white/40"
            />
            <input
              type="text"
              placeholder=""
              className="w-full bg-white/10 border border-white/20 rounded px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-white/40"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder=""
                className="flex-1 bg-white/10 border border-white/20 rounded px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-white/40"
              />
              <button className="text-white hover:text-gray-300">←</button>
              <button className="text-white hover:text-gray-300">😊</button>
              <button className="text-white hover:text-gray-300">📹</button>
            </div>
          </div>
          
          {/* Right side - Chat/Display area */}
          <div className="flex-1 bg-gray-800/50 rounded border border-gray-700/50 min-h-[120px] p-4">
            {/* Chat content area */}
            <div className="text-gray-400 text-sm">Chat area</div>
          </div>
        </div>
      </div>
    </div>
  );
}

