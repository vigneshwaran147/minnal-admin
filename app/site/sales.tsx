import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Card, Field, H2, HLine, Muted, Row, Screen, Sheet, Tag } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { MODE_LABEL } from '../../lib/constants';
import { fmt, num, timeOf, todayStr } from '../../lib/format';
import { Mode } from '../../lib/types';
import { C } from '../../lib/theme';

export default function SiteSales() {
  const { profile } = useAuth();
  const { sales, dayCloses, addSale, closeDay, siteOf } = useData();
  const toast = useToast();
  const sid = profile?.siteId ?? '';
  const [v, setV] = useState({ cash: '', upi: '', card: '' });
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const todays = sales.filter((s) => s.siteId === sid && s.date === todayStr()).sort((a, b) => b.createdAt - a.createdAt);
  const total = todays.reduce((a, s) => a + s.amount, 0);
  const cash = todays.filter((s) => s.mode === 'cash').reduce((a, s) => a + s.amount, 0);
  const closed = dayCloses.some((c) => c.siteId === sid);

  const save = async () => {
    if (closed) { toast('Today is closed. Sales are locked.'); return; }
    const modes = (['cash', 'upi', 'card'] as Mode[]).filter((m) => num(v[m]) > 0);
    if (!modes.length) { toast('Enter an amount first'); return; }
    setBusy(true);
    try { for (const m of modes) await addSale(sid, m, num(v[m])); setV({ cash: '', upi: '', card: '' }); toast('Sale saved'); }
    catch { toast('Could not save. Check your connection.'); }
    finally { setBusy(false); }
  };
  const close = async () => {
    try { await closeDay(sid); setConfirm(false); toast(`Day closed. Cash to deposit: ${fmt(cash)}`); } catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title="Record sale" sub={`${siteOf(sid)?.name ?? ''} · today`}
      footer={<><Btn label={closed ? 'Day closed' : 'Save entry'} icon="checkmark" disabled={closed} busy={busy} onPress={save} />
        <Btn label="Close the day" kind="secondary" icon="time-outline" disabled={closed} onPress={() => setConfirm(true)} /></>}>
      <Field label="Cash received" prefix="₹" value={v.cash} onChangeText={(t) => setV({ ...v, cash: t })} keyboardType="number-pad" placeholder="0" editable={!closed} />
      <Field label="UPI received" prefix="₹" value={v.upi} onChangeText={(t) => setV({ ...v, upi: t })} keyboardType="number-pad" placeholder="0" editable={!closed} />
      <Field label="Card swiped" prefix="₹" value={v.card} onChangeText={(t) => setV({ ...v, card: t })} keyboardType="number-pad" placeholder="0" editable={!closed} />
      <Card style={{ padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }}>Total today so far</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: C.navy }}>{fmt(total)}</Text>
      </Card>
      <H2>Latest entries</H2>
      <Card style={{ paddingHorizontal: 14 }}>
        {todays.length === 0 ? <Muted style={{ paddingVertical: 14 }}>No sales recorded yet today.</Muted> : null}
        {todays.slice(0, 5).map((e, i) => (
          <View key={e.id}>
            {i > 0 ? <HLine /> : null}
            <Row style={{ minHeight: 44 }}><Text style={{ width: 66, color: C.muted, fontSize: 12.5 }}>{timeOf(e.createdAt)}</Text><View style={{ flex: 1, alignItems: 'flex-start' }}><Tag text={MODE_LABEL[e.mode]} /></View><Text style={{ fontWeight: '800', color: C.navy }}>{fmt(e.amount)}</Text></Row>
          </View>
        ))}
      </Card>
      <Sheet visible={confirm} onClose={() => setConfirm(false)} title="Close the day?">
        <Row style={{ justifyContent: 'space-between' }}><Muted>Total sales</Muted><Text style={{ fontWeight: '800' }}>{fmt(total)}</Text></Row>
        <Row style={{ justifyContent: 'space-between' }}><Muted>Cash to deposit</Muted><Text style={{ fontWeight: '800' }}>{fmt(cash)}</Text></Row>
        <Muted>After closing, no more sales can be added today.</Muted>
        <Btn label="Close day" icon="checkmark" onPress={close} />
        <Btn label="Not yet" kind="ghost" onPress={() => setConfirm(false)} />
      </Sheet>
    </Screen>
  );
}
