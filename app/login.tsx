import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../lib/auth';
import { makeSeed } from '../lib/seed';
import { Muted } from '../components/ui';
import { C } from '../lib/theme';

const SITES = makeSeed().sites;

function Choice({ icon, title, sub, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${sub}`} onPress={onPress}
      style={({ pressed }) => ({ minHeight: 68, borderRadius: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={22} color="#fff" /></View>
      <View style={{ flex: 1 }}><Text style={{ fontSize: 16, fontWeight: '800', color: C.ink }}>{title}</Text><Muted>{sub}</Muted></View>
      <Ionicons name="chevron-forward" size={20} color={C.muted} />
    </Pressable>
  );
}

export default function Login() {
  const { signInAs } = useAuth();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ground }} contentContainerStyle={{ padding: 24, paddingTop: insets.top + 40, paddingBottom: 40, gap: 14 }}>
      <View style={{ alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <Image source={require('../assets/logo.jpg')} accessibilityLabel="Minnal Foods logo" style={{ width: 110, height: 110, borderRadius: 55 }} />
        <Text style={{ fontSize: 28, fontWeight: '800', color: C.navy }}>Minnal Admin</Text>
        <Text style={{ fontSize: 15, color: C.muted, textAlign: 'center' }}>Run every canteen, from counter to books.</Text>
      </View>
      <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 0.6 }}>SIGN IN AS</Text>
      <Choice icon="shield-checkmark" title="Admin" sub="All canteens, money, vendors, people" onPress={() => signInAs({ name: 'Admin', role: 'admin' })} />
      <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 0.6, marginTop: 8 }}>SITE MANAGER</Text>
      {SITES.map((s) => (
        <Choice key={s.id} icon="storefront" title={s.name} sub={`${s.type} · sees this canteen only`} onPress={() => signInAs({ name: 'Manager', role: 'site', siteId: s.id })} />
      ))}
      <View style={{ marginTop: 10, alignItems: 'center' }}><Muted>Prototype with sample data. Changes stay on this phone.</Muted></View>
    </ScrollView>
  );
}
