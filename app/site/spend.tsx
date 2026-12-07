import React, { useState } from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, Chips, Field, H2, HLine, Muted, Row, Screen } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { SPEND_CATS } from '../../lib/constants';
import { fmt, num } from '../../lib/format';
import { C } from '../../lib/theme';

export default function Spend() {
  const { profile } = useAuth();
  const { expenses, addSiteExpense, siteOf } = useData();
  const toast = useToast();
  const sid = profile?.siteId ?? '';
  const [amt, setAmt] = useState('');
  const [cat, setCat] = useState('Vegetables');
  const [paid, setPaid] = useState('Cash');
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const recent = expenses.filter((e) => e.siteId === sid && e.kind === 'site').sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);

  const pick = async () => {
    try {
      const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.5 };
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (perm.granted) { const r = await ImagePicker.launchCameraAsync(opts); if (!r.canceled) setPhoto(r.assets[0].uri); return; }
      }
      const r = await ImagePicker.launchImageLibraryAsync(opts);
      if (!r.canceled) setPhoto(r.assets[0].uri);
    } catch { toast('Could not open the camera or photos'); }
  };

  const save = async () => {
    if (num(amt) <= 0) { toast('Enter an amount first'); return; }
    setBusy(true);
    try {
      await addSiteExpense({ siteId: sid, category: cat, amount: num(amt), paidBy: paid, note, photoUri: photo });
      setAmt(''); setNote(''); setPhoto(undefined); toast('Expense saved');
    } catch { toast('Could not save. Check your connection.'); }
    finally { setBusy(false); }
  };

  return (
    <Screen title="Add expense" sub={siteOf(sid)?.name} footer={<Btn label="Save expense" icon="checkmark" busy={busy} onPress={save} />}>
      <Field label="Amount" prefix="₹" value={amt} onChangeText={setAmt} keyboardType="number-pad" placeholder="0" />
      <Text style={{ fontSize: 13, fontWeight: '600', color: C.ink }}>Category</Text>
      <Chips value={cat} onChange={setCat} options={SPEND_CATS.map((c) => ({ value: c, label: c }))} />
      <Text style={{ fontSize: 13, fontWeight: '600', color: C.ink }}>Paid by</Text>
      <Chips value={paid} onChange={setPaid} options={[{ value: 'Cash', label: 'Cash' }, { value: 'UPI', label: 'UPI' }]} />
      <Field label="Note" value={note} onChangeText={setNote} placeholder="What was it for?" />
      <Pressable accessibilityRole="button" onPress={pick} style={{ minHeight: 64, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: photo ? C.navy : '#B9B09C', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, overflow: 'hidden' }}>
        {photo ? <Image source={{ uri: photo }} accessibilityLabel="Bill photo" style={{ width: 56, height: 56, borderRadius: 8 }} /> : <Ionicons name="camera-outline" size={22} color={C.navy} />}
        <Text style={{ color: C.navy, fontSize: 14, fontWeight: '700' }}>{photo ? 'Bill photo attached. Tap to change' : 'Attach bill photo'}</Text>
      </Pressable>
      <H2>Recent expenses</H2>
      <Card style={{ paddingHorizontal: 14 }}>
        {recent.length === 0 ? <Muted style={{ paddingVertical: 14 }}>No expenses yet.</Muted> : null}
        {recent.map((e, i) => (
          <View key={e.id}>
            {i > 0 ? <HLine /> : null}
            <Row style={{ minHeight: 44 }}>
              <Text style={{ flex: 1, fontSize: 14, color: C.ink }}>{e.category}{e.note ? ` · ${e.note}` : ''}</Text>
              <Text style={{ fontWeight: '800', color: C.navy }}>{fmt(e.amount)}</Text>
            </Row>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
