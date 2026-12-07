import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bar, Btn, Card, Chips, Muted, Pill, Screen } from '../../components/ui';
import { CountSheet } from '../../components/CountSheet';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { CATS, isLow, ItemDef, ITEMS, needOf } from '../../lib/constants';
import { C } from '../../lib/theme';

export default function AdminStock() {
  const { sites, stock, d, setStockCount } = useData();
  const router = useRouter();
  const toast = useToast();
  const [site, setSite] = useState('all');
  const [cat, setCat] = useState<(typeof CATS)[number]>('All');
  const [edit, setEdit] = useState<ItemDef | null>(null);

  const list = site === 'all' ? sites : sites.filter((s) => s.id === site);
  const one = site === 'all' ? undefined : sites.find((s) => s.id === site);

  return (
    <Screen title="Stock" sub={`In hand · ${d.lowTotal} low across canteens`} footer={<Btn label="Order from vendors" icon="car-outline" onPress={() => router.push('/admin/vendors')} />}>
      <Chips value={site} onChange={setSite} options={[{ value: 'all', label: 'All canteens' }, ...sites.map((s) => ({ value: s.id, label: s.name.split(' ')[0] }))]} />
      <Chips value={cat} onChange={setCat} options={CATS.map((c) => ({ value: c, label: c }))} />
      {one ? <Muted>Tap an item to update the count after a delivery or a stock check.</Muted> : <Muted>Pick one canteen to update its counts.</Muted>}
      {ITEMS.filter((it) => cat === 'All' || it.cat === cat).map((it) => {
        const have = list.reduce((a, s) => a + (stock[s.id]?.[it.id] ?? 0), 0);
        const need = list.reduce((a, s) => a + needOf(s, it), 0);
        const low = isLow(have, need);
        return (
          <Card key={it.id} style={{ padding: 0 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${it.name}, ${have} ${it.unit} in hand`} onPress={() => (one ? setEdit(it) : toast('Pick one canteen to update its counts'))} style={{ padding: 14, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{it.name}</Text>
                <Pill kind={low ? 'late' : 'done'} text={low ? 'Low' : 'OK'} />
              </View>
              <Bar pct={need ? (have * 100) / need : 0} color={low ? C.orange : C.navy} />
              <Muted>In hand {have} {it.unit} · needed {need} {it.unit}</Muted>
            </Pressable>
          </Card>
        );
      })}
      {sites.length === 0 ? <Muted>Add a canteen first.</Muted> : null}
      <CountSheet item={edit} need={edit && one ? needOf(one, edit) : 0} have={edit && one ? stock[one.id]?.[edit.id] ?? 0 : 0} onClose={() => setEdit(null)}
        onSave={async (q) => { if (edit && one) { try { await setStockCount(one.id, edit.id, q); toast('Count saved'); } catch { toast('Could not save. Check your connection.'); } } }} />
    </Screen>
  );
}
