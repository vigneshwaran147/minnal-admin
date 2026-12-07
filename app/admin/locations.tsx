import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Btn, Card, Chips, Field, IconBtn, Muted, Row, Screen, Sheet, Stepper, Tag } from '../../components/ui';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { SITE_TYPES } from '../../lib/constants';
import { fmt, fmtK, fmtL } from '../../lib/format';
import { C } from '../../lib/theme';

const St = ({ l, v }: { l: string; v: string }) => (
  <View style={{ flex: 1 }}><Text style={{ fontSize: 11, color: C.muted, fontWeight: '600' }}>{l}</Text><Text style={{ fontSize: 14, fontWeight: '800', color: C.navy }}>{v}</Text></View>
);

export default function Locations() {
  const { sites, people, d, addSite } = useData();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('IT firm');
  const [rent, setRent] = useState(0);
  const [need, setNeed] = useState(3);
  const [size, setSize] = useState('1');

  const save = async () => {
    if (!name.trim()) { toast('Enter a name first'); return; }
    try {
      await addSite({ name: name.trim(), type, rent, need, size: parseFloat(size) });
      setOpen(false); setName(''); setRent(0); toast('Canteen added');
    } catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title="Canteens" sub="Per month" back right={<IconBtn icon="add" label="Add canteen" onPress={() => setOpen(true)} />}>
      {sites.map((s) => {
        const b = d.siteSales(s.id);
        const pay = people.filter((p) => p.siteId === s.id).reduce((a, p) => a + p.pay, 0);
        return (
          <Card key={s.id} onPress={() => router.push(`/admin/location/${s.id}`)} label={s.name} style={{ padding: 14, gap: 8 }}>
            <Row>
              <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: C.ink }}>{s.name}</Text>
              <Tag text={s.type} />
              <Muted>{d.count(s.id)} staff</Muted>
            </Row>
            <Row>
              <St l="Sales" v={fmtL(b.total)} /><St l="Rent" v={fmtK(s.rent)} /><St l="Pay" v={fmtK(pay)} /><St l="Left" v={fmtL(b.total - s.rent - pay)} />
            </Row>
          </Card>
        );
      })}
      <Muted>Left = sales minus rent and pay. Tap a canteen to change rent or see its team.</Muted>
      <Sheet visible={open} onClose={() => setOpen(false)} title="Add canteen">
        <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Orion Tech Park" />
        <Chips value={type} onChange={setType} options={SITE_TYPES.map((t) => ({ value: t, label: t }))} />
        <Row style={{ justifyContent: 'space-between' }}><Text style={{ fontSize: 14, fontWeight: '600' }}>Rent {fmt(rent)}</Text><Stepper text="±₹5K" what="rent" onUp={() => setRent(rent + 5000)} onDown={() => setRent(Math.max(0, rent - 5000))} /></Row>
        <Row style={{ justifyContent: 'space-between' }}><Text style={{ fontSize: 14, fontWeight: '600' }}>Staff needed: {need}</Text><Stepper text="±1" what="staff needed" onUp={() => setNeed(need + 1)} onDown={() => setNeed(Math.max(1, need - 1))} /></Row>
        <Text style={{ fontSize: 13, fontWeight: '600' }}>Size (sets how much stock it needs)</Text>
        <Chips value={size} onChange={setSize} options={[{ value: '0.5', label: 'Small' }, { value: '1', label: 'Medium' }, { value: '1.5', label: 'Large' }]} />
        <Btn label="Add canteen" icon="checkmark" onPress={save} />
      </Sheet>
    </Screen>
  );
}
