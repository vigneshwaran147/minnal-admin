import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../lib/auth';
import { DataProvider } from '../lib/data';
import { ToastProvider } from '../lib/toast';
import { C } from '../lib/theme';

function Gate() {
  const { loading, signedIn, profile } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const top = segments[0] as string | undefined;

  useEffect(() => {
    if (loading) return;
    if (!signedIn || !profile) { if (top !== 'login') router.replace('/login'); return; }
    const want = profile.role === 'admin' ? 'admin' : 'site';
    if (top !== want) router.replace(('/' + want) as '/admin');
  }, [loading, signedIn, profile, top, router]);

  if (loading) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.ground }}><ActivityIndicator color={C.navy} /></View>;
  }
  return <Slot />;
}

export default function Root() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <DataProvider>
          <ToastProvider>
            <View style={{ flex: 1, backgroundColor: '#EDE6D6', alignItems: 'center' }}>
              <View style={{ flex: 1, width: '100%', maxWidth: 520, backgroundColor: C.ground }}>
                <Gate />
              </View>
            </View>
          </ToastProvider>
        </DataProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
