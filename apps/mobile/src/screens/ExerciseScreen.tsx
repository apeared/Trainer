// Design: project/M37 Athlete Exercise Details.dc.html
import { faDigits, faNumber } from '@baseline/core';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { View } from 'react-native';
import { EXERCISES } from '../data/workout';
import { useNav, type RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme';
import { LIVE } from '../api/config';
import { Button, Footer, MobileHeader, Screen, Stat, Tag, Txt, VideoPlayer } from '../ui';

export function ExerciseScreen() {
  const nav = useNav();
  const { c } = useTheme();
  const { params } = useRoute<RouteProp<RootStackParamList, 'Exercise'>>();
  const i = Math.min(EXERCISES.length - 1, Math.max(0, params?.e ?? 0));
  const e = EXERCISES[i];
  return (
    <Screen
      surface
      header={<MobileHeader title={e.name} back="تمرین" onBack={() => nav.goBack()} />}
      footer={
        <Footer>
          <Button size="lg" fullWidth icon="edit" onPress={() => nav.navigate('Log', { e: i })}>
            ثبت ست‌ها
          </Button>
        </Footer>
      }
    >
      {LIVE && !e.video ? null : <VideoPlayer title={'ویدیوی آموزشی ' + e.name} duration="0:45" src={e.video} />}
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        <Tag>{e.cat}</Tag>
        <Tag>{e.eq}</Tag>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Stat label="ست × تکرار" value={faDigits(e.sets) + ' × ' + e.reps} />
        <Stat label="وزنه هدف" value={faNumber(e.w) + ' kg'} />
        <Stat label="استراحت" value={faDigits(e.rest) + ' ثانیه'} />
      </View>
      <View style={{ gap: 8 }}>
        <Txt size={15} lh={24} w={600} accessibilityRole="header">
          نکات اجرا
        </Txt>
        {e.cues.map((t, k) => (
          <View key={k} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: c['brand-primary-subtle'], alignItems: 'center', justifyContent: 'center' }}>
              <Txt size={12} lh={22} w={600} color="brand-primary-text">
                {faDigits(k + 1)}
              </Txt>
            </View>
            <Txt size={14} lh={22} color="text-secondary" style={{ flex: 1 }}>
              {t}
            </Txt>
          </View>
        ))}
      </View>
      {e.note ? (
        <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 14, gap: 6 }}>
          <Txt size={13} lh={20} w={600} color="text-muted">
            یادداشت مربی برای تو
          </Txt>
          <Txt size={14} lh={24}>
            {e.note}
          </Txt>
        </View>
      ) : null}
      <View style={{ gap: 6 }}>
        <Txt size={15} lh={24} w={600}>
          دفعه قبل · ۲۴ شهریور
        </Txt>
        <Txt size={14} lh={22} color="text-secondary" mono ltr>
          {e.prev.map((p) => faNumber(p[0]) + '×' + faDigits(p[1])).join('   ')}
        </Txt>
      </View>
    </Screen>
  );
}
