// Long-range progress for the coach (#63), the same data as the athlete's progress tab: body weight,
// running distance, aerobic vs anaerobic minutes, lactate threshold & VO₂max, resting HR / HRV and
// strength tonnage — per week or month, from 3 months up to 3 years or everything.
import { useState } from 'react';
import { BarChart, ChartContainer, ChartLegend, LineChart, Tabs } from '@/ds';
import { remote } from '@/data/api';
import { useQuery } from '@/data/hooks';
import { faDayMonth, faDigits } from '@/lib/format';
import { JALALI_MONTHS, toJalali } from '@baseline/core';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = Record<string, any>;
const fa = (n: number | string) => faDigits(String(n)).replace('.', '٫');
const RANGES = [
  { id: '90', label: '۳ ماه' },
  { id: '180', label: '۶ ماه' },
  { id: '365', label: '۱ سال' },
  { id: '730', label: '۲ سال' },
  { id: '1095', label: '۳ سال' },
  { id: '3650', label: 'همه' },
];
const mmss = (m: number) => fa(Math.floor(m) + ':' + String(Math.round((m % 1) * 60)).padStart(2, '0'));

function points(rows: Json[], key: string, labels: string[]) {
  const idx = rows.map((r, i) => (r[key] != null ? i : -1)).filter((i) => i >= 0);
  return { labels: idx.map((i) => labels[i]), values: idx.map((i) => rows[i][key] as number) };
}

export function TrendsPanel({ athleteId }: { athleteId: string }) {
  const [days, setDays] = useState('365');
  const q = useQuery(`analytics:trends:${athleteId}:${days}`, () => remote.analytics(athleteId, 'trends', +days));
  const t = q.data as Json | undefined;
  const rows: Json[] = t?.rows || [];
  const labels = rows.map((r) => {
    const d = new Date(r.start + 'T12:00:00');
    if (t?.unit === 'week') return faDayMonth(d);
    const j = toJalali(d);
    return JALALI_MONTHS[j.jm - 1] + (rows.length > 12 ? ' ' + faDigits(String(j.jy).slice(2)) : '');
  });
  const weight = points(rows, 'weight', labels);
  const thr = points(rows, 'thresholdPace', labels);
  const vo2 = points(rows, 'vo2max', labels);
  const rhr = points(rows, 'restingHr', labels);
  const hrv = points(rows, 'hrv', labels);
  const th = t?.threshold || {};
  const tot = t?.totals || {};
  const mix = (tot.aerobicMin || 0) + (tot.anaerobicMin || 0);
  const per = t?.unit === 'week' ? 'هفتگی' : 'ماهانه';
  const empty = (msg: string) => <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>{msg}</p>;
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: 18, lineHeight: '28px', fontWeight: 600, flex: 1 }}>روند پیشرفت</h2>
        <div style={{ minWidth: 0, overflowX: 'auto' }}>
          <Tabs variant="pill" value={days} tabs={RANGES} onChange={setDays} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 16, alignItems: 'start' }}>
        <ChartContainer
          title="وزن بدن"
          summary={
            t?.weight?.change != null
              ? (t.weight.change > 0 ? '+' : '') + fa(t.weight.change) + ' kg در این بازه' + (t.weight.goal ? ' · هدف ' + fa(t.weight.goal) + ' kg' : '')
              : 'وزن ثبت‌شده در این بازه'
          }
        >
          {weight.values.length > 1 ? (
            <LineChart labels={weight.labels} series={[{ name: 'وزن', values: weight.values, color: 'viz-1' }]} unit="kg" height={200} width={560} />
          ) : (
            empty('وزن کافی در این بازه ثبت نشده.')
          )}
        </ChartContainer>
        <ChartContainer title={'مسافت دویدن ' + per} summary={tot.km ? 'مجموع ' + fa(tot.km) + ' کیلومتر' : 'جلسه دویدن ثبت نشده'}>
          {rows.some((r) => r.km > 0) ? (
            <BarChart labels={labels} series={[{ name: 'کیلومتر', values: rows.map((r) => r.km), color: 'viz-1' }]} unit="km" height={200} width={560} maxBar={24} />
          ) : (
            empty('جلسه دویدن با مسافت در این بازه نیست.')
          )}
        </ChartContainer>
        <ChartContainer
          title="هوازی و بی‌هوازی"
          summary={mix ? fa(Math.round((100 * tot.aerobicMin) / mix)) + '٪ هوازی · ' + fa(Math.round((100 * tot.anaerobicMin) / mix)) + '٪ بی‌هوازی' : 'بدون جلسه هوازی'}
          footnote="هر جلسه با میانگین ضربان بالاتر از ضربان آستانه (یا RPE ۸ به بالا وقتی ضربان ثبت نشده) بی‌هوازی حساب می‌شود."
        >
          {mix ? (
            <>
              <BarChart
                labels={labels}
                stacked
                series={[
                  { name: 'هوازی', values: rows.map((r) => r.aerobicMin), color: 'viz-3' },
                  { name: 'بی‌هوازی', values: rows.map((r) => r.anaerobicMin), color: 'viz-2' },
                ]}
                unit="min"
                height={200}
                width={560}
                maxBar={24}
              />
              <ChartLegend
                items={[
                  { label: 'هوازی (دقیقه)', color: 'viz-3', shape: 'bar' },
                  { label: 'بی‌هوازی (دقیقه)', color: 'viz-2', shape: 'bar' },
                ]}
              />
            </>
          ) : (
            empty('برای این نمودار جلسه‌های هوازی با مدت لازم است.')
          )}
        </ChartContainer>
        <ChartContainer
          title="آستانه لاکتات و VO₂max"
          summary={
            [
              th.pace ? 'سرعت آستانه ' + mmss(th.pace) + ' دقیقه/کیلومتر' : '',
              th.hr ? 'ضربان آستانه ' + fa(th.hr) + (th.hrEstimated ? ' (تخمینی)' : '') : '',
              th.vo2max ? 'VO₂max ' + fa(th.vo2max) : '',
            ]
              .filter(Boolean)
              .join(' · ') || 'از دویدن‌های ۳ کیلومتر به بالا محاسبه می‌شود'
          }
          footnote="سرعت آستانه از VO₂max (روش دنیلز، حدود ۸۸٪)؛ ضربان آستانه از بیشترین میانگین ضربانی که ۲۰ دقیقه یا بیشتر حفظ شده (روش فریل)، وگرنه ۸۹٪ ضربان بیشینه."
        >
          {thr.values.length > 1 ? (
            <LineChart labels={thr.labels} series={[{ name: 'سرعت آستانه (دقیقه/کیلومتر)', values: thr.values, color: 'viz-2' }]} height={170} width={560} />
          ) : null}
          {vo2.values.length > 1 ? <LineChart labels={vo2.labels} series={[{ name: 'VO₂max', values: vo2.values, color: 'viz-1' }]} height={170} width={560} /> : null}
          {thr.values.length < 2 && vo2.values.length < 2 ? empty('برای روند، در چند ' + (t?.unit === 'week' ? 'هفته' : 'ماه') + ' دویدن ۳ کیلومتر به بالا لازم است.') : null}
        </ChartContainer>
        <ChartContainer title="ضربان استراحت و HRV" summary="از چک‌این صبح یا ساعت ورزشی">
          {rhr.values.length > 1 || hrv.values.length > 1 ? (
            <>
              {rhr.values.length > 1 ? (
                <LineChart labels={rhr.labels} series={[{ name: 'ضربان استراحت', values: rhr.values, color: 'viz-4' }]} unit="bpm" height={160} width={560} />
              ) : null}
              {hrv.values.length > 1 ? <LineChart labels={hrv.labels} series={[{ name: 'HRV', values: hrv.values, color: 'viz-3' }]} unit="ms" height={160} width={560} /> : null}
            </>
          ) : (
            empty('ضربان استراحت یا HRV در این بازه ثبت نشده.')
          )}
        </ChartContainer>
        <ChartContainer
          title={'حجم تمرین قدرتی ' + per}
          summary={'مجموع ' + fa(rows.reduce((a, r) => a + (r.tonnageT || 0), 0).toFixed(1)) + ' تن · ' + fa(tot.sessions || 0) + ' جلسه'}
        >
          <BarChart labels={labels} series={[{ name: 'تن', values: rows.map((r) => r.tonnageT), color: 'viz-4' }]} unit="t" height={200} width={560} maxBar={24} />
        </ChartContainer>
      </div>
    </section>
  );
}
