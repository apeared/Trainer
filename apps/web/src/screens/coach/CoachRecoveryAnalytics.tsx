// Ported from design handoff: project/C30 Coach Recovery Analytics.dc.html
import { Fragment } from 'react';
import { Banner, BarChart, Button, ChartContainer, LineChart, MetricCard, PageHeader, SegmentedControl, Select, Sidebar, Tabs, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

export default class CoachRecoveryAnalytics extends Screen {
  state: ScreenState = { ath: 'ali', pair: 'se', dismissed: [] };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const { ath, pair, dismissed } = this.state;
    const A = {
      ali: {
        name: 'علی رستمی',
        logged: 24,
        target: 8,
        sleep: [7.5, 8, 7, null, 8.5, 9, 7, 6.5, 7.5, 7, null, 8.5, 6.5, 7.5],
        s: {
          o: [3, 6, 4, null, 3, 2, 3, 5, 4, 6, null, 8, 8, 4],
          e: [7, 6, 7, null, 8, 8, 7, 6, 7, 6, null, 8, 6, 8],
          t: [4, 5, 4, null, 3, 3, 4, 5, 4, 5, null, 3, 5, 4],
          f: [3, 5, 4, null, 3, 2, 3, 5, 4, 5, null, 3, 6, 3],
        },
        prevSleep: 7.7,
      },
      reza: {
        name: 'رضا کریمی',
        logged: 17,
        target: 8,
        sleep: [6, 5.5, 5.5, 5.5, 7, null, 6.5, 6, null, 7, 7.5, 6, 6.5, 7],
        s: {
          o: [4, 5, 5, 4, 3, null, 4, 5, null, 4, 3, 4, 5, 4],
          e: [5, 4, 4, 4, 6, null, 5, 5, null, 6, 7, 5, 6, 6],
          t: [6, 7, 7, 6, 5, null, 6, 6, null, 5, 4, 6, 5, 5],
          f: [6, 7, 7, 6, 4, null, 5, 5, null, 4, 3, 5, 4, 4],
        },
        prevSleep: 6.1,
      },
      amir: {
        name: 'امیر حسینی',
        logged: 28,
        target: 7.5,
        sleep: [7.5, 7.5, 8, 7, 7.5, 8, 7.5, 7, 8, 7.5, 7.5, 8, 7, 7.5],
        s: {
          o: [3, 4, 3, 5, 3, 2, 3, 4, 3, 5, 3, 2, 4, 3],
          e: [8, 7, 8, 7, 8, 8, 8, 7, 8, 7, 8, 9, 7, 8],
          t: [3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3],
          f: [2, 3, 2, 3, 2, 2, 2, 3, 2, 3, 2, 2, 3, 2],
        },
        prevSleep: 7.4,
      },
    };
    const a = A[ath];
    const days = ['۱۸', '۱۹', '۲۰', '۲۱', '۲۲', '۲۳', '۲۴', '۲۵', '۲۶', '۲۷', '۲۸', '۲۹', '۳۰', '۳۱'];
    const avg = (arr) => {
      const v = arr.filter((x) => x != null);
      return v.reduce((x, y) => x + y, 0) / (v.length || 1);
    };
    const sl = avg(a.sleep),
      met = a.sleep.filter((x) => x != null && x >= a.target).length,
      logged = a.sleep.filter((x) => x != null).length,
      miss = a.sleep.length - logged;
    const flags = [];
    for (let i = 1; i < a.s.o.length; i++)
      if (a.s.o[i] >= 8 && a.s.o[i - 1] >= 8) {
        flags.push({
          id: 'o',
          title: a.name.split(' ')[0] + ' دو روز پشت سر هم کوفتگی شدید گزارش کرده',
          desc: 'در چک‌این صبح ' + days[i - 1] + ' و ' + days[i] + ' شهریور، به کوفتگی عضلاتش نمره ۸ یا بیشتر از ۱۰ داده است. پیشنهاد: در جلسه پای بعدی تعداد ست‌ها را کمتر کنید.',
          action: 'شخصی‌سازی برنامه',
          go: () => go('coach:customize'),
        });
        break;
      }
    for (let i = 2; i < a.sleep.length; i++)
      if ([a.sleep[i], a.sleep[i - 1], a.sleep[i - 2]].every((x) => x != null && x < 6)) {
        flags.push({
          id: 's',
          title: a.name.split(' ')[0] + ' سه شب پشت سر هم کمتر از ۶ ساعت خوابیده',
          desc: 'از ' + days[i - 2] + ' تا ' + days[i] + ' شهریور خوابش زیر ۶ ساعت بوده است. پیشنهاد: با او درباره ساعت خواب صحبت کنید.',
          action: 'پیام به ورزشکار',
          go: () => go('coach:chat?a=' + ({ ali: 'ar', reza: 'rk', amir: 'ah' }[this.state.ath] || 'ar')),
        });
        break;
      }
    const P = {
      se: [
        ['o', 'کوفتگی', 'viz-4'],
        ['e', 'انرژی', 'viz-2'],
      ],
      tf: [
        ['t', 'استرس', 'viz-3'],
        ['f', 'خستگی', 'viz-1'],
      ],
    };
    const peak = a.s.o.reduce((b, v, i) => (v != null && v > (a.s.o[b] || 0) ? i : b), 0);
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'تحلیل‌ها', to: 'coach:analytics' }, a.name, 'ریکاوری'],
      subtitle: a.name + ' · چک‌این صبحگاهی · ' + fa(a.logged) + ' از ۳۰ روز ثبت شده',
      exportIt: () => toast('خروجی آماده شد', 'ریکاوری-' + a.name + '.csv'),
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
        const m = { overview: 'coach:analytics', strength: 'coach:strength', endurance: 'coach:endurance', body: 'coach:body', records: 'coach:records' };
        if (m[id]) go(m[id]);
      },
      flags: flags.filter((f) => !dismissed.includes(ath + f.id)),
      metrics: [
        { label: 'میانگین خواب', value: fa(sl.toFixed(1)), unit: 'ساعت', caption: 'هدف ' + fa(a.target) + ' ساعت', delta: +(sl - a.prevSleep).toFixed(1), du: 'ساعت', good: 'up' },
        { label: 'انرژی', value: fa(avg(a.s.e).toFixed(1)), unit: '/ ۱۰', caption: 'میانگین ۱۴ روز', good: 'up' },
        { label: 'استرس', value: fa(avg(a.s.t).toFixed(1)), unit: '/ ۱۰', caption: 'میانگین ۱۴ روز', good: 'down' },
        { label: 'کوفتگی', value: fa(avg(a.s.o).toFixed(1)), unit: '/ ۱۰', caption: 'اوج ' + days[peak] + ' شهریور', good: 'down' },
        { label: 'خستگی', value: fa(avg(a.s.f).toFixed(1)), unit: '/ ۱۰', caption: 'میانگین ۱۴ روز', good: 'down' },
      ].map((m) => ({ delta: null, du: '', ...m })),
      days,
      n0: 0,
      n10: 10,
      n200: 200,
      n560: 560,
      sleep: [{ name: 'خواب', values: a.sleep, color: 'viz-1' }],
      sleepTarget: { value: a.target, label: 'هدف ' + fa(a.target) + ' ساعت' },
      sleepSummary: 'هدف در ' + fa(met) + ' از ' + fa(logged) + ' شب ثبت‌شده رسید' + (miss ? ' · ' + fa(miss) + ' شب ثبت نشده' : ''),
      pairOpts: [
        { value: 'se', label: 'کوفتگی و انرژی' },
        { value: 'tf', label: 'استرس و خستگی' },
      ],
      pair,
      setPair: (v) => this.setState({ pair: v }),
      lineTitle: P[pair].map((x) => x[1]).join(' و '),
      lineLegend: P[pair].map((x) => ({ label: x[1], color: x[2] })),
      lines: P[pair].map((x) => ({ name: x[1], values: a.s[x[0]], color: x[2], points: true })),
      lineSummary:
        pair === 'se'
          ? 'کوفتگی بعد از روزهای پا بالا می‌رود و ظرف ۴۸ ساعت پایین می‌آید؛ انرژی برعکس آن حرکت می‌کند.'
          : 'استرس و خستگی معمولاً همسو هستند. میانگین استرس ' + fa(avg(a.s.t).toFixed(1)) + ' است.',
      ruleDesc: 'هشدار وقتی ثبت می‌شود که کوفتگی دو روز پشت سر هم ۸ یا بیشتر باشد، یا خواب سه شب پشت سر هم کمتر از ۶ ساعت. این قوانین ساده را در برنامه ریکاوری تغییر دهید.',
      toPlan: () => go('coach:recovery'),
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
          <PageHeader title="ریکاوری" subtitle={v.subtitle} back="تحلیل‌ها" backTo="coach:analytics">
            <Button variant="secondary" icon="settings" to="coach:recovery">
              برنامه ریکاوری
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
              <Tabs variant="pill" value="recovery" tabs={v.tabs} onChange={v.goTab} />
            </div>
          </div>
          {(v.flags || []).map((f: any, $index: number) => (
            <Fragment key={$index}>
              <Banner tone="warning" title={f?.title} description={f?.desc} actionLabel={f?.action} onAction={f?.go} />
            </Fragment>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: '16px', alignItems: 'stretch' }}>
            {(v.metrics || []).map((m: any, $index: number) => (
              <Fragment key={$index}>
                <MetricCard label={m?.label} value={m?.value} unit={m?.unit} caption={m?.caption} delta={m?.delta} deltaUnit={m?.du} goodDirection={m?.good} size="sm" />
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <ChartContainer title="ساعت خواب · ۱۴ روز اخیر" summary={v.sleepSummary}>
              <BarChart labels={v.days} series={v.sleep} unit="h" height={v.n200} width={v.n560} target={v.sleepTarget} yMax={v.n10} />
            </ChartContainer>
            <ChartContainer title={v.lineTitle} legend={v.lineLegend} summary={v.lineSummary}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
                <SegmentedControl options={v.pairOpts} value={v.pair} size="sm" label="مقایسه" onChange={v.setPair} />
                <LineChart labels={v.days} series={v.lines} height={v.n200} width={v.n560} yMin={v.n0} yMax={v.n10} hideLast />
              </div>
            </ChartContainer>
          </div>
          <Banner tone="info" title="هشدارها چطور کار می‌کنند" description={v.ruleDesc} actionLabel="تغییر قوانین" onAction={v.toPlan} />
        </div>
      </PanelLayout>
    );
  }
}
