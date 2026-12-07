import React from 'react';
import { Tabs } from 'expo-router';
import { tabIcon, tabScreenOptions } from '../../components/tabs';

export default function AdminLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home-outline') }} />
      <Tabs.Screen name="money" options={{ title: 'Money', tabBarIcon: tabIcon('bar-chart-outline') }} />
      <Tabs.Screen name="stock" options={{ title: 'Stock', tabBarIcon: tabIcon('cube-outline') }} />
      <Tabs.Screen name="people" options={{ title: 'People', tabBarIcon: tabIcon('people-outline') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: tabIcon('ellipsis-horizontal') }} />
      <Tabs.Screen name="locations" options={{ href: null }} />
      <Tabs.Screen name="location/[id]" options={{ href: null }} />
      <Tabs.Screen name="person/[id]" options={{ href: null }} />
      <Tabs.Screen name="transfer/[id]" options={{ href: null }} />
      <Tabs.Screen name="vendors" options={{ href: null }} />
      <Tabs.Screen name="vendor/[id]" options={{ href: null }} />
      <Tabs.Screen name="menu" options={{ href: null }} />
    </Tabs>
  );
}
