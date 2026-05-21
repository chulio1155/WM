/**
 * Platzhalter-Typen für das Supabase-Schema.
 * Wird in Woche 1 nach Migration regeneriert via:
 *   npx supabase gen types typescript --project-id YOUR-REF > src/lib/database.types.ts
 */

export type Department =
  | 'dev'
  | 'sales'
  | 'cs'
  | 'marketing'
  | 'leadership';

export type MatchStage = 'group' | 'r16' | 'qf' | 'sf' | 'final';
export type MatchStatus = 'scheduled' | 'live' | 'finished';
export type UserRole = 'user' | 'admin';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          department: Department;
          department_locked: boolean;
          champion_team_id: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & {
          id: string;
          display_name: string;
          department: Department;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      department: Department;
      match_stage: MatchStage;
      match_status: MatchStatus;
      user_role: UserRole;
    };
  };
}
