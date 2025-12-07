'use client';

import type { Card as CardType } from '@/types';

interface CardProps {
  card: CardType;
  faceUp?: boolean;
  className?: string;
}

const suitSymbols: Record<CardType['suit'], string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

const suitColors: Record<CardType['suit'], string> = {
  hearts: 'text-red-600',
  diamonds: 'text-red-600',
  clubs: 'text-black',
  spades: 'text-black',
};

export default function Card({ card, faceUp = true, className = '' }: CardProps) {
  if (!faceUp) {
    return (
      <div className={`w-16 h-24 bg-blue-900 rounded-lg border-2 border-gray-300 shadow-lg flex items-center justify-center ${className}`}>
        <div className="text-white text-2xl">🂠</div>
      </div>
    );
  }

  return (
    <div className={`w-16 h-24 bg-white rounded-lg border-2 border-gray-800 shadow-lg flex flex-col items-center justify-center p-2 ${className}`}>
      <div className={`text-2xl font-bold ${suitColors[card.suit]}`}>
        {card.rank}
      </div>
      <div className={`text-3xl ${suitColors[card.suit]}`}>
        {suitSymbols[card.suit]}
      </div>
    </div>
  );
}

