'use client';

import { useGameStore } from '@/lib/game/state';
import PlayerSeat from './PlayerSeat';
import CommunityCards from './CommunityCards';
import BettingControls from './BettingControls';
import GameLog from './GameLog';

interface PokerTableProps {
  currentPlayerId: string;
  onBet: (amount: number) => void;
  onCall: () => void;
  onRaise: (amount: number) => void;
  onFold: () => void;
  onCheck: () => void;
}

// 10 fixed seat positions evenly distributed around the oval table
// Calculate positions using angles (36 degrees apart for 10 seats)
// Table is 800px wide (400px radius) and 500px tall (250px radius)
const TABLE_WIDTH = 800;
const TABLE_HEIGHT = 500;
const TABLE_CENTER_X = TABLE_WIDTH / 2;
const TABLE_CENTER_Y = TABLE_HEIGHT / 2;
const SEAT_DISTANCE = 10; // Distance from table edge - closer to table

// Generate 10 evenly spaced positions around the oval
const generateSeatPositions = () => {
  const seats = [];
  for (let i = 0; i < 10; i++) {
    // Start at top (90 degrees) and go clockwise
    // Angle in degrees, converted to radians
    const angleDeg = 90 - (i * 36); // 36 degrees per seat (360/10)
    const angleRad = (angleDeg * Math.PI) / 180;
    
    // For an oval, we need to calculate position on ellipse
    // Using parametric form: x = a*cos(θ), y = b*sin(θ)
    const a = TABLE_WIDTH / 2; // semi-major axis
    const b = TABLE_HEIGHT / 2; // semi-minor axis
    
    // Point on ellipse
    const ellipseX = a * Math.cos(angleRad);
    const ellipseY = b * Math.sin(angleRad);
    
    // Normalize to get unit vector pointing outward
    const distance = Math.sqrt(ellipseX * ellipseX + ellipseY * ellipseY);
    const unitX = ellipseX / distance;
    const unitY = ellipseY / distance;
    
    // Position seat outside the table
    const seatX = TABLE_CENTER_X + ellipseX + (unitX * SEAT_DISTANCE);
    const seatY = TABLE_CENTER_Y + ellipseY + (unitY * SEAT_DISTANCE);
    
    // Determine position label for styling
    let position: 'top' | 'bottom' | 'left' | 'right';
    if (angleDeg >= -45 && angleDeg <= 45) position = 'top';
    else if (angleDeg > 45 && angleDeg < 135) position = 'left';
    else if (angleDeg >= 135 || angleDeg <= -135) position = 'bottom';
    else position = 'right';
    
    seats.push({
      id: i,
      x: seatX,
      y: seatY,
      angle: angleDeg,
      position,
    });
  }
  return seats;
};

const SEAT_POSITIONS = generateSeatPositions();

export default function PokerTable({
  currentPlayerId,
  onBet,
  onCall,
  onRaise,
  onFold,
  onCheck,
}: PokerTableProps) {
  const {
    players,
    phase,
    communityCards,
    pot,
    currentBet,
    bettingOrder,
    currentPlayerIndex,
  } = useGameStore();

  const currentPlayer = players.find((p) => p.id === currentPlayerId);
  const activePlayerId = bettingOrder[currentPlayerIndex];
  const isCurrentPlayerActive = activePlayerId === currentPlayerId;

  // Create a map of seatId to player, ensuring each player appears only once
  // Use a Set to track which players have been assigned
  const seatToPlayerMap = new Map<number, typeof players[0]>();
  const assignedPlayerIds = new Set<string>();
  
  // Assign each player to the first available seat
  players.forEach((player) => {
    if (!assignedPlayerIds.has(player.id)) {
      // Find first available seat
      for (let seatId = 0; seatId < 10; seatId++) {
        if (!seatToPlayerMap.has(seatId)) {
          seatToPlayerMap.set(seatId, player);
          assignedPlayerIds.add(player.id);
          break;
        }
      }
    }
  });

  const getPlayerForSeat = (seatId: number) => {
    return seatToPlayerMap.get(seatId) || null;
  };

  const handleSitIn = (seatId: number) => {
    // TODO: Implement sit-in functionality
    console.log('Sit in at seat', seatId);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 relative pb-40">
      {/* Table Layout */}
      <div className="relative w-full max-w-5xl flex items-center justify-center">
        {/* Oval Poker Table */}
        <div className="relative w-[800px] h-[500px]">
          {/* Brown table border/rail */}
          <div className="absolute inset-0 bg-amber-900 rounded-[50%] border-8 border-amber-800 shadow-2xl">
            {/* Green playing surface */}
            <div className="absolute inset-[20px] bg-green-700 rounded-[50%] border-4 border-green-600">
              {/* Center pot display - white circle */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-gray-300">
                <span className="text-black font-bold text-lg">{pot}</span>
              </div>

              {/* Community Cards in center */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-12">
                <CommunityCards cards={communityCards} phase={phase as any} />
              </div>
            </div>
          </div>

          {/* Seat positions evenly distributed around the oval table */}
          {SEAT_POSITIONS.map(seat => {
            const player = getPlayerForSeat(seat.id);
            return (
              <div
                key={seat.id}
                className="absolute w-32"
                style={{
                  left: `${seat.x}px`,
                  top: `${seat.y}px`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {player ? (
                  <PlayerSeat
                    player={player}
                    isCurrentPlayer={player.id === currentPlayerId}
                    isActive={player.id === activePlayerId}
                    position={seat.position}
                  />
                ) : (
                  <button
                    onClick={() => handleSitIn(seat.id)}
                    className="w-full bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                  >
                    Sit In
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Betting Controls */}
        {isCurrentPlayerActive && currentPlayer && (
          <div className="absolute bottom-40 left-1/2 transform -translate-x-1/2 z-30">
            <BettingControls
              currentBet={currentBet}
              playerChips={currentPlayer.chips}
              playerCurrentBet={currentPlayer.currentBet}
              onBet={onBet}
              onCall={onCall}
              onRaise={onRaise}
              onFold={onFold}
              onCheck={onCheck}
            />
          </div>
        )}

        {/* Game Phase Display */}
        <div className="absolute top-8 right-8 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold z-30">
          {phase.toUpperCase()}
        </div>
      </div>

      {/* Game Log - smaller and more transparent */}
      <div className="absolute bottom-32 left-4 w-64 z-40">
        <GameLog />
      </div>
    </div>
  );
}

