import type { GameState, Player, GamePhase, Card, TE, TransactionLogEntry, ClientState } from '@/types';
import { create } from 'zustand';
import { playerNameCookie } from '@/lib/utils/cookies';

interface ClientStore extends ClientState {
  setPlayerName: (name: string) => void;
  logout: () => void;
  initialize: (name: string) => void;
}

// Initialize with empty string - will be set from server cookie or client cookie
const initialClientState: ClientState = {
  playerName: '',
};

export const useClientStore = create<ClientStore>((set) => ({
  ...initialClientState,
  setPlayerName: (name) => {
    playerNameCookie.set(name);
    set({ playerName: name });
  },
  logout: () => {
    playerNameCookie.delete();
    set({ playerName: '' });
  },
  initialize: (name: string) => {
    // Initialize from server-provided cookie value
    set({ playerName: name });
  },
}));



const initialState: GameState = {
  gameId: '',
  phase: 'waiting',
  players: [],
  dealer: null,
  communityCards: [],
  pot: 0,
  currentBet: 0,
  bettingRound: 0,
  bettingOrder: [],
  currentPlayerIndex: 0,
  red: [],
  cardMappings: [],
  transactionLog: [],
};

interface GameStore extends GameState {
  // Actions
  setPhase: (phase: GamePhase) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  updatePlayer: (playerId: string, updates: Partial<Player>) => void;
  setDealer: (playerId: string) => void;
  setCommunityCards: (cards: Card[]) => void;
  addCommunityCard: (card: Card) => void;
  setPot: (pot: number) => void;
  addToPot: (amount: number) => void;
  setCurrentBet: (bet: number) => void;
  setBettingRound: (round: number) => void;
  setBettingOrder: (order: string[]) => void;
  setCurrentPlayerIndex: (index: number) => void;
  setRED: (red: TE[]) => void;
  setCardMappings: (mappings: Array<{ card: Card; tp: bigint }>) => void;
  addTransactionLog: (entry: TransactionLogEntry) => void;
  setGameId: (gameId: string) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,
  
  setPhase: (phase) => set({ phase }),
  
  addPlayer: (player) =>
    set((state) => ({
      players: [...state.players, player],
    })),
  
  removePlayer: (playerId) =>
    set((state) => ({
      players: state.players.filter((p) => p.id !== playerId),
    })),
  
  updatePlayer: (playerId, updates) =>
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId ? { ...p, ...updates } : p
      ),
    })),
  
  setDealer: (playerId) => set({ dealer: playerId }),
  
  setCommunityCards: (cards) => set({ communityCards: cards }),
  
  addCommunityCard: (card) =>
    set((state) => ({
      communityCards: [...state.communityCards, card],
    })),
  
  setPot: (pot) => set({ pot }),
  
  addToPot: (amount) =>
    set((state) => ({
      pot: state.pot + amount,
    })),
  
  setCurrentBet: (bet) => set({ currentBet: bet }),
  
  setBettingRound: (round) => set({ bettingRound: round }),
  
  setBettingOrder: (order) => set({ bettingOrder: order }),
  
  setCurrentPlayerIndex: (index) => set({ currentPlayerIndex: index }),
  
  setRED: (red) => set({ red }),
  
  setCardMappings: (mappings) => set({ cardMappings: mappings }),
  
  addTransactionLog: (entry) =>
    set((state) => ({
      transactionLog: [...state.transactionLog, entry],
    })),
  
  setGameId: (gameId) => set({ gameId }),
  
  resetGame: () => set(initialState),
}));

