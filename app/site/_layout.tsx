import React from 'react';
import { Tabs } from 'expo-router';
import { tabIcon, tabScreenOptions } from '../../components/tabs';

export default function SiteLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('home-outline') }} />
      <Tabs.Screen name="sales" options={{ title: 'Sales', tabBarIcon: tabIcon('cash-outline') }} />
      <Tabs.Screen name="stock" options={{ title: 'Stock', tabBarIcon: tabIcon('cube-outline') }} />
      <Tabs.Screen name="team" options={{ title: 'Team', tabBarIcon: tabIcon('people-outline') }} />
      <Tabs.Screen name="spend" options={{ title: 'Spend', tabBarIcon: tabIcon('receipt-outline') }} />
    </Tabs>
  );
}
