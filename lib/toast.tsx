import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { C } from './theme';

const Ctx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 2600);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      {msg ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, bottom: 110, zIndex: 100 }}>
          <View style={{ backgroundColor: C.ink, padding: 14, borderRadius: 14 }}>
            <Text accessibilityRole="alert" style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>{msg}</Text>
          </View>
        </View>
      ) : null}
    </Ctx.Provider>
  );
}
