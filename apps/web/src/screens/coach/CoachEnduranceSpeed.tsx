// Ported from design handoff: project/C28 Coach Endurance Speed.dc.html
import { Fragment } from 'react';
import { Button, Card, ChartContainer, LineChart, MetricCard, Modal, PageHeader, Select, Sidebar, Table, Tabs, TextField, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go, href } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

export default class CoachEnduranceSpeed extends Screen {
  state: ScreenState = { ath: 'ali', log: false, kind: 'cooper', val: '', hr: '', rpe: '9', added: {} };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const en = (s) =>
      String(s || '')
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace('٫', '.');
    const mmss = (m) => {
      const mm = Math.floor(m),
        ss = Math.round((m - mm) * 60);
      return fa(mm) + ':' + fa(String(ss).padStart(2, '0'));
    };
    const { ath, log, kind, val, hr, rpe, added } = this.state;
    const A = {
      ali: {
        name: 'علی رستمی',
        s100: [13.6, 12.8],
        five: [26.1, 25.6, null, 25.2, 24.8, 24.5],
        goal: 24,
        rhr: [61, 58],
        longest: [42, 'اینتروال تردمیل'],
        rows: [
          ['شنبه ۲۹ شهریور', 'اینتروال تردمیل', '۲۸ دقیقه', '۵٫۱ km', '', '۷'],
          ['چهارشنبه ۲۶ شهریور', 'آزمون ۵ کیلومتر', '۲۴:۳۰', '۵٫۰ km', '۱۶۴ bpm', '۹'],
          ['شنبه ۲۲ شهریور', 'دوی آرام', '۴۲ دقیقه', '', '', ''],
          ['شنبه ۸ شهریور', 'آزمون دوی ۱۰۰ متر', '۳ × ۱۰۰ متر', '۳۰۰ m', '', '۹'],
        ],
      },
      reza: {
        name: 'رضا کریمی',
        s100: [14.4, 14.0],
        five: [28.4, 28.0, 27.9, 27.5, 27.4, 27.1],
        goal: 26,
        rhr: [66, 64],
        longest: [35, 'دوی آرام'],
        rows: [
          ['جمعه ۲۸ شهریور', 'دوی آرام', '۳۵ دقیقه', '۵٫۸ km', '۱۴۲ bpm', '۶'],
          ['دوشنبه ۲۴ شهریور', 'آزمون ۵ کیلومتر', '۲۷:۰۶', '۵٫۰ km', '۱۷۱ bpm', '۹'],
        ],
      },
      amir: {
        name: 'امیر حسینی',
        s100: [13.1, 12.6],
        five: [null, null, null, null, null, null],
        goal: 25,
        rhr: [57, 56],
        longest: [30, 'دوچرخه ثابت'],
        rows: [['پنجشنبه ۲۷ شهریور', 'دوچرخه ثابت', '۳۰ دقیقه', '', '', '۶']],
      },
    };
    const a = A[ath],
      extra = added[ath] || [];
    const hasFive = a.five.some((v) => v != null);
    const five = a.five.filter((v) => v != null),
      f0 = five[0],
      f1 = five[five.length - 1];
    const cooper = extra.find((x) => x.kind === 'cooper');
    const hrRows = [...extra.filter((x) => x.hr), ...a.rows.filter((r) => r[4])];
    const KINDS = { cooper: ['کوپر ۱۲ دقیقه', 'متر', '۲۸۰۰'], five: ['۵ کیلومتر', 'دقیقه', '۲۴٫۵'], s100: ['دوی ۱۰۰ متر', 'ثانیه', '۱۲٫۶'] };
    const UN = { s: 'ثانیه', min: 'دقیقه', m: 'متر', km: 'کیلومتر', cm: 'سانتی‌متر', kg: 'کیلوگرم', rep: 'تکرار', bpm: 'bpm' };
    let CT = [];
    try {
      CT = (JSON.parse(localStorage.getItem('bl-tests') || '[]') || []).filter((t) => !String(t.id).startsWith('b') && ['end', 'spd'].includes(t.cat));
    } catch (e) {}
    CT.forEach((t) => {
      KINDS[t.id] = [t.name, UN[t.unit] || t.unit, '—'];
    });
    const vo2 = cooper ? ((+en(cooper.val) - 504.9) / 44.73).toFixed(1) : null;
    const s100 = extra.find((x) => x.kind === 's100');
    const cur100 = s100 ? +en(s100.val) : a.s100[1];
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'تحلیل‌ها', to: 'coach:analytics' }, a.name, 'استقامت و سرعت'],
      subtitle: a.name + ' · جلسات هوازی و آزمون‌های میدانی · مقادیر فقط از داده‌های ثبت‌شده محاسبه می‌شوند.',
      exportIt: () => toast('خروجی آماده شد', 'استقامت-' + a.name + '.csv'),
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
        const m = { overview: 'coach:analytics', strength: 'coach:strength', body: 'coach:body', recovery: 'coach:recovery-analytics', records: 'coach:records' };
        if (m[id]) go(m[id]);
      },
      metrics: [
        {
          label: '۱۰۰ متر',
          value: fa(cur100),
          unit: 'ثانیه',
          delta: +(((cur100 - a.s100[0]) / a.s100[0]) * 100).toFixed(1),
          du: '٪',
          good: 'down',
          caption: 'نسبت به ' + fa(a.s100[0]) + ' ثانیه در بهمن',
        },
        hasFive
          ? { label: '۵ کیلومتر', value: mmss(f1), delta: +(((f1 - f0) / f0) * 100).toFixed(1), du: '٪', good: 'down', caption: 'پیس ' + mmss(f1 / 5) + ' در کیلومتر' }
          : { label: '۵ کیلومتر', none: true, hint: 'هنوز آزمون ۵ کیلومتر ثبت نشده.' },
        { label: 'طولانی‌ترین جلسه', value: fa(a.longest[0]), unit: 'دقیقه', caption: a.longest[1] },
        { label: 'ضربان استراحت', value: fa(a.rhr[1]), unit: 'bpm', delta: a.rhr[1] - a.rhr[0], du: 'bpm', good: 'down', caption: 'نسبت به ۳ ماه پیش' },
        { label: 'ضربان ریکاوری', none: true, hint: 'برای ثبت، ورزشکار باید حین جلسه کمربند ضربان ببندد.' },
        vo2
          ? { label: 'VO₂ max', value: fa(vo2), unit: 'ml/kg/min', caption: 'از آزمون کوپر امروز' }
          : { label: 'VO₂ max', none: true, hint: 'بعد از آزمون میدانی (مثلاً کوپر ۱۲ دقیقه) نمایش داده می‌شود.' },
      ].map((m) => ({ value: '', unit: '', delta: null, du: '', good: 'up', caption: '', none: false, hint: '', ...m })),
      months: ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور'],
      five: [{ name: 'زمان ۵ کیلومتر', values: a.five }],
      fiveTarget: { value: a.goal, label: 'هدف ' + mmss(a.goal) },
      fiveSummary: hasFive ? mmss(f0 - f1) + ' کاهش از فروردین' + (a.five.includes(null) ? ' · خرداد آزمونی ثبت نشد' : '') : 'هنوز آزمون ۵ کیلومتری ثبت نشده است.',
      noHr: hrRows.length < 2,
      hrLabels: hrRows.map((r) => (r.date || r[0]).split(' ').slice(1).join(' ')).reverse(),
      hr: [{ name: 'میانگین ضربان', values: hrRows.map((r) => +en(r.hr || r[4]).replace(/[^\d.]/g, '')).reverse() }],
      hrSummary: hrRows.length >= 2 ? fa(hrRows.length) + ' جلسه با ضربان ثبت‌شده' : '',
      n200: 200,
      n560: 560,
      sessSub: fa(a.rows.length + extra.length) + ' جلسه در ۳۰ روز اخیر',
      cols: [
        { key: 'd', label: 'تاریخ' },
        { key: 't', label: 'جلسه' },
        { key: 'u', label: 'مدت' },
        { key: 'k', label: 'مسافت', empty: 'ثبت نشده' },
        { key: 'h', label: 'میانگین ضربان', empty: 'ثبت نشده' },
        { key: 'r', label: 'RPE', empty: 'ثبت نشده' },
      ],
      rows: [
        ...extra.map((x, i) => ({
          id: 'n' + i,
          d: x.date,
          t: 'آزمون ' + KINDS[x.kind][0],
          u: x.kind === 'cooper' ? '۱۲ دقیقه' : x.kind === 'five' ? mmss(+en(x.val)) : x.kind === 's100' ? fa(en(x.val)) + ' ثانیه' : fa(en(x.val)) + ' ' + KINDS[x.kind][1],
          k: x.kind === 'cooper' ? fa(en(x.val)) + ' m' : x.kind === 'five' ? '۵٫۰ km' : x.kind === 's100' ? '100 m' : '',
          h: x.hr ? fa(en(x.hr)) + ' bpm' : '',
          r: fa(x.rpe),
          highlight: true,
        })),
        ...a.rows.map((r, i) => ({ id: String(i), d: r[0], t: r[1], u: r[2], k: r[3], h: r[4], r: r[5] })),
      ],
      logOpen: log,
      testsHref: href('coach:settings?tab=tests'),
      openLog: () => this.setState({ log: true, val: '', hr: '' }),
      closeLog: () => this.setState({ log: false }),
      logKind: kind,
      logKinds: Object.keys(KINDS).map((k) => ({ value: k, label: KINDS[k][0] })),
      setLogKind: (v) => this.setState({ kind: v }),
      logVal: val,
      logUnit: KINDS[kind][1],
      logPh: 'مثلاً ' + KINDS[kind][2],
      setLogVal: (v) => this.setState({ val: v }),
      noLogVal: !(+en(val) > 0),
      logHr: hr,
      setLogHr: (v) => this.setState({ hr: v }),
      logRpe: rpe,
      rpeOpts: [5, 6, 7, 8, 9, 10].map((v) => ({ value: String(v), label: 'RPE ' + fa(v) })),
      setLogRpe: (v) => this.setState({ rpe: v }),
      saveLog: () => {
        const rec = { kind, val, hr, rpe, date: 'امروز ۱ مهر' };
        const na = { ...added, [ath]: [rec, ...(added[ath] || [])] };
        this.setState({ added: na, log: false });
        toast('آزمون ثبت شد', KINDS[kind][0] + ': ' + val + ' ' + KINDS[kind][1] + (kind === 'cooper' ? ' · VO₂ max محاسبه شد' : ''));
      },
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
            {v.logOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title="ثبت آزمون میدانی"
                    description="نتیجه در جدول جلسات و کارت‌های بالا اعمال می‌شود."
                    primaryLabel="ثبت"
                    primaryDisabled={v.noLogVal}
                    secondaryLabel="انصراف"
                    onPrimary={v.saveLog}
                    onClose={v.closeLog}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '12px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '0' }}>
                        <Select label="آزمون" value={v.logKind} options={v.logKinds} onChange={v.setLogKind} />
                        <a href={v.testsHref} style={{ fontSize: '12px', lineHeight: '18px' }}>
                          تعریف آزمون جدید در تنظیمات
                        </a>
                      </div>
                      <TextField label="نتیجه" value={v.logVal} suffix={v.logUnit} placeholder={v.logPh} onChange={v.setLogVal} />
                      <TextField label="میانگین ضربان" optional value={v.logHr} suffix="bpm" placeholder="۱۶۰" onChange={v.setLogHr} />
                      <Select label="RPE" value={v.logRpe} options={v.rpeOpts} onChange={v.setLogRpe} />
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
          </>
        }
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title="استقامت و سرعت" subtitle={v.subtitle} back="تحلیل‌ها" backTo="coach:analytics">
            <Button variant="secondary" icon="plus" onClick={v.openLog}>
              ثبت آزمون
            </Button>
            <Button variant="secondary" icon="download" onClick={v.exportIt}>
              خروجی
            </Button>
          </PageHeader>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: '220px' }}>
              <Select value={v.ath} icon="user" options={v.athOpts} onChange={v.setAth} />
            </div>
            <div style={{ minWidth: '0', flex: '1 1 auto', overflowX: 'auto' }}>
              <Tabs variant="pill" value="endurance" tabs={v.tabs} onChange={v.goTab} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,minmax(0,1fr))', gap: '16px', alignItems: 'stretch' }}>
            {(v.metrics || []).map((m: any, $index: number) => (
              <Fragment key={$index}>
                <MetricCard
                  label={m?.label}
                  value={m?.value}
                  unit={m?.unit}
                  delta={m?.delta}
                  deltaUnit={m?.du}
                  goodDirection={m?.good}
                  caption={m?.caption}
                  notRecorded={m?.none}
                  emptyHint={m?.hint}
                  size="sm"
                />
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <ChartContainer title="زمان ۵ کیلومتر" summary={v.fiveSummary} footnote="به دقیقه اعشاری؛ ۲۴٫۵ = ۲۴:۳۰. عدد کمتر بهتر است.">
              <LineChart labels={v.months} series={v.five} unit="min" height={v.n200} width={v.n560} target={v.fiveTarget} points />
            </ChartContainer>
            <ChartContainer
              title="ضربان قلب در جلسات"
              empty={v.noHr}
              emptyTitle="هنوز داده ضربان قلب ثبت نشده"
              emptyDescription="ضربان قلب اختیاری است. جلسات همچنان در پایبندی حساب می‌شوند."
              height={v.n200}
              summary={v.hrSummary}
            >
              <LineChart labels={v.hrLabels} series={v.hr} unit="bpm" height={v.n200} width={v.n560} points />
            </ChartContainer>
          </div>
          <Card title="جلسات هوازی" subtitle={v.sessSub} padding="none">
            <Table columns={v.cols} rows={v.rows} dense />
          </Card>
        </div>
      </PanelLayout>
    );
  }
}
