import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { darkPalette, lightPalette, type Palette } from '@/theme';

export type ThemePreference = 'system' | 'light' | 'dark';
const KEY = 'nightpod.preferences.v1';

interface Stored {
  theme: ThemePreference;
  alerts: boolean;
}

interface PreferencesValue {
  ready: boolean;
  themePreference: ThemePreference;
  setThemePreference: (t: ThemePreference) => void;
  alertsEnabled: boolean;
  setAlertsEnabled: (on: boolean) => void;
  palette: Palette;
  isDark: boolean;
}

const Ctx = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [state, setState] = useState<Stored>({ theme: 'light', alerts: false });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<Stored>;
        setState({
          theme: parsed.theme === 'system' || parsed.theme === 'dark' ? parsed.theme : 'light',
          alerts: parsed.alerts === true,
        });
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const persist = useCallback((next: Stored) => {
    setState(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const value = useMemo<PreferencesValue>(() => {
    const isDark = state.theme === 'system' ? system === 'dark' : state.theme === 'dark';
    return {
      ready,
      themePreference: state.theme,
      setThemePreference: (theme) => persist({ ...state, theme }),
      alertsEnabled: state.alerts,
      setAlertsEnabled: (alerts) => persist({ ...state, alerts }),
      palette: isDark ? darkPalette : lightPalette,
      isDark,
    };
  }, [ready, state, system, persist]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePreferences(): PreferencesValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePreferences must be used inside PreferencesProvider');
  return v;
}

export const useTheme = (): Palette => usePreferences().palette;
