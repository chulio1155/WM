import type { Department, UserRole } from '@/lib/database.types';

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  department: Department;
  department_locked: boolean;
  champion_team_id: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export const DEPARTMENT_LABELS: Record<Department, string> = {
  dev: 'Software Development',
  sales: 'Sales',
  cs: 'Customer Success',
  marketing: 'Marketing',
  leadership: 'Leadership',
};

export const DEPARTMENTS: Department[] = [
  'dev',
  'sales',
  'cs',
  'marketing',
  'leadership',
];
