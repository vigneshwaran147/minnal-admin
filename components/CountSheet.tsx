import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Sheet, Stepper } from './ui';
import { ItemDef, stepOf } from '../lib/constants';
import { C } from '../lib/theme';

export function CountSheet({ item, need, have, onClose, onSave }: { item: ItemDef | null; need: number; have: number; onClose: () => void; onSave: (qty: number) => Promise<void> | void }) {
  const [qty, setQty] = useState(have);
  useEffect(() => { setQty(have); }, [have, item?.id]);
  const step = stepOf(need);
  return (
    <Sheet visible={!!item} onClose={onClose} title={item ? `Count: ${item.name}` : ''}>
      {item ? (
        <>
          <Text style={{ fontSize: 14, color: C.muted }}>Set how much is in hand right now. Needed this week: {need} {item.unit}.</Text>
          <View style={{ alignItems: 'center' }}>
            <Stepper text={`${qty} ${item.unit}`} onUp={() => setQty(qty + step)} onDown={() => setQty(Math.max(0, qty - step))} what={item.name} />
          </View>
          <Btn label="Save count" icon="checkmark" onPress={async () => { await onSave(qty); onClose(); }} />
          <Btn label="Cancel" kind="ghost" onPress={onClose} />
        </>
      ) : null}
    </Sheet>
  );
}
