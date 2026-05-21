/**
 * Schema-Enums (handgeschrieben).
 * Vollständiger Database-Type wird in Woche 1 regeneriert via:
 *   npx supabase gen types typescript --project-id pkjxhubmmdzyrddzsxnh > src/lib/database.types.ts
 */

export type Department = 'dev' | 'sales' | 'cs' | 'marketing' | 'leadership';
export type UserRole = 'user' | 'admin';
export type MatchStage = 'group' | 'r16' | 'qf' | 'sf' | 'third' | 'final';
export type MatchStatus =
  | 'scheduled'
  | 'live'
  | 'finished'
  | 'postponed'
  | 'cancelled';
export type MatchEventType =
  | 'goal'
  | 'own_goal'
  | 'penalty'
  | 'yellow'
  | 'red'
  | 'sub';
export type BonusTipKind =
  | 'first_scorer'
  | 'btts'
  | 'over_2_5'
  | 'cards_over'
  | 'penalty';
