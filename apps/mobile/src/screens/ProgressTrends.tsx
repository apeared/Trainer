// Progress beyond strength (#63): body weight, endurance volume, aerobic vs anaerobic time, lactate
// threshold and VO₂max, resting HR / HRV — per week or month over the chosen range, from `/me/progress`.
import { faDigits, faJoin, faNumber, JALALI_MONTHS, toJalali } from '@baseline/core';
import { View } from 'react-native';
import { BarChart, ComparisonBar, LineChart, Surface, Txt } from '../ui';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const mmss = (min: number) => {
  const m = Math.floor(min);
  return faDigits(m + ':' + String(Math.round((min - m) * 60)).padStart(2, '0'));
};

function label(iso: string, unit: string, many: boolean): string {
  const j = toJalali(new Date(iso + 'T12:00:00'));
  if (unit === 'week') return faDigits(j.jd + ' ' + JALALI_MONTHS[j.jm - 1].slice(0, 3));
  return JALALI_MONTHS[j.jm - 1] + (many ? ' ' + faDigits(String(j.jy).slice(2)) : '');
}

function Section({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <Surface>
      <Txt size={12} lh={18} w={600} color="text-muted">
        {title}
      </Txt>
      {children}
      {hint ? (
        <Txt size={11} lh={17} color="text-muted">
          {hint}
        </Txt>
      ) : null}
    </Surface>
  );
}

function Legend({ items }: { items: Array<[string, string]> }) {
  return (
    <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
      {items.map(([name, color]) => (
        <View key={name} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: color }} />
          <Txt size={12} lh={18} color="text-secondary">
            {name}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** Points of one metric that has a value, with their labels. */
function points(rows: Json[], key: string, labels: string[]) {
  const idx = rows.map((r, i) => (r[key] != null ? i : -1)).filter((i) => i >= 0);
  return { labels: idx.map((i) => labels[i]), values: idx.map((i) => rows[i][key] as number) };
}

export function ProgressTrends({ t, colors }: { t: Json | undefined; colors: Record<string, string> }) {
  if (!t) return null;
  const rows: Json[] = t.rows || [];
  const labels = rows.map((r) => label(r.start, t.unit, rows.length > 12));
  const weight = points(rows, 'weight', labels);
  const fat = points(rows, 'bodyFat', labels);
  const thr = points(rows, 'thresholdPace', labels);
  const vo2 = points(rows, 'vo2max', labels);
  const rhr = points(rows, 'restingHr', labels);
  const hrv = points(rows, 'hrv', labels);
  const hasRuns = rows.some((r) => r.km > 0);
  const per = t.unit === 'week' ? 'هفته' : 'ماه';
  const aer = t.totals.aerobicMin;
  const ana = t.totals.anaerobicMin;
  const W = t.weight;
  const th = t.threshold;
  return (
    <>
      <Section title="وزن بدن" hint={W.goal ? 'هدف: ' + faNumber(W.goal) + ' kg' : undefined}>
        {weight.values.length ? (
          <>
            {W.first != null && W.last != null ? (
              <ComparisonBar label="وزن" first={W.first} current={W.last} unit="kg" firstDate={weight.labels[0]} currentDate={weight.labels[weight.labels.length - 1]} />
            ) : null}
            {weight.values.length > 1 ? <LineChart labels={weight.labels} values={weight.values} unit="kg" height={150} summary="روند وزن" /> : null}
            {fat.values.length > 1 ? (
              <>
                <Txt size={12} lh={18} color="text-muted">
                  درصد چربی
                </Txt>
                <LineChart labels={fat.labels} values={fat.values} unit="٪" height={130} summary="روند درصد چربی" />
              </>
            ) : null}
          </>
        ) : (
          <Txt size={13} lh={22} color="text-secondary">
            با ثبت وزن در «اندازه‌گیری بدن»، روند کاهش یا افزایش وزن اینجا نمایش داده می‌شود.
          </Txt>
        )}
      </Section>

      <Section title={'استقامت · مسافت در هر ' + per} hint={hasRuns ? 'مجموع ' + faNumber(t.totals.km) + ' کیلومتر در این بازه' : undefined}>
        {hasRuns ? (
          <BarChart labels={labels} series={[{ name: 'کیلومتر', values: rows.map((r) => r.km), color: 'viz-1' }]} summary="مسافت دویدن" />
        ) : (
          <Txt size={13} lh={22} color="text-secondary">
            جلسه‌های دویدن (با مسافت و زمان) که ثبت کنی، اینجا جمع می‌شوند.
          </Txt>
        )}
      </Section>

      {aer + ana > 0 ? (
        <Section
          title="هوازی و بی‌هوازی"
          hint={
            'بالاتر از ضربان آستانه (یا RPE ۸ به بالا) بی‌هوازی حساب می‌شود · ' +
            faJoin([faDigits(Math.round((100 * aer) / (aer + ana))) + '٪ هوازی', faDigits(Math.round((100 * ana) / (aer + ana))) + '٪ بی‌هوازی'])
          }
        >
          <BarChart
            labels={labels}
            series={[
              { name: 'هوازی', values: rows.map((r) => r.aerobicMin), color: 'viz-3' },
              { name: 'بی‌هوازی', values: rows.map((r) => r.anaerobicMin), color: 'viz-2' },
            ]}
            summary="دقیقه‌های هوازی و بی‌هوازی"
          />
          <Legend
            items={[
              ['هوازی (دقیقه)', colors['viz-3']],
              ['بی‌هوازی (دقیقه)', colors['viz-2']],
            ]}
          />
        </Section>
      ) : null}

      {th.pace || th.hr ? (
        <Section title="آستانه لاکتات" hint="سرعت آستانه از VO₂max (روش دنیلز)؛ ضربان آستانه از بیشترین میانگین ضربانی که ۲۰ دقیقه یا بیشتر نگه داشته‌ای.">
          <View style={{ flexDirection: 'row', gap: 24, flexWrap: 'wrap' }}>
            {th.pace ? <Stat label="سرعت آستانه" value={mmss(th.pace)} unit="دقیقه/کیلومتر" /> : null}
            {th.hr ? <Stat label={th.hrEstimated ? 'ضربان آستانه (تخمینی)' : 'ضربان آستانه'} value={faDigits(th.hr)} unit="bpm" /> : null}
            {th.vo2max ? <Stat label="VO₂max" value={faNumber(th.vo2max)} unit="ml/kg/min" /> : null}
          </View>
          {thr.values.length > 1 ? (
            <>
              <Txt size={12} lh={18} color="text-muted">
                سرعت آستانه (دقیقه بر کیلومتر · کمتر یعنی سریع‌تر)
              </Txt>
              <LineChart labels={thr.labels} values={thr.values} height={130} summary="روند سرعت آستانه" />
            </>
          ) : null}
          {vo2.values.length > 1 ? (
            <>
              <Txt size={12} lh={18} color="text-muted">
                VO₂max
              </Txt>
              <LineChart labels={vo2.labels} values={vo2.values} height={130} summary="روند VO₂max" />
            </>
          ) : null}
        </Section>
      ) : null}

      {rhr.values.length > 1 || hrv.values.length > 1 ? (
        <Section title="قلب و ریکاوری" hint="از چک‌این صبح یا ساعت ورزشی · ضربان استراحت کمتر و HRV بیشتر یعنی آمادگی بهتر.">
          {rhr.values.length > 1 ? (
            <>
              <Txt size={12} lh={18} color="text-muted">
                ضربان استراحت
              </Txt>
              <LineChart labels={rhr.labels} values={rhr.values} unit="bpm" height={130} summary="روند ضربان استراحت" />
            </>
          ) : null}
          {hrv.values.length > 1 ? (
            <>
              <Txt size={12} lh={18} color="text-muted">
                HRV
              </Txt>
              <LineChart labels={hrv.labels} values={hrv.values} unit="ms" height={130} summary="روند HRV" />
            </>
          ) : null}
        </Section>
      ) : null}

      {rows.some((r) => r.tonnageT > 0) ? (
        <Section title={'حجم تمرین قدرتی در هر ' + per + ' (تن)'}>
          <BarChart labels={labels} series={[{ name: 'تن', values: rows.map((r) => r.tonnageT), color: 'viz-4' }]} summary="حجم تمرین قدرتی" />
        </Section>
      ) : null}
    </>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt size={11} lh={16} color="text-muted">
        {label}
      </Txt>
      <Txt size={20} lh={28} w={700}>
        {value}
      </Txt>
      <Txt size={11} lh={16} color="text-muted">
        {unit}
      </Txt>
    </View>
  );
}
