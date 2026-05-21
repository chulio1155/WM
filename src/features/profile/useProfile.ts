import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/features/auth/AuthProvider';

import type { Profile } from './types';

export type ProfileState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'ready'; profile: Profile }
  | { status: 'error'; error: string };

/**
 * Lädt das eigene Profil zum aktuell eingeloggten User.
 * Liefert `missing`, wenn noch kein Profil-Row existiert → Onboarding zeigen.
 */
export function useProfile() {
  const { user, session } = useAuth();
  const [state, setState] = useState<ProfileState>({ status: 'idle' });

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setState({ status: 'idle' });
      return;
    }
    setState({ status: 'loading' });

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      setState({ status: 'error', error: error.message });
      return;
    }
    if (!data) {
      setState({ status: 'missing' });
      return;
    }
    setState({ status: 'ready', profile: data as unknown as Profile });
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile, session?.access_token]);

  return { state, refresh: fetchProfile };
}
