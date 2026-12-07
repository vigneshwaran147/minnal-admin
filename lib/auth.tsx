import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Profile } from './types';

// Prototype auth: no passwords. Pick a role on the login screen.
interface AuthState {
  loading: boolean;
  signedIn: boolean;
  profile: Profile | null;
  signInAs: (p: Omit<Profile, 'uid'>) => Promise<void>;
  signOut: () => Promise<void>;
}
const Ctx = createContext<AuthState>(null as unknown as AuthState);
export const useAuth = () => useContext(Ctx);
const KEY = 'minnal-profile-v1';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).catch(() => null).then((v) => { if (v) { try { setProfile(JSON.parse(v)); } catch {} } }).finally(() => setLoading(false));
  }, []);
  const value: AuthState = {
    loading, signedIn: !!profile, profile,
    signInAs: async (p) => { const full = { uid: p.role + (p.siteId ?? ''), ...p }; setProfile(full); try { await AsyncStorage.setItem(KEY, JSON.stringify(full)); } catch {} },
    signOut: async () => { setProfile(null); try { await AsyncStorage.removeItem(KEY); } catch {} },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
