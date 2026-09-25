// Ported from design handoff: project/C21 Coach Assign Program.dc.html
import { Fragment } from 'react';
import { Banner, Button, Checkbox, PageHeader, SearchField, Select, Sidebar, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go, param } from '@/lib/nav';
import { api, faError, LIVE, remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import { faDate } from '@/lib/format';
import { toast } from '@/lib/toast';
import { GOAL_LABEL } from './CoachAthletes';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

/** Data container: the template, the coach's athletes and who already runs this template (live). */
export default function CoachAssignProgramPage(props: { brand?: string }) {
  const id = param('id') || '';
  const program = useLiveQuery('program:' + id, () => api.programs.get(id));
  const athletes = useLiveQuery('athletes', () => api.athletes.list());
  const copies = useLiveQuery('program-copies:' + id, () => remote.programCopies(id));
  if (LIVE && (!program.data || !athletes.data)) return null;
  return <CoachAssignProgram {...props} program={program.data} athletes={athletes.data} copies={copies.data} />;
}

/** The next three Saturdays (Persian weeks start on Saturday), as ISO dates. */
function nextSaturdays(): Array<{ value: string; label: string }> {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  return [0, 7, 14].map((off) => {
    const x = new Date(d);
    x.setDate(d.getDate() + off);
    const iso = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    return { value: iso, label: faDate(x, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) };
  });
}

class CoachAssignProgram extends Screen {
  state: ScreenState = LIVE
    ? { sel: [], q: '', start: nextSaturdays()[0].value, fromWeek: '1', notify: true, loads: {}, saving: false }
    : { sel: ['ar', 'rk', 'ah'], q: '', start: 's1', fromWeek: '1', notify: true, loads: {}, saving: false };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const P = {
      mg: ['عضله‌سازی — ۸ هفته', 'v3', 8],
      fl: ['پایه‌های کاهش چربی', 'v2', 6],
      sa: ['بلوک قدرتی A', 'v1', 6],
      fd: ['پایه — ۴ هفته', 'v4', 4],
      dl: ['هفته دیلود', 'v1', 1],
      ul: ['هایپرتروفی — بالاتنه / پایین‌تنه', 'پیش‌نویس', 10],
    };
    const id = param('id') || 'mg';
    const pr = this.props.program;
    const [pname, ver, weeks] = pr ? [pr.name, 'v' + fa(pr.version), pr.durationWeeks] : P[id] || P.mg;
    const runningIds = new Set((this.props.copies || []).filter((c) => c.current).map((c) => String(c.athleteId)));
    const { sel, q, start, fromWeek, notify, loads, saving } = this.state;
    const ATH = LIVE
      ? (this.props.athletes || [])
          .filter((a) => a.userId || a.status === 'invited' || a.status === 'draft')
          .map((a) => ({
            id: a.id,
            name: a.name,
            desc: runningIds.has(a.id)
              ? 'در حال حاضر روی همین قالب است'
              : [a.goal ? GOAL_LABEL[a.goal] : null, a.programName ? 'برنامه فعلی: ' + a.programName : 'بدون برنامه'].filter(Boolean).join(' · '),
            locked: runningIds.has(a.id),
            b1: 0,
            s1: 0,
          }))
      : [
          { id: 'ar', name: 'علی رستمی', desc: 'عضله‌سازی · برنامه فعلی ۵ آبان تمام می‌شود', b1: 82.5, s1: 120 },
          { id: 'rk', name: 'رضا کریمی', desc: 'عضله‌سازی', b1: 70, s1: 105 },
          { id: 'ah', name: 'امیر حسینی', desc: 'عضله‌سازی', b1: 85, s1: 140 },
          { id: 'kt', name: 'کیان تهرانی', desc: 'در حال حاضر روی همین قالب است', locked: id === 'mg', b1: 60, s1: 80 },
          { id: 'ms', name: 'مریم صادقی', desc: 'پایه — ۴ هفته در ۱۲ مهر تمام می‌شود', b1: 35, s1: 55 },
          { id: 'hr', name: 'حمید رضایی', desc: 'بلوک قدرتی A در ۵ مهر تمام می‌شود', b1: 95, s1: 150 },
          { id: 'nj', name: 'ندا جعفری', desc: 'کاهش چربی', b1: 40, s1: 60 },
          { id: 'sm', name: 'سارا مرادی', desc: 'کاهش چربی', b1: 37.5, s1: 57.5 },
        ];
    const round = (x) => Math.round((x * 0.75) / 2.5) * 2.5;
    const shown = ATH.filter((a) => !q.trim() || a.name.includes(q.trim()));
    const chosen = ATH.filter((a) => sel.includes(a.id) && !a.locked);
    const toggle = (aid) => this.setState({ sel: sel.includes(aid) ? sel.filter((x) => x !== aid) : [...sel, aid] });
    const setL = (aid, k, v) => this.setState({ loads: { ...loads, [aid]: { ...(loads[aid] || {}), [k]: v } } });
    const starts = LIVE
      ? nextSaturdays()
      : [
          { value: 's1', label: 'شنبه ۵ مهر ۱۴۰۵' },
          { value: 's2', label: 'شنبه ۱۲ مهر ۱۴۰۵' },
          { value: 's3', label: 'شنبه ۱۹ مهر ۱۴۰۵' },
        ];
    const names = chosen.map((a) => a.name.split(' ')[0]);
    const custom = chosen.filter((a) => loads[a.id] && (loads[a.id].bench != null || loads[a.id].squat != null));
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'برنامه‌ها', to: 'coach:programs' }, { label: pname, to: 'coach:program?id=' + id }, 'اختصاص'],
      title: 'اختصاص «' + pname + '»',
      subtitle: 'قالب ' + ver + ' · هر ورزشکار یک نسخه مستقل دریافت می‌کند',
      backLabel: pname,
      backTo: 'coach:program?id=' + id,
      selLabel: fa(chosen.length) + ' انتخاب شده',
      setQ: (v) => this.setState({ q: v }),
      noMatch: shown.length === 0,
      athletes: shown.map((a) => ({ name: a.name, desc: a.desc, locked: !!a.locked, on: sel.includes(a.id) && !a.locked, toggle: () => toggle(a.id) })),
      start,
      starts,
      setStart: (v) => this.setState({ start: v }),
      fromWeek,
      weekOpts: Array.from({ length: weeks }, (_, i) => ({ value: String(i + 1), label: 'هفته ' + fa(i + 1) })),
      setWeek: (v) => this.setState({ fromWeek: v }),
      notify,
      setNotify: (v) => this.setState({ notify: v }),
      hasSel: chosen.length > 0,
      showLoads: chosen.length > 0 && !LIVE,
      noSel: chosen.length === 0,
      loads: chosen.map((a) => {
        const L = loads[a.id] || {};
        const edited = L.bench != null || L.squat != null;
        return {
          name: a.name,
          bench: L.bench ?? fa(round(a.b1)),
          squat: L.squat ?? fa(round(a.s1)),
          src: edited ? 'تنظیم‌شده توسط شما' : 'از 1RM ' + fa(a.b1) + ' kg',
          setBench: (e) => setL(a.id, 'bench', e.target.value),
          setSquat: (e) => setL(a.id, 'squat', e.target.value),
        };
      }),
      bannerTitle: fa(chosen.length) + ' نسخه مستقل ساخته می‌شود',
      bannerDesc:
        'تغییر نسخه هر ورزشکار هرگز روی قالب یا بقیه اثر ندارد.' +
        (LIVE
          ? ''
          : custom.length
            ? ' وزنه شروع ' + custom.map((a) => a.name.split(' ')[0]).join('، ') + ' را خودتان تنظیم کرده‌اید.'
            : ' ' + names.join('، ') + ' با ۷۵٪ آخرین 1RM شروع می‌کنند.') +
        ' شروع از هفته ' +
        fa(fromWeek) +
        ' · ' +
        (starts.find((s) => s.value === start) || starts[0]).label +
        '.',
      assignLabel: 'اختصاص به ' + fa(chosen.length) + ' ورزشکار',
      saving,
      assign: async () => {
        if (!chosen.length) return;
        this.setState({ saving: true });
        if (LIVE) {
          // Starting from week N: week 1 began (N−1) weeks before the chosen date.
          const d = new Date(start + 'T12:00:00');
          d.setDate(d.getDate() - 7 * (+fromWeek - 1));
          const iso = d.toISOString().slice(0, 10);
          try {
            await api.programs.assign(
              id,
              chosen.map((a) => a.id),
              iso,
            );
            if (notify) {
              const when = (starts.find((s) => s.value === start) || starts[0]).label;
              await Promise.all(chosen.map((a) => remote.sendMessage(a.id, `برنامه جدید «${pname}» برایت تنظیم شد؛ از ${when} شروع می‌شود. 💪`).catch(() => null)));
            }
          } catch (e) {
            this.setState({ saving: false });
            return toast('اختصاص انجام نشد', faError(e), 'error');
          }
          return go('coach:program?id=' + id, {
            title: 'برنامه اختصاص یافت',
            desc: '«' + pname + '» به ' + names.join('، ') + (notify ? ' · پیام و اعلان برایشان ارسال شد.' : '.'),
          });
        }
        setTimeout(
          () => go('coach:program?id=' + id, { title: 'برنامه اختصاص یافت', desc: '«' + pname + '» به ' + names.join('، ') + (notify ? ' · اعلان در اپ ارسال شد.' : '.') }),
          500,
        );
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="programs" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title={v.title} subtitle={v.subtitle} back={v.backLabel} backTo={v.backTo} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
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
                <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>ورزشکاران</h3>
                <div style={{ flex: '1' }}></div>
                <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.selLabel}</p>
              </div>
              <SearchField placeholder="جستجوی ورزشکار" size="sm" onChange={v.setQ} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '0' }}>
                {(v.athletes || []).map((a: any, $index: number) => (
                  <Fragment key={$index}>
                    <Checkbox label={a?.name} description={a?.desc} checked={a?.on} disabled={a?.locked} onChange={a?.toggle} />
                  </Fragment>
                ))}
                {v.noMatch ? (
                  <>
                    <p style={{ margin: '0', fontSize: '13px', lineHeight: '20px', color: 'var(--text-muted)' }}>ورزشکاری یافت نشد.</p>
                  </>
                ) : null}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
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
                <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>زمان‌بندی</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  <Select label="تاریخ شروع" value={v.start} options={v.starts} onChange={v.setStart} />
                  <Select label="شروع از" value={v.fromWeek} options={v.weekOpts} onChange={v.setWeek} />
                </div>
                <Checkbox label="اطلاع‌رسانی به ورزشکاران در اپ" checked={v.notify} onChange={v.setNotify} />
              </div>
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  minWidth: '0',
                }}
              >
                <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>وزنه‌های شروع</h3>
                <p style={{ margin: '0', fontSize: '14px', lineHeight: '24px', color: 'var(--text-secondary)', textWrap: 'pretty' }}>
                  اختیاری. برای حرکات اصلی وزنه شروع متفاوت تعیین کنید؛ بقیه موارد طبق قالب است. پیش‌فرض ۷۵٪ آخرین 1RM است.
                </p>
                {v.showLoads ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0,1.4fr) 110px 110px minmax(0,1fr)',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '8px 12px',
                          background: 'var(--surface-sunken)',
                          fontSize: '12px',
                          lineHeight: '18px',
                          color: 'var(--text-muted)',
                          fontWeight: '600',
                        }}
                      >
                        <span>ورزشکار</span>
                        <span>پرس سینه</span>
                        <span>اسکوات</span>
                        <span>منبع</span>
                      </div>
                      {(v.loads || []).map((l: any, $index: number) => (
                        <Fragment key={$index}>
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'minmax(0,1.4fr) 110px 110px minmax(0,1fr)',
                              gap: '12px',
                              alignItems: 'center',
                              padding: '8px 12px',
                              borderTop: '1px solid var(--border-subtle)',
                            }}
                          >
                            <span
                              style={{ fontSize: '14px', lineHeight: '22px', fontWeight: '500', minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            >
                              {l?.name}
                            </span>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                height: '32px',
                                border: '1px solid var(--border)',
                                borderRadius: '6px',
                                padding: '0 8px',
                                gap: '4px',
                                background: 'var(--surface)',
                              }}
                            >
                              <input
                                value={l?.bench}
                                onChange={l?.setBench}
                                inputMode="decimal"
                                dir="ltr"
                                style={{
                                  border: '0',
                                  outline: 'none',
                                  width: '100%',
                                  minWidth: '0',
                                  background: 'transparent',
                                  font: "500 14px/1 'Vazirmatn',sans-serif",
                                  textAlign: 'right',
                                  color: 'var(--text-primary)',
                                }}
                              />
                              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>kg</span>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                height: '32px',
                                border: '1px solid var(--border)',
                                borderRadius: '6px',
                                padding: '0 8px',
                                gap: '4px',
                                background: 'var(--surface)',
                              }}
                            >
                              <input
                                value={l?.squat}
                                onChange={l?.setSquat}
                                inputMode="decimal"
                                dir="ltr"
                                style={{
                                  border: '0',
                                  outline: 'none',
                                  width: '100%',
                                  minWidth: '0',
                                  background: 'transparent',
                                  font: "500 14px/1 'Vazirmatn',sans-serif",
                                  textAlign: 'right',
                                  color: 'var(--text-primary)',
                                }}
                              />
                              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>kg</span>
                            </div>
                            <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{l?.src}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>
                ) : null}
                {v.noSel ? (
                  <>
                    <p style={{ margin: '0', fontSize: '13px', lineHeight: '20px', color: 'var(--text-muted)' }}>ابتدا ورزشکاری انتخاب کنید.</p>
                  </>
                ) : null}
              </div>
            </div>
          </div>
          {v.hasSel ? (
            <>
              <Banner tone="success" icon="git-branch" title={v.bannerTitle} description={v.bannerDesc} />
            </>
          ) : null}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'flex-end' }}>
            <Button variant="ghost" to={v.backTo}>
              انصراف
            </Button>
            <Button variant="primary" icon="check" disabled={v.noSel} loading={v.saving} onClick={v.assign}>
              {v.assignLabel}
            </Button>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
