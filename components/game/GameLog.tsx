'use client';

import { useGameStore } from '@/lib/game/state';

export default function GameLog() {
  const transactionLog = useGameStore((state) => state.transactionLog);

  return (
    <div className="bg-purple-800/60 backdrop-blur-sm text-green-300 p-2 rounded-lg border border-purple-600/50 h-48 overflow-y-auto font-mono text-xs shadow-lg">
      <div className="font-semibold mb-1 text-yellow-300 text-xs">Log</div>
      {transactionLog.length === 0 ? (
        <div className="text-gray-400 text-xs">No transactions yet...</div>
      ) : (
        <div className="space-y-0.5">
          {transactionLog.slice(-10).map((entry, index) => (
            <div key={index} className="border-b border-purple-600/30 pb-0.5">
              <span className="text-gray-400 text-xs">
                [{new Date(entry.timestamp).toLocaleTimeString()}]
              </span>{' '}
              <span className="text-blue-300 text-xs">[{entry.process}]</span>{' '}
              <span className="text-purple-300 text-xs">[{entry.playerId?.substring(0, 8)}...]</span>{' '}
              <span className="text-xs">{entry.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

