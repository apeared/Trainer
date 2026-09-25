// Design: project/M43 Athlete Progress.dc.html
import { faDigits } from '@baseline/core';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { measures } from '../data/athlete';
import { useNav } from '../navigation/types';
import { useTheme } from '../theme';
import { ComparisonBar, Icon, LineChart, ListGroup, ListRow, MobileHeader, ProgressBar, Screen, SegmentedControl, Surface, Txt } from '../ui';

const LIFTS = {
  bench: ['1RM پرس سینه', 'پرس سینه', [60, 65, 70, 72.5, 75, 77.5, 80, 82.5]],
  squat: ['1RM اسکوات', 'اسکوات', [85, 90, 95, 97.5, 100, 105, 107.5, 110]],
  dead: ['1RM ددلیفت', 'ددلیفت', [120, 125, 130, 135, 140, 142.5, 147.5, 150]],
} as const;
type Lift = keyof typeof LIFTS;
const MONTHS = ['بهمن', 'اسفند', 'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور'];
const ADHERENCE = { m: [95, 89, 82], '3m': [94, 88, 81], '6m': [93, 87, 80] } as const;

export function ProgressScreen() {
  const nav = useNav();
  const { c } = useTheme();
  const [range, setRange] = useState<keyof typeof ADHERENCE>('6m');
  const [lift, setLift] = useState<Lift>('bench');
  const [liftOpen, setLiftOpen] = useState(false);
  const { extra } = measures.use();
  const n = range === 'm' ? 2 : range === '3m' ? 4 : 8;
  const [label, , series] = LIFTS[lift];
  const vals = series.slice(-n);
  const labels = MONTHS.slice(-n);
  const A = ADHERENCE[range];
  return (
    <Screen gap={14} header={<MobileHeader large title="پیشرفت" actions={[{ icon: 'chat', label: 'گفتگو با مربی', onPress: () => nav.navigate('Chat') }]} />}>
      <SegmentedControl
        fullWidth
        label="بازه زمانی"
        value={range}
        onChange={(v) => setRange(v as keyof typeof ADHERENCE)}
        options={[
          { value: 'm', label: 'ماه' },
          { value: '3m', label: '۳ ماه' },
          { value: '6m', label: '۶ ماه' },
        ]}
      />
      <Surface>
        <Txt size={12} lh={18} w={600} color="text-muted">
          پایبندی
        </Txt>
        {(
          [
            ['تمرین', A[0]],
            ['تغذیه', A[1]],
            ['ریکاوری', A[2]],
          ] as const
        ).map(([l, v]) => (
          <ProgressBar key={l} label={l} value={v} valueLabel={'٪' + faDigits(v)} />
        ))}
      </Surface>
      <Surface>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', zIndex: 2 }}>
          <Txt size={12} lh={18} w={600} color="text-muted" style={{ flex: 1 }}>
            قدرت
          </Txt>
          <View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="انتخاب حرکت"
              onPress={() => setLiftOpen(!liftOpen)}
              style={{
                height: 32,
                minWidth: 128,
                paddingHorizontal: 12,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: c['border-strong'],
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: c.surface,
              }}
            >
              <Txt size={14} lh={20} style={{ flex: 1 }}>
                {LIFTS[lift][1]}
              </Txt>
              <Icon name="chevron-down" size={18} color="text-muted" />
            </Pressable>
            {liftOpen ? (
              <View
                style={{
                  position: 'absolute',
                  top: 36,
                  start: 0,
                  end: 0,
                  backgroundColor: c['surface-elevated'],
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: c.border,
                  padding: 4,
                  elevation: 4,
                }}
              >
                {(Object.keys(LIFTS) as Lift[]).map((k) => (
                  <Pressable
                    key={k}
                    accessibilityRole="menuitem"
                    onPress={() => {
                      setLift(k);
                      setLiftOpen(false);
                    }}
                    style={{ paddingVertical: 8, paddingHorizontal: 10, borderRadius: 6, backgroundColor: k === lift ? c['brand-primary-subtle'] : 'transparent' }}
                  >
                    <Txt size={14} lh={20} w={k === lift ? 600 : 400}>
                      {LIFTS[k][1]}
                    </Txt>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>
        <ComparisonBar label={label} first={vals[0]} current={vals[vals.length - 1]} unit="kg" firstDate={labels[0]} currentDate="شهریور" />
        <LineChart labels={labels} values={[...vals]} unit="kg" height={160} summary={label + ' از ' + labels[0] + ' تا شهریور'} />
      </Surface>
      <ListGroup>
        <ListRow icon="trophy" title="رکوردهای شخصی" subtitle="۱ رکورد جدید این هفته" value="۹" onPress={() => nav.navigate('Records')} />
        <ListRow icon="ruler" title="اندازه‌گیری بدن" subtitle={extra.length ? 'آخرین: امروز' : 'آخرین: ۳۰ شهریور · بعدی جمعه'} onPress={() => nav.navigate('Measure')} />
        <ListRow icon="dumbbell" title="تمرین امروز" subtitle="سینه + پشت بازو" onPress={() => nav.navigate('Tabs', { screen: 'Workout' })} />
      </ListGroup>
    </Screen>
  );
}
