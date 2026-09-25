// Design: project/M35 Athlete Home.dc.html
import { faDigits, faNumber, faJoin } from '@baseline/core';
import { Pressable, View } from 'react-native';
import { ATHLETE, measures, MEALS, nutrition, nutritionTotals, recovery } from '../data/athlete';
import { SESSION, stats, workout } from '../data/workout';
import { greeting, todayLabel } from '../lib';
import { useNav } from '../navigation/types';
import { useTheme } from '../theme';
import { Icon, MobileHeader, PRCard, Screen, toast, TrendIndicator, Txt, WorkoutCard, type IconRef } from '../ui';

export function HomeScreen() {
  const nav = useNav();
  const { c } = useTheme();
  const w = workout.use();
  const n = nutrition.use();
  const r = recovery.use();
  const m = measures.use();
  const st = stats(w);
  const logged = n.st.filter((x) => x !== 'unlogged').length;
  const kcal = nutritionTotals(n.st)[0];
  const measuredThisWeek = m.extra.length > 0;
  const tiles: Array<{ icon: IconRef; label: string; value: string; sub: string; go: () => void }> = [
    {
      icon: 'utensils',
      label: 'تغذیه',
      value: faDigits(logged) + ' از ' + faDigits(MEALS.length),
      sub: faJoin(['وعده ثبت شده', faNumber(kcal, 0, false) + ' کالری']),
      go: () => nav.navigate('Tabs', { screen: 'Nutrition' }),
    },
    {
      icon: 'moon',
      label: 'ریکاوری',
      value: faNumber(r.sleep, 1) + ' ساعت',
      sub: 'خواب · ' + (r.saved ? 'چک‌این انجام شد' : 'چک‌این صبح مانده'),
      go: () => nav.navigate('Tabs', { screen: 'Recovery' }),
    },
  ];
  return (
    <Screen
      header={
        <MobileHeader
          large
          eyebrow={todayLabel()}
          title={greeting() + '، ' + ATHLETE.first}
          actions={[
            { icon: 'chat', label: 'گفتگو با مربی', onPress: () => nav.navigate('Chat'), dot: true },
            { icon: 'bell', label: 'اعلان‌ها', onPress: () => toast('اعلان‌ها', 'مربی برنامه هفته ۴ را به‌روز کرد · دیروز ۲۱:۰۴') },
          ]}
        />
      }
    >
      {!measuredThisWeek ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => nav.navigate('Measure')}
          style={{
            flexDirection: 'row',
            gap: 10,
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: 8,
            backgroundColor: c['brand-primary-subtle'],
            borderWidth: 1,
            borderColor: c['brand-primary'],
          }}
        >
          <Icon name="ruler" size={20} color="text-primary" />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt size={14} lh={22} w={600}>
              اندازه‌گیری هفتگی امروز است
            </Txt>
            <Txt size={12} lh={18} color="text-secondary">
              وزن و دور بدن را ثبت کن · حدود ۲ دقیقه
            </Txt>
          </View>
          <Icon name="chevron-left" size={18} color="text-primary" />
        </Pressable>
      ) : null}
      <WorkoutCard
        eyebrow="تمرین امروز"
        title={SESSION.title}
        meta={faJoin(['هفته ' + faDigits(SESSION.week), 'روز ' + faDigits(SESSION.day), '۴ حرکت', 'حدود ۶۰ دقیقه'])}
        status={w.finished || st.cur < 0 ? 'completed' : st.done ? 'in-progress' : 'planned'}
        done={st.done}
        total={st.total}
        ctaLabel={w.finished ? 'مشاهده تمرین' : st.done ? 'ادامه تمرین' : 'شروع تمرین'}
        onCta={() => nav.navigate('Tabs', { screen: 'Workout' })}
      />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {tiles.map((t) => (
          <Pressable
            key={t.label}
            accessibilityRole="button"
            onPress={t.go}
            style={{ flex: 1, minWidth: 0, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 14, gap: 6 }}
          >
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Icon name={t.icon} size={16} color="text-muted" />
              <Txt size={13} lh={20} w={500} color="text-muted">
                {t.label}
              </Txt>
            </View>
            <Txt size={22} lh={30} w={700}>
              {t.value}
            </Txt>
            <Txt size={12} lh={18} color="text-muted">
              {t.sub}
            </Txt>
          </Pressable>
        ))}
      </View>
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Txt size={16} lh={24} w={600} style={{ flex: 1 }} accessibilityRole="header">
            پیشرفت اخیر
          </Txt>
          <Pressable accessibilityRole="link" onPress={() => nav.navigate('Tabs', { screen: 'Progress' })} hitSlop={8}>
            <Txt size={14} lh={22} w={500} color="brand-primary-text">
              همه
            </Txt>
          </Pressable>
        </View>
        <PRCard exercise="پرس سینه" type="حداکثر ۸ تکرار · امروز" value="۶۷٫۵" unit="kg" previous="۶۵ kg" delta={3.8} isNew onPress={() => nav.navigate('Records')} />
        <Pressable
          accessibilityRole="button"
          onPress={() => nav.navigate('Measure', { tab: 'hist' })}
          style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 14, flexDirection: 'row', gap: 16, alignItems: 'center' }}
        >
          <View style={{ gap: 2 }}>
            <Txt size={12} lh={18} color="text-muted">
              وزن بدن · ۳۰ شهریور
            </Txt>
            <Txt size={20} lh={28} w={700}>
              {'۸۲٫۴ '}
              <Txt size={13} lh={28} w={500} color="text-muted">
                kg
              </Txt>
            </Txt>
          </View>
          <View style={{ flex: 1 }} />
          <TrendIndicator value={0.5} unit="kg" goodDirection="none" label="این هفته" />
        </Pressable>
      </View>
    </Screen>
  );
}
