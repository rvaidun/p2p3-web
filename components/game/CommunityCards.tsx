'use client';

import type { Card } from '@/types';
import CardComponent from './Card';

interface CommunityCardsProps {
  cards: Card[];
  phase: 'pre-flop' | 'flop' | 'turn' | 'river' | 'showdown';
}

export default function CommunityCards({ cards, phase }: CommunityCardsProps) {
  const cardsToShow = (() => {
    switch (phase) {
      case 'pre-flop':
        return [];
      case 'flop':
        return cards.slice(0, 3);
      case 'turn':
        return cards.slice(0, 4);
      case 'river':
      case 'showdown':
        return cards;
      default:
        return cards;
    }
  })();

  return (
    <div className="flex flex-col items-center">
      <div className="text-lg font-semibold mb-4">
        {phase === 'pre-flop' && 'Pre-Flop'}
        {phase === 'flop' && 'Flop'}
        {phase === 'turn' && 'Turn'}
        {phase === 'river' && 'River'}
        {phase === 'showdown' && 'Showdown'}
      </div>
      <div className="flex gap-4">
        {cardsToShow.map((card, index) => (
          <CardComponent key={index} card={card} faceUp={true} />
        ))}
        {cardsToShow.length === 0 && (
          <div className="w-16 h-24 bg-gray-200 rounded-lg border-2 border-dashed border-gray-400 flex items-center justify-center">
            <span className="text-gray-400 text-xs">No cards</span>
          </div>
        )}
      </div>
    </div>
  );
}

