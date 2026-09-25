// Ported from design handoff: project/C20 Coach Program Template.dc.html
import { Fragment } from 'react';
import { Banner, Button, Card, Checkbox, DataTable, DescriptionList, ListRow, Modal, PageHeader, Sidebar, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go, param } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { api, faError, LIVE, remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import type { Program } from '@/data/types';
import { faDate } from '@/lib/format';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

/** Data container: the template in `?id=` and its athlete copies (live mode). */
export default function CoachProgramTemplatePage(props: { brand?: string }) {
  const id = param('id') || '';
  const program = useLiveQuery('program:' + id, () => api.programs.get(id));
  const copies = useLiveQuery('program-copies:' + id, () => remote.programCopies(id));
  if (LIVE && !program.data) return null;
  return <CoachProgramTemplate {...props} program={program.data} liveCopies={copies.data} />;
}

class CoachProgramTemplate extends Screen {
  state: ScreenState = { upd: false, pick: LIVE ? [] : ['pn'], updated: [], ver: null };

  live() {
    const pr: Program | undefined = this.props.program;
    if (!pr) return null;
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const weeks = pr.weeks || [];
    const copies = (this.props.liveCopies || []).map((c) => {
      const old = c.kind === 'copy' && c.version < pr.version;
      return {
        id: String(c.id),
        athleteId: c.athleteId,
        a: { name: c.athleteName, sub: c.start ? 'شروع ' + faDate(new Date(c.start), { day: 'numeric', month: 'long' }) : 'برنامه فعلی نیست' },
        k:
          c.kind === 'customized'
            ? { label: 'شخصی‌سازی‌شده', tone: 'brand', icon: 'git-branch' }
            : old
              ? { label: 'کپی از v' + fa(c.version) + ' · v' + fa(pr.version) + ' موجود است', tone: 'warning', icon: 'refresh' }
              : { label: 'کپی از v' + fa(c.version), tone: 'info', icon: 'link' },
        w: c.week ? 'هفته ' + fa(Math.min(c.week, c.durationWeeks)) + ' از ' + fa(c.durationWeeks) : '—',
        c: c.adherencePct,
        custom: c.kind === 'customized',
        old,
      };
    });
    return {
      pr,
      copies,
      weekRows: weeks.map((w) => {
        const days = w.days.filter((d) => !d.rest && d.exercises.length);
        const sets = days.reduce((a, d) => a + d.exercises.reduce((b, x) => b + x.sets.length, 0), 0);
        const rpes = days.flatMap((d) => d.exercises.flatMap((x) => x.sets.map((st) => st.rpe).filter((r) => r != null)));
        return {
          id: String(w.index),
          w: 'هفته ' + fa(w.index),
          f: [...new Set(days.map((d) => d.focus).filter(Boolean))].join('، ') || '—',
          s: fa(sets) + ' ست',
          r: rpes.length ? 'RPE ' + fa(Math.max(...rpes)) : '—',
          to: 'coach:program-builder?id=' + pr.id,
        };
      }),
    };
  }

  renderVals() {
    const L = this.live();
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const P = {
      mg: { name: 'عضله‌سازی — ۸ هفته', goal: 'عضله‌سازی', desc: 'هایپرتروفی', weeks: 8, s: 4, v: 'v3', n: 12 },
      fl: { name: 'پایه‌های کاهش چربی', goal: 'کاهش چربی', desc: 'هوازی + قدرتی', weeks: 6, s: 3, v: 'v2', n: 5 },
      sa: { name: 'بلوک قدرتی A', goal: 'قدرت', desc: 'تکرار کم روی حرکات اصلی', weeks: 6, s: 4, v: 'v1', n: 2 },
      fd: { name: 'پایه — ۴ هفته', goal: 'آمادگی عمومی', desc: 'تازه‌کارها · اول تکنیک', weeks: 4, s: 3, v: 'v4', n: 2 },
      dl: { name: 'هفته دیلود', goal: 'ریکاوری', desc: 'حجم کمتر', weeks: 1, s: 3, v: 'v1', n: 0 },
    };
    const id = param('id') || 'mg';
    const p = L
      ? { name: L.pr.name, goal: L.pr.goal || '—', desc: L.pr.goal || 'قالب', weeks: L.pr.durationWeeks, s: L.pr.sessionsPerWeek, v: 'v' + fa(L.pr.version), n: L.copies.length }
      : P[id] || P.mg;
    const { upd, pick, updated, ver } = this.state;
    const link = { label: 'کپی از v3', tone: 'info', icon: 'link' };
    const copies = L
      ? L.copies
      : [
          { id: 'ar', a: { name: 'علی رستمی', sub: 'شروع ۱۰ شهریور' }, k: link, w: 'هفته ۴ از ۸', c: 96 },
          { id: 'rk', a: { name: 'رضا کریمی', sub: 'شروع ۱۰ شهریور' }, k: link, w: 'هفته ۴ از ۸', c: 78 },
          {
            id: 'ah',
            a: { name: 'امیر حسینی', sub: 'شروع ۱۰ شهریور' },
            k: { label: 'شخصی‌سازی‌شده · ۲ تغییر', tone: 'brand', icon: 'git-branch' },
            w: 'هفته ۴ از ۸',
            c: 88,
            custom: true,
          },
          { id: 'kt', a: { name: 'کیان تهرانی', sub: 'شروع ۳۰ شهریور' }, k: link, w: 'هفته ۱ از ۸', c: 100 },
          {
            id: 'pn',
            a: { name: 'پریسا نوری', sub: 'شروع ۲۰ مرداد' },
            k: updated.includes('pn') ? link : { label: 'کپی از v2 · v3 موجود است', tone: 'warning', icon: 'refresh' },
            w: 'متوقف در هفته ۳',
            c: null,
            old: !updated.includes('pn'),
          },
        ];
    const focus = ['تکنیک و حجم پایه', 'حجم پایه', 'افزایش', 'افزایش', 'اضافه‌بار', 'اضافه‌بار', 'اوج', 'دیلود و آزمون'];
    const sets = [64, 68, 70, 72, 76, 78, 72, 40],
      rpe = ['۷', '۷', '۷–۸', '۸', '۸', '۸–۹', '۹', '۶ · آزمون 1RM'];
    const vers = L
      ? [{ key: 'cur', icon: 'layers', title: p.v + ' · فعلی', sub: 'آخرین ذخیره در برنامه‌ساز', badge: 'فعلی' }]
      : [
          { key: 'v3', icon: 'layers', title: 'v3 · فعلی', sub: '۲۳ شهریور · هفته ۵–۶ سنگین‌تر، آزمون دیلود اضافه شد', badge: 'فعلی' },
          { key: 'v2', icon: 'history', title: 'v2', sub: '۱۲ خرداد · ' + (updated.includes('pn') ? 'هیچ ورزشکاری روی آن نیست' : '۱ ورزشکار هنوز روی آن است') },
          { key: 'v1', icon: 'history', title: 'v1', sub: '۲۲ دی · نسخه اولیه' },
        ];
    const updList = copies.filter((c) => c.old || c.custom);
    const vObj = vers.find((v) => v.key === ver);
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'برنامه‌ها', to: 'coach:programs' }, p.name],
      title: p.name,
      subtitle: p.desc + ' · ' + fa(p.weeks) + ' هفته · ' + fa(p.s) + ' جلسه در هفته · فیتنس و قدرتی',
      badges: [{ label: 'قالب ' + p.v, tone: 'neutral', icon: 'layers' }],
      assignTo: 'coach:assign?id=' + id,
      editTo: 'coach:program-builder' + (L ? '?id=' + L.pr.id : ''),
      duplicate: () =>
        L
          ? void api.programs
              .duplicate(L.pr.id)
              .then((d) => go('coach:program?id=' + d.id, { title: 'قالب کپی شد', desc: '«' + d.name + '» ساخته شد.' }))
              .catch((e) => toast('کپی نشد', faError(e), 'error'))
          : go('coach:programs', { title: 'قالب کپی شد', desc: '«' + p.name + ' (کپی)» در پیش‌نویس‌ها قرار گرفت.' }),
      copiesSub: fa(p.n) + ' ورزشکار · ' + fa(copies.length) + ' نمایش داده شده',
      openUpdate: () => this.setState({ upd: true }),
      copyCols: [
        { key: 'a', label: 'ورزشکار', type: 'person' },
        { key: 'k', label: 'نسخه', type: 'badge' },
        { key: 'w', label: 'پیشرفت' },
        { key: 'c', label: 'انجام تمرین', type: 'progress' },
      ],
      copies: copies.map((c) => ({
        ...c,
        to: L ? (c.custom ? 'coach:program-builder?id=' + c.id : 'coach:athlete?id=' + c.athleteId) : c.custom ? 'coach:customize' : 'coach:athlete',
      })),
      weekCols: [
        { key: 'w', label: 'هفته' },
        { key: 'f', label: 'تمرکز' },
        { key: 's', label: 'حجم', align: 'right' },
        { key: 'r', label: 'شدت' },
      ],
      weekRows: L
        ? L.weekRows
        : focus.slice(0, p.weeks).map((f, i) => ({ id: String(i), w: 'هفته ' + fa(i + 1), f, s: fa(sets[i]) + ' ست', r: 'RPE ' + rpe[i], to: 'coach:program-builder' })),
      one: 1,
      about: L
        ? [
            { label: 'هدف', value: p.goal },
            { label: 'هفته‌ها', value: fa(p.weeks) },
            { label: 'جلسه در هفته', value: fa(p.s) },
            { label: 'آخرین ویرایش', value: faDate(new Date(L.pr.updatedAt)) },
          ]
        : [
            { label: 'هدف', value: p.goal },
            { label: 'سطح', value: 'متوسط' },
            { label: 'تجهیزات', value: 'باشگاه کامل' },
            { label: 'ایجاد', value: '۲۲ دی ۱۴۰۴' },
          ],
      versions: vers.map((v) => ({ ...v, badge: v.badge || '', open: () => this.setState({ ver: v.key }) })),
      updOpen: upd,
      updList: updList.map((c) => ({
        label: c.a.name,
        desc: c.custom ? 'شخصی‌سازی‌شده — بازنویسی نمی‌شود' : c.k.label + ' · ' + c.w,
        on: !c.custom && pick.includes(c.id),
        locked: !!c.custom,
        toggle: () => this.setState({ pick: pick.includes(c.id) ? pick.filter((x) => x !== c.id) : [...pick, c.id] }),
      })),
      updNone: pick.filter((x) => !updated.includes(x)).length === 0,
      updLabel: 'به‌روزرسانی ' + fa(pick.filter((x) => !updated.includes(x)).length) + ' نسخه',
      doUpdate: async () => {
        const n = pick.filter((x) => !updated.includes(x));
        if (L) {
          try {
            await remote.pushProgramUpdate(L.pr.id, n.map(Number));
          } catch (e) {
            return toast('به‌روزرسانی نشد', faError(e), 'error');
          }
          this.setState({ upd: false, pick: [] });
          return toast('نسخه‌ها به‌روز شد', fa(n.length) + ' ورزشکار ' + p.v + ' را گرفتند.');
        }
        this.setState({ updated: [...updated, ...n], upd: false, pick: [] });
        toast('نسخه‌ها به‌روز شد', fa(n.length) + ' ورزشکار از هفته بعد v3 را می‌گیرند.');
      },
      closeUpdate: () => this.setState({ upd: false }),
      verOpen: !!vObj,
      verTitle: vObj ? 'نسخه ' + vObj.title : '',
      verDesc: vObj ? vObj.sub : '',
      verPrimary: L || ver === 'v3' ? 'باز کردن در برنامه‌ساز' : 'بازگردانی به‌عنوان پیش‌نویس',
      verItems: [
        { label: 'هفته‌ها', value: fa(p.weeks) },
        { label: 'جلسه در هفته', value: fa(p.s) },
        { label: 'حجم کل', value: fa(sets.slice(0, p.weeks).reduce((a, b) => a + b, 0) - (ver === 'v3' ? 0 : ver === 'v2' ? 24 : 40)) + ' ست' },
      ],
      verAction: () => {
        if (L) return go('coach:program-builder?id=' + L.pr.id);
        if (ver === 'v3') return go('coach:program-builder');
        this.setState({ ver: null });
        toast('پیش‌نویس ساخته شد', 'نسخه ' + ver + ' به‌عنوان پیش‌نویس جدید در برنامه‌ها قرار گرفت.');
      },
      closeVer: () => this.setState({ ver: null }),
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="programs" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
        overlays={
          <>
            {v.updOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title="به‌روزرسانی نسخه‌ها به v3"
                    description="نسخه‌های انتخاب‌شده از هفته بعد با v3 جایگزین می‌شوند. سابقه تمرین ورزشکار حفظ می‌شود."
                    primaryLabel={v.updLabel}
                    primaryDisabled={v.updNone}
                    secondaryLabel="انصراف"
                    onPrimary={v.doUpdate}
                    onClose={v.closeUpdate}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {(v.updList || []).map((u: any, $index: number) => (
                        <Fragment key={$index}>
                          <Checkbox label={u?.label} description={u?.desc} checked={u?.on} disabled={u?.locked} onChange={u?.toggle} />
                        </Fragment>
                      ))}
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
            {v.verOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal title={v.verTitle} description={v.verDesc} primaryLabel={v.verPrimary} secondaryLabel="بستن" onPrimary={v.verAction} onClose={v.closeVer}>
                    <DescriptionList columns={v.one} items={v.verItems} />
                  </Modal>
                </div>
              </>
            ) : null}
          </>
        }
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader back="برنامه‌ها" backTo="coach:programs" title={v.title} subtitle={v.subtitle} badges={v.badges}>
            <Button variant="secondary" icon="copy" onClick={v.duplicate}>
              کپی
            </Button>
            <Button variant="secondary" icon="edit" to={v.editTo}>
              ویرایش قالب
            </Button>
            <Button variant="primary" icon="users" to={v.assignTo}>
              اختصاص به ورزشکاران
            </Button>
          </PageHeader>
          <Banner
            tone="info"
            title="ویرایش این قالب فقط روی اختصاص‌های بعدی اثر دارد"
            description="هر ورزشکار نسخه مستقل خودش را دارد. با انتشار نسخه جدید، خودتان انتخاب می‌کنید کدام نسخه‌ها به‌روز شوند؛ نسخه‌های شخصی‌سازی‌شده هرگز بازنویسی نمی‌شوند."
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Card title="نسخه‌های اختصاص‌یافته" subtitle={v.copiesSub} actionLabel="به‌روزرسانی نسخه‌ها" onAction={v.openUpdate} padding="none">
                <DataTable bare columns={v.copyCols} rows={v.copies} />
              </Card>
              <Card title="هفته به هفته" subtitle="روی هر هفته بزنید تا در برنامه‌ساز باز شود" padding="none">
                <DataTable bare dense columns={v.weekCols} rows={v.weekRows} />
              </Card>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
              <Card title="درباره">
                <DescriptionList columns={v.one} items={v.about} />
              </Card>
              <Card title="نسخه‌ها" padding="none">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  {(v.versions || []).map((v: any, $index: number) => (
                    <Fragment key={$index}>
                      <ListRow icon={v?.icon} title={v?.title} subtitle={v?.sub} badge={v?.badge} badgeTone="neutral" onClick={v?.open} chevron={false} />
                    </Fragment>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
