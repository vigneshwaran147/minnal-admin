import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Card, Chips, Muted, Pill, Screen, Stepper } from '../../components/ui';
import { CountSheet } from '../../components/CountSheet';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { CATS, isLow, ItemDef, ITEMS, needOf, stepOf } from '../../lib/constants';
import { C } from '../../lib/theme';

export default function SiteStock() {
  const { profile } = useAuth();
  const { sites, stock, stockReqs, requestStock, setStockCount } = useData();
  const toast = useToast();
  const sid = profile?.siteId ?? '';
  const site = sites.find((s) => s.id === sid);
  const [cat, setCat] = useState<(typeof CATS)[number]>('All');
  const [req, setReq] = useState<Record<string, number>>({});
  const [edit, setEdit] = useState<ItemDef | null>(null);
  const [busy, setBusy] = useState(false);
  if (!site) return <Screen title="Stock"><Muted>Loading your canteen…</Muted></Screen>;

  const have = (id: string) => stock[sid]?.[id] ?? 0;
  const requested = new Set<string>();
  stockReqs.filter((r) => r.siteId === sid && r.status !== 'received').forEach((r) => r.lines.forEach((l) => requested.add(l.id)));
  const lowItems = ITEMS.filter((it) => isLow(have(it.id), needOf(site, it)));
  const suggest = (it: ItemDef) => { const need = needOf(site, it); const st = stepOf(need); return Math.max(st, Math.round((need - have(it.id)) / st) * st); };
  const qtyOf = (it: ItemDef) => req[it.id] ?? suggest(it);
  const lines = lowItems.filter((it) => !requested.has(it.id) && qtyOf(it) > 0).map((it) => ({ id: it.id, item: it.name, qty: qtyOf(it), unit: it.unit }));

  const send = async () => {
    if (!lines.length) { toast('Nothing to request'); return; }
    setBusy(true);
    try { await requestStock(sid, lines); setReq({}); toast('Request sent to admin'); } catch { toast('Could not save. Check your connection.'); } finally { setBusy(false); }
  };

  return (
    <Screen title="Stock" sub={`${site.name} · ${lowItems.length} low`} footer={<Btn label="Send request to admin" icon="send" disabled={!lines.length} busy={busy} onPress={send} />}>
      <Chips value={cat} onChange={setCat} options={CATS.map((c) => ({ value: c, label: c }))} />
      <Muted>Tap an item name to update the count in hand.</Muted>
      {ITEMS.filter((it) => cat === 'All' || it.cat === cat).map((it) => {
        const need = needOf(site, it);
        const low = isLow(have(it.id), need);
        const asked = requested.has(it.id);
        const st = stepOf(need);
        return (
          <Card key={it.id} style={{ padding: 10, paddingHorizontal: 14, minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Update count for ${it.name}`} onPress={() => setEdit(it)} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{it.name}</Text>
              <Muted>In hand {have(it.id)} {it.unit} · need {need} {it.unit}</Muted>
            </Pressable>
            {low && !asked ? (
              <Stepper text={`${qtyOf(it)} ${it.unit}`} what={it.name} onUp={() => setReq({ ...req, [it.id]: qtyOf(it) + st })} onDown={() => setReq({ ...req, [it.id]: Math.max(0, qtyOf(it) - st) })} />
            ) : (
              <Pill kind={asked ? 'packed' : 'done'} text={asked ? 'Requested' : 'OK'} />
            )}
          </Card>
        );
      })}
      <View />
      <CountSheet item={edit} need={edit ? needOf(site, edit) : 0} have={edit ? have(edit.id) : 0} onClose={() => setEdit(null)}
        onSave={async (q) => { if (edit) { try { await setStockCount(sid, edit.id, q); toast('Count saved'); } catch { toast('Could not save. Check your connection.'); } } }} />
    </Screen>
  );
}
