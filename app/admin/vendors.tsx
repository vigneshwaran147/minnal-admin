import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Btn, Card, Chips, Field, IconBtn, Muted, Row, Screen, Sheet, Tag } from '../../components/ui';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { fmtK } from '../../lib/format';
import { C } from '../../lib/theme';

export default function Vendors() {
  const { vendors, addVendor } = useData();
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState('All');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [supplies, setSupplies] = useState('');
  const [every, setEvery] = useState('Weekly');
  const [terms, setTerms] = useState('15 days');

  const save = async () => {
    if (!name.trim()) { toast('Enter a name first'); return; }
    try { await addVendor({ name: name.trim(), supplies, every, terms }); setOpen(false); setName(''); setSupplies(''); toast('Vendor added'); }
    catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title="Vendors" sub="Who supplies what, and when" back right={<IconBtn icon="add" label="Add vendor" onPress={() => setOpen(true)} />}>
      <Chips value={f} onChange={setF} options={['All', 'Daily', 'Weekly', 'Other'].map((x) => ({ value: x, label: x }))} />
      {vendors.filter((v) => f === 'All' || v.cat === f).map((v) => (
        <Card key={v.id} onPress={() => router.push(`/admin/vendor/${v.id}`)} label={v.name} style={{ padding: 12, minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{v.name}</Text>
            <Muted>{v.supplies}</Muted>
            <Row><Tag text={v.every} /><Muted>Next {v.next}</Muted></Row>
          </View>
          <View style={{ alignItems: 'flex-end' }}><Muted>Due</Muted><Text style={{ fontSize: 14, fontWeight: '800', color: C.navy }}>{fmtK(v.due)}</Text></View>
        </Card>
      ))}
      {vendors.length === 0 ? <Muted>No vendors yet. Tap + to add one.</Muted> : null}
      <Sheet visible={open} onClose={() => setOpen(false)} title="Add vendor">
        <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Sri Balaji Provisions" />
        <Field label="What they supply" value={supplies} onChangeText={setSupplies} placeholder="Rice, dal, oil" />
        <Field label="How often" value={every} onChangeText={setEvery} placeholder="Daily, Weekly, Every 10 days" />
        <Field label="Payment terms" value={terms} onChangeText={setTerms} placeholder="15 days" />
        <Btn label="Add vendor" icon="checkmark" onPress={save} />
      </Sheet>
    </Screen>
  );
}
