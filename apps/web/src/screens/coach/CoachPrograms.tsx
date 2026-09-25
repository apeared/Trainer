// Ported from design handoff: project/C17 Coach Programs.dc.html
import { Fragment } from 'react';
import { Badge, Button, EmptyState, PageHeader, ProgramCard, SearchField, Select, Sidebar, Tabs, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { api, faError, LIVE, remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import { faDayMonth, faDigits } from '@/lib/format';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

const GOAL_KEY: Record<string, string> = { عضله‌سازی: 'gain', 'کاهش چربی': 'loss', قدرت: 'str', 'آمادگی عمومی': 'gen' };

/** Data container: every program of the coach (templates, athlete copies, archived) in live mode. */
export default function CoachProgramsPage(props: { brand?: string }) {
  const programs = useLiveQuery('programs-all', remote.allPrograms);
  if (LIVE && !programs.data) return null;
  return <CoachPrograms {...props} programs={programs.data} />;
}

class CoachPrograms extends Screen {
  state: ScreenState = { tab: 't', q: '', goal: 'all', list: null };

  /** API programs → the design's list items. */
  liveList() {
    return (this.props.programs || []).map((p) => {
      const tpl = p.kind === 'template';
      const empty = !(p.weeks || []).some((w) => w.days.some((d) => d.exercises.length));
      return {
        id: p.id,
        name: tpl ? p.name : p.name + ' · ' + (p.athleteName || ''),
        goal: p.goal || (tpl ? 'قالب' : 'نسخه اختصاصی'),
        g: GOAL_KEY[p.goal || ''] || 'gen',
        kind: p.kind,
        version: tpl ? 'v' + faDigits(p.version) : 'از v' + faDigits(p.version),
        weeks: faDigits(p.durationWeeks) + ' هفته',
        freq: faDigits(p.sessionsPerWeek) + ' / هفته',
        assigned: tpl ? p.assignedCount || 0 : 1,
        updated: 'به‌روزرسانی ' + faDayMonth(new Date(p.updatedAt)),
        st: p.archived ? 'archived' : tpl && empty ? 'draft' : 'active',
        athleteId: p.athleteId,
      };
    });
  }

  seed() {
    return [
      {
        id: 'mg',
        name: 'عضله‌سازی — ۸ هفته',
        goal: 'هایپرتروفی · ۴ جلسه در هفته',
        g: 'gain',
        kind: 'template',
        version: 'v3',
        weeks: '۸ هفته',
        freq: '۴ / هفته',
        assigned: 12,
        updated: 'به‌روزرسانی ۲۳ شهریور',
        st: 'active',
      },
      {
        id: 'fl',
        name: 'پایه‌های کاهش چربی',
        goal: 'هوازی + قدرتی · ۳ جلسه',
        g: 'loss',
        kind: 'template',
        version: 'v2',
        weeks: '۶ هفته',
        freq: '۳ / هفته',
        assigned: 5,
        updated: 'به‌روزرسانی ۱۱ شهریور',
        st: 'active',
      },
      {
        id: 'sa',
        name: 'بلوک قدرتی A',
        goal: 'تکرار کم روی حرکات اصلی',
        g: 'str',
        kind: 'template',
        version: 'v1',
        weeks: '۶ هفته',
        freq: '۴ / هفته',
        assigned: 2,
        updated: 'به‌روزرسانی ۸ مرداد',
        st: 'active',
      },
      {
        id: 'fd',
        name: 'پایه — ۴ هفته',
        goal: 'تازه‌کارها · اول تکنیک',
        g: 'gen',
        kind: 'template',
        version: 'v4',
        weeks: '۴ هفته',
        freq: '۳ / هفته',
        assigned: 2,
        updated: 'به‌روزرسانی ۱۰ شهریور',
        st: 'active',
      },
      {
        id: 'dl',
        name: 'هفته دیلود',
        goal: 'حجم کمتر، همان حرکات',
        g: 'gen',
        kind: 'template',
        version: 'v1',
        weeks: '۱ هفته',
        freq: '۳ / هفته',
        assigned: 0,
        updated: 'به‌روزرسانی ۲۲ خرداد',
        st: 'active',
      },
      {
        id: 'ul',
        name: 'هایپرتروفی — بالاتنه / پایین‌تنه',
        goal: 'پیش‌نویس · ۲ هفته ساخته شده',
        g: 'gain',
        kind: 'template',
        version: 'پیش‌نویس',
        weeks: '۱۰ هفته',
        freq: '۴ / هفته',
        assigned: 0,
        updated: 'ویرایش دیروز',
        st: 'draft',
      },
      {
        id: 'c1',
        name: 'عضله‌سازی — ۸ هفته · علی رستمی',
        goal: 'هفته ۴ از ۸',
        g: 'gain',
        kind: 'copy',
        version: 'از v3',
        weeks: '۸ هفته',
        freq: '۴ / هفته',
        assigned: 1,
        updated: 'امروز',
        st: 'active',
      },
      {
        id: 'c2',
        name: 'عضله‌سازی — ۸ هفته · امیر حسینی',
        goal: 'هفته ۴ از ۸ · ست‌های کاری ۸۰ kg',
        g: 'gain',
        kind: 'customized',
        version: 'از v3',
        weeks: '۸ هفته',
        freq: '۴ / هفته',
        assigned: 1,
        updated: 'دیروز',
        st: 'active',
      },
      {
        id: 'c3',
        name: 'پایه‌های کاهش چربی · سارا مرادی',
        goal: 'هفته ۲ از ۶',
        g: 'loss',
        kind: 'copy',
        version: 'از v2',
        weeks: '۶ هفته',
        freq: '۳ / هفته',
        assigned: 1,
        updated: 'دیروز',
        st: 'active',
      },
      {
        id: 'c4',
        name: 'بلوک قدرتی A · حمید رضایی',
        goal: 'هفته ۶ از ۶',
        g: 'str',
        kind: 'copy',
        version: 'از v1',
        weeks: '۶ هفته',
        freq: '۴ / هفته',
        assigned: 1,
        updated: 'امروز',
        st: 'active',
      },
      {
        id: 'ex1',
        name: 'آماده‌سازی تابستان ۱۴۰۴',
        goal: 'قدیمی · جایگزین شده',
        g: 'loss',
        kind: 'template',
        version: 'v2',
        weeks: '۱۰ هفته',
        freq: '۴ / هفته',
        assigned: 0,
        updated: 'آرشیو ۲ فروردین',
        st: 'archived',
      },
    ];
  }
  renderVals() {
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const list = LIVE ? this.liveList() : this.state.list || this.seed();
    const { tab, q, goal } = this.state;
    const upd = (id, patch) => this.setState({ list: list.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
    const inTab = (p) =>
      tab === 't' ? p.kind === 'template' && p.st === 'active' : tab === 'c' ? p.kind !== 'template' && p.st !== 'archived' : tab === 'd' ? p.st === 'draft' : p.st === 'archived';
    const items = list.filter((p) => inTab(p) && (goal === 'all' || p.g === goal) && (!q.trim() || p.name.includes(q.trim())));
    const n = (f) => list.filter(f).length;
    const tmplN = n((p) => p.kind === 'template' && p.st === 'active'),
      copyN = n((p) => p.kind !== 'template' && p.st !== 'archived');
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'داشبورد', to: 'coach:dashboard' }, 'برنامه‌ها'],
      subtitle: fa(tmplN) + ' قالب · ' + fa(copyN) + ' نسخه ورزشکار',
      tabs: [
        { id: 't', label: 'قالب‌ها', count: fa(tmplN) },
        { id: 'c', label: 'نسخه‌های ورزشکاران', count: fa(copyN) },
        { id: 'd', label: 'پیش‌نویس‌ها', count: fa(n((p) => p.st === 'draft')) },
        { id: 'a', label: 'آرشیو', count: fa(n((p) => p.st === 'archived')) },
      ],
      setTab: (v) => this.setState({ tab: v }),
      setQ: (v) => this.setState({ q: v }),
      goalOpts: [
        { value: 'all', label: 'همه اهداف' },
        { value: 'gain', label: 'عضله‌سازی' },
        { value: 'loss', label: 'کاهش چربی' },
        { value: 'str', label: 'قدرت' },
        { value: 'gen', label: 'آمادگی عمومی' },
      ],
      setGoal: (v) => this.setState({ goal: v }),
      hasItems: items.length > 0,
      noItems: items.length === 0,
      emptyTitle: tab === 'a' ? 'برنامه آرشیوشده‌ای نیست' : 'برنامه‌ای یافت نشد',
      emptyDesc: tab === 'a' ? 'برنامه‌هایی که آرشیو کنید اینجا نگه داشته می‌شوند.' : 'جستجو یا فیلتر را تغییر دهید، یا برنامه جدیدی بسازید.',
      items: items.map((p) => ({
        ...p,
        assignedLabel: p.kind === 'template' ? (p.assigned ? 'اختصاص به ' + fa(p.assigned) + ' نفر' : 'اختصاص نیافته') : 'نسخه اختصاصی',
        to: LIVE
          ? p.kind === 'template'
            ? (p.st === 'draft' ? 'coach:program-builder?id=' : 'coach:program?id=') + p.id
            : 'coach:program-builder?id=' + p.id
          : p.st === 'draft'
            ? 'coach:program-builder'
            : p.kind === 'template'
              ? 'coach:program?id=' + p.id
              : 'coach:customize',
        actions:
          p.st === 'archived'
            ? [
                {
                  label: 'بازگردانی',
                  icon: 'refresh',
                  onClick: () => {
                    if (LIVE)
                      return void remote
                        .restoreProgram(p.id)
                        .then(() => toast('برنامه بازگردانی شد', '«' + p.name + '» به قالب‌ها برگشت.'))
                        .catch((e) => toast('انجام نشد', faError(e), 'error'));
                    upd(p.id, { st: 'active', updated: 'بازگردانی امروز' });
                    toast('برنامه بازگردانی شد', '«' + p.name + '» به قالب‌ها برگشت.');
                  },
                },
              ]
            : [
                ...(p.kind === 'template' ? [{ label: 'اختصاص به ورزشکار', icon: 'users', to: 'coach:assign?id=' + p.id }] : []),
                { label: 'ویرایش در برنامه‌ساز', icon: 'edit', to: LIVE ? 'coach:program-builder?id=' + p.id : p.kind === 'template' ? 'coach:program-builder' : 'coach:customize' },
                {
                  label: 'کپی',
                  icon: 'copy',
                  onClick: () => {
                    if (LIVE)
                      return void api.programs
                        .duplicate(p.id)
                        .then(() => {
                          this.setState({ tab: 't' });
                          toast('برنامه کپی شد', 'نسخه کپی به‌عنوان قالب جدید ساخته شد.');
                        })
                        .catch((e) => toast('کپی نشد', faError(e), 'error'));
                    this.setState({
                      list: [
                        { ...p, id: p.id + Date.now(), name: p.name + ' (کپی)', kind: 'template', st: 'draft', version: 'پیش‌نویس', assigned: 0, updated: 'همین حالا' },
                        ...list,
                      ],
                      tab: 'd',
                    });
                    toast('برنامه کپی شد', 'نسخه کپی در پیش‌نویس‌ها قرار گرفت.');
                  },
                },
                {
                  label: 'آرشیو',
                  icon: 'archive',
                  destructive: true,
                  onClick: () => {
                    if (LIVE)
                      return void api.programs
                        .archive(p.id)
                        .then(() => toast('برنامه آرشیو شد', 'ورزشکارانی که این برنامه را دارند تحت تأثیر قرار نمی‌گیرند.'))
                        .catch((e) => toast('انجام نشد', faError(e), 'error'));
                    upd(p.id, { st: 'archived', updated: 'آرشیو امروز' });
                    toast('برنامه آرشیو شد', 'ورزشکارانی که این برنامه را دارند تحت تأثیر قرار نمی‌گیرند.');
                  },
                },
              ],
      })),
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
          <PageHeader title="برنامه‌ها" subtitle={v.subtitle}>
            <Button variant="primary" icon="plus" to="coach:create-program">
              ایجاد برنامه
            </Button>
          </PageHeader>
          <Tabs value="t" tabs={v.tabs} onChange={v.setTab} />
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: '300px' }}>
              <SearchField placeholder="جستجوی برنامه" onChange={v.setQ} />
            </div>
            <div style={{ width: '180px' }}>
              <Select value="all" options={v.goalOpts} onChange={v.setGoal} />
            </div>
            <div style={{ flex: '1' }}></div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <Badge tone="neutral" icon="layers" size="sm">
                قالب
              </Badge>
              <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>الگوی قابل استفاده مجدد</p>
              <Badge tone="info" icon="link" size="sm">
                نسخه ورزشکار
              </Badge>
              <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>مستقل برای هر ورزشکار</p>
              <Badge tone="brand" icon="git-branch" size="sm">
                شخصی‌سازی‌شده
              </Badge>
              <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>ویرایش‌شده برای یک ورزشکار</p>
            </div>
          </div>
          {v.hasItems ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                {(v.items || []).map((p: any, $index: number) => (
                  <Fragment key={$index}>
                    <ProgramCard
                      name={p?.name}
                      goal={p?.goal}
                      kind={p?.kind}
                      version={p?.version}
                      weeks={p?.weeks}
                      frequency={p?.freq}
                      sport="فیتنس"
                      assigned={p?.assignedLabel}
                      updated={p?.updated}
                      actions={p?.actions}
                      to={p?.to}
                    />
                  </Fragment>
                ))}
              </div>
            </>
          ) : null}
          {v.noItems ? (
            <>
              <EmptyState icon="layers" title={v.emptyTitle} description={v.emptyDesc} actionLabel="ایجاد برنامه" actionTo="coach:create-program" />
            </>
          ) : null}
        </div>
      </PanelLayout>
    );
  }
}
