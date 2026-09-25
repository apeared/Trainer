// Ported from design handoff: project/C31 Coach Personal Records.dc.html
import { Fragment } from 'react';
import { Badge, Button, DataTable, PRCard, PageHeader, SearchField, SegmentedControl, Sidebar, Tag, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { Screen, type ScreenState } from '../Screen';

export default class CoachPersonalRecords extends Screen {
  state: ScreenState = { q: '', cat: 'all', sort: 'date', sent: [] };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const { q, cat, sort, sent } = this.state;
    const R = [
      { id: '1', a: 'علی رستمی', e: 'پرس سینه', sub: 'حداکثر ۸ تکرار', v: 67.5, p: 65, u: 'kg', d: 3.8, t: 'امروز ۰۸:۳۱', o: 31, c: 'str', isNew: true },
      { id: '2', a: 'ندا جعفری', e: 'اسکوات', sub: 'حداکثر ۵ تکرار', v: 62.5, p: 60, u: 'kg', d: 4.2, t: 'دوشنبه ۳۱ شهریور', o: 30, c: 'str', isNew: true },
      { id: '3', a: 'حمید رضایی', e: 'ددلیفت', sub: 'حداکثر ۱ تکرار', v: 185, p: 180, u: 'kg', d: 2.8, t: 'شنبه ۲۹ شهریور', o: 29, c: 'str', isNew: true },
      { id: '4', a: 'علی رستمی', e: 'پرس سینه', sub: 'حداکثر ۱ تکرار', v: 82.5, p: 80, u: 'kg', d: 3.1, t: '۲۴ شهریور', o: 24, c: 'str' },
      { id: '5', a: 'کیان تهرانی', e: 'پرش عمودی', sub: 'بهترین ارتفاع', v: 48, p: 45, u: 'cm', d: 6.7, t: '۲۳ شهریور', o: 23, c: 'pow' },
      { id: '6', a: 'علی رستمی', e: 'اسکوات', sub: 'حداکثر ۱ تکرار', v: 110, p: 105, u: 'kg', d: 4.8, t: '۱۷ شهریور', o: 17, c: 'str' },
      { id: '7', a: 'سارا مرادی', e: 'دوی ۵ کیلومتر', sub: 'بهترین زمان', v: '۲۷:۴۰', p: '۲۸:۵۵', u: '', d: -4.3, t: '۱۵ شهریور', o: 15, c: 'end', lower: true },
      { id: '8', a: 'امیر حسینی', e: 'دوی ۱۰۰ متر', sub: 'بهترین زمان', v: 12.6, p: 13.1, u: 'ثانیه', d: -3.8, t: '۱۰ شهریور', o: 10, c: 'spd', lower: true },
      { id: '9', a: 'رضا کریمی', e: 'پرس سرشانه', sub: 'حداکثر ۵ تکرار', v: 42.5, p: 40, u: 'kg', d: 6.3, t: '۴ شهریور', o: 4, c: 'str' },
    ];
    const CATS = { all: 'همه', str: 'قدرت', spd: 'سرعت', pow: 'توان', end: 'استقامت' };
    const val = (r) => (typeof r.v === 'number' ? fa(r.v) + (r.u ? ' ' + r.u : '') : r.v);
    const pv = (r) => (typeof r.p === 'number' ? fa(r.p) + (r.u ? ' ' + r.u : '') : r.p);
    let rows = R.filter((r) => (cat === 'all' || r.c === cat) && (!q.trim() || (r.a + ' ' + r.e).includes(q.trim())));
    if (sort === 'delta') rows = [...rows].sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
    else if (sort === 'name') rows = [...rows].sort((x, y) => x.a.localeCompare(y.a, 'fa'));
    const latest = R.filter((r) => r.isNew);
    return {
      brand: this.props.brand ?? 'brand',
      user: { name: 'علی احمدی', role: 'سرمربی' },
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'تحلیل‌ها', to: 'coach:analytics' }, 'رکوردهای شخصی'],
      exportIt: () => toast('خروجی آماده شد', 'رکوردهای-شخصی-۱۴۰۵.csv · ۶۴ رکورد'),
      newSub: fa(latest.length) + ' رکورد جدید از ۳ ورزشکار',
      latest: latest.map((r) => ({
        title: r.a + ' · ' + r.e,
        type: r.sub,
        date: r.t,
        value: typeof r.v === 'number' ? fa(r.v) : r.v,
        unit: r.u,
        prev: pv(r),
        delta: r.d,
        isNew: true,
        sent: sent.includes(r.id),
        canCongrats: !sent.includes(r.id),
        to: 'coach:history',
        congrats: () => {
          this.setState({ sent: [...sent, r.id] });
          toast('تبریک ارسال شد', 'پیام «رکورد جدید ' + r.e + '، عالی بود!» برای ' + r.a + ' فرستاده شد.');
        },
      })),
      setQ: (v) => this.setState({ q: v }),
      cats: Object.keys(CATS).map((k) => ({ label: CATS[k], on: cat === k, pick: () => this.setState({ cat: k }) })),
      sortOpts: [
        { value: 'date', label: 'جدیدترین' },
        { value: 'delta', label: 'بیشترین تغییر' },
        { value: 'name', label: 'ورزشکار' },
      ],
      sort,
      setSort: (v) => this.setState({ sort: v }),
      cols: [
        { key: 'a', label: 'ورزشکار', type: 'person' },
        { key: 'e', label: 'حرکت · رکورد' },
        { key: 'v', label: 'بهترین جدید' },
        { key: 'p', label: 'قبلی' },
        { key: 'd', label: 'تغییر', type: 'delta' },
        { key: 't', label: 'تاریخ' },
      ],
      rows: rows.map((r) => ({
        id: r.id,
        a: { name: r.a },
        e: { label: r.e, sub: r.sub },
        v: val(r),
        p: pv(r),
        d: r.d,
        t: r.t,
        highlight: !!r.isNew && sort === 'date',
        lowerIsBetter: !!r.lower,
        to: 'coach:athlete',
      })),
      pag: {
        label: rows.length ? '۱–' + fa(rows.length) + ' از ۶۴ رکورد امسال' : '۰ رکورد',
        prevDisabled: true,
        onNext: () => toast('صفحه بعد', 'در نسخه نهایی رکوردهای قدیمی‌تر بارگذاری می‌شوند.'),
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="analytics" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader
            title="رکوردهای شخصی"
            subtitle="وقتی ورزشکار در یک حرکت و محدوده تکرار از بهترین رکورد قبلی خودش بهتر ثبت کند، رکورد خودکار شناسایی می‌شود."
            back="تحلیل‌ها"
            backTo="coach:analytics"
          >
            <Button variant="secondary" icon="download" onClick={v.exportIt}>
              خروجی
            </Button>
          </PageHeader>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>رکوردهای این هفته</h3>
            <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.newSub}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'stretch' }}>
            {(v.latest || []).map((p: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '0' }}>
                  <PRCard exercise={p?.title} type={p?.type} date={p?.date} value={p?.value} unit={p?.unit} previous={p?.prev} delta={p?.delta} isNew={p?.isNew} />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {p?.canCongrats ? (
                      <>
                        <Button variant="secondary" size="sm" icon="send" onClick={p?.congrats}>
                          تبریک گفتن
                        </Button>
                      </>
                    ) : null}
                    {p?.sent ? (
                      <>
                        <Badge tone="success" icon="check" size="sm">
                          تبریک ارسال شد
                        </Badge>
                      </>
                    ) : null}
                    <Button variant="ghost" size="sm" to={p?.to}>
                      سابقه تمرین
                    </Button>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: '300px' }}>
              <SearchField placeholder="جستجوی ورزشکار یا حرکت" onChange={v.setQ} />
            </div>
            {(v.cats || []).map((c: any, $index: number) => (
              <Fragment key={$index}>
                <div onClick={c?.pick} style={{ display: 'flex', cursor: 'pointer' }}>
                  <Tag variant="filter" selected={c?.on}>
                    {c?.label}
                  </Tag>
                </div>
              </Fragment>
            ))}
            <div style={{ flex: '1' }}></div>
            <SegmentedControl options={v.sortOpts} value={v.sort} size="sm" label="مرتب‌سازی" onChange={v.setSort} />
          </div>
          <DataTable columns={v.cols} rows={v.rows} emptyTitle="رکوردی یافت نشد" pagination={v.pag} />
          <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>
            در رکوردهای زمانی عدد کمتر بهتر است؛ مثلاً تغییر ۴٫۳٪− سارا در ۵ کیلومتر یعنی پیشرفت.
          </p>
        </div>
      </PanelLayout>
    );
  }
}
