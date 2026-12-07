import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Btn, Muted, Notice, Screen, Segmented } from '../../../components/ui';
import { useData } from '../../../lib/data';
import { useToast } from '../../../lib/toast';
import { fmt } from '../../../lib/format';
import { C } from '../../../lib/theme';

function Option({ title, note, on, onPress }: { title: string; note: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={onPress}
      style={{ minHeight: 58, padding: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: '#fff', borderWidth: on ? 2 : 1, borderColor: on ? C.navy : C.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
        {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.navy }} /> : null}
      </View>
      <View style={{ flex: 1 }}><Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{title}</Text><Muted>{note}</Muted></View>
    </Pressable>
  );
}

export default function Transfer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people, sites, siteOf, d, movePerson, swapPeople } = useData();
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useState<'move' | 'swap'>('move');
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const p = people.find((x) => x.id === id);
  if (!p) return <Screen title="Transfer" back><Muted>Person not found.</Muted></Screen>;
  const from = siteOf(p.siteId);
  const isMove = mode === 'move';
  const targetSite = isMove ? sites.find((s) => s.id === target) : undefined;
  const targetPerson = !isMove ? people.find((x) => x.id === target) : undefined;
  const ready = isMove ? !!targetSite : !!targetPerson;

  let warn = `Pick a ${isMove ? 'canteen' : 'person'} to continue.`;
  if (ready && isMove && from) {
    const left = Math.max(0, from.need - (d.count(from.id) - 1));
    warn = left > 0 ? `${from.name} will be ${left} short. To keep both canteens full, try Swap instead.` : `${from.name} stays fully staffed. Pay stays ${fmt(p.pay)}.`;
  } else if (ready) warn = 'Both canteens keep the same headcount. Each person keeps their own pay.';

  const go = async () => {
    if (!ready) return;
    setBusy(true);
    try {
      if (isMove && targetSite) { await movePerson(p, targetSite.id); toast(`${p.name} moved to ${targetSite.name}`); }
      else if (targetPerson) { await swapPeople(p, targetPerson); toast('Swap done'); }
      router.back();
    } catch { toast('Could not save. Check your connection.'); }
    finally { setBusy(false); }
  };

  return (
    <Screen title="Transfer staff" sub={`${p.name} · now at ${from?.name ?? ''}`} back
      footer={<Btn label={ready ? (isMove ? `Confirm move to ${targetSite?.name}` : `Swap with ${targetPerson?.name}`) : 'Choose first'} icon="checkmark" disabled={!ready} busy={busy} onPress={go} />}>
      <Segmented value={mode} onChange={(m) => { setMode(m); setTarget(''); }} options={[{ value: 'move', label: 'Move' }, { value: 'swap', label: 'Swap with someone' }]} />
      {isMove
        ? sites.filter((s) => s.id !== p.siteId).map((s) => {
            const sh = d.shortBy(s);
            return <Option key={s.id} title={s.name} note={sh > 0 ? `Needs ${sh} more` : 'Fully staffed'} on={target === s.id} onPress={() => setTarget(s.id)} />;
          })
        : people.filter((x) => x.siteId !== p.siteId).map((x) => <Option key={x.id} title={x.name} note={`${x.role} · ${siteOf(x.siteId)?.name ?? ''}`} on={target === x.id} onPress={() => setTarget(x.id)} />)}
      <Notice text={warn} />
    </Screen>
  );
}
