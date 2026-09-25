import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, fonts, radius, space, type, type ColorTokens, type Mode, type ModePreference, type ThemeName } from '@baseline/tokens';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

const KEY = 'theme';

/** Font family per weight (loaded in App via @expo-google-fonts/vazirmatn). */
export const fontFamily = {
  400: 'Vazirmatn_400Regular',
  500: 'Vazirmatn_500Medium',
  600: 'Vazirmatn_600SemiBold',
  700: 'Vazirmatn_700Bold',
} as const;

export interface Theme {
  mode: Mode;
  preference: ModePreference;
  setPreference: (p: ModePreference) => void;
  /** Token colors, e.g. `c['brand-primary']`, `c['text-primary']`. */
  c: ColorTokens;
  space: typeof space;
  radius: typeof radius;
  type: typeof type;
  fonts: typeof fonts;
}

const ThemeContext = createContext<Theme | null>(null);

/**
 * Light / Dark / System for the athlete app, sharing tokens with the web panels. The coach's
 * white-label theme (`brand`) keeps its primary color in both modes. Preference persists in AsyncStorage.
 */
export function ThemeProvider({ brand = 'brand', children }: { brand?: ThemeName; children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPref] = useState<ModePreference>('system');
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => (v === 'light' || v === 'dark' ? setPref(v) : undefined))
      .catch(() => {});
  }, []);
  const mode: Mode = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  const value = useMemo<Theme>(
    () => ({
      mode,
      preference,
      setPreference: (p) => {
        setPref(p);
        (p === 'system' ? AsyncStorage.removeItem(KEY) : AsyncStorage.setItem(KEY, p)).catch(() => {});
      },
      c: colors(brand, mode),
      space,
      radius,
      type,
      fonts,
    }),
    [brand, mode, preference],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('useTheme must be used inside <ThemeProvider>');
  return t;
}
