import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Muted, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { C } from '../../lib/theme';

export default function More() {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const { resetDemo } = useData();
  const toast = useToast();
  const rows = [
    { icon: 'restaurant-outline', label: 'Menu planner', to: '/admin/menu' },
    { icon: 'car-outline', label: 'Vendors', to: '/admin/vendors' },
    { icon: 'storefront-outline', label: 'Canteens, rent and pay', to: '/admin/locations' },
  ] as const;
  return (
    <Screen title="More" sub={`${profile?.name ?? ''} · Admin`}>
      {rows.map((r) => (
        <Card key={r.label} onPress={() => router.push(r.to)} label={r.label} style={{ minHeight: 56, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={r.icon} size={19} color={C.navy} /></View>
          <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: C.ink }}>{r.label}</Text>
          <Ionicons name="chevron-forward" size={17} color={C.muted} />
        </Card>
      ))}
      <Card onPress={signOut} label="Switch role" style={{ minHeight: 56, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="log-out-outline" size={19} color={C.navy} /></View>
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: C.ink }}>Switch role</Text>
      </Card>
      <Card onPress={async () => { await resetDemo(); toast('Sample data restored'); }} label="Reset sample data" style={{ minHeight: 56, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="refresh-outline" size={19} color={C.navy} /></View>
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: C.ink }}>Reset sample data</Text>
      </Card>
      <Muted>Prototype: all data is sample data stored on this phone.</Muted>
    </Screen>
  );
}
