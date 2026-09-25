// Design: project/M41 Athlete Recovery.dc.html
import { View } from 'react-native';
import { recovery, type RecoveryKey } from '../data/athlete';
import { saveRecovery } from '../data/live';
import { todayLabel } from '../lib';
import { useNav } from '../navigation/types';
import { useTheme } from '../theme';
import { Button, Footer, Icon, MobileHeader, NumberStepper, ScaleInput, Screen, Surface, toast, Txt, ValueDisplay } from '../ui';

const SCALES: Array<[RecoveryKey, string, string, string]> = [
  ['q', 'کیفیت خواب', 'خیلی بد', 'عالی'],
  ['e', 'انرژی', 'بی‌رمق', 'پرانرژی'],
  ['t', 'استرس', 'هیچ', 'خیلی زیاد'],
  ['o', 'کوفتگی عضلات', 'هیچ', 'شدید'],
  ['f', 'خستگی', 'هیچ', 'شدید'],
];

export function RecoveryScreen() {
  const nav = useNav();
  const { c } = useTheme();
  const { sleep, v, saved } = recovery.use();
  const save = async () => {
    if (!(await saveRecovery())) return;
    // High soreness is flagged to the coach (see C30 Recovery analytics).
    toast('چک‌این ثبت شد', (v.o ?? 0) >= 8 ? 'کوفتگی زیاد گزارش شد؛ مربی مطلع می‌شود.' : 'مربی وضعیت امروزت را می‌بیند.');
  };
  return (
    <Screen
      gap={14}
      header={<MobileHeader large eyebrow={todayLabel()} title="ریکاوری" actions={[{ icon: 'chat', label: 'گفتگو با مربی', onPress: () => nav.navigate('Chat') }]} />}
      footer={
        <Footer>
          <Button size="lg" fullWidth onPress={save}>
            {saved ? 'به‌روزرسانی چک‌این' : 'ثبت چک‌این'}
          </Button>
        </Footer>
      }
    >
      <Surface padding={14} gap={10}>
        <Txt size={12} lh={18} w={600} color="text-muted">
          برنامه مربی
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
          {(
            [
              ['خواب', 'bed', '۸', 'ساعت'],
              ['آب', 'droplet', '۲٫۵', 'لیتر'],
              ['کشش', 'activity', '۱۵', 'دقیقه'],
              ['روز استراحت', 'moon', 'جمعه', undefined],
            ] as const
          ).map(([label, icon, value, unit]) => (
            <View key={label} style={{ width: '50%' }}>
              <ValueDisplay label={label} icon={icon} value={value} unit={unit} />
            </View>
          ))}
        </View>
      </Surface>
      {saved ? (
        <View
          style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, backgroundColor: c['brand-primary-subtle'] }}
        >
          <Icon name="check-circle" size={18} color="text-primary" />
          <Txt size={13} lh={20} style={{ flex: 1 }}>
            چک‌این امروز ثبت شد · می‌توانی ویرایشش کنی
          </Txt>
        </View>
      ) : null}
      <Surface gap={16}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Txt size={16} lh={24} w={600} style={{ flex: 1 }} accessibilityRole="header">
            چک‌این صبح
          </Txt>
          <Txt size={12} lh={18} color="text-muted">
            همه اختیاری
          </Txt>
        </View>
        <NumberStepper label="خواب دیشب" value={sleep} step={0.5} min={0} max={14} unit="ساعت" size="md" onChange={(x) => recovery.set({ sleep: x })} />
        {SCALES.map(([k, label, lo, hi]) => (
          <ScaleInput key={k} label={label} value={v[k]} lowLabel={lo} highLabel={hi} size="sm" onChange={(x) => recovery.set((s) => ({ v: { ...s.v, [k]: x } }))} />
        ))}
      </Surface>
    </Screen>
  );
}
