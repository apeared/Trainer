// Recovery trends on the recovery plan page (#43): 30 days of sleep against the target, and
// soreness / energy / stress from the daily check-in, plus averages and resting heart rate.
import { ChartContainer, ChartLegend, LineChart, MetricCard } from '@/ds';
import { faDayMonth, faDigits } from '@/lib/format';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = Record<string, any>;
const fa = (n: number | string) => faDigits(String(n)).replace('.', '٫');
const avg = (xs: Array<number | null | undefined>) => {
  const v = xs.filter((x): x is number => x != null);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
};

export function RecoveryTrends({ days, sleepTarget, sorenessAlert }: { days: Json[]; sleepTarget: number; sorenessAlert: number }) {
  if (!days?.some((d) => d.sleepHours != null || d.soreness != null)) return null;
  const labels = days.map((d, i) => (i % 5 === 0 || i === days.length - 1 ? faDayMonth(new Date(d.date + 'T12:00:00')) : ''));
  const last7 = days.slice(-7);
  const sleep7 = avg(last7.map((d) => d.sleepHours));
  const sore7 = avg(last7.map((d) => d.soreness));
  const rhr = avg(last7.map((d) => d.restingHr));
  const shortNights = days.filter((d) => d.sleepHours != null && d.sleepHours < sleepTarget - 1).length;
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 16 }}>
        <MetricCard
          label="میانگین خواب ۷ روز"
          value={sleep7 != null ? fa(sleep7) : null}
          unit="ساعت"
          caption={'هدف ' + fa(sleepTarget) + ' ساعت'}
          emptyLabel="ثبت نشده"
          icon="moon"
        />
        <MetricCard
          label="میانگین کوفتگی ۷ روز"
          value={sore7 != null ? fa(sore7) : null}
          unit="/ ۱۰"
          caption={'هشدار از ' + fa(sorenessAlert)}
          emptyLabel="ثبت نشده"
          icon="activity"
        />
        <MetricCard label="ضربان استراحت" value={rhr != null ? fa(Math.round(rhr)) : null} unit="bpm" caption="میانگین ۷ روز" emptyLabel="ثبت نشده" icon="heart" />
        <MetricCard label="شب‌های کم‌خواب" value={fa(shortNights)} caption={'۳۰ روز · بیش از ۱ ساعت کمتر از هدف'} icon="alert-triangle" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 16, alignItems: 'start' }}>
        <ChartContainer title="خواب ۳۰ روز" summary="ساعت خواب هر شب نسبت به هدف">
          <LineChart
            labels={labels}
            series={[{ name: 'خواب', values: days.map((d) => d.sleepHours), color: 'viz-1' }]}
            target={{ value: sleepTarget, label: 'هدف' }}
            unit="h"
            height={180}
            width={560}
          />
        </ChartContainer>
        <ChartContainer title="کوفتگی، انرژی و استرس" summary="امتیاز ۱ تا ۱۰ از چک‌این صبح">
          <LineChart
            labels={labels}
            series={[
              { name: 'کوفتگی', values: days.map((d) => d.soreness), color: 'viz-3' },
              { name: 'انرژی', values: days.map((d) => d.energy), color: 'viz-2' },
              { name: 'استرس', values: days.map((d) => d.stress), color: 'viz-4', dashed: true },
            ]}
            target={{ value: sorenessAlert, label: 'هشدار' }}
            yMin={0}
            yMax={10}
            height={180}
            width={560}
          />
          <ChartLegend
            items={[
              { label: 'کوفتگی', color: 'viz-3' },
              { label: 'انرژی', color: 'viz-2' },
              { label: 'استرس', color: 'viz-4', dashed: true },
            ]}
          />
        </ChartContainer>
      </div>
    </section>
  );
}
