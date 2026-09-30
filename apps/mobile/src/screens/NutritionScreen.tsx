// Design: project/M40 Athlete Nutrition.dc.html
import { faDigits, faNumber, faJoin } from '@baseline/core';
import { useState } from 'react';
import { View } from 'react-native';
import { LIVE } from '../api/config';
import { MEALS, nutrition, nutritionTotals, TARGETS } from '../data/athlete';
import { setMealStatus, setWater } from '../data/live';
import { todayLabel } from '../lib';
import { useNav } from '../navigation/types';
import { EmptyState, Icon, MacroSummary, MealCard, MobileHeader, NumberStepper, Screen, SegmentedControl, Surface, Txt } from '../ui';

const DAY_SHORT: Record<string, string> = { sat: 'ش', sun: 'ی', mon: 'د', tue: 'س', wed: 'چ', thu: 'پ', fri: 'ج' };
const DAY_FA: Record<string, string> = { sat: 'شنبه', sun: 'یکشنبه', mon: 'دوشنبه', tue: 'سه‌شنبه', wed: 'چهارشنبه', thu: 'پنجشنبه', fri: 'جمعه' };
const todayCode = () => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()];

export function NutritionScreen() {
  const nav = useNav();
  const { st, water, week, updated } = nutrition.use();
  const [day, setDay] = useState(todayCode());
  const menu = week?.find((w) => w.day === day);
  // The week preview only matters when the coach set different menus on different days.
  const varies = !!week && new Set(week.map((w) => w.meals.map((m) => m.meal).join('|'))).size > 1;
  const sum = nutritionTotals(st);
  const logged = st.filter((x) => x !== 'unlogged').length;
  return (
    <Screen gap={14} header={<MobileHeader large eyebrow={todayLabel()} title="تغذیه" actions={[{ icon: 'chat', label: 'گفتگو با مربی', onPress: () => nav.navigate('Chat') }]} />}>
      {LIVE && !MEALS.length ? (
        <EmptyState icon="utensils" title="هنوز برنامه غذایی نداری" description="وقتی مربی برنامه غذایی‌ات را بنویسد، وعده‌ها اینجا نمایش داده می‌شوند." />
      ) : null}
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
        <NumberStepper value={water} step={0.25} min={0} unit="L" size="md" onChange={setWater} />
      </Surface>
      {MEALS.map((m, i) => (
        <MealCard
          key={m.meal}
          meal={m.meal}
          time={m.time}
          items={m.items}
          macros={faJoin([faDigits(m.k[0]) + ' کالری', 'پروتئین ' + faDigits(m.k[1]) + ' گرم'])}
          status={st[i]}
          onChange={(v) => void setMealStatus(i, v)}
        />
      ))}
      {varies && menu ? (
        <Surface padding={14} gap={10}>
          <Txt size={14} lh={22} w={600}>
            منوی هفته
          </Txt>
          <SegmentedControl size="sm" fullWidth label="روز هفته" value={day} options={week!.map((w) => ({ value: w.day, label: DAY_SHORT[w.day] }))} onChange={setDay} />
          <Txt size={12} lh={18} color="text-muted">
            {DAY_FA[day] + (day === todayCode() ? ' (امروز)' : '') + ' · ' + faDigits(menu.meals.reduce((a, m) => a + m.kcal, 0)) + ' کالری'}
          </Txt>
          {menu.meals.length ? (
            menu.meals.map((m) => (
              <View key={m.meal + m.time} style={{ flexDirection: 'row', gap: 8 }}>
                <Txt size={13} lh={20} style={{ flex: 1 }}>
                  {m.meal}
                </Txt>
                <Txt size={12} lh={20} color="text-muted">
                  {faJoin([m.time, faDigits(m.kcal) + ' کالری'].filter(Boolean))}
                </Txt>
              </View>
            ))
          ) : (
            <Txt size={12} lh={18} color="text-muted">
              برای این روز وعده‌ای تعریف نشده.
            </Txt>
          )}
        </Surface>
      ) : null}
      <Txt size={12} lh={18} color="text-muted" align="center">
        {'برنامه غذایی توسط مربی تنظیم شده' + (updated ? ' · آخرین تغییر ' + new Date(updated).toLocaleDateString('fa-IR-u-ca-persian', { day: 'numeric', month: 'long' }) : '')}
      </Txt>
    </Screen>
  );
}
