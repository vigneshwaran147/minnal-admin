import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Avatar, Btn, Chips, Muted, Pill, Card, Screen, Sheet, Stepper } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { useToast } from '../../lib/toast';
import { STAFF_ROLES } from '../../lib/constants';
import { AttStatus } from '../../lib/types';
import { PillKind, C } from '../../lib/theme';

const NEXT: Record<AttStatus, AttStatus> = { Present: 'Absent', Absent: 'Leave', Leave: 'Present' };
const KIND: Record<AttStatus, PillKind> = { Present: 'done', Absent: 'late', Leave: 'packed' };

export default function Team() {
  const { profile } = useAuth();
  const { people, attendance, sites, setAttendance, requestStaff } = useData();
  const toast = useToast();
  const sid = profile?.siteId ?? '';
  const team = people.filter((p) => p.siteId === sid);
  const statusOf = (id: string): AttStatus => attendance.find((a) => a.personId === id)?.status ?? 'Present';
  const present = team.filter((p) => statusOf(p.id) === 'Present').length;
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState('Cook');
  const [count, setCount] = useState(1);

  const flip = async (p: (typeof team)[number]) => { try { await setAttendance(p, NEXT[statusOf(p.id)]); } catch { toast('Could not save. Check your connection.'); } };
  const send = async () => { try { await requestStaff(sid, role, count); setOpen(false); setCount(1); toast('Staff request sent to admin'); } catch { toast('Could not save. Check your connection.'); } };

  return (
    <Screen title="Team" sub={`${sites.find((s) => s.id === sid)?.name ?? ''} · ${present} of ${team.length} present`} footer={<Btn label="Request more staff" icon="people-outline" onPress={() => setOpen(true)} />}>
      {team.map((p) => {
        const st = statusOf(p.id);
        return (
          <Card key={p.id} style={{ padding: 0 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${p.name}: ${st}. Tap to change.`} onPress={() => flip(p)} style={{ minHeight: 64, padding: 8, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={p.name} />
              <View style={{ flex: 1 }}><Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{p.name}</Text><Muted>{p.role}</Muted></View>
              <Pill kind={KIND[st]} text={st} />
            </Pressable>
          </Card>
        );
      })}
      {team.length === 0 ? <Muted>No staff posted at your canteen yet.</Muted> : null}
      <Muted>Tap a person to mark Present, Absent or On leave. Pay and rent are visible to admin only.</Muted>
      <Sheet visible={open} onClose={() => setOpen(false)} title="Request more staff">
        <Chips value={role} onChange={setRole} options={STAFF_ROLES.map((r) => ({ value: r, label: r }))} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 14, fontWeight: '600' }}>How many</Text>
          <Stepper text={String(count)} what="count" onUp={() => setCount(count + 1)} onDown={() => setCount(Math.max(1, count - 1))} />
        </View>
        <Btn label="Send to admin" icon="send" onPress={send} />
      </Sheet>
    </Screen>
  );
}
