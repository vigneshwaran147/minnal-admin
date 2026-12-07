import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, H2, IconBtn, Muted, Row, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { isLow, ITEMS, needOf } from '../../lib/constants';
import { dayLabel, fmt, todayStr } from '../../lib/format';
import { C } from '../../lib/theme';

const Mode = ({ color, label, amt }: { color: string; label: string; amt: number }) => (
  <View style={{ flex: 1, gap: 2 }}>
    <Row gap={6}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} /><Text style={{ fontSize: 12, fontWeight: '600', color: C.muted }}>{label}</Text></Row>
    <Text style={{ fontSize: 16, fontWeight: '800', color: C.navy }}>{fmt(amt)}</Text>
  </View>
);

export default function SiteToday() {
  const { profile, signOut } = useAuth();
  const data = useData();
  const router = useRouter();
  const toast = useToast();
  const sid = profile?.siteId ?? '';
  const site = data.sites.find((s) => s.id === sid);
  const todays = data.sales.filter((s) => s.siteId === sid && s.date === todayStr());
  const sum = (m?: 'cash' | 'upi' | 'card') => todays.filter((s) => !m || s.mode === m).reduce((a, s) => a + s.amount, 0);
  const closed = data.dayCloses.some((c) => c.siteId === sid);
  const team = data.people.filter((p) => p.siteId === sid);
  const present = team.filter((p) => (data.attendance.find((a) => a.personId === p.id)?.status ?? 'Present') === 'Present').length;
  const low = site ? ITEMS.filter((it) => isLow(data.stock[sid]?.[it.id] ?? 0, needOf(site, it))).length : 0;
  const waiting = data.stockReqs.filter((r) => r.status === 'pending').length + data.staffReqs.filter((r) => r.status === 'pending').length;
  const incoming = data.stockReqs.filter((r) => r.status === 'ordered');

  const receive = async (r: (typeof incoming)[number]) => {
    try { await data.receiveStock(r); toast('Stock received and added to your list'); } catch { toast('Could not save. Check your connection.'); }
  };

  if (!profile?.siteId) {
    return <Screen title="Not assigned" right={<IconBtn icon="log-out-outline" label="Switch role" onPress={signOut} />}><Muted>Your account is not linked to a canteen yet. Ask the admin.</Muted></Screen>;
  }

  return (
    <Screen title={site?.name ?? 'Your canteen'} sub={`Site manager · ${dayLabel()}`} right={<IconBtn icon="log-out-outline" label="Switch role" onPress={signOut} />}>
      <Card style={{ padding: 16, gap: 12 }}>
        <View><Muted>Sales today</Muted><Text style={{ fontSize: 32, fontWeight: '800', color: C.navy, letterSpacing: -0.8 }}>{fmt(sum())}</Text></View>
        <Row gap={8}><Mode color={C.navy} label="Cash" amt={sum('cash')} /><Mode color={C.orange} label="UPI" amt={sum('upi')} /><Mode color={C.gold} label="Card" amt={sum('card')} /></Row>
      </Card>
      {closed ? (
        <Row style={{ padding: 12, borderRadius: 16, backgroundColor: '#DCF1EE' }}><Ionicons name="checkmark-circle" size={20} color="#0B5A52" /><Text style={{ color: '#0B5A52', fontWeight: '700', fontSize: 14 }}>Day closed. Sales are locked.</Text></Row>
      ) : null}
      <Row>
        <Card onPress={() => router.push('/site/team')} label="Team today" style={{ flex: 1, padding: 14, gap: 2 }}><Muted>Team today</Muted><Text style={{ fontSize: 22, fontWeight: '800', color: C.navy }}>{present} / {team.length}</Text><Text style={{ fontSize: 12.5, fontWeight: '600', color: '#8F3F04' }}>{team.length - present} not in</Text></Card>
        <Card onPress={() => router.push('/site/stock')} label="Stock" style={{ flex: 1, padding: 14, gap: 2 }}><Muted>Stock</Muted><Text style={{ fontSize: 22, fontWeight: '800', color: C.navy }}>{low} low</Text><Text style={{ fontSize: 12.5, fontWeight: '600', color: '#8F3F04' }}>{low ? 'Tap to request' : 'All stocked'}</Text></Card>
      </Row>
      {waiting > 0 ? <Card style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}><Ionicons name="time-outline" size={20} color={C.navy} /><Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }}>{waiting} request{waiting > 1 ? 's' : ''} waiting for admin</Text></Card> : null}
      {incoming.map((r) => (
        <Card key={r.id} style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}><Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>Stock on the way</Text><Muted>{r.lines.map((l) => `${l.item} ${l.qty} ${l.unit}`).join(', ')}</Muted></View>
          <Pressable accessibilityRole="button" onPress={() => receive(r)} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.navy, justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '700', fontSize: 13.5 }}>Received</Text></Pressable>
        </Card>
      ))}
      <H2>Quick actions</H2>
      <Row>
        {([['cash-outline', 'Record sale', '/site/sales'], ['cube-outline', 'Request stock', '/site/stock'], ['receipt-outline', 'Add expense', '/site/spend']] as const).map(([ic, label, to]) => (
          <Card key={label} onPress={() => router.push(to)} label={label} style={{ flex: 1, minHeight: 82, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={20} color={C.navy} /></View>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: C.navy }}>{label}</Text>
          </Card>
        ))}
      </Row>
    </Screen>
  );
}
