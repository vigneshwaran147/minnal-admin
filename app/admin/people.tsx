import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Btn, Card, Chips, Field, IconBtn, Notice, Row, Screen, Sheet, Stepper, Tag } from '../../components/ui';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { STAFF_ROLES } from '../../lib/constants';
import { fmt } from '../../lib/format';
import { C } from '../../lib/theme';

export default function People() {
  const { people, sites, d, siteOf, addPerson } = useData();
  const router = useRouter();
  const toast = useToast();
  const [site, setSite] = useState('all');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Cook');
  const [siteId, setSiteId] = useState('');
  const [pay, setPay] = useState(15000);

  const shown = people.filter((p) => site === 'all' || p.siteId === site);
  const short = d.shortSites.map((s) => `${s.name} needs ${d.shortBy(s)} more`).join(' · ');

  const save = async () => {
    const sid = siteId || sites[0]?.id;
    if (!name.trim()) { toast('Enter a name first'); return; }
    if (!sid) { toast('Add a canteen first'); return; }
    try { await addPerson({ name: name.trim(), role, siteId: sid, pay, phone }); setOpen(false); setName(''); setPhone(''); toast(`${name.trim()} added`); }
    catch { toast('Could not save. Check your connection.'); }
  };

  return (
    <Screen title="People" sub={`${people.length} staff · ${sites.length} canteens`} right={<IconBtn icon="add" label="Add person" onPress={() => setOpen(true)} />}>
      <Chips value={site} onChange={setSite} options={[{ value: 'all', label: `All ${people.length}` }, ...sites.map((s) => ({ value: s.id, label: `${s.name.split(' ')[0]} ${d.count(s.id)}` }))]} />
      {d.shortSites.length ? <Notice text={`Short on staff: ${short}.`} /> : null}
      {shown.map((p) => (
        <Card key={p.id} onPress={() => router.push(`/admin/person/${p.id}`)} label={p.name} style={{ padding: 10, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66 }}>
          <Avatar name={p.name} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{p.name}</Text>
            <Row style={{ marginTop: 4 }}><Tag text={p.role} /><Text style={{ fontSize: 12.5, color: C.muted }}>{siteOf(p.siteId)?.name}</Text></Row>
          </View>
          <View style={{ alignItems: 'flex-end' }}><Text style={{ fontSize: 11.5, color: C.muted }}>Monthly</Text><Text style={{ fontSize: 14, fontWeight: '800', color: C.navy }}>{fmt(p.pay)}</Text></View>
        </Card>
      ))}
      {shown.length === 0 ? <Text style={{ color: C.muted }}>No staff yet. Tap + to add someone.</Text> : null}
      <Sheet visible={open} onClose={() => setOpen(false)} title="Add person">
        <Field label="Name" value={name} onChangeText={setName} placeholder="Full name" />
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Optional" />
        <Chips value={role} onChange={setRole} options={STAFF_ROLES.map((r) => ({ value: r, label: r }))} />
        <Chips value={siteId || sites[0]?.id || ''} onChange={setSiteId} options={sites.map((s) => ({ value: s.id, label: s.name.split(' ')[0] }))} />
        <Row style={{ justifyContent: 'space-between' }}><Text style={{ fontSize: 14, fontWeight: '600' }}>Salary {fmt(pay)}</Text><Stepper text="±₹500" what="salary" onUp={() => setPay(pay + 500)} onDown={() => setPay(Math.max(0, pay - 500))} /></Row>
        <Btn label="Add to team" icon="checkmark" onPress={save} />
      </Sheet>
    </Screen>
  );
}
