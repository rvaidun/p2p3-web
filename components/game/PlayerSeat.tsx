'use client';

import type { Player } from '@/types';
import Card from './Card';

interface PlayerSeatProps {
  player: Player;
  isCurrentPlayer?: boolean;
  isActive?: boolean;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export default function PlayerSeat({
  player,
  isCurrentPlayer = false,
  isActive = false,
  position = 'bottom',
}: PlayerSeatProps) {
  const showCards = isCurrentPlayer || player.isFolded;
  
  return (
    <div
      className={`
        flex flex-col items-center p-3 rounded-lg border-2 transition-all min-w-[120px]
        ${isActive ? 'border-yellow-400 bg-yellow-900/80 shadow-lg shadow-yellow-500/50' : 'border-purple-400 bg-purple-800/90'}
        ${player.isFolded ? 'opacity-50' : ''}
        ${isCurrentPlayer ? 'ring-2 ring-blue-400' : ''}
      `}
    >
      <div className="text-base font-bold text-white">{player.name}</div>
      {player.isDealer && (
        <div className="text-xs bg-yellow-500 text-black px-2 py-1 rounded mt-1 font-semibold">DEALER</div>
      )}
      <div className="text-sm text-gray-200 mt-1">Chips: {player.chips}</div>
      {player.currentBet > 0 && (
        <div className="text-sm font-bold text-green-300 mt-1">Bet: {player.currentBet}</div>
      )}
      {player.isFolded && (
        <div className="text-sm text-red-300 mt-1 font-bold">FOLDED</div>
      )}
      
      {player.holeCards && player.holeCards.length > 0 && (
        <div className="flex gap-1 mt-2">
          {player.holeCards.map((card, index) => (
            <Card
              key={index}
              card={card}
              faceUp={showCards}
            />
          ))}
        </div>
      )}
    </div>
  );
}

