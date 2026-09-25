// Design: project/M39 Athlete Workout Complete.dc.html
import { faDigits, faNumber, faTime } from '@baseline/core';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { chat } from '../data/athlete';
import { SEED, SESSION, stats, workout } from '../data/workout';
import { useNav } from '../navigation/types';
import { useTheme } from '../theme';
import { Button, Footer, Icon, PRCard, ScaleInput, Screen, Stat, TextField, toast, Txt } from '../ui';

export function CompleteScreen() {
  const nav = useNav();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const w = workout.use();
  const st = stats(w);
  const [rpe, setRpe] = useState<number | null>(w.rpe);
  const [msg, setMsg] = useState('');
  const done = () => {
    workout.set({ rpe });
    if (msg.trim())
      chat.set((s) => ({
        msgs: [
          ...s.msgs,
          ...(s.msgs.some((x) => 'd' in x && x.d === 'امروز') ? [] : [{ d: 'امروز' }]),
          { from: 'a' as const, t: msg.trim(), at: faTime(new Date()), ref: SESSION.title },
        ],
      }));
    nav.navigate('Tabs', { screen: 'Home' });
    toast('تمرین ثبت شد', msg.trim() ? 'پیامت برای مربی ارسال شد.' : 'مربی خلاصه تمرینت را می‌بیند.');
  };
  return (
    <Screen
      surface
      gap={18}
      contentStyle={{ paddingTop: insets.top + 40 }}
      footer={
        <Footer gap={8}>
          <Button size="lg" fullWidth onPress={done}>
            ثبت و بازگشت به خانه
          </Button>
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            icon="refresh"
            onPress={() => {
              workout.set(SEED);
              nav.navigate('Tabs', { screen: 'Workout' });
            }}
          >
            شروع دوباره تمرین (نمونه)
          </Button>
        </Footer>
      }
    >
      <View style={{ alignItems: 'center', gap: 10 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c['brand-primary'], alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={32} color="#1a1a1a" />
        </View>
        <Txt size={24} lh={36} w={700} align="center" accessibilityRole="header">
          تمرین تمام شد
        </Txt>
        <Txt size={14} lh={22} color="text-secondary" align="center">
          {SESSION.title + ' · هفته ' + faDigits(SESSION.week) + ' · روز ' + faDigits(SESSION.day)}
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Stat center label="ست" value={faDigits(st.done) + '/' + faDigits(st.total)} />
        <Stat center label="حجم" value={faDigits((st.vol / 1000).toFixed(1), true) + ' t'} />
        <Stat center label="رکورد جدید" value={faDigits(st.prs.length)} />
      </View>
      {st.prs.slice(0, 2).map((p, i) => (
        <PRCard
          key={i}
          exercise={p.ex}
          type="حداکثر ۸ تکرار · امروز"
          value={faNumber(p.w)}
          unit="kg"
          previous={faNumber(p.prev) + ' kg'}
          delta={+(((p.w - p.prev) / p.prev) * 100).toFixed(1)}
          isNew
        />
      ))}
      <ScaleInput label="تمرین چقدر سخت بود؟" value={rpe} onChange={setRpe} lowLabel="خیلی راحت" highLabel="حداکثر توان" />
      <TextField label="پیام به مربی" optional placeholder="مثلاً شانه چپ امروز مشکلی نداشت" value={msg} onChange={setMsg} multiline />
    </Screen>
  );
}
