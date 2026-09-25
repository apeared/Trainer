// Ported from design handoff: project/C22 Coach Program Customization.dc.html
import { Fragment, useEffect } from 'react';
import { Banner, Button, Card, PageHeader, Sidebar, Tabs, TopBar, ValueDisplay } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { api, LIVE } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import { go, navigate, param } from '@/lib/nav';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

/** Live mode: customizing = editing the athlete's own program copy in the builder (C19). */
export default function CoachProgramCustomizationPage(props: { brand?: string }) {
  const id = param('id') || '';
  const athlete = useLiveQuery('athlete:' + id, () => api.athletes.get(id));
  useEffect(() => {
    if (!LIVE || !athlete.data) return;
    if (athlete.data.programId) navigate('/coach/builder?id=' + athlete.data.programId);
    else go('coach:athlete?id=' + id, { title: 'برنامه‌ای اختصاص داده نشده', desc: 'اول از «برنامه‌ها» یک قالب به این ورزشکار اختصاص دهید.', tone: 'info' });
  }, [athlete.data, id]);
  if (LIVE) return null;
  return <CoachProgramCustomization {...props} />;
}

class CoachProgramCustomization extends Screen {
  state: ScreenState = { w: 3, edits: { '3|0|0': '80', '3|0|1': '26' }, saved: { '3|0|0': '80', '3|0|1': '26' }, compare: false, saving: false };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const toEn = (s) =>
      String(s)
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace('٫', '.');
    const { w, edits, saved, compare, saving } = this.state;
    const sets = this.state.sets || {},
      savedSets = this.state.savedSets || {},
      reps = this.state.reps || {},
      savedReps = this.state.savedReps || {};
    const TPL = [
      {
        label: 'شنبه · روز ۱',
        focus: 'سینه + پشت بازو',
        ex: [
          ['پرس سینه هالتر', '۴ × ۸–۱۰', '60'],
          ['پرس بالاسینه دمبل', '۴ × ۱۰', '22'],
          ['قفسه سینه کابل', '۳ × ۱۲', '12'],
          ['پشت بازو سیم‌کش', '۴ × ۱۲', '25'],
        ],
      },
      {
        label: 'یکشنبه · روز ۲',
        focus: 'پشت + جلو بازو',
        ex: [
          ['لت پول‌داون', '۴ × ۱۰', '55'],
          ['زیربغل هالتر', '۴ × ۸', '60'],
          ['جلو بازو هالتر EZ', '۳ × ۱۰', '25'],
        ],
      },
    ];
    const inc = (i) => i * 2.5;
    const tplLoad = (wi, raw) => String(+raw + (raw >= 20 ? inc(wi) : 0));
    const key = (wi, di, ei) => wi + '|' + di + '|' + ei;
    const valOf = (wi, di, ei) => {
      const k = key(wi, di, ei);
      return edits[k] != null ? toEn(edits[k]) : tplLoad(wi, TPL[di].ex[ei][2]);
    };
    const allChanges = [];
    Object.keys(edits).forEach((k) => {
      const [wi, di, ei] = k.split('|').map(Number);
      const t = tplLoad(wi, TPL[di].ex[ei][2]);
      const v = toEn(edits[k]);
      if (v !== '' && +v !== +t) allChanges.push({ k, wi, di, ei, t, v });
    });
    const tplSets = (di, ei) => +toEn(TPL[di].ex[ei][1].split(' × ')[0]);
    Object.keys(sets).forEach((k) => {
      const [wi, di, ei] = k.split('|').map(Number);
      const t = tplSets(di, ei);
      if (sets[k] !== t) allChanges.push({ k, set: true, wi, di, ei, t, v: sets[k] });
    });
    const tplReps = (di, ei) => TPL[di].ex[ei][1].split(' × ')[1];
    Object.keys(reps).forEach((k) => {
      const [wi, di, ei] = k.split('|').map(Number);
      const t = tplReps(di, ei);
      if (reps[k].trim() && reps[k].trim() !== t) allChanges.push({ k, rep: true, wi, di, ei, t, v: reps[k].trim() });
    });
    const weekChanges = allChanges.filter((c) => c.wi === w);
    const dirty = JSON.stringify(edits) !== JSON.stringify(saved) || JSON.stringify(sets) !== JSON.stringify(savedSets) || JSON.stringify(reps) !== JSON.stringify(savedReps);
    const revert = (k, isSet, isRep) => {
      if (isRep) {
        const n = { ...reps };
        delete n[k];
        return this.setState({ reps: n });
      }
      if (isSet) {
        const n = { ...sets };
        delete n[k];
        return this.setState({ sets: n });
      }
      const n = { ...edits };
      delete n[k];
      this.setState({ edits: n });
    };
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'ورزشکاران', to: 'coach:athletes' }, { label: 'امیر حسینی', to: 'coach:athlete' }, 'برنامه'],
      badges: [
        { label: 'شخصی‌سازی‌شده، ' + fa(allChanges.length) + ' تغییر', tone: 'brand', icon: 'git-branch' },
        ...(dirty ? [{ label: 'ذخیره‌نشده', tone: 'warning', icon: 'edit' }] : []),
      ],
      compareLabel: compare ? 'پنهان کردن مقایسه' : 'مقایسه با قالب',
      toggleCompare: () => this.setState({ compare: !compare }),
      clean: !dirty,
      saving,
      save: () => {
        this.setState({ saving: true });
        setTimeout(() => {
          this.setState({ saving: false, saved: edits, savedSets: sets, savedReps: reps });
          toast('تغییرات ذخیره شد', 'امیر از جلسه بعد وزنه‌های جدید را می‌بیند.');
        }, 500);
      },
      weekId: 'w' + w,
      weekTabs: Array.from({ length: 8 }, (_, i) => ({ id: 'w' + i, label: 'هفته ' + fa(i + 1), count: allChanges.some((c) => c.wi === i) ? '•' : undefined })),
      pickWeek: (id) => this.setState({ w: +id.slice(1) }),
      days: TPL.map((d, di) => {
        const exs = d.ex.map((e, ei) => {
          const t = tplLoad(w, e[2]),
            v = valOf(w, di, ei),
            loadChanged = v !== '' && +v !== +t;
          const sk = key(w, di, ei),
            ts = tplSets(di, ei),
            sv = sets[sk] != null ? sets[sk] : ts,
            setChanged = sv !== ts,
            rv = reps[sk] != null ? reps[sk] : tplReps(di, ei),
            repChanged = !!rv.trim() && rv.trim() !== tplReps(di, ei),
            changed = loadChanged || setChanged || repChanged;
          const setTo = (n) => {
            n = Math.max(1, Math.min(10, n));
            const m = { ...sets };
            if (n === ts) delete m[sk];
            else m[sk] = n;
            this.setState({ sets: m });
          };
          const [ss, rr] = e[1].split(' × ');
          return {
            code: String.fromCharCode(65 + ei),
            name: e[0],
            setsLabel: fa(sv) + ' ست',
            reps: rv,
            repBorder: repChanged ? 'var(--brand-primary)' : 'var(--border)',
            setReps: (ev) => this.setState({ reps: { ...reps, [sk]: ev.target.value } }),
            setBorder: setChanged ? 'var(--brand-primary)' : 'var(--border)',
            setsDec: () => setTo(sv - 1),
            setsInc: () => setTo(sv + 1),
            load: fa(v),
            tpl: fa(t),
            changed,
            loadChanged,
            showFrom: compare,
            strike: loadChanged ? 'line-through' : 'none',
            border: changed ? 'var(--brand-primary)' : 'var(--border-subtle)',
            bg: changed ? 'var(--brand-primary-subtle)' : 'var(--surface)',
            setLoad: (ev) => this.setState({ edits: { ...edits, [key(w, di, ei)]: ev.target.value } }),
          };
        });
        const n = exs.filter((x) => x.changed).length;
        return { label: d.label, focus: d.focus, ex: exs, summary: n ? fa(n) + ' تغییر نسبت به قالب' : 'مطابق قالب' };
      }),
      changesSub: 'هفته ' + fa(w + 1) + ': ' + fa(weekChanges.length) + ' مورد — کل برنامه: ' + fa(allChanges.length) + ' مورد',
      revertAllLabel: weekChanges.length ? 'برگرداندن همه' : '',
      revertAll: () => {
        const n = { ...edits },
          m = { ...sets },
          r = { ...reps };
        weekChanges.forEach((c) => (c.rep ? delete r[c.k] : c.set ? delete m[c.k] : delete n[c.k]));
        this.setState({ edits: n, sets: m, reps: r });
        toast('تغییرات هفته ' + fa(w + 1) + ' برگردانده شد');
      },
      noChanges: weekChanges.length === 0,
      changes: weekChanges.map((c) => ({
        title: TPL[c.di].ex[c.ei][0] + '، هفته ' + fa(c.wi + 1) + '، روز ' + fa(c.di + 1),
        sub: c.rep ? 'تکرار از ' + c.t + ' به ' + c.v : c.set ? 'ست از ' + fa(c.t) + ' به ' + fa(c.v) : 'وزنه از ' + fa(c.t) + ' kg به ' + fa(c.v) + ' kg',
        revert: () => revert(c.k, c.set, c.rep),
      })),
      contextNote: 'روند 1RM تخمینی در ۳ هفته ۶٪− بوده است. نگه داشتن وزنه روی ۷۵ kg در هفته بعد پیشنهاد می‌شود.',
      applySuggest: () => {
        if (w >= 7) return;
        this.setState({ edits: { ...edits, [key(w + 1, 0, 0)]: '75' }, w: w + 1 });
        toast('۷۵ kg برای هفته ' + fa(w + 2) + ' اعمال شد', 'پرس سینه · روز ۱');
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="athletes" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader
            back="امیر حسینی"
            backTo="coach:athlete"
            avatar="امیر حسینی"
            title="برنامه امیر حسینی"
            subtitle="عضله‌سازی — ۸ هفته · کپی از قالب v3 در ۱۰ شهریور"
            badges={v.badges}
          >
            <Button variant="secondary" icon="layers" onClick={v.toggleCompare}>
              {v.compareLabel}
            </Button>
            <Button variant="primary" icon="save" disabled={v.clean} loading={v.saving} onClick={v.save}>
              ذخیره تغییرات
            </Button>
          </PageHeader>
          <Banner
            tone="info"
            title="فقط نسخه امیر را ویرایش می‌کنید"
            description="قالب و ۱۱ ورزشکار دیگر روی آن تحت تأثیر قرار نمی‌گیرند. علی رستمی و رضا کریمی پرس سینه را همچنان با ۶۰ کیلوگرم انجام می‌دهند."
          />
          <div style={{ minWidth: '0', overflowX: 'auto' }}>
            <Tabs variant="pill" value={v.weekId} tabs={v.weekTabs} onChange={v.pickWeek} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            {(v.days || []).map((d: any, $index: number) => (
              <Fragment key={$index}>
                <section
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: '0',
                  }}
                >
                  <header style={{ padding: '12px 12px 8px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '12px', lineHeight: '16px', color: 'var(--text-muted)' }}>{d?.label}</span>
                    <span style={{ fontSize: '15px', lineHeight: '22px', fontWeight: '600' }}>{d?.focus}</span>
                  </header>
                  <ol style={{ listStyle: 'none', margin: '0', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {(d?.ex || []).map((e: any, $index: number) => (
                      <Fragment key={$index}>
                        <li
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            padding: '8px',
                            border: `1px solid ${e?.border ?? ''}`,
                            borderRadius: 'var(--radius-sm)',
                            background: e?.bg,
                          }}
                        >
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', minWidth: '0' }}>
                            <span
                              style={{
                                width: '20px',
                                height: '20px',
                                flexShrink: '0',
                                borderRadius: '4px',
                                background: 'var(--brand-primary-subtle)',
                                color: 'var(--brand-primary-text)',
                                font: "600 11px/20px 'IBM Plex Mono',monospace",
                                textAlign: 'center',
                              }}
                            >
                              {e?.code}
                            </span>
                            <span style={{ fontSize: '13px', lineHeight: '20px', fontWeight: '500', flex: '1', minWidth: '0' }}>{e?.name}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                height: '26px',
                                border: `1px solid ${e?.setBorder ?? ''}`,
                                borderRadius: '6px',
                                background: 'var(--surface)',
                                overflow: 'hidden',
                              }}
                            >
                              <button
                                className="hv-subtle"
                                type="button"
                                onClick={e?.setsDec}
                                aria-label="کاهش ست"
                                style={{
                                  width: '24px',
                                  height: '100%',
                                  border: '0',
                                  background: 'var(--surface-sunken)',
                                  color: 'var(--text-primary)',
                                  cursor: 'pointer',
                                  font: "600 14px/1 'Vazirmatn',sans-serif",
                                }}
                              >
                                −
                              </button>
                              <span style={{ minWidth: '40px', padding: '0 4px', textAlign: 'center', font: "500 12px/1 'Vazirmatn',sans-serif" }}>{e?.setsLabel}</span>
                              <button
                                className="hv-subtle"
                                type="button"
                                onClick={e?.setsInc}
                                aria-label="افزایش ست"
                                style={{
                                  width: '24px',
                                  height: '100%',
                                  border: '0',
                                  background: 'var(--surface-sunken)',
                                  color: 'var(--text-primary)',
                                  cursor: 'pointer',
                                  font: "600 14px/1 'Vazirmatn',sans-serif",
                                }}
                              >
                                +
                              </button>
                            </div>
                            <span style={{ fontSize: '11px', lineHeight: '16px', color: 'var(--text-muted)' }}>×</span>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                height: '26px',
                                border: `1px solid ${e?.repBorder ?? ''}`,
                                borderRadius: '6px',
                                padding: '0 6px',
                                gap: '4px',
                                background: 'var(--surface)',
                                width: '88px',
                              }}
                            >
                              <input
                                value={e?.reps}
                                onChange={e?.setReps}
                                aria-label="تکرار"
                                placeholder="۱۰"
                                style={{
                                  border: '0',
                                  outline: 'none',
                                  width: '100%',
                                  minWidth: '0',
                                  background: 'transparent',
                                  font: "500 12px/1 'Vazirmatn',sans-serif",
                                  textAlign: 'center',
                                  color: 'var(--text-primary)',
                                }}
                              />
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>تکرار</span>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                height: '26px',
                                border: '1px solid var(--border)',
                                borderRadius: '6px',
                                padding: '0 6px',
                                gap: '4px',
                                background: 'var(--surface)',
                                width: '84px',
                              }}
                            >
                              <input
                                value={e?.load}
                                onChange={e?.setLoad}
                                inputMode="decimal"
                                dir="ltr"
                                aria-label="وزنه"
                                style={{
                                  border: '0',
                                  outline: 'none',
                                  width: '100%',
                                  minWidth: '0',
                                  background: 'transparent',
                                  font: "500 13px/1 'Vazirmatn',sans-serif",
                                  textAlign: 'right',
                                  color: 'var(--text-primary)',
                                }}
                              />
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>kg</span>
                            </div>
                            {e?.showFrom ? (
                              <>
                                <span dir="rtl" style={{ unicodeBidi: 'isolate', fontSize: '11px', lineHeight: '16px', color: 'var(--text-muted)' }}>
                                  {'قالب: '}
                                  <span dir="ltr" style={{ unicodeBidi: 'isolate', textDecoration: e?.strike }}>
                                    {e?.tpl}
                                    {' kg'}
                                  </span>
                                </span>
                              </>
                            ) : null}
                          </div>
                          {e?.changed ? (
                            <>
                              <span style={{ fontSize: '11px', lineHeight: '16px', color: 'var(--brand-primary-text)', fontWeight: '500' }}>فقط برای این ورزشکار تغییر کرده</span>
                            </>
                          ) : null}
                        </li>
                      </Fragment>
                    ))}
                  </ol>
                  <footer style={{ padding: '4px 12px 12px', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{d?.summary}</footer>
                </section>
              </Fragment>
            ))}
            <div style={{ gridColumn: 'span 2', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Card title="تغییرات نسبت به قالب" subtitle={v.changesSub} actionLabel={v.revertAllLabel} onAction={v.revertAll} padding="none">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  {(v.changes || []).map((c: any, $index: number) => (
                    <Fragment key={$index}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--border-subtle)' }}>
                        <span
                          style={{
                            width: '32px',
                            height: '32px',
                            flexShrink: '0',
                            borderRadius: '8px',
                            background: 'var(--brand-primary-subtle)',
                            color: 'var(--brand-primary-text)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                          }}
                        >
                          ⑂
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0', flex: '1' }}>
                          <span style={{ fontSize: '14px', lineHeight: '22px', fontWeight: '500' }}>{c?.title}</span>
                          <span dir="rtl" style={{ unicodeBidi: 'isolate', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>
                            {c?.sub}
                          </span>
                        </div>
                        <Button variant="ghost" size="sm" icon="undo" onClick={c?.revert}>
                          برگرداندن
                        </Button>
                      </div>
                    </Fragment>
                  ))}
                  {v.noChanges ? (
                    <>
                      <p style={{ margin: '0', padding: '16px', borderTop: '1px solid var(--border-subtle)', fontSize: '13px', lineHeight: '20px', color: 'var(--text-muted)' }}>
                        این هفته با قالب یکسان است.
                      </p>
                    </>
                  ) : null}
                </div>
              </Card>
              <Card title="زمینه">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' }}>
                  <ValueDisplay label="1RM پرس سینه امیر" value="۸۵" unit="kg" layout="row" />
                  <ValueDisplay label="وزنه کاری پیشنهادی (۷۰–۷۵٪)" value="۶۰–۶۴" unit="kg" layout="row" />
                  <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)', textWrap: 'pretty' }}>{v.contextNote}</p>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button variant="secondary" size="sm" onClick={v.applySuggest}>
                      اعمال ۷۵ kg برای هفته بعد
                    </Button>
                    <Button variant="ghost" size="sm" to="coach:strength">
                      تحلیل قدرت
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
