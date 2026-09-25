import { useFonts, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold } from '@expo-google-fonts/vazirmatn';
import { StatusBar } from 'expo-status-bar';
import { I18nManager, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { fontFamily, ThemeProvider, useTheme } from './theme';

// The athlete app is Persian-only: lay everything out right-to-left.
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

/** Athlete screens from the design handoff (M34–M48) — implemented in the next pass. */
const SCREENS: Array<[string, string]> = [
  ['M48', 'دعوت ایمیلی'],
  ['M34', 'ورود'],
  ['M35', 'خانه'],
  ['M36', 'تمرین امروز'],
  ['M37', 'جزئیات حرکت'],
  ['M38', 'ثبت ست'],
  ['M39', 'پایان تمرین'],
  ['M40', 'تغذیه'],
  ['M41', 'ریکاوری'],
  ['M42', 'اندازه‌گیری'],
  ['M43', 'پیشرفت'],
  ['M44', 'رکوردها'],
  ['M45', 'پروفایل'],
  ['M46', 'پروفایل سلامت'],
  ['M47', 'گفتگو'],
];

function Home() {
  const { c, mode, setPreference } = useTheme();
  const s = styles(c);
  return (
    <SafeAreaView style={s.root}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <View style={s.header}>
        <View style={s.brandTile}>
          <Text style={s.brandInitials}>AF</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Ali Fitness</Text>
          <Text style={s.sub}>اپ ورزشکار</Text>
        </View>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: mode === 'dark' }} accessibilityLabel={mode === 'dark' ? 'حالت روشن' : 'حالت تیره'} onPress={() => setPreference(mode === 'dark' ? 'light' : 'dark')} style={s.modeBtn}>
          <Text style={s.modeTxt}>{mode === 'dark' ? '☾' : '☀'}</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={s.list}>
        <Text style={s.note}>ساختار اپ و توکن‌های طراحی آماده است. صفحه‌های ورزشکار در مرحله بعد پیاده‌سازی می‌شوند.</Text>
        {SCREENS.map(([code, t]) => (
          <View key={code} style={s.row}>
            <Text style={s.code}>{code}</Text>
            <Text style={s.rowTxt}>{t}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = (c: Record<string, string>) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.background },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, height: 64, borderBottomWidth: 1, borderBottomColor: c['border-subtle'], backgroundColor: c.surface },
    brandTile: { width: 36, height: 36, borderRadius: 8, backgroundColor: c['brand-primary'], alignItems: 'center', justifyContent: 'center' },
    brandInitials: { fontFamily: fontFamily[700], color: c['on-brand-primary'], fontSize: 14 },
    title: { fontFamily: fontFamily[600], fontSize: 16, lineHeight: 24, color: c['text-primary'], textAlign: 'right' },
    sub: { fontFamily: fontFamily[400], fontSize: 12, lineHeight: 16, color: c['text-muted'], textAlign: 'right' },
    modeBtn: { width: 40, height: 40, borderRadius: 999, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', backgroundColor: c['surface-sunken'] },
    modeTxt: { fontSize: 18, color: c['brand-primary-text'] },
    list: { padding: 16, gap: 8 },
    note: { fontFamily: fontFamily[400], fontSize: 14, lineHeight: 22, color: c['text-secondary'], marginBottom: 8, textAlign: 'right' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 16, borderRadius: 8, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
    code: { fontFamily: 'monospace', fontSize: 12, color: c['brand-primary-text'], width: 36 },
    rowTxt: { fontFamily: fontFamily[500], fontSize: 14, lineHeight: 22, color: c['text-primary'] },
  });

export default function App() {
  const [loaded] = useFonts({ Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider brand="brand">
        <Home />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
