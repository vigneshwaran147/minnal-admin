import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Btn, Card, Divider, H2, HLine, Muted, Row, Screen, Sheet, Stat } from '../../../components/ui';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../../../lib/data';
import { useToast } from '../../../lib/toast';
import { fmt } from '../../../lib/format';
import { C } from '../../../lib/theme';

export default function VendorDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { vendors, payVendor, placeOrder } = useData();
  const toast = useToast();
  const [pay, setPay] = useState(false);
  const v = vendors.find((x) => x.id === id);
  if (!v) return <Screen title="Vendor" back><Muted>Vendor not found.</Muted></Screen>;
  const ordered = !!v.orderedAt && Date.now() - v.orderedAt < 5 * 24 * 3600 * 1000;

  const doPay = async (amt: number) => {
    try { await payVendor(v, amt); setPay(false); toast(`${fmt(amt)} paid to ${v.name}`); } catch { toast('Could not save. Check your connection.'); }
  };
  const order = async () => {
    if (ordered) { toast('Already ordered'); return; }
    try { await placeOrder(v); toast(`Order sent to ${v.name}`); } catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title={v.name} sub={`${v.supplies} · ${v.every}`} back
      footer={<><Btn label={ordered ? 'Order sent' : "Place this week's order"} icon="send" disabled={ordered} onPress={order} />
        <Btn label={v.due > 0 ? 'Record payment' : 'Nothing due'} kind="secondary" icon="cash-outline" disabled={v.due <= 0} onPress={() => setPay(true)} /></>}>
      <Card><Row style={{ alignItems: 'stretch', gap: 0 }}><Stat label="Due" value={fmt(v.due)} /><Divider /><Stat label="Terms" value={v.terms} /><Divider /><Stat label="Next" value={v.next} /></Row></Card>
      <H2>Usual supply</H2>
      <Card style={{ paddingHorizontal: 14 }}>
        {v.items.length === 0 ? <Muted style={{ paddingVertical: 12 }}>No items listed yet.</Muted> : null}
        {v.items.map((i, k) => (
          <View key={i.name}>
            {k > 0 ? <HLine /> : null}
            <Row style={{ justifyContent: 'space-between', minHeight: 42 }}><Text style={{ fontWeight: '600', color: C.ink }}>{i.name}</Text><Text style={{ fontWeight: '800' }}>{i.qty}</Text></Row>
          </View>
        ))}
      </Card>
      <H2>Recent deliveries</H2>
      <Card style={{ paddingHorizontal: 14 }}>
        {v.recent.length === 0 ? <Muted style={{ paddingVertical: 12 }}>No deliveries yet.</Muted> : null}
        {v.recent.map((r, k) => (
          <View key={r + k}>
            {k > 0 ? <HLine /> : null}
            <Row style={{ minHeight: 40 }}><Ionicons name="checkmark" size={18} color="#0B5A52" /><Text style={{ fontWeight: '600', color: C.ink }}>{r}</Text></Row>
          </View>
        ))}
      </Card>
      <Sheet visible={pay} onClose={() => setPay(false)} title={`Pay ${v.name}`}>
        <Muted>Due {fmt(v.due)}</Muted>
        <Btn label={`Pay full ${fmt(v.due)}`} onPress={() => doPay(v.due)} />
        <Btn label={`Pay half ${fmt(Math.round(v.due / 2))}`} kind="secondary" onPress={() => doPay(Math.round(v.due / 2))} />
        <Btn label="Cancel" kind="ghost" onPress={() => setPay(false)} />
      </Sheet>
    </Screen>
  );
}
