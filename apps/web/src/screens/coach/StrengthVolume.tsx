// Strength training volume (#44), as strength apps show it: weekly tonnage, hard sets per muscle
// group this week against the usual 10–20 range, and average session effort (RPE).
import { BarChart, Card, ChartContainer, MetricCard } from '@/ds';
import { EX_CATS } from '@/data/exercises';
import { faDayMonth, faDigits } from '@/lib/format';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = Record<string, any>;
const fa = (n: number | string) => faDigits(String(n)).replace('.', '٫');

export function StrengthVolume({ data: d }: { data: Json }) {
  const weeks: Json[] = d.weeklyTonnes || [];
  const sets: Json[] = d.weekSets || [];
  const last = weeks[weeks.length - 1]?.tonnes ?? 0;
  const prev = weeks[weeks.length - 2]?.tonnes ?? 0;
  const avg = weeks.length ? weeks.reduce((a, w) => a + w.tonnes, 0) / weeks.length : 0;
  const max = Math.max(20, ...sets.map((s) => s.sets));
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 16 }}>
        <MetricCard
          label="حجم این هفته"
          value={fa(last)}
          unit="تن"
          delta={prev ? Math.round(((last - prev) / prev) * 1000) / 10 : undefined}
          caption="نسبت به هفته قبل"
          icon="dumbbell"
        />
        <MetricCard label="میانگین حجم هفتگی" value={fa(avg.toFixed(1))} unit="تن" caption="۱۲ هفته اخیر" icon="trending-up" />
        <MetricCard label="میانگین RPE" value={d.avgRpe != null ? fa(d.avgRpe) : null} caption="۴ هفته اخیر · ۷ تا ۹ برای عضله‌سازی" emptyLabel="RPE ثبت نشده" icon="gauge" />
        <MetricCard label="جلسات ۴ هفته" value={fa(d.sessions28d ?? 0)} caption={'میانگین ' + fa(((d.sessions28d ?? 0) / 4).toFixed(1)) + ' جلسه در هفته'} icon="calendar" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 16, alignItems: 'start' }}>
        <ChartContainer title="حجم هفتگی (تناژ)" summary="Σ وزنه × تکرار ست‌های انجام‌شده · ۱۲ هفته">
          <BarChart
            labels={weeks.map((w) => faDayMonth(new Date(w.weekStart + 'T12:00:00')))}
            series={[{ name: 'حجم', values: weeks.map((w) => w.tonnes), color: 'viz-1' }]}
            unit="t"
            height={200}
            width={560}
            maxBar={28}
          />
        </ChartContainer>
        <Card title="ست‌های هر عضله در این هفته" subtitle="بازه رایج عضله‌سازی: ۱۰ تا ۲۰ ست در هفته برای هر گروه عضلانی">
          {sets.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sets.map((s) => {
                const tone = s.sets < 10 ? 'var(--warning)' : s.sets > 20 ? 'var(--error)' : 'var(--success)';
                return (
                  <div key={s.category} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 90px', gap: 10, alignItems: 'center', fontSize: 13 }}>
                    <span>{EX_CATS[s.category] || s.category}</span>
                    <div style={{ position: 'relative', height: 10, borderRadius: 5, background: 'var(--surface-sunken)' }}>
                      <div
                        style={{
                          position: 'absolute',
                          insetInlineStart: (10 / max) * 100 + '%',
                          width: (10 / max) * 100 + '%',
                          top: -2,
                          bottom: -2,
                          border: '1px dashed var(--border)',
                          borderRadius: 3,
                        }}
                      />
                      <div style={{ width: (s.sets / max) * 100 + '%', height: '100%', borderRadius: 5, background: tone }} />
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>{fa(s.sets)} ست</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>در ۷ روز اخیر ستی ثبت نشده است.</p>
          )}
        </Card>
      </div>
    </section>
  );
}
