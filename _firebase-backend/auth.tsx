import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as fbSignOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import { Profile } from './types';

interface AuthState {
  loading: boolean;
  signedIn: boolean;
  profile: Profile | null;
  noProfile: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState>(null as unknown as AuthState);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [noProfile, setNoProfile] = useState(false);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    const unsub = onAuthStateChanged(auth, (user) => {
      if (unsubProfile) { unsubProfile(); unsubProfile = null; }
      if (!user) {
        setSignedIn(false); setProfile(null); setNoProfile(false); setLoading(false);
        return;
      }
      setSignedIn(true);
      unsubProfile = onSnapshot(
        doc(db, 'users', user.uid),
        (snap) => {
          if (snap.exists()) { setProfile({ uid: user.uid, ...(snap.data() as Omit<Profile, 'uid'>) }); setNoProfile(false); }
          else { setProfile(null); setNoProfile(true); }
          setLoading(false);
        },
        () => { setProfile(null); setNoProfile(true); setLoading(false); }
      );
    });
    return () => { unsub(); if (unsubProfile) unsubProfile(); };
  }, []);

  const value: AuthState = {
    loading, signedIn, profile, noProfile,
    signIn: async (email, password) => { await signInWithEmailAndPassword(auth, email.trim(), password); },
    resetPassword: async (email) => { await sendPasswordResetEmail(auth, email.trim()); },
    signOut: async () => { await fbSignOut(auth); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
