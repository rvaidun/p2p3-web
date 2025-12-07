'use client';

import { useState } from 'react';

interface BettingControlsProps {
  currentBet: number;
  playerChips: number;
  playerCurrentBet: number;
  onBet: (amount: number) => void;
  onCall: () => void;
  onRaise: (amount: number) => void;
  onFold: () => void;
  onCheck: () => void;
  disabled?: boolean;
}

export default function BettingControls({
  currentBet,
  playerChips,
  playerCurrentBet,
  onBet,
  onCall,
  onRaise,
  onFold,
  onCheck,
  disabled = false,
}: BettingControlsProps) {
  const [betAmount, setBetAmount] = useState(currentBet);
  const [showBetInput, setShowBetInput] = useState(false);

  const callAmount = Math.max(0, currentBet - playerCurrentBet);
  const canCheck = currentBet === playerCurrentBet;
  const canCall = callAmount > 0 && callAmount <= playerChips;
  const canBet = currentBet === 0;
  const canRaise = currentBet > 0 && betAmount > currentBet;

  const handleBet = () => {
    if (betAmount > 0 && betAmount <= playerChips) {
      onBet(betAmount);
      setShowBetInput(false);
    }
  };

  const handleRaise = () => {
    if (betAmount > currentBet && betAmount <= playerChips) {
      onRaise(betAmount);
      setShowBetInput(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-white rounded-lg shadow-lg border-2 border-gray-300">
      <div className="text-lg font-semibold">Your Turn</div>
      
      {showBetInput ? (
        <div className="flex flex-col gap-2 items-center">
          <input
            type="number"
            min={currentBet + 1}
            max={playerChips}
            value={betAmount}
            onChange={(e) => setBetAmount(Number(e.target.value))}
            className="border-2 border-gray-300 rounded px-4 py-2 text-center text-lg"
            disabled={disabled}
          />
          <div className="flex gap-2">
            <button
              onClick={canBet ? handleBet : handleRaise}
              disabled={disabled || betAmount <= currentBet || betAmount > playerChips}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {canBet ? 'Bet' : 'Raise'}
            </button>
            <button
              onClick={() => setShowBetInput(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 flex-wrap justify-center">
          {canCheck && (
            <button
              onClick={onCheck}
              disabled={disabled}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
            >
              Check
            </button>
          )}
          {canCall && (
            <button
              onClick={onCall}
              disabled={disabled}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
            >
              Call {callAmount}
            </button>
          )}
          {canBet && (
            <button
              onClick={() => setShowBetInput(true)}
              disabled={disabled}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
            >
              Bet
            </button>
          )}
          {canRaise && (
            <button
              onClick={() => {
                setBetAmount(currentBet + 1);
                setShowBetInput(true);
              }}
              disabled={disabled}
              className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
            >
              Raise
            </button>
          )}
          <button
            onClick={onFold}
            disabled={disabled}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
          >
            Fold
          </button>
          {playerChips > 0 && (
            <button
              onClick={() => {
                setBetAmount(playerChips);
                canBet ? handleBet() : handleRaise();
              }}
              disabled={disabled}
              className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
            >
              All-In ({playerChips})
            </button>
          )}
        </div>
      )}
      
      <div className="text-sm text-gray-600">
        Current bet: {currentBet} | Your bet: {playerCurrentBet} | Chips: {playerChips}
      </div>
    </div>
  );
}

