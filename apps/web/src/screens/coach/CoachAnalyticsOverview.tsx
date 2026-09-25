// Ported from design handoff: project/C26 Coach Analytics Overview.dc.html
import { Fragment } from 'react';
import {
  BarChart,
  Button,
  Card,
  ChartContainer,
  ComparisonBar,
  MetricCard,
  Modal,
  PageHeader,
  SegmentedControl,
  Select,
  Sidebar,
  StatusBreakdown,
  Tabs,
  TextField,
  TopBar,
  ValueDisplay,
} from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

export default class CoachAnalyticsOverview extends Screen {
  state: ScreenState = { ath: 'ali', range: '6m', test: null, testKind: null, testVal: '', tests: {} };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const { ath, range, test, testKind, testVal, tests } = this.state;
    const A = {
      ali: {
        name: 'علی رستمی',
        c: [93, 4.1, [82, 85, 88, 90, 91, 93]],
        n: [87, 2.0, [80, 83, 82, 85, 86, 87]],
        r: [80, -3.0, [86, 84, 85, 83, 81, 80]],
        lifts: [
          [60, 82.5],
          [85, 110],
          [120, 150],
        ],
        sess: [86, 4, 3],
        vol: [7.8, 8.1, 8.4, 6.2, 8.8, 9.0, 9.3, 5.1, 9.4, 9.6, 9.9, 10.2],
      },
      reza: {
        name: 'رضا کریمی',
        c: [78, -2.4, [84, 82, 80, 79, 80, 78]],
        n: [71, -1.2, [74, 72, 73, 70, 72, 71]],
        r: [65, 1.5, [60, 62, 63, 64, 64, 65]],
        lifts: [
          [55, 70],
          [80, 105],
          [110, 135],
        ],
        sess: [70, 8, 12],
        vol: [6.1, 6.4, 6.0, 4.8, 6.6, 6.9, 5.8, 4.2, 7.0, 7.1, 6.8, 7.3],
      },
      amir: {
        name: 'امیر حسینی',
        c: [88, 1.3, [84, 85, 86, 87, 87, 88]],
        n: [90, 3.1, [82, 84, 86, 88, 89, 90]],
        r: [84, 0.8, [82, 83, 83, 84, 83, 84]],
        lifts: [
          [70, 85],
          [115, 140],
          [150, 180],
        ],
        sess: [79, 6, 5],
        vol: [9.2, 9.6, 9.9, 7.1, 10.2, 10.6, 10.9, 6.3, 11.1, 11.4, 11.2, 11.8],
      },
    };
    const R = { w: ['هفته', 1 / 26], m: ['ماه', 1 / 6], '3m': ['۳ ماه', 0.5], '6m': ['۶ ماه', 1], y: ['۱ سال', 2] };
    const a = A[ath],
      rf = R[range][1];
    const liftNames = ['1RM پرس سینه', '1RM اسکوات', '1RM ددلیفت'],
      dates = ['۲۴ شهریور', '۱۷ شهریور', '۱۰ شهریور'];
    const firstDate = range === '6m' ? '۲۲ دی' : range === 'y' ? '۲ مهر ۱۴۰۴' : range === '3m' ? '۲۵ تیر' : range === 'm' ? '۱ شهریور' : '۲۵ شهریور';
    const lifts = a.lifts.map(([f, c], i) => ({ label: liftNames[i], a: +(c - (c - f) * Math.min(1, rf)).toFixed(1), b: c, da: firstDate, db: dates[i] }));
    const pcts = lifts.map((l) => Math.round(((l.b - l.a) / l.a) * 100));
    const nWeeks = range === 'w' ? 1 : range === 'm' ? 4 : 12;
    const volL = Array.from({ length: 12 }, (_, i) => 'ه' + fa(13 + i)).slice(-nWeeks),
      volV = a.vol.slice(-nWeeks);
    const sessK = Math.max(rf, 1 / 26);
    const sess = a.sess.map((v) => Math.max(0, Math.round(v * sessK)));
    const planned = sess.reduce((x, y) => x + y, 0);
    const TK = { mob: ['آزمون تحرک', 'activity', 'cm', 'نشستن و رسیدن'], agi: ['آزمون چابکی', 'route', 'ثانیه', 'تی‌تست'] };
    const k = testKind || test;
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: ['تحلیل‌ها', a.name],
      subtitle: a.name + ' · ' + R[range][0] + ' اخیر · مقادیر فقط از داده‌های ثبت‌شده محاسبه می‌شوند، نه پیش‌بینی.',
      exportIt: () => toast('خروجی آماده شد', 'تحلیل-' + a.name + '.pdf'),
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
        const m = { strength: 'coach:strength', endurance: 'coach:endurance', body: 'coach:body', recovery: 'coach:recovery-analytics', records: 'coach:records' };
        if (m[id]) go(m[id]);
      },
      ranges: Object.keys(R).map((k) => ({ value: k, label: R[k][0] })),
      range,
      setRange: (v) => this.setState({ range: v }),
      metrics: [
        { label: 'پایبندی تمرین', v: a.c, caption: 'جلسات انجام‌شده نسبت به برنامه', to: 'coach:history' },
        { label: 'پایبندی تغذیه', v: a.n, caption: 'وعده‌های رعایت‌شده', to: 'coach:nutrition' },
        { label: 'پایبندی ریکاوری', v: a.r, caption: 'چک‌این‌های تکمیل‌شده', to: 'coach:recovery-analytics' },
      ].map((m) => ({ label: m.label, value: fa(m.v[0]), delta: m.v[1], caption: m.caption, spark: m.v[2], go: () => go(m.to) })),
      strSummary: 'هر سه حرکت اصلی از ' + firstDate + ' بین ' + fa(Math.min(...pcts)) + '٪ تا ' + fa(Math.max(...pcts)) + '٪ پیشرفت داشته‌اند.',
      lifts,
      toEndurance: () => go('coach:endurance'),
      tests: ['mob', 'agi'].map((t) => ({
        label: TK[t][0] + (tests[t] ? ' · ' + TK[t][3] : ''),
        icon: TK[t][1],
        none: !tests[t],
        value: tests[t] || '',
        unit: tests[t] ? TK[t][2] : '',
        add: () => this.setState({ test: t, testKind: t, testVal: '' }),
      })),
      sessTitle: 'جلسات، ' + R[range][0],
      sessSub: fa(planned) + ' برنامه‌ریزی‌شده',
      sess: [
        { status: 'completed', value: sess[0] },
        { status: 'partial', value: sess[1] },
        { status: 'missed', value: sess[2] },
      ],
      toHistory: () => go('coach:history'),
      volSummary: fa(volV[volV.length - 1]) + ' تن هفته گذشته · هفته‌های دیلود (ه۱۶، ه۲۰) افت برنامه‌ریزی‌شده هستند',
      volLabels: volL,
      volSeries: [{ name: 'حجم', values: volV, color: 'viz-1' }],
      n180: 180,
      n1100: 1100,
      n36: 36,
      testOpen: !!test,
      testTitle: k ? 'افزودن ' + TK[k][0] : '',
      testKind: k || 'mob',
      testKinds: [
        { value: 'mob', label: 'تحرک · نشستن و رسیدن' },
        { value: 'agi', label: 'چابکی · تی‌تست' },
      ],
      setTestKind: (v) => this.setState({ testKind: v }),
      testVal,
      testUnit: k ? TK[k][2] : '',
      setTestVal: (v) => this.setState({ testVal: v }),
      noTestVal: !testVal.trim(),
      saveTest: () => {
        this.setState({ tests: { ...tests, [k]: testVal.trim() }, test: null, testKind: null });
        toast('آزمون ثبت شد', TK[k][0] + ': ' + testVal.trim() + ' ' + TK[k][2]);
      },
      closeTest: () => this.setState({ test: null, testKind: null }),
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
        overlays={
          <>
            {v.testOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title={v.testTitle}
                    description="نتیجه آزمون امروز ثبت می‌شود و در روند تحلیل نمایش داده می‌شود."
                    primaryLabel="ثبت"
                    primaryDisabled={v.noTestVal}
                    secondaryLabel="انصراف"
                    onPrimary={v.saveTest}
                    onClose={v.closeTest}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '12px' }}>
                      <Select label="آزمون" value={v.testKind} options={v.testKinds} onChange={v.setTestKind} />
                      <TextField label="نتیجه" value={v.testVal} suffix={v.testUnit} placeholder="مثلاً ۱۲" onChange={v.setTestVal} />
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
          </>
        }
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title="تحلیل‌ها" subtitle={v.subtitle}>
            <Button variant="secondary" icon="download" onClick={v.exportIt}>
              خروجی
            </Button>
          </PageHeader>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: '220px' }}>
              <Select value={v.ath} icon="user" options={v.athOpts} onChange={v.setAth} />
            </div>
            <div style={{ minWidth: '0', flex: '1 1 auto', overflowX: 'auto' }}>
              <Tabs variant="pill" value="overview" tabs={v.tabs} onChange={v.goTab} />
            </div>
            <SegmentedControl options={v.ranges} value={v.range} size="sm" label="بازه زمانی" onChange={v.setRange} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            {(v.metrics || []).map((m: any, $index: number) => (
              <Fragment key={$index}>
                <div onClick={m?.go} style={{ cursor: 'pointer', minWidth: '0' }}>
                  <MetricCard label={m?.label} value={m?.value} unit="٪" delta={m?.delta} caption={m?.caption} spark={m?.spark} />
                </div>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <ChartContainer title="قدرت از اولین آزمون" summary={v.strSummary} tableToggle>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '0' }}>
                  {(v.lifts || []).map((l: any, $index: number) => (
                    <Fragment key={$index}>
                      <ComparisonBar label={l?.label} first={l?.a} current={l?.b} unit="kg" firstDate={l?.da} currentDate={l?.db} />
                    </Fragment>
                  ))}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button variant="secondary" size="sm" icon="trending-up" to="coach:strength">
                      تحلیل قدرت
                    </Button>
                    <Button variant="ghost" size="sm" icon="trophy" to="coach:records">
                      رکوردهای شخصی
                    </Button>
                  </div>
                </div>
              </ChartContainer>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
              <Card title="توان، سرعت، تحرک، چابکی" actionLabel="استقامت و سرعت" onAction={v.toEndurance}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '0' }}>
                  <ValueDisplay label="پرش عمودی" icon="zap" value="۵۱" unit="cm" layout="row" />
                  <ValueDisplay label="دوی ۱۰۰ متر" icon="stopwatch" value="۱۲٫۸" unit="ثانیه" layout="row" />
                  {(v.tests || []).map((t: any, $index: number) => (
                    <Fragment key={$index}>
                      <ValueDisplay
                        label={t?.label}
                        icon={t?.icon}
                        value={t?.value}
                        unit={t?.unit}
                        notRecorded={t?.none}
                        notRecordedLabel="هنوز آزمونی ثبت نشده"
                        addLabel="افزودن آزمون"
                        onAdd={t?.add}
                        layout="row"
                      />
                    </Fragment>
                  ))}
                </div>
              </Card>
              <Card title={v.sessTitle} subtitle={v.sessSub} actionLabel="سابقه تمرین" onAction={v.toHistory}>
                <StatusBreakdown items={v.sess} />
              </Card>
            </div>
          </div>
          <ChartContainer title="حجم تمرین هفتگی" summary={v.volSummary} footnote="حجم = Σ وزنه × تکرار در همه ست‌های ثبت‌شده.">
            <BarChart labels={v.volLabels} series={v.volSeries} unit="t" height={v.n180} width={v.n1100} maxBar={v.n36} />
          </ChartContainer>
        </div>
      </PanelLayout>
    );
  }
}
