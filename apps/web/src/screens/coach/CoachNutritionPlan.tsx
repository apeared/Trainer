// Ported from design handoff: project/C24 Coach Nutrition Plan.dc.html
import { Fragment } from 'react';
import { Badge, BarChart, Button, Card, ChartLegend, Checkbox, MacroSummary, Modal, PageHeader, ProgressBar, Sidebar, TextField, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { api, faError, LIVE, remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import { param } from '@/lib/nav';
import { panelUser } from '@/data/session';
import { Screen } from '../Screen';

const iso = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const faS = (v: number | string) =>
  String(v)
    .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])
    .replace('.', '٫');
const enN = (s) =>
  +String(s ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace('٫', '.')
    .replace(/[^\d.]/g, '') || 0;

/** Data container: the athlete in `?id=` (or the first one), their plan and last week's logs. */
export default function CoachNutritionPlanPage(props: { brand?: string }) {
  const athletes = useLiveQuery('athletes', () => api.athletes.list());
  const id = param('id') || athletes.data?.find((a) => a.userId)?.id || '';
  const week = new Date();
  week.setDate(week.getDate() - 6);
  const plan = useLiveQuery('nutrition-plan:' + id, () => (id ? remote.nutritionPlan(id) : Promise.resolve(null)));
  const logs = useLiveQuery('meal-logs:' + id, () => (id ? remote.mealLogs(id, iso(week)) : Promise.resolve([])));
  const water = useLiveQuery('water-logs:' + id, () => (id ? remote.waterLogs(id, iso(new Date())) : Promise.resolve([])));
  if (LIVE && (!athletes.data || (id && !plan.data))) return null;
  const athlete = athletes.data?.find((a) => a.id === id);
  return <CoachNutritionPlan key={id} {...props} athlete={athlete} athletes={athletes.data} livePlan={plan.data} logs={logs.data} water={water.data} />;
}

/** API plan → the screen's editable plan (Persian digits, kcal per 100 g). */
function toDesignPlan(p, logs) {
  const today = iso(new Date());
  const st = new Map((logs || []).filter((l) => l.date === today).map((l) => [l.mealId, l.status]));
  return {
    t: { kcal: faS(p.targets.kcal), p: faS(p.targets.protein), c: faS(p.targets.carbs), f: faS(p.targets.fat), w: faS(p.targets.waterL) },
    meals: p.meals.map((m) => ({
      id: m.id,
      sid: m.id,
      meal: m.name,
      time: m.time ? faS(m.time.slice(0, 5)) : '',
      st: st.get(m.id) || 'unlogged',
      foods: m.foods.map((f) => ({
        id: f.id,
        sid: f.id,
        name: f.name,
        g: faS(f.grams),
        k100: faS(f.kcalPer100g),
        p100: f.proteinPer100g,
        c100: f.carbsPer100g,
        f100: f.fatPer100g,
      })),
    })),
  };
}

/** The screen's plan → API body (server ids kept so the athlete's meal logs survive). */
function toApiPlan(plan, keepIds = true) {
  const time = (t: string) => {
    const x = String(t || '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    return /^\d{1,2}:\d{2}$/.test(x) ? x.padStart(5, '0') : null;
  };
  return {
    targets: { kcal: Math.round(enN(plan.t.kcal)), protein: Math.round(enN(plan.t.p)), carbs: Math.round(enN(plan.t.c)), fat: Math.round(enN(plan.t.f)), waterL: enN(plan.t.w) },
    meals: plan.meals.map((m) => ({
      ...(keepIds && m.sid ? { id: m.sid } : {}),
      name: m.meal.trim() || 'وعده',
      time: time(m.time),
      foods: m.foods
        .filter((f) => f.name.trim())
        .map((f) => ({
          ...(keepIds && f.sid ? { id: f.sid } : {}),
          name: f.name.trim(),
          grams: enN(f.g),
          kcalPer100g: enN(f.k100),
          proteinPer100g: f.p100 || 0,
          carbsPer100g: f.c100 || 0,
          fatPer100g: f.f100 || 0,
        })),
    })),
  };
}

class CoachNutritionPlan extends Screen {
  constructor(p) {
    super(p);
    if (p.livePlan) {
      this.state = { plan: toDesignPlan(p.livePlan, p.logs), draft: null, saving: false, copy: false, pick: [] };
      return;
    }
    const plan = {
      t: { kcal: '۲۶۰۰', p: '۱۶۰', c: '۳۰۰', f: '۷۵', w: '۲٫۵' },
      meals: [
        {
          id: 1,
          meal: 'صبحانه',
          time: '۰۷:۳۰',
          st: 'followed',
          foods: [
            ['تخم‌مرغ', 150, 155],
            ['نان سبوس‌دار', 60, 250],
            ['شیر کم‌چرب', 250, 42],
            ['عسل', 15, 304],
          ],
        },
        {
          id: 2,
          meal: 'ناهار',
          time: '۱۳:۰۰',
          st: 'partial',
          foods: [
            ['سینه مرغ گریل', 200, 165],
            ['برنج پخته', 200, 130],
            ['سالاد', 150, 20],
            ['روغن زیتون', 10, 884],
          ],
        },
        {
          id: 3,
          meal: 'میان‌وعده',
          time: '۱۶:۳۰',
          st: 'followed',
          foods: [
            ['ماست یونانی', 200, 97],
            ['موز', 120, 89],
            ['آجیل مخلوط', 30, 607],
          ],
        },
        {
          id: 4,
          meal: 'شام',
          time: '۲۰:۳۰',
          st: 'unlogged',
          foods: [
            ['ماهی سالمون', 180, 208],
            ['سیب‌زمینی آب‌پز', 250, 87],
            ['سبزیجات بخارپز', 150, 35],
          ],
        },
      ].map((m) => ({
        ...m,
        foods: m.foods.map(([name, g, k], i) => ({
          id: m.id * 100 + i,
          name,
          g: String(g).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]),
          k100: String(k).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]),
        })),
      })),
    };
    this.state = { plan, draft: null, saving: false, copy: false, pick: [] };
  }
  /** Last 7 days of meal logs → adherence, stacked bars and today's totals (followed 100 %, partial 50 %). */
  liveStats(plan, en) {
    const logs = this.props.logs || [];
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      return d;
    });
    const count = (st) => days.map((d) => logs.filter((l) => l.date === iso(d) && l.status === st).length);
    const f = { followed: 1, partial: 0.5, skipped: 0 };
    const adh = logs.length ? Math.round((100 * logs.reduce((a, l) => a + f[l.status], 0)) / logs.length) : 0;
    const today = logs.filter((l) => l.date === iso(new Date()));
    const mealKcal = (m) => m.foods.reduce((a, x) => a + (en(x.g) * en(x.k100)) / 100, 0);
    const mealP = (m) => m.foods.reduce((a, x) => a + (en(x.g) * (x.p100 || 0)) / 100, 0);
    const eaten = (fn) => Math.round(today.reduce((a, l) => a + f[l.status] * fn(plan.meals.find((m) => m.sid === l.mealId) || { foods: [] }), 0));
    const water = (this.props.water || []).find((w) => w.date === iso(new Date()));
    return {
      adh,
      chartLabels: days.map((d) => ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'][d.getDay()]),
      series: [
        { name: 'رعایت شد', values: count('followed'), color: 'success' },
        { name: 'تا حدی', values: count('partial'), color: 'warning' },
        { name: 'رد شد', values: count('skipped'), color: 'error' },
      ],
      chartTarget: { value: plan.meals.length, label: faS(plan.meals.length) + ' وعده' },
      today: [
        { label: 'کالری', value: eaten(mealKcal), target: en(plan.t.kcal), unit: 'kcal' },
        { label: 'پروتئین', value: eaten(mealP), target: en(plan.t.p), unit: 'g' },
        { label: 'آب', value: water ? water.liters : 0, target: en(plan.t.w), unit: 'L' },
      ],
    };
  }

  renderVals() {
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const en = (s) =>
      +String(s || '')
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace('٫', '.')
        .replace(/[^\d.]/g, '') || 0;
    const { plan, draft, saving, copy, pick } = this.state;
    const cur = draft || plan,
      editing = !!draft;
    const upd = (fn) => {
      const d = JSON.parse(JSON.stringify(draft));
      fn(d);
      this.setState({ draft: d });
    };
    const ST = {
      followed: ['رعایت شد', 'success', 'check'],
      partial: ['تا حدی', 'warning', 'minus-circle'],
      skipped: ['رد شد', 'error', 'x'],
      unlogged: ['ثبت نشده', 'neutral', 'clock'],
    };
    const macroKcal = en(cur.t.p) * 4 + en(cur.t.c) * 4 + en(cur.t.f) * 9,
      kcal = en(cur.t.kcal);
    const diff = Math.round(macroKcal - kcal);
    const live = !!this.props.livePlan;
    const who = this.props.athlete;
    const ATH = live
      ? (this.props.athletes || []).filter((a) => a.id !== who?.id && a.userId).map((a) => [a.id, a.name, a.programName || ''])
      : [
          ['rk', 'رضا کریمی', 'عضله‌سازی'],
          ['ah', 'امیر حسینی', 'عضله‌سازی'],
          ['kt', 'کیان تهرانی', 'عضله‌سازی'],
          ['sm', 'سارا مرادی', 'کاهش چربی'],
          ['nj', 'ندا جعفری', 'کاهش چربی'],
        ];
    const fk = (f) => Math.round((en(f.g) * en(f.k100)) / 100);
    const ev = (e) => (e && e.target ? e.target.value : e);
    const mealRows = cur.meals.map((m, i) => {
      const s = ST[m.st || 'unlogged'];
      const total = m.foods.reduce((a, f) => a + fk(f), 0);
      return {
        ...m,
        stLabel: s[0],
        tone: s[1],
        icon: s[2],
        totalFa: fa(total) + ' kcal',
        total,
        foods: m.foods.map((f, j) => ({
          ...f,
          gFa: f.g ? f.g + ' g' : '—',
          k100Fa: f.k100 || '—',
          kcalFa: fa(fk(f)),
          setName: (e) =>
            upd((d) => {
              d.meals[i].foods[j].name = ev(e);
            }),
          setG: (e) =>
            upd((d) => {
              d.meals[i].foods[j].g = ev(e);
            }),
          setK: (e) =>
            upd((d) => {
              d.meals[i].foods[j].k100 = ev(e);
            }),
          remove: () =>
            upd((d) => {
              d.meals[i].foods.splice(j, 1);
            }),
        })),
        setMeal: (v) =>
          upd((d) => {
            d.meals[i].meal = v;
          }),
        setTime: (v) =>
          upd((d) => {
            d.meals[i].time = v;
          }),
        addFood: () =>
          upd((d) => {
            d.meals[i].foods.push({ id: Date.now(), name: '', g: '', k100: '' });
          }),
        remove: () =>
          upd((d) => {
            d.meals.splice(i, 1);
          }),
      };
    });
    const dayTotal = mealRows.reduce((a, m) => a + m.total, 0);
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      whoName: who ? who.name : 'علی رستمی',
      headerSub: live
        ? [who?.programName, this.props.livePlan?.updatedAt ? 'به‌روزرسانی ' + new Date(this.props.livePlan.updatedAt).toLocaleDateString('fa-IR-u-ca-persian', { day: 'numeric', month: 'long' }) : null, 'کالری هر غذا بر اساس ۱۰۰ گرم و مقدار آن محاسبه می‌شود']
            .filter(Boolean)
            .join(' · ')
        : 'عضله‌سازی · به‌روزرسانی ۱۰ شهریور · کالری هر غذا بر اساس ۱۰۰ گرم و مقدار آن محاسبه می‌شود',
      whoTo: who ? 'coach:athlete?id=' + who.id : 'coach:athlete',
      crumbs: [{ label: 'ورزشکاران', to: 'coach:athletes' }, { label: who ? who.name : 'علی رستمی', to: who ? 'coach:athlete?id=' + who.id : 'coach:athlete' }, 'تغذیه'],
      badges: editing ? [{ label: 'در حال ویرایش', tone: 'info', icon: 'edit' }] : [],
      viewing: !editing,
      editing,
      saving,
      two: 2,
      startEdit: () => this.setState({ draft: JSON.parse(JSON.stringify(plan)) }),
      cancelEdit: () => this.setState({ draft: null }),
      saveEdit: async () => {
        this.setState({ saving: true });
        if (live) {
          try {
            const saved = await remote.saveNutritionPlan(who.id, toApiPlan(draft));
            this.setState({ plan: toDesignPlan(saved, this.props.logs), draft: null, saving: false });
            return toast('برنامه تغذیه ذخیره شد', who.name.split(' ')[0] + ' در اپ نسخه جدید را می‌بیند.');
          } catch (e) {
            this.setState({ saving: false });
            return toast('ذخیره نشد', faError(e), 'error');
          }
        }
        setTimeout(() => {
          this.setState({
            plan: { ...draft, meals: draft.meals.map((m) => ({ ...m, foods: m.foods.filter((f) => f.name.trim()) })).filter((m) => m.meal.trim() || m.foods.length) },
            draft: null,
            saving: false,
          });
          toast('برنامه تغذیه ذخیره شد', 'علی در اپ نسخه جدید را می‌بیند.');
        }, 400);
      },
      kcalCheck: Math.abs(diff) <= 50 ? 'ماکروها با کالری هدف هماهنگ است' : 'ماکروها ' + fa(macroKcal) + ' kcal می‌شود (' + (diff > 0 ? fa(diff) + '+' : fa(-diff) + '−') + ')',
      targets: [
        ['kcal', 'کالری', 'kcal'],
        ['p', 'پروتئین', 'g'],
        ['c', 'کربوهیدرات', 'g'],
        ['f', 'چربی', 'g'],
        ['w', 'آب', 'L'],
      ].map(([k, label, unit]) => ({
        label,
        unit,
        value: cur.t[k],
        set: (v) =>
          editing &&
          upd((d) => {
            d.t[k] = v;
          }),
      })),
      meals: mealRows,
      dayTotalFa: fa(dayTotal) + ' kcal',
      dayCheck:
        'هدف ' +
        fa(kcal) +
        ' kcal · ' +
        (Math.abs(dayTotal - kcal) <= 50 ? 'هماهنگ با هدف' : dayTotal > kcal ? fa(dayTotal - kcal) + ' kcal بیشتر از هدف' : fa(kcal - dayTotal) + ' kcal کمتر از هدف'),
      addMeal: () => {
        const nm = { id: Date.now(), meal: '', time: '', st: 'unlogged', foods: [{ id: Date.now() + 1, name: '', g: '', k100: '' }] };
        if (editing) upd((d) => d.meals.push(nm));
        else this.setState({ draft: { ...JSON.parse(JSON.stringify(plan)), meals: [...plan.meals, nm] } });
      },
      todaySub: 'امروز: ' + fa(plan.meals.filter((m) => m.st !== 'unlogged').length) + ' از ' + fa(plan.meals.length) + ' وعده ثبت شده',
      adh: 87,
      adhTarget: 80,
      chartLabels: ['چ', 'پ', 'ج', 'ش', 'ی', 'د', 'س'],
      chartH: 160,
      chartW: 360,
      series: [
        { name: 'رعایت شد', values: [4, 3, 4, 3, 2, 4, 2], color: 'success' },
        { name: 'تا حدی', values: [0, 1, 0, 1, 1, 0, 1], color: 'warning' },
        { name: 'رد شد', values: [0, 0, 0, 0, 1, 0, 0], color: 'error' },
      ],
      chartTarget: { value: 4, label: '۴ وعده' },
      legend: [
        { label: 'رعایت شد', color: 'success', shape: 'bar' },
        { label: 'تا حدی', color: 'warning', shape: 'bar' },
        { label: 'رد شد', color: 'error', shape: 'bar' },
      ],
      today: [
        { label: 'کالری', value: 1840, target: en(plan.t.kcal), unit: 'kcal' },
        { label: 'پروتئین', value: 118, target: en(plan.t.p), unit: 'g' },
        { label: 'آب', value: 1.5, target: en(plan.t.w), unit: 'L' },
      ],
      copyOpen: copy,
      openCopy: () => this.setState({ copy: true }),
      closeCopy: () => this.setState({ copy: false, pick: [] }),
      copyList: ATH.map(([id, name, goal]) => ({
        name,
        desc: goal,
        on: pick.includes(id),
        toggle: () => this.setState({ pick: pick.includes(id) ? pick.filter((x) => x !== id) : [...pick, id] }),
      })),
      copyNone: pick.length === 0,
      copyLabel: 'کپی برای ' + fa(pick.length) + ' ورزشکار',
      doCopy: async () => {
        const n = ATH.filter((a) => pick.includes(a[0])).map((a) => a[1]);
        if (live) {
          try {
            await Promise.all(pick.map((aid) => remote.saveNutritionPlan(aid, toApiPlan(plan, false))));
          } catch (e) {
            return toast('کپی نشد', faError(e), 'error');
          }
        }
        this.setState({ copy: false, pick: [] });
        toast('برنامه کپی شد', n.join('، '));
      },
      // live values override the design's sample chart/today numbers
      ...(live ? this.liveStats(plan, en) : {}),
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="nutrition" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
        overlays={
          <>
            {v.copyOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title="کپی برنامه تغذیه"
                    description="اهداف و وعده‌ها برای ورزشکاران انتخاب‌شده کپی می‌شود. برنامه فعلی آن‌ها جایگزین خواهد شد."
                    primaryLabel={v.copyLabel}
                    primaryDisabled={v.copyNone}
                    secondaryLabel="انصراف"
                    onPrimary={v.doCopy}
                    onClose={v.closeCopy}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {(v.copyList || []).map((c: any, $index: number) => (
                        <Fragment key={$index}>
                          <Checkbox label={c?.name} description={c?.desc} checked={c?.on} onChange={c?.toggle} />
                        </Fragment>
                      ))}
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
          </>
        }
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader
            title={'تغذیه · ' + v.whoName}
            subtitle={v.headerSub}
            back={v.whoName}
            backTo={v.whoTo}
            badges={v.badges}
          >
            <Button variant="secondary" icon="copy" onClick={v.openCopy}>
              کپی برنامه برای…
            </Button>
            {v.viewing ? (
              <>
                <Button variant="primary" icon="edit" onClick={v.startEdit}>
                  ویرایش برنامه
                </Button>
              </>
            ) : null}
            {v.editing ? (
              <>
                <Button variant="ghost" onClick={v.cancelEdit}>
                  انصراف
                </Button>
                <Button variant="primary" icon="save" loading={v.saving} onClick={v.saveEdit}>
                  ذخیره
                </Button>
              </>
            ) : null}
          </PageHeader>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  minWidth: '0',
                }}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>اهداف روزانه</h3>
                  <div style={{ flex: '1' }}></div>
                  <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.kcalCheck}</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  {(v.targets || []).map((t: any, $index: number) => (
                    <Fragment key={$index}>
                      <TextField label={t?.label} value={t?.value} suffix={t?.unit} disabled={v.viewing} onChange={t?.set} />
                    </Fragment>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {(v.meals || []).map((m: any, $index: number) => (
                  <Fragment key={$index}>
                    <article
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '16px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        minWidth: '0',
                      }}
                    >
                      {v.viewing ? (
                        <>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>{m?.meal}</span>
                            <span style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--text-muted)' }}>{m?.time}</span>
                            <div style={{ flex: '1' }}></div>
                            <Badge tone={m?.tone} icon={m?.icon} size="sm">
                              {m?.stLabel}
                            </Badge>
                          </div>
                        </>
                      ) : null}
                      {v.editing ? (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 120px 32px', gap: '8px', alignItems: 'end' }}>
                            <TextField label="وعده" value={m?.meal} placeholder="مثلاً میان‌وعده" onChange={m?.setMeal} size="sm" />
                            <TextField label="ساعت" value={m?.time} placeholder="۰۷:۳۰" onChange={m?.setTime} size="sm" />
                            <button
                              className="hv-danger-soft"
                              type="button"
                              onClick={m?.remove}
                              title="حذف وعده"
                              style={{
                                width: '32px',
                                height: '32px',
                                border: '0',
                                borderRadius: '6px',
                                background: 'none',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                fontSize: '18px',
                              }}
                            >
                              ×
                            </button>
                          </div>
                        </>
                      ) : null}
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          border: '1px solid var(--border-subtle, var(--border))',
                          borderRadius: 'var(--radius-sm)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0,1fr) 110px 130px 100px 32px',
                            gap: '12px',
                            alignItems: 'center',
                            padding: '8px 12px',
                            background: 'var(--surface-sunken)',
                          }}
                        >
                          <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)', fontWeight: '500' }}>غذا</span>
                          <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)', fontWeight: '500' }}>مقدار (گرم)</span>
                          <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)', fontWeight: '500' }}>کالری در ۱۰۰ گرم</span>
                          <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)', fontWeight: '500' }}>کالری</span>
                          <span></span>
                        </div>
                        {(m?.foods || []).map((f: any, $index: number) => (
                          <Fragment key={$index}>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(0,1fr) 110px 130px 100px 32px',
                                gap: '12px',
                                alignItems: 'center',
                                minHeight: '44px',
                                padding: '4px 12px',
                                borderTop: '1px solid var(--border-subtle, var(--border))',
                              }}
                            >
                              {v.viewing ? (
                                <>
                                  <span style={{ fontSize: '14px', lineHeight: '22px', minWidth: '0' }}>{f?.name}</span>
                                  <span style={{ font: "400 14px/22px 'Vazirmatn',sans-serif", color: 'var(--text-secondary)' }}>{f?.gFa}</span>
                                  <span style={{ font: "400 14px/22px 'Vazirmatn',sans-serif", color: 'var(--text-secondary)' }}>{f?.k100Fa}</span>
                                  <span style={{ font: "600 14px/22px 'Vazirmatn',sans-serif" }}>{f?.kcalFa}</span>
                                  <span></span>
                                </>
                              ) : null}
                              {v.editing ? (
                                <>
                                  <input
                                    value={f?.name}
                                    onChange={f?.setName}
                                    placeholder="مثلاً سینه مرغ"
                                    style={{
                                      width: '100%',
                                      boxSizing: 'border-box',
                                      height: '34px',
                                      padding: '0 10px',
                                      border: '1px solid var(--border)',
                                      borderRadius: 'var(--radius-sm)',
                                      background: 'var(--surface)',
                                      color: 'var(--text-primary)',
                                      font: "400 14px/20px 'Vazirmatn',sans-serif",
                                    }}
                                  />
                                  <input
                                    value={f?.g}
                                    onChange={f?.setG}
                                    inputMode="decimal"
                                    placeholder="۱۵۰"
                                    style={{
                                      width: '100%',
                                      boxSizing: 'border-box',
                                      height: '34px',
                                      padding: '0 10px',
                                      border: '1px solid var(--border)',
                                      borderRadius: 'var(--radius-sm)',
                                      background: 'var(--surface)',
                                      color: 'var(--text-primary)',
                                      font: "400 14px/20px 'Vazirmatn',sans-serif",
                                    }}
                                  />
                                  <input
                                    value={f?.k100}
                                    onChange={f?.setK}
                                    inputMode="decimal"
                                    placeholder="۱۶۵"
                                    style={{
                                      width: '100%',
                                      boxSizing: 'border-box',
                                      height: '34px',
                                      padding: '0 10px',
                                      border: '1px solid var(--border)',
                                      borderRadius: 'var(--radius-sm)',
                                      background: 'var(--surface)',
                                      color: 'var(--text-primary)',
                                      font: "400 14px/20px 'Vazirmatn',sans-serif",
                                    }}
                                  />
                                  <span style={{ font: "600 14px/22px 'Vazirmatn',sans-serif" }}>{f?.kcalFa}</span>
                                  <button
                                    className="hv-danger-soft"
                                    type="button"
                                    onClick={f?.remove}
                                    title="حذف غذا"
                                    style={{
                                      width: '28px',
                                      height: '28px',
                                      border: '0',
                                      borderRadius: '6px',
                                      background: 'none',
                                      color: 'var(--text-muted)',
                                      cursor: 'pointer',
                                      fontSize: '16px',
                                    }}
                                  >
                                    ×
                                  </button>
                                </>
                              ) : null}
                            </div>
                          </Fragment>
                        ))}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0,1fr) 100px 32px',
                            gap: '12px',
                            alignItems: 'center',
                            minHeight: '44px',
                            padding: '4px 12px',
                            borderTop: '1px solid var(--border)',
                            background: 'var(--surface-sunken)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', minWidth: '0' }}>
                            {v.editing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={m?.addFood}
                                  style={{
                                    border: '0',
                                    background: 'none',
                                    padding: '4px 0',
                                    color: 'var(--brand-primary-text)',
                                    font: "600 13px/20px 'Vazirmatn',sans-serif",
                                    cursor: 'pointer',
                                  }}
                                >
                                  + افزودن غذا
                                </button>
                              </>
                            ) : null}
                            {v.viewing ? (
                              <>
                                <span style={{ fontSize: '13px', lineHeight: '20px', fontWeight: '600' }}>
                                  {'جمع '}
                                  {m?.meal}
                                </span>
                              </>
                            ) : null}
                          </div>
                          <span style={{ font: "700 15px/22px 'Vazirmatn',sans-serif", whiteSpace: 'nowrap' }}>{m?.totalFa}</span>
                          <span></span>
                        </div>
                      </div>
                    </article>
                  </Fragment>
                ))}
                <div
                  style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '14px 20px', borderRadius: 'var(--radius-md)', background: 'var(--brand-primary-subtle)' }}
                >
                  <span style={{ fontSize: '15px', lineHeight: '22px', fontWeight: '600' }}>کالری کل روز</span>
                  <div style={{ flex: '1' }}></div>
                  <span style={{ fontSize: '13px', lineHeight: '20px', color: 'var(--text-secondary)' }}>{v.dayCheck}</span>
                  <span style={{ font: "700 18px/26px 'Vazirmatn',sans-serif", whiteSpace: 'nowrap' }}>{v.dayTotalFa}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Button variant="secondary" icon="plus" onClick={v.addMeal}>
                  افزودن وعده
                </Button>
                <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>ورزشکار هر وعده را «رعایت شد»، «تا حدی» یا «رد شد» علامت می‌زند.</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
              <Card title="پایبندی" subtitle={v.todaySub}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
                  <ProgressBar label="وعده‌های رعایت‌شده، ۳۰ روز" value={v.adh} valueLabel="۸۷٪" target={v.adhTarget} />
                  <BarChart labels={v.chartLabels} stacked height={v.chartH} width={v.chartW} series={v.series} target={v.chartTarget} />
                  <ChartLegend items={v.legend} />
                </div>
              </Card>
              <Card title="امروز تا این لحظه" subtitle="از وعده‌های رعایت‌شده">
                <MacroSummary items={v.today} />
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
