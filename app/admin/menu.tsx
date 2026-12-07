import React from 'react';
import { Switch, Text, View } from 'react-native';
import { Card, Muted, Screen, Stepper } from '../../components/ui';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { C } from '../../lib/theme';

export default function Menu() {
  const { menu, saveMenuItem } = useData();
  const toast = useToast();
  const save = async (m: (typeof menu)[number], patch: Partial<(typeof menu)[number]>) => {
    try { await saveMenuItem({ ...m, ...patch }); } catch { toast('Could not save. Check your connection.'); }
  };
  return (
    <Screen title="Menu planner" sub="What every canteen sells" back>
      <Muted>Changes go live at all canteens straight away.</Muted>
      {menu.map((m) => (
        <Card key={m.id} style={{ padding: 8, paddingHorizontal: 14, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}><Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{m.name}</Text><Muted>{m.slot}</Muted></View>
          <Stepper text={`₹${m.price}`} what={m.name + ' price'} onUp={() => save(m, { price: m.price + 1 })} onDown={() => save(m, { price: Math.max(1, m.price - 1) })} />
          <Switch accessibilityLabel={`${m.name} on sale`} value={m.on} onValueChange={(on) => save(m, { on })} trackColor={{ true: C.navy, false: '#CFC7B6' }} />
        </Card>
      ))}
      {menu.length === 0 ? <Muted>No menu items yet. The setup script adds a starter menu.</Muted> : null}
    </Screen>
  );
}
