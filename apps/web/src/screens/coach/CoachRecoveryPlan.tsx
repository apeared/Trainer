// Ported from design handoff: project/C25 Coach Recovery Plan.dc.html
import { Fragment } from 'react';
import { Banner, Button, Card, PageHeader, Select, Sidebar, Slider, Switch, Table, Tag, TextField, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { panelUser } from '@/data/session';
import { Screen } from '../Screen';

export default class CoachRecoveryPlan extends Screen {
  constructor(p) {
    super(p);
    const plan = {
      sleep: 8,
      water: 2.5,
      stretch: 15,
      rest: ['fr'],
      note: 'جمعه استراحت کامل است. ۲۰ دقیقه پیاده‌روی اشکالی ندارد.',
      checks: { s: true, q: true, e: true, t: true, o: true, f: true },
      alertAt: '8',
    };
    this.state = { plan, saved: plan, saving: false };
  }
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const { plan, saved, saving } = this.state;
    const set = (patch) => this.setState({ plan: { ...plan, ...patch } });
    const DAYS = [
      ['sa', 'شنبه'],
      ['su', 'یکشنبه'],
      ['mo', 'دوشنبه'],
      ['tu', 'سه‌شنبه'],
      ['we', 'چهارشنبه'],
      ['th', 'پنجشنبه'],
      ['fr', 'جمعه'],
    ];
    const CH = [
      ['s', 'ساعت خواب', 'خواب'],
      ['q', 'کیفیت خواب (۱–۱۰)', 'کیفیت'],
      ['e', 'انرژی (۱–۱۰)', 'انرژی'],
      ['t', 'استرس (۱–۱۰)', 'استرس'],
      ['o', 'کوفتگی (۱–۱۰)', 'کوفتگی'],
      ['f', 'خستگی (۱–۱۰)', 'خستگی'],
    ];
    const DATA = [
      { d: 'سه‌شنبه ۱ مهر', s: '۷٫۵ ساعت', q: '۷', e: '۸', t: '۳', o: '۴', f: '۳', ov: 4 },
      { d: 'دوشنبه ۳۱ شهریور', s: '۶٫۵ ساعت', q: '۵', e: '۶', t: '۵', o: '۸', f: '۵', ov: 8 },
      { d: 'یکشنبه ۳۰ شهریور', s: '۸٫۵ ساعت', q: '۸', e: '۸', t: '۲', o: '۸', f: '۲', ov: 8 },
      { d: 'شنبه ۲۹ شهریور', s: '', q: '', e: '', t: '', o: '', f: '', ov: null },
      { d: 'جمعه ۲۸ شهریور', s: '۷ ساعت', q: '۶', e: '۷', t: '۴', o: '۵', f: '۴', ov: 5 },
    ];
    const th = +plan.alertAt,
      on = plan.checks;
    const hit = on.o && DATA[1].ov >= th && DATA[2].ov >= th;
    const active = CH.filter((c) => on[c[0]]);
    const dirty = JSON.stringify(plan) !== JSON.stringify(saved);
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'ورزشکاران', to: 'coach:athletes' }, { label: 'علی رستمی', to: 'coach:athlete' }, 'ریکاوری'],
      badges: dirty ? [{ label: 'ذخیره‌نشده', tone: 'warning', icon: 'edit' }] : [],
      clean: !dirty,
      saving,
      save: () => {
        this.setState({ saving: true });
        setTimeout(() => {
          this.setState({ saving: false, saved: plan });
          toast('برنامه ریکاوری ذخیره شد', 'چک‌این فردای علی با تنظیمات جدید است.');
        }, 400);
      },
      alert: hit,
      alertTitle: 'علی دو روز پشت سر هم کوفتگی شدید گزارش کرده',
      alertDesc: 'در چک‌این صبح ۳۰ و ۳۱ شهریور، به کوفتگی عضلاتش نمره ۸ از ۱۰ داده است. پیشنهاد: در جلسه پای هفته بعد تعداد ست‌ها را کمتر کنید تا بدنش ریکاوری شود.',
      n0: 0,
      n1: 1,
      n2: 2,
      n5: 5,
      n10: 10,
      n60: 60,
      half: 0.5,
      quarter: 0.25,
      sleep: plan.sleep,
      water: plan.water,
      stretch: plan.stretch,
      setSleep: (v) => set({ sleep: v }),
      setWater: (v) => set({ water: v }),
      setStretch: (v) => set({ stretch: v }),
      days: DAYS.map(([k, label]) => ({
        label,
        on: plan.rest.includes(k),
        toggle: () => set({ rest: plan.rest.includes(k) ? plan.rest.filter((x) => x !== k) : [...plan.rest, k] }),
      })),
      restNote: plan.rest.length ? fa(plan.rest.length) + ' روز استراحت · ' + fa(7 - plan.rest.length) + ' روز تمرین در هفته' : 'هیچ روز استراحتی انتخاب نشده',
      note: plan.note,
      setNote: (v) => set({ note: v }),
      checks: CH.map(([k, label]) => ({ label, on: !!on[k], toggle: (v) => set({ checks: { ...on, [k]: v } }) })),
      alertAt: plan.alertAt,
      noSoreness: !on.o,
      alertOpts: ['6', '7', '8', '9'].map((v) => ({ value: v, label: fa(v) + ' یا بیشتر، دو روز پشت سر هم' })),
      setAlertAt: (v) => set({ alertAt: v }),
      checkNote: active.length
        ? fa(active.length) + ' سؤال · حدود ' + fa(Math.max(1, Math.round(active.length * 0.25))) + ' دقیقه برای ورزشکار'
        : 'چک‌این خاموش است؛ علی سؤالی دریافت نمی‌کند.',
      toAnalytics: () => go('coach:recovery-analytics'),
      cols: [
        { key: 'd', label: 'تاریخ' },
        ...CH.filter((c) => on[c[0]] && c[0] !== 'q' && c[0] !== 'f').map((c) => ({ key: c[0], label: c[2], empty: c[0] === 's' ? 'ثبت نشده' : '—' })),
      ],
      rows: DATA.map((r, i) => ({ id: String(i), ...r, s: r.s, highlight: on.o && r.ov != null && r.ov >= th })),
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        sampleData
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="recovery" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader back="علی رستمی" backTo="coach:athlete" title="ریکاوری · علی رستمی" subtitle="اهداف برنامه و چک‌این روزانه‌ای که در اپ پر می‌کند" badges={v.badges}>
            <Button variant="primary" icon="save" disabled={v.clean} loading={v.saving} onClick={v.save}>
              ذخیره برنامه
            </Button>
          </PageHeader>
          {v.alert ? (
            <>
              <Banner tone="warning" title={v.alertTitle} description={v.alertDesc} />
            </>
          ) : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                minWidth: '0',
              }}
            >
              <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>برنامه</h3>
              <Slider label="هدف خواب" value={v.sleep} min={v.n5} max={v.n10} step={v.half} unit="ساعت" lowLabel="۵ ساعت" highLabel="۱۰ ساعت" onChange={v.setSleep} />
              <Slider label="آب" value={v.water} min={v.n1} max={v.n5} step={v.quarter} unit="لیتر" lowLabel="۱ لیتر" highLabel="۵ لیتر" onChange={v.setWater} />
              <Slider label="کشش" value={v.stretch} min={v.n0} max={v.n60} step={v.n5} unit="دقیقه در روز" lowLabel="۰" highLabel="۶۰ دقیقه" onChange={v.setStretch} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '0' }}>
                <span style={{ fontSize: '14px', lineHeight: '20px', fontWeight: '500' }}>روزهای استراحت</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {(v.days || []).map((d: any, $index: number) => (
                    <Fragment key={$index}>
                      <div onClick={d?.toggle} style={{ display: 'flex', cursor: 'pointer' }}>
                        <Tag variant="filter" selected={d?.on}>
                          {d?.label}
                        </Tag>
                      </div>
                    </Fragment>
                  ))}
                </div>
                <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.restNote}</span>
              </div>
              <TextField
                label="یادداشت برای ورزشکار"
                multiline
                rows={v.n2}
                value={v.note}
                placeholder="مثلاً جمعه استراحت کامل است؛ ۲۰ دقیقه پیاده‌روی اشکالی ندارد."
                onChange={v.setNote}
              />
            </div>
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>چک‌این روزانه</h3>
              <p style={{ margin: '0', fontSize: '14px', lineHeight: '24px', color: 'var(--text-secondary)', textWrap: 'pretty' }}>
                انتخاب کنید علی هر صبح چه چیزهایی را امتیاز دهد. همه موارد برای او اختیاری است؛ پاسخ‌های خالی «ثبت نشده» نمایش داده می‌شوند.
              </p>
              {(v.checks || []).map((c: any, $index: number) => (
                <Fragment key={$index}>
                  <Switch label={c?.label} checked={c?.on} onChange={c?.toggle} />
                </Fragment>
              ))}
              <div style={{ height: '1px', background: 'var(--border-subtle)' }}></div>
              <Select label="هشدار به من وقتی کوفتگی" value={v.alertAt} options={v.alertOpts} onChange={v.setAlertAt} disabled={v.noSoreness} />
              <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.checkNote}</span>
            </div>
            <Card title="آخرین چک‌این‌ها" subtitle="پایبندی ۸۰٪ · ۳۰ روز" actionLabel="تحلیل ریکاوری" onAction={v.toAnalytics} padding="none">
              <Table columns={v.cols} rows={v.rows} dense />
            </Card>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
