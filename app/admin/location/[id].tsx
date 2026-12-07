import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, Card, Divider, H2, Muted, Notice, Row, Screen, Stat, Stepper, Tag } from '../../../components/ui';
import { useData } from '../../../lib/data';
import { useToast } from '../../../lib/toast';
import { isLow, ITEMS, needOf } from '../../../lib/constants';
import { fmt, fmtL } from '../../../lib/format';
import { C } from '../../../lib/theme';

export default function LocationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sites, people, stock, d, setRent } = useData();
  const router = useRouter();
  const toast = useToast();
  const site = sites.find((s) => s.id === id);
  if (!site) return <Screen title="Canteen" back><Muted>Canteen not found.</Muted></Screen>;
  const team = people.filter((p) => p.siteId === site.id);
  const pay = team.reduce((a, p) => a + p.pay, 0);
  const low = ITEMS.filter((it) => isLow(stock[site.id]?.[it.id] ?? 0, needOf(site, it))).length;
  const short = d.shortBy(site);
  const change = async (r: number) => { try { await setRent(site, r); } catch { toast('Could not save. Check your connection.'); } };

  return (
    <Screen title={site.name} sub={`${site.type} · ${team.length} of ${site.need} staff`} back>
      <Card><Row style={{ alignItems: 'stretch', gap: 0 }}>
        <Stat label="Sales" value={fmtL(d.siteSales(site.id).total)} /><Divider /><Stat label="Staff pay" value={fmt(pay)} /><Divider /><Stat label="Stock" value={`${low} low`} />
      </Row></Card>
      <Card style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}><Muted>Rent per month</Muted><Text style={{ fontSize: 20, fontWeight: '800', color: C.navy }}>{fmt(site.rent)}</Text></View>
        <Stepper text="±₹5K" what="rent" onUp={() => change(site.rent + 5000)} onDown={() => change(site.rent - 5000)} />
      </Card>
      {short > 0 ? <Notice text={`${site.name} needs ${short} more staff.`} /> : null}
      <H2>Team</H2>
      {team.length === 0 ? <Muted>No one posted here yet. Add people from the People tab.</Muted> : null}
      {team.map((p) => (
        <Card key={p.id} onPress={() => router.push(`/admin/person/${p.id}`)} label={p.name} style={{ padding: 10, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66 }}>
          <Avatar name={p.name} />
          <View style={{ flex: 1 }}><Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{p.name}</Text><Row style={{ marginTop: 4 }}><Tag text={p.role} /></Row></View>
          <Text style={{ fontSize: 14, fontWeight: '800', color: C.navy }}>{fmt(p.pay)}</Text>
        </Card>
      ))}
    </Screen>
  );
}
