import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../lib/theme';
import { IconName } from './ui';

export const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: C.navy,
  tabBarInactiveTintColor: C.muted,
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' as const },
  tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.border, height: Platform.OS === 'web' ? 64 : undefined },
};

export const tabIcon = (name: IconName) => ({ color, size }: { color: any; size: number }) => <Ionicons name={name} size={size} color={color} />;
