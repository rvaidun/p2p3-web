import type { Card, Rank, Suit } from '@/types';

export type HandRank =
  | 'royal-flush'
  | 'straight-flush'
  | 'four-of-a-kind'
  | 'full-house'
  | 'flush'
  | 'straight'
  | 'three-of-a-kind'
  | 'two-pair'
  | 'one-pair'
  | 'high-card';

export interface EvaluatedHand {
  rank: HandRank;
  cards: Card[];
  rankValue: number; // Numeric value for comparison (higher is better)
  tiebreaker: number[]; // Values for tie-breaking
}

const RANK_VALUES: Record<Rank, number> = {
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  'J': 11,
  'Q': 12,
  'K': 13,
  'A': 14,
};

const HAND_RANK_VALUES: Record<HandRank, number> = {
  'royal-flush': 10,
  'straight-flush': 9,
  'four-of-a-kind': 8,
  'full-house': 7,
  'flush': 6,
  'straight': 5,
  'three-of-a-kind': 4,
  'two-pair': 3,
  'one-pair': 2,
  'high-card': 1,
};

/**
 * Evaluate the best 5-card hand from 7 cards (2 hole + 5 community)
 */
export function evaluateHand(holeCards: Card[], communityCards: Card[]): EvaluatedHand {
  const allCards = [...holeCards, ...communityCards];
  
  if (allCards.length < 5) {
    throw new Error('Need at least 5 cards to evaluate hand');
  }
  
  // Generate all possible 5-card combinations
  const combinations = getCombinations(allCards, 5);
  
  // Evaluate each combination and find the best
  let bestHand: EvaluatedHand | null = null;
  
  for (const combo of combinations) {
    const evaluated = evaluateFiveCards(combo);
    if (!bestHand || compareHands(evaluated, bestHand) > 0) {
      bestHand = evaluated;
    }
  }
  
  if (!bestHand) {
    throw new Error('Failed to evaluate hand');
  }
  
  return bestHand;
}

/**
 * Evaluate a 5-card hand
 */
function evaluateFiveCards(cards: Card[]): EvaluatedHand {
  const sorted = [...cards].sort((a, b) => RANK_VALUES[b.rank] - RANK_VALUES[a.rank]);
  const ranks = sorted.map(c => RANK_VALUES[c.rank]);
  const suits = sorted.map(c => c.suit);
  
  const isFlush = suits.every(s => s === suits[0]);
  const isStraight = isStraightRanks(ranks);
  const isRoyal = isRoyalFlush(sorted);
  
  // Count rank occurrences
  const rankCounts = new Map<number, number>();
  for (const rank of ranks) {
    rankCounts.set(rank, (rankCounts.get(rank) || 0) + 1);
  }
  
  const counts = Array.from(rankCounts.values()).sort((a, b) => b - a);
  const rankValues = Array.from(rankCounts.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return b[0] - a[0];
    })
    .map(([rank]) => rank);
  
  if (isRoyal && isFlush) {
    return {
      rank: 'royal-flush',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['royal-flush'],
      tiebreaker: [],
    };
  }
  
  if (isStraight && isFlush) {
    return {
      rank: 'straight-flush',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['straight-flush'],
      tiebreaker: [Math.max(...ranks)],
    };
  }
  
  if (counts[0] === 4) {
    return {
      rank: 'four-of-a-kind',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['four-of-a-kind'],
      tiebreaker: [rankValues[0], rankValues[1]],
    };
  }
  
  if (counts[0] === 3 && counts[1] === 2) {
    return {
      rank: 'full-house',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['full-house'],
      tiebreaker: [rankValues[0], rankValues[1]],
    };
  }
  
  if (isFlush) {
    return {
      rank: 'flush',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['flush'],
      tiebreaker: ranks,
    };
  }
  
  if (isStraight) {
    return {
      rank: 'straight',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['straight'],
      tiebreaker: [Math.max(...ranks)],
    };
  }
  
  if (counts[0] === 3) {
    return {
      rank: 'three-of-a-kind',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['three-of-a-kind'],
      tiebreaker: [rankValues[0], ...ranks.filter(r => r !== rankValues[0]).slice(0, 2)],
    };
  }
  
  if (counts[0] === 2 && counts[1] === 2) {
    const pairs = rankValues.slice(0, 2);
    const kickers = ranks.filter(r => !pairs.includes(r)).slice(0, 1);
    return {
      rank: 'two-pair',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['two-pair'],
      tiebreaker: [...pairs.sort((a, b) => b - a), ...kickers],
    };
  }
  
  if (counts[0] === 2) {
    const pair = rankValues[0];
    const kickers = ranks.filter(r => r !== pair).slice(0, 3);
    return {
      rank: 'one-pair',
      cards: sorted,
      rankValue: HAND_RANK_VALUES['one-pair'],
      tiebreaker: [pair, ...kickers],
    };
  }
  
  return {
    rank: 'high-card',
    cards: sorted,
    rankValue: HAND_RANK_VALUES['high-card'],
    tiebreaker: ranks,
  };
}

/**
 * Check if ranks form a straight
 */
function isStraightRanks(ranks: number[]): boolean {
  const sorted = [...new Set(ranks)].sort((a, b) => a - b);
  
  // Check for regular straight
  if (sorted.length === 5) {
    for (let i = 1; i < 5; i++) {
      if (sorted[i] !== sorted[i - 1] + 1) {
        // Check for A-2-3-4-5 straight (wheel)
        if (sorted[0] === 2 && sorted[1] === 3 && sorted[2] === 4 && sorted[3] === 5 && sorted[4] === 14) {
          return true;
        }
        return false;
      }
    }
    return true;
  }
  
  return false;
}

/**
 * Check if cards form a royal flush (A-K-Q-J-10 of same suit)
 */
function isRoyalFlush(cards: Card[]): boolean {
  if (cards.length !== 5) return false;
  const suits = cards.map(c => c.suit);
  const ranks = cards.map(c => c.rank);
  const isFlush = suits.every(s => s === suits[0]);
  const hasRoyal = ['A', 'K', 'Q', 'J', '10'].every(r => ranks.includes(r));
  return isFlush && hasRoyal;
}

/**
 * Compare two hands
 * Returns: 1 if hand1 > hand2, -1 if hand1 < hand2, 0 if equal
 */
export function compareHands(hand1: EvaluatedHand, hand2: EvaluatedHand): number {
  // Compare by rank value
  if (hand1.rankValue !== hand2.rankValue) {
    return hand1.rankValue - hand2.rankValue;
  }
  
  // Compare tiebreakers
  for (let i = 0; i < Math.max(hand1.tiebreaker.length, hand2.tiebreaker.length); i++) {
    const t1 = hand1.tiebreaker[i] || 0;
    const t2 = hand2.tiebreaker[i] || 0;
    if (t1 !== t2) {
      return t1 - t2;
    }
  }
  
  return 0;
}

/**
 * Get all combinations of k elements from array
 */
function getCombinations<T>(array: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (k > array.length) return [];
  
  const combinations: T[][] = [];
  
  for (let i = 0; i <= array.length - k; i++) {
    const head = array[i];
    const tailCombos = getCombinations(array.slice(i + 1), k - 1);
    for (const combo of tailCombos) {
      combinations.push([head, ...combo]);
    }
  }
  
  return combinations;
}

/**
 * Get hand rank display name
 */
export function getHandRankName(rank: HandRank): string {
  const names: Record<HandRank, string> = {
    'royal-flush': 'Royal Flush',
    'straight-flush': 'Straight Flush',
    'four-of-a-kind': 'Four of a Kind',
    'full-house': 'Full House',
    'flush': 'Flush',
    'straight': 'Straight',
    'three-of-a-kind': 'Three of a Kind',
    'two-pair': 'Two Pair',
    'one-pair': 'One Pair',
    'high-card': 'High Card',
  };
  return names[rank];
}

