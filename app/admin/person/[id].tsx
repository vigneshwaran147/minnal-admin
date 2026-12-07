import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Btn, Card, Divider, H2, HLine, Muted, Row, Screen, Stat, Stepper } from '../../../components/ui';
import { useData } from '../../../lib/data';
import { useToast } from '../../../lib/toast';
import { fmt } from '../../../lib/format';
import { C } from '../../../lib/theme';

export default function PersonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people, siteOf, setPay, attendance } = useData();
  const router = useRouter();
  const toast = useToast();
  const p = people.find((x) => x.id === id);
  if (!p) return <Screen title="Person" back><Muted>Person not found.</Muted></Screen>;
  const today = attendance.find((a) => a.personId === p.id);
  const change = async (v: number) => { try { await setPay(p, v); } catch { toast('Could not save. Check your connection.'); } };

  return (
    <Screen title={p.name} sub={`${p.role} · ${siteOf(p.siteId)?.name ?? ''}`} back
      footer={<Btn label="Transfer or swap" icon="swap-horizontal" onPress={() => router.push(`/admin/transfer/${p.id}`)} />}>
      <Card><Row style={{ alignItems: 'stretch', gap: 0 }}>
        <Stat label="Salary" value={fmt(p.pay)} /><Divider /><Stat label="Today" value={today?.status ?? 'Not marked'} /><Divider /><Stat label="Joined" value={p.joined} />
      </Row></Card>
      <Card style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}><Muted>Change salary</Muted><Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>{fmt(p.pay)} per month</Text></View>
        <Stepper text="±₹500" what="salary" onUp={() => change(p.pay + 500)} onDown={() => change(p.pay - 500)} />
      </Card>
      <H2>Details</H2>
      <Card style={{ paddingHorizontal: 14 }}>
        <Row style={{ justifyContent: 'space-between', minHeight: 44 }}><Muted>Phone</Muted><Text style={{ fontWeight: '700' }}>{p.phone || 'Not added'}</Text></Row>
      </Card>
      <H2>Posting history</H2>
      <Card style={{ paddingHorizontal: 14 }}>
        {p.hist.map((h, i) => (
          <View key={i}>
            {i > 0 ? <HLine /> : null}
            <Row style={{ justifyContent: 'space-between', minHeight: 40 }}><Text style={{ fontWeight: '700', color: C.ink }}>{siteOf(h.siteId)?.name ?? 'Former canteen'}</Text><Muted>{h.from} to {h.to}</Muted></Row>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
