import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bar, Btn, Card, Chips, Field, H2, Muted, Row, Screen, Segmented, Sheet } from '../../components/ui';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { fmtL, monthLabel, num } from '../../lib/format';
import { C } from '../../lib/theme';

const Legend = ({ color, label, amt, pct }: { color: string; label: string; amt: string; pct: number }) => (
  <Row style={{ minHeight: 30 }}>
    <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: color }} />
    <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: C.ink }}>{label}</Text>
    <Text style={{ fontSize: 14, fontWeight: '800', color: C.navy }}>{amt}</Text>
    <Text style={{ width: 42, textAlign: 'right', fontSize: 12.5, color: C.muted }}>{pct}%</Text>
  </Row>
);

export default function Money() {
  const { d, sites, addOtherExpense } = useData();
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<'sales' | 'fin'>('sales');
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<'utility' | 'other'>('utility');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');

  const total = d.salesTotal || 1;
  const pc = Math.round((d.mode.cash * 100) / total);
  const pu = Math.round((d.mode.upi * 100) / total);
  const pk = d.salesTotal ? 100 - pc - pu : 0;
  const maxSite = Math.max(1, ...sites.map((s) => d.siteSales(s.id).total));

  const save = async () => {
    if (num(amt) <= 0) { toast('Enter an amount first'); return; }
    try {
      await addOtherExpense({ kind, category: kind === 'utility' ? 'Gas and utilities' : 'Other', amount: num(amt), note });
      setOpen(false); setAmt(''); setNote(''); toast('Expense saved');
    } catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title="Money" sub={`${monthLabel()} · all canteens`}>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'sales', label: 'Sales' }, { value: 'fin', label: 'Finance' }]} />
      {tab === 'sales' ? (
        <>
          <Card style={{ padding: 16, gap: 10 }}>
            <View>
              <Muted>Total sales</Muted>
              <Text style={{ fontSize: 32, fontWeight: '800', color: C.navy, letterSpacing: -0.8 }}>{fmtL(d.salesTotal)}</Text>
            </View>
            <View style={{ flexDirection: 'row', borderRadius: 8, overflow: 'hidden', gap: 2 }}>
              <View style={{ flex: Math.max(pc, 0.01), height: 16, backgroundColor: C.navy }} />
              <View style={{ flex: Math.max(pu, 0.01), height: 16, backgroundColor: C.orange }} />
              <View style={{ flex: Math.max(pk, 0.01), height: 16, backgroundColor: C.gold }} />
            </View>
            <Legend color={C.navy} label="Cash" amt={fmtL(d.mode.cash)} pct={pc} />
            <Legend color={C.orange} label="UPI" amt={fmtL(d.mode.upi)} pct={pu} />
            <Legend color={C.gold} label="Card" amt={fmtL(d.mode.card)} pct={pk} />
          </Card>
          <H2>By canteen</H2>
          {sites.map((s) => {
            const t = d.siteSales(s.id).total;
            return (
              <Row key={s.id} style={{ minHeight: 40 }}>
                <Text style={{ width: 130, fontSize: 13, fontWeight: '600', color: C.ink }} numberOfLines={1}>{s.name}</Text>
                <View style={{ flex: 1 }}><Bar pct={(t * 100) / maxSite} color={C.navy} h={10} /></View>
                <Text style={{ width: 62, textAlign: 'right', fontSize: 13, fontWeight: '800', color: C.navy }}>{fmtL(t)}</Text>
              </Row>
            );
          })}
        </>
      ) : (
        <>
          <Card style={{ padding: 16 }}>
            <Muted>Net profit</Muted>
            <Text style={{ fontSize: 34, fontWeight: '800', color: C.navy, letterSpacing: -0.8 }}>{fmtL(d.net)}</Text>
            <Muted>Sales minus every expense</Muted>
          </Card>
          <Row>
            <Card style={{ flex: 1, padding: 14 }}><Muted>Total sales</Muted><Text style={{ fontSize: 22, fontWeight: '800', color: '#0B5A52' }}>{fmtL(d.salesTotal)}</Text></Card>
            <Card style={{ flex: 1, padding: 14 }}><Muted>Total expenses</Muted><Text style={{ fontSize: 22, fontWeight: '800', color: '#8F3F04' }}>{fmtL(d.expTotal)}</Text></Card>
          </Row>
          <H2>Where the money went</H2>
          <Card style={{ padding: 16, gap: 14 }}>
            {d.expRows.map((r) => (
              <View key={r.name} style={{ gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }}>{r.name}</Text>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: C.navy }}>{fmtL(r.amount)}</Text>
                </Row>
                <Bar pct={(r.amount * 100) / (d.expTotal || 1)} h={10} />
              </View>
            ))}
          </Card>
          <Muted>Salaries and rent count as one month of payroll and rent for all canteens.</Muted>
          <Btn label="Profit by canteen" kind="secondary" icon="storefront-outline" onPress={() => router.push('/admin/locations')} />
          <Btn label="Add gas, utility or other expense" icon="add" onPress={() => setOpen(true)} />
        </>
      )}
      <Sheet visible={open} onClose={() => setOpen(false)} title="Add expense">
        <Chips value={kind} onChange={setKind} options={[{ value: 'utility', label: 'Gas and utilities' }, { value: 'other', label: 'Other' }]} />
        <Field label="Amount" prefix="₹" value={amt} onChangeText={setAmt} keyboardType="number-pad" placeholder="0" />
        <Field label="Note" value={note} onChangeText={setNote} placeholder="What was it for?" />
        <Btn label="Save expense" icon="checkmark" onPress={save} />
      </Sheet>
    </Screen>
  );
}
