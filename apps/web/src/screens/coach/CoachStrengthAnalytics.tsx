// Ported from design handoff: project/C27 Coach Strength Analytics.dc.html
import { Fragment } from 'react';
import { BarChart, Button, Card, ChartContainer, LineChart, MetricCard, PRCard, PageHeader, SegmentedControl, Select, Sidebar, Table, Tabs, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

export default class CoachStrengthAnalytics extends Screen {
  state: ScreenState = { ath: 'ali', lift: 'bench' };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const { ath, lift } = this.state;
    const A = {
      ali: {
        name: 'علی رستمی',
        bw: 82.4,
        L: {
          bench: [60, 82.5, [69, 70.5, 71, 72.5, 73, null, 75.5, 77, 78, 80, 82.5, 84.1], [3, 9, 10]],
          squat: [85, 110, [92, 94, 96, 97, 99, 101, 102, 104, 105, 106, 110, 111], [4, 10]],
          dead: [120, 150, [128, 131, 133, 135, 137, 139, 140, 142, 144, 147, 150, 151], [5, 10]],
        },
        rm: [
          ['82.5', '77.5', '72.5'],
          ['110', '102.5', '95'],
          ['150', '140', '130'],
          ['', '50', '47.5'],
        ],
        mus: [
          [58, 62, 54, 40, 44],
          [64, 66, 60, 38, 48],
        ],
      },
      reza: {
        name: 'رضا کریمی',
        bw: 76.0,
        L: {
          bench: [55, 70, [58, 59, 61, 62, 63, 63, 65, 66, 67, 68, 70, 70.5], [6, 10]],
          squat: [80, 105, [84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 105, 105], [7, 10]],
          dead: [110, 135, [114, 116, 118, 120, 122, 124, 126, 128, 130, 132, 135, 136], [9]],
        },
        rm: [
          ['70', '65', '60'],
          ['105', '97.5', '90'],
          ['135', '127.5', '120'],
          ['', '42.5', '40'],
        ],
        mus: [
          [44, 48, 46, 32, 30],
          [46, 47, 50, 30, 34],
        ],
      },
      amir: {
        name: 'امیر حسینی',
        bw: 88.1,
        L: {
          bench: [70, 85, [74, 75, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86], [5, 10]],
          squat: [115, 140, [120, 122, 124, 126, 128, 130, 132, 134, 136, 138, 140, 141], [4, 10]],
          dead: [150, 180, [155, 158, 160, 163, 165, 168, 170, 172, 175, 177, 180, 181], [10]],
        },
        rm: [
          ['85', '80', '75'],
          ['140', '132.5', '125'],
          ['180', '170', '160'],
          ['60', '55', '52.5'],
        ],
        mus: [
          [62, 64, 70, 44, 50],
          [66, 68, 74, 46, 52],
        ],
      },
    };
    const a = A[ath],
      LN = { bench: 'پرس سینه', squat: 'اسکوات', dead: 'ددلیفت' };
    const pct = (f, c) => +(((c - f) / f) * 100).toFixed(1);
    const months = ['فروردین', '', 'اردیبهشت', '', 'خرداد', '', 'تیر', '', 'مرداد', '', 'شهریور', ''];
    const cur = a.L[lift],
      vals = cur[2],
      last = vals[vals.length - 1];
    const gapIdx = vals.indexOf(null);
    const mNames = ['سینه', 'پشت', 'پا', 'سرشانه', 'بازو'];
    const diffs = a.mus[1].map((v, i) => pct(a.mus[0][i], v));
    const down = diffs.map((d, i) => [d, mNames[i]]).filter((x) => x[0] < 0);
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'تحلیل‌ها', to: 'coach:analytics' }, a.name, 'قدرت'],
      subtitle: a.name + ' · وزن بدن ' + fa(a.bw) + ' kg · مقادیر فقط از داده‌های ثبت‌شده محاسبه می‌شوند.',
      exportIt: () => toast('خروجی آماده شد', 'قدرت-' + a.name + '.csv'),
      ath,
      athOpts: Object.keys(A).map((k) => ({ value: k, label: A[k].name })),
      setAth: (v) => this.setState({ ath: v }),
      tabs: [
        { id: 'overview', label: 'نمای کلی' },
        { id: 'strength', label: 'قدرت' },
        { id: 'endurance', label: 'استقامت و سرعت' },
        { id: 'body', label: 'ترکیب بدن' },
        { id: 'recovery', label: 'ریکاوری' },
        { id: 'records', label: 'رکوردها' },
      ],
      goTab: (id) => {
        const m = { overview: 'coach:analytics', endurance: 'coach:endurance', body: 'coach:body', recovery: 'coach:recovery-analytics', records: 'coach:records' };
        if (m[id]) go(m[id]);
      },
      metrics: [
        ...['bench', 'squat', 'dead'].map((k) => ({
          label: '1RM ' + LN[k],
          value: fa(a.L[k][1]),
          unit: 'kg',
          delta: pct(a.L[k][0], a.L[k][1]),
          du: '٪',
          caption: 'از ۲۲ دی · ' + fa(a.L[k][0]) + ' کیلوگرم',
        })),
        {
          label: 'قدرت نسبی · پرس سینه',
          value: fa((a.L.bench[1] / a.bw).toFixed(2)),
          unit: '× وزن بدن',
          delta: +((a.L.bench[1] - a.L.bench[0]) / a.bw).toFixed(2),
          du: '',
          caption: '1RM ÷ وزن بدن',
        },
      ],
      chartTitle: LN[lift] + ' · 1RM تخمینی و آزمون‌شده',
      legend: [
        { label: '1RM تخمینی · اپلی', color: 'viz-1' },
        { label: '1RM آزمون‌شده · هر کدام رکورد بود', shape: 'diamond' },
      ],
      chartSummary: '1RM تخمینی فعلی ' + fa(last) + ' kg' + (gapIdx > -1 ? ' · شکاف خرداد = جلسه ' + LN[lift] + ' ثبت نشده' : ''),
      liftOpts: Object.keys(LN).map((k) => ({ value: k, label: LN[k] })),
      lift,
      setLift: (v) => this.setState({ lift: v }),
      months,
      line: [{ name: '1RM تخمینی', values: vals }],
      ann: cur[3].map((i) => ({ index: i, label: fa(vals[i]) })),
      n200: 200,
      n240: 240,
      n760: 760,
      rmCols: [
        { key: 'l', label: 'حرکت' },
        { key: 'a', label: '1RM' },
        { key: 'b', label: '3RM' },
        { key: 'c', label: '5RM' },
      ],
      rmRows: ['پرس سینه', 'اسکوات', 'ددلیفت', 'پرس سرشانه'].map((l, i) => ({ id: String(i), l, a: a.rm[i][0] ? fa(a.rm[i][0]) : '', b: fa(a.rm[i][1]), c: fa(a.rm[i][2]) })),
      muscles: mNames,
      muscleSeries: [
        { name: 'مرداد', values: a.mus[0], color: 'viz-muted' },
        { name: 'شهریور', values: a.mus[1], color: 'viz-1' },
      ],
      muscleLegend: [
        { label: 'مرداد', color: 'viz-muted', shape: 'bar' },
        { label: 'شهریور تا امروز', color: 'viz-1', shape: 'bar' },
      ],
      muscleSummary: down.length
        ? 'حجم ' + down.map((d) => d[1] + ' ' + fa(Math.abs(Math.round(d[0]))) + '٪').join('، ') + ' کاهش داشت؛ بقیه گروه‌ها افزایش یافتند.'
        : 'حجم همه گروه‌های عضلانی نسبت به مرداد افزایش یافت.',
      prs: [
        {
          ex: 'پرس سینه',
          type: 'حداکثر ۸ تکرار',
          date: 'امروز',
          value: fa(ath === 'ali' ? 67.5 : a.L.bench[1] * 0.8),
          prev: fa(ath === 'ali' ? 65 : a.L.bench[1] * 0.78) + ' kg',
          delta: 3.8,
          isNew: true,
        },
        {
          ex: 'پرس سینه',
          type: 'حداکثر ۱ تکرار',
          date: '۲۴ شهریور',
          value: fa(a.L.bench[1]),
          prev: fa(a.L.bench[1] - 2.5) + ' kg',
          delta: pct(a.L.bench[1] - 2.5, a.L.bench[1]),
          isNew: false,
        },
        {
          ex: 'اسکوات',
          type: 'حداکثر ۱ تکرار',
          date: '۱۷ شهریور',
          value: fa(a.L.squat[1]),
          prev: fa(a.L.squat[1] - 5) + ' kg',
          delta: pct(a.L.squat[1] - 5, a.L.squat[1]),
          isNew: false,
        },
      ],
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        sampleData
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="analytics" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title="قدرت" subtitle={v.subtitle} back="تحلیل‌ها" backTo="coach:analytics">
            <Button variant="secondary" icon="download" onClick={v.exportIt}>
              خروجی
            </Button>
          </PageHeader>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: '220px' }}>
              <Select value={v.ath} icon="user" options={v.athOpts} onChange={v.setAth} />
            </div>
            <div style={{ minWidth: '0', flex: '1 1 auto', overflowX: 'auto' }}>
              <Tabs variant="pill" value="strength" tabs={v.tabs} onChange={v.goTab} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            {(v.metrics || []).map((m: any, $index: number) => (
              <Fragment key={$index}>
                <MetricCard label={m?.label} value={m?.value} unit={m?.unit} delta={m?.delta} deltaUnit={m?.du} caption={m?.caption} />
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <ChartContainer title={v.chartTitle} legend={v.legend} summary={v.chartSummary} footnote="اپلی: e1RM = وزنه × (۱ + تکرار ÷ ۳۰)، بهترین ست هر جلسه.">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
                  <SegmentedControl options={v.liftOpts} value={v.lift} size="sm" label="حرکت" onChange={v.setLift} />
                  <LineChart labels={v.months} series={v.line} unit="kg" height={v.n240} width={v.n760} annotations={v.ann} />
                </div>
              </ChartContainer>
            </div>
            <Card title="حداکثر تکرارها (kg)" subtitle="بهترین ثبت‌شده · خالی = آزمون نشده" padding="none">
              <Table columns={v.rmCols} rows={v.rmRows} dense />
            </Card>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <ChartContainer title="ست به تفکیک گروه عضلانی" legend={v.muscleLegend} summary={v.muscleSummary}>
                <BarChart labels={v.muscles} series={v.muscleSeries} height={v.n200} width={v.n760} valueLabels />
              </ChartContainer>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' }}>
              {(v.prs || []).map((p: any, $index: number) => (
                <Fragment key={$index}>
                  <PRCard exercise={p?.ex} type={p?.type} date={p?.date} value={p?.value} unit="kg" previous={p?.prev} delta={p?.delta} isNew={p?.isNew} size="sm" />
                </Fragment>
              ))}
              <Button variant="secondary" icon="trophy" to="coach:records">
                همه رکوردهای شخصی
              </Button>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
