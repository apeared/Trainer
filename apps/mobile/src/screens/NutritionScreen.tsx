// Design: project/M40 Athlete Nutrition.dc.html
import { faDigits, faNumber, faJoin } from '@baseline/core';
import { View } from 'react-native';
import { MEALS, nutrition, nutritionTotals, TARGETS } from '../data/athlete';
import { todayLabel } from '../lib';
import { useNav } from '../navigation/types';
import { Icon, MacroSummary, MealCard, MobileHeader, NumberStepper, Screen, Surface, Txt } from '../ui';

export function NutritionScreen() {
  const nav = useNav();
  const { st, water } = nutrition.use();
  const sum = nutritionTotals(st);
  const logged = st.filter((x) => x !== 'unlogged').length;
  return (
    <Screen gap={14} header={<MobileHeader large eyebrow={todayLabel()} title="تغذیه" actions={[{ icon: 'chat', label: 'گفتگو با مربی', onPress: () => nav.navigate('Chat') }]} />}>
      <Surface gap={6}>
        <Txt size={12} lh={18} color="text-muted">
          {faDigits(logged) + ' از ' + faDigits(MEALS.length) + ' وعده ثبت شده'}
        </Txt>
        <MacroSummary
          items={[
            { label: 'کالری', value: sum[0], target: TARGETS.kcal, unit: 'kcal' },
            { label: 'پروتئین', value: sum[1], target: TARGETS.protein, unit: 'g' },
            { label: 'کربوهیدرات', value: sum[2], target: TARGETS.carbs, unit: 'g' },
            { label: 'چربی', value: sum[3], target: TARGETS.fat, unit: 'g' },
          ]}
        />
      </Surface>
      <Surface padding={14} gap={10}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Icon name="droplet" size={16} />
          <Txt size={14} lh={22} w={600} style={{ flex: 1 }}>
            آب
          </Txt>
          <Txt size={12} lh={18} color="text-muted">
            {'هدف ' + faNumber(TARGETS.waterL) + ' لیتر'}
          </Txt>
        </View>
        <NumberStepper value={water} step={0.25} min={0} unit="L" size="md" onChange={(v) => nutrition.set({ water: v })} />
      </Surface>
      {MEALS.map((m, i) => (
        <MealCard
          key={m.meal}
          meal={m.meal}
          time={m.time}
          items={m.items}
          macros={faJoin([faDigits(m.k[0]) + ' کالری', 'پروتئین ' + faDigits(m.k[1]) + ' گرم'])}
          status={st[i]}
          onChange={(v) => nutrition.set((s) => ({ st: s.st.map((x, j) => (j === i ? v : x)) }))}
        />
      ))}
      <Txt size={12} lh={18} color="text-muted" align="center">
        برنامه غذایی توسط مربی تنظیم شده · آخرین تغییر ۲۵ شهریور
      </Txt>
    </Screen>
  );
}
