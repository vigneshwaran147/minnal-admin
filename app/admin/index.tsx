import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, H2, Muted, Row, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { fmt, fmtL, dayLabel } from '../../lib/format';
import { C } from '../../lib/theme';

function Kpi({ label, value, color, onPress }: { label: string; value: string; color: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} label={`${label} ${value}`} style={{ flex: 1, padding: 14, gap: 2 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: C.muted }}>{label}</Text>
      <Text style={{ fontSize: 24, fontWeight: '800', color, letterSpacing: -0.5 }}>{value}</Text>
    </Card>
  );
}

export default function AdminHome() {
  const { profile } = useAuth();
  const data = useData();
  const router = useRouter();
  const toast = useToast();
  const { d, sites, stockReqs, staffReqs, siteOf } = data;
  const pendingStock = stockReqs.filter((r) => r.status === 'pending');
  const pendingStaff = staffReqs.filter((r) => r.status === 'pending');
  const waiting = pendingStock.length + pendingStaff.length;

  const run = async (fn: () => Promise<void>, ok: string) => {
    try { await fn(); toast(ok); } catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title={`Vanakkam, ${profile?.name?.split(' ')[0] ?? 'Admin'}`} sub={`${dayLabel()} · ${sites.length} canteens`}>
      {sites.length === 0 ? (
        <Card style={{ padding: 16, gap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: C.navy }}>Add your first canteen</Text>
          <Muted>Canteens hold your staff, stock, sales and rent. Add one, then add people to it.</Muted>
          <Btn label="Add canteen" icon="add" onPress={() => router.push('/admin/locations')} />
        </Card>
      ) : null}
      <Row><Kpi label="Sales this month" value={fmtL(d.salesTotal)} color={C.navy} onPress={() => router.push('/admin/money')} />
        <Kpi label="Expenses" value={fmtL(d.expTotal)} color="#8F3F04" onPress={() => router.push('/admin/money')} /></Row>
      <Row><Kpi label="Net profit" value={fmtL(d.net)} color="#0B5A52" onPress={() => router.push('/admin/money')} />
        <Kpi label="Sales today" value={fmt(d.todayAll)} color={C.navy} onPress={() => router.push('/admin/money')} /></Row>

      <H2 right={<Muted>{waiting} waiting</Muted>}>Needs your approval</H2>
      {pendingStock.map((r) => (
        <Card key={r.id} style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{siteOf(r.siteId)?.name ?? 'Canteen'}</Text>
            <Muted>Stock: {r.lines.map((l) => `${l.item} ${l.qty} ${l.unit}`).join(', ')}</Muted>
          </View>
          <Pressable accessibilityRole="button" onPress={() => run(() => data.approveStock(r), 'Approved and sent to vendors')}
            style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.navy, justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Approve</Text>
          </Pressable>
        </Card>
      ))}
      {pendingStaff.map((r) => (
        <Card key={r.id} style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{siteOf(r.siteId)?.name ?? 'Canteen'}</Text>
            <Muted>Staff: needs {r.count} more {r.role.toLowerCase()}{r.count > 1 ? 's' : ''}</Muted>
          </View>
          <Pressable accessibilityRole="button" onPress={() => run(() => data.approveStaff(r), 'Approved. Move someone in from People.')}
            style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.navy, justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Approve</Text>
          </Pressable>
        </Card>
      ))}
      {waiting === 0 ? <Card style={{ padding: 16 }}><Muted>All caught up. Requests from site managers show up here.</Muted></Card> : null}

      <Card onPress={() => router.push('/admin/stock')} label="Open stock" style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Ionicons name="warning-outline" size={22} color="#8F3F04" />
        <Text style={{ flex: 1, fontSize: 14.5, fontWeight: '700', color: C.ink }}>{d.lowTotal} items running low across canteens</Text>
        <Ionicons name="chevron-forward" size={17} color={C.muted} />
      </Card>

      <H2>Quick actions</H2>
      <Row>
        {([['restaurant-outline', 'Menu', '/admin/menu'], ['car-outline', 'Vendors', '/admin/vendors'], ['storefront-outline', 'Canteens', '/admin/locations'], ['people-outline', 'People', '/admin/people']] as const).map(([ic, label, to]) => (
          <Card key={label} onPress={() => router.push(to)} label={label} style={{ flex: 1, minHeight: 82, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={ic} size={20} color={C.navy} />
            </View>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: C.navy }}>{label}</Text>
          </Card>
        ))}
      </Row>
    </Screen>
  );
}
