import { z } from 'zod';
import type { TE, P, EncryptionPath, DecryptionPath } from '@/types';

// Base message schema
export const BaseMessageSchema = z.object({
  type: z.string(),
  gameId: z.string(),
  playerId: z.string(),
  timestamp: z.number(),
});

// Process A: Deck Generation
export const ProcessAMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-a'),
  step: z.enum(['generate-p', 'broadcast-p', 'encrypt-deck', 'broadcast-red']),
  data: z.union([
    z.object({ p: z.string().transform(s => BigInt(s)) }), // generate-p, broadcast-p
    z.object({ 
      tes: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      path: z.array(z.string()),
      nextPlayer: z.string(),
    }), // encrypt-deck
    z.object({ red: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)) }), // broadcast-red
  ]),
});

// Process B: Deal
export const ProcessBMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-b'),
  step: z.enum(['select-cards', 'broadcast-remaining']),
  data: z.union([
    z.object({
      selectedTEs: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      remainingRED: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      nextPlayer: z.string(),
    }), // select-cards
    z.object({
      remainingRED: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
    }), // broadcast-remaining
  ]),
});

// Process C: Private Card Reveal
export const ProcessCMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-c'),
  step: z.enum(['decrypt-request', 'decrypt', 'reveal-complete']),
  data: z.union([
    z.object({
      tes: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      path: z.array(z.string()),
      nextPlayer: z.string(),
    }), // decrypt-request
    z.object({
      partiallyDecrypted: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      nextPlayer: z.string(),
    }), // decrypt
    z.object({
      tps: z.array(z.string().transform(s => BigInt(s))),
    }), // reveal-complete (only to initiating player)
  ]),
});

// Process D: Community Card Selection
export const ProcessDMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-d'),
  step: z.enum(['select-community', 'decrypt', 'reveal-community']),
  data: z.union([
    z.object({
      tes: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      path: z.array(z.string()),
      nextPlayer: z.string(),
    }), // select-community
    z.object({
      partiallyDecrypted: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      nextPlayer: z.string(),
    }), // decrypt
    z.object({
      tps: z.array(z.string().transform(s => BigInt(s))),
    }), // reveal-community (broadcast to all)
  ]),
});

// Process E: Betting
export const ProcessEMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-e'),
  step: z.enum(['betting-settings', 'betting-order', 'bet-action', 'round-complete', 'showdown']),
  data: z.union([
    z.object({
      blinds: z.object({ small: z.number(), big: z.number() }),
      limits: z.object({ min: z.number(), max: z.number() }).optional(),
    }), // betting-settings
    z.object({
      order: z.array(z.string()),
    }), // betting-order
    z.object({
      action: z.enum(['bet', 'call', 'raise', 'fold', 'check']),
      amount: z.number().optional(),
      playerId: z.string(),
    }), // bet-action
    z.object({
      pot: z.number(),
      nextPhase: z.string(),
    }), // round-complete
    z.object({
      hands: z.record(z.string(), z.object({
        cards: z.array(z.object({ suit: z.string(), rank: z.string() })),
        handRank: z.string(),
      })),
      winner: z.string(),
    }), // showdown
  ]),
});

// Process F: Dropout Handling
export const ProcessFMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-f'),
  step: z.enum(['rekey-init', 'rekey-encrypt', 'rekey-complete']),
  data: z.union([
    z.object({
      droppedPlayerId: z.string(),
    }), // rekey-init
    z.object({
      rkd: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      nextPlayer: z.string(),
    }), // rekey-encrypt
    z.object({
      newRED: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
    }), // rekey-complete
  ]),
});

// Process G: Rochambeau
export const ProcessGMessageSchema = BaseMessageSchema.extend({
  type: z.literal('process-g'),
  step: z.enum(['encrypt-mappings', 'select-value', 'reveal-keys', 'determine-winner']),
  data: z.union([
    z.object({
      encryptedMappings: z.array(z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE)),
      nextPlayer: z.string(),
    }), // encrypt-mappings
    z.object({
      selectedValue: z.tuple([z.string(), z.string()]).transform(([a, b]) => [BigInt(a), BigInt(b)] as TE),
      nextPlayer: z.string(),
    }), // select-value
    z.object({
      ke: z.string().transform(s => BigInt(s)),
    }), // reveal-keys
    z.object({
      winner: z.string(),
      dealer: z.string(),
    }), // determine-winner
  ]),
});

// Union of all message types
export const ProtocolMessageSchema = z.discriminatedUnion('type', [
  ProcessAMessageSchema,
  ProcessBMessageSchema,
  ProcessCMessageSchema,
  ProcessDMessageSchema,
  ProcessEMessageSchema,
  ProcessFMessageSchema,
  ProcessGMessageSchema,
]);

export type ProtocolMessage = z.infer<typeof ProtocolMessageSchema>;
export type ProcessAMessage = z.infer<typeof ProcessAMessageSchema>;
export type ProcessBMessage = z.infer<typeof ProcessBMessageSchema>;
export type ProcessCMessage = z.infer<typeof ProcessCMessageSchema>;
export type ProcessDMessage = z.infer<typeof ProcessDMessageSchema>;
export type ProcessEMessage = z.infer<typeof ProcessEMessageSchema>;
export type ProcessFMessage = z.infer<typeof ProcessFMessageSchema>;
export type ProcessGMessage = z.infer<typeof ProcessGMessageSchema>;

