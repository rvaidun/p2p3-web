// Card types
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
}

export interface CardMapping {
  card: Card;
  tp: bigint; // Plaintext token
}

// Cryptographic types
export type CBL = number; // Cryptographic Byte Length
export type P = bigint; // Prime number
export type KE = bigint; // Encryption key
export type KD = bigint; // Decryption key
export type TP = bigint; // Plaintext token
export type TE = [bigint, bigint]; // Encrypted token (ElGamal ciphertext pair)

export interface KeyPair {
  KE: KE;
  KD: KD;
}

// Player types
export interface Player {
  id: string;
  name: string;
  isDealer: boolean;
  chips: number;
  currentBet: number;
  isFolded: boolean;
  isActive: boolean;
  holeCards?: Card[];
  keyPair?: KeyPair;
}

// Game state types
export type GamePhase = 
  | 'waiting'
  | 'rochambeau'
  | 'deck-generation'
  | 'dealing'
  | 'pre-flop'
  | 'flop'
  | 'turn'
  | 'river'
  | 'showdown'
  | 'finished';

export interface GameState {
  gameId: string;
  phase: GamePhase;
  players: Player[];
  dealer: string | null;
  communityCards: Card[];
  pot: number;
  currentBet: number;
  bettingRound: number;
  bettingOrder: string[];
  currentPlayerIndex: number;
  red: TE[]; // Randomized Encrypted Deck
  cardMappings: CardMapping[];
  transactionLog: TransactionLogEntry[];
}

export interface TransactionLogEntry {
  timestamp: number;
  process: string;
  playerId: string;
  message: string;
  data?: unknown;
}

// Path types
export type EncryptionPath = string[]; // Array of player IDs
export type DecryptionPath = string[]; // Array of player IDs (self-terminating for private operations)

// Client-side types
export interface ClientState {
  playerName: string;
}

