import React from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleProp, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, PILL, PillKind } from '../lib/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({
  title, sub, right, back, children, footer, scroll = true,
}: {
  title: string; sub?: string; right?: React.ReactNode; back?: boolean | (() => void);
  children?: React.ReactNode; footer?: React.ReactNode; scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goBack = typeof back === 'function' ? back : () => (router.canGoBack() ? router.back() : undefined);
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {back ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={{ width: 44, height: 44, marginLeft: -12, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={26} color={C.navy} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '800', color: C.navy, letterSpacing: -0.3 }}>{title}</Text>
          {sub ? <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{sub}</Text> : null}
        </View>
        {right}
      </View>
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, paddingHorizontal: 20, gap: 12 }}>{children}</View>
      )}
      {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, gap: 10, backgroundColor: C.ground }}>{footer}</View> : null}
    </View>
  );
}

export function Card({ children, style, onPress, label }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const base: ViewStyle = { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16 };
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

export const Row = ({ children, gap = 10, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>
);

export function Pill({ kind, text }: { kind: PillKind; text: string }) {
  const p = PILL[kind];
  return (
    <View style={{ height: 24, paddingHorizontal: 10, borderRadius: 12, backgroundColor: p.bg, justifyContent: 'center' }}>
      <Text style={{ color: p.fg, fontSize: 12, fontWeight: '700' }}>{text}</Text>
    </View>
  );
}

export const Tag = ({ text }: { text: string }) => (
  <View style={{ height: 22, paddingHorizontal: 8, borderRadius: 6, backgroundColor: C.sand, justifyContent: 'center' }}>
    <Text style={{ fontSize: 11, fontWeight: '600', color: C.ink }}>{text}</Text>
  </View>
);

export function Avatar({ name }: { name: string }) {
  return (
    <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: C.lav, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontWeight: '800', fontSize: 17, color: C.navy }}>{(name[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}

export function Chips<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
            style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center', backgroundColor: on ? C.navy : '#fff', borderWidth: 1, borderColor: on ? C.navy : C.border }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: on ? '#fff' : C.ink }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.sand, borderRadius: 14, padding: 4, gap: 4 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
            style={{ flex: 1, minHeight: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.navy : 'transparent' }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: on ? '#fff' : C.ink }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Btn({ label, onPress, kind = 'primary', icon, disabled, busy }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'ghost'; icon?: IconName; disabled?: boolean; busy?: boolean }) {
  const primary = kind === 'primary';
  const ghost = kind === 'ghost';
  const fg = primary ? '#fff' : ghost ? C.muted : C.navy;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: primary ? C.navy : ghost ? 'transparent' : '#fff', borderWidth: kind === 'secondary' ? 1.5 : 0, borderColor: C.navy,
        opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
      })}>
      {busy ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 16, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function IconBtn({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={20} color={C.navy} />
    </Pressable>
  );
}

export function Stepper({ text, onUp, onDown, what }: { text: string; onUp: () => void; onDown: () => void; what: string }) {
  const b = (sym: string, lab: string, fn: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={lab} onPress={fn}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: C.navy }}>{sym}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {b('−', 'Decrease ' + what, onDown)}
      <Text style={{ minWidth: 64, textAlign: 'center', fontSize: 14, fontWeight: '800', color: C.navy }}>{text}</Text>
      {b('+', 'Increase ' + what, onUp)}
    </View>
  );
}

export function Field({ label, prefix, ...rest }: { label: string; prefix?: string } & TextInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: C.ink }}>{label}</Text>
      <View style={{ minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: '#fff', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {prefix ? <Text style={{ fontSize: 18, fontWeight: '700', color: C.muted }}>{prefix}</Text> : null}
        <TextInput accessibilityLabel={label} placeholderTextColor="#8A8699" {...rest} style={{ flex: 1, minHeight: 48, fontSize: prefix ? 18 : 16, fontWeight: prefix ? '700' : '400', color: C.ink }} />
      </View>
    </View>
  );
}

export function Bar({ pct, color = C.orange, h = 8 }: { pct: number; color?: string; h?: number }) {
  return (
    <View style={{ height: h, borderRadius: h / 2, backgroundColor: C.sand, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: h, backgroundColor: color }} />
    </View>
  );
}

export const H2 = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
    <Text accessibilityRole="header" style={{ fontSize: 17, fontWeight: '800', color: C.navy }}>{children}</Text>
    {right}
  </View>
);

export const Muted = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <Text style={[{ fontSize: 12.5, color: C.muted, lineHeight: 18 }, style as object]}>{children}</Text>
);

export function Notice({ text, icon = 'warning-outline' }: { text: string; icon?: IconName }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.peach, alignItems: 'center' }}>
      <Ionicons name={icon} size={20} color="#4A2102" />
      <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '600', color: '#4A2102', lineHeight: 19 }}>{text}</Text>
    </View>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(22,26,58,0.45)' }} />
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 34, maxHeight: '88%', width: '100%', maxWidth: 520, alignSelf: 'center' }}>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '800', color: C.navy, marginBottom: 14 }}>{title}</Text>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14 }}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flex: 1, padding: 12, gap: 2 }}>
    <Text style={{ fontSize: 11.5, fontWeight: '600', color: C.muted }}>{label}</Text>
    <Text style={{ fontSize: 17, fontWeight: '800', color: C.navy }}>{value}</Text>
  </View>
);

export const Divider = () => <View style={{ width: 1, backgroundColor: C.border }} />;
export const HLine = () => <View style={{ height: 1, backgroundColor: C.border }} />;
