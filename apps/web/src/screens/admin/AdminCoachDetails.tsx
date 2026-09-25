// Ported from design handoff: project/A05 Admin Coach Details.dc.html
import { Badge, BrandMark, Button, Card, DescriptionList, MetricCard, PageHeader, Sidebar, Tabs, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { validityBadge } from './AdminCoaches';
import { api, effectiveCoachStatus, faError, remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import type { Coach } from '@/data/types';
import { faDate, faDigits, faLastSeen } from '@/lib/format';
import { param } from '@/lib/nav';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

const SPORT: Record<string, string> = { fitness: 'فیتنس و قدرتی', endurance: 'استقامتی', running: 'دویدن', football: 'فوتبال' };

/** Data container: the coach in `?id=` and their counts (live mode). */
export default function AdminCoachDetailsPage(props: { brand?: string }) {
  const id = param('id') || '';
  const coach = useLiveQuery('coach:' + id, () => api.coaches.get(id));
  const summary = useLiveQuery('coach-summary:' + id, () => remote.coachSummary(id));
  return <AdminCoachDetails {...props} coach={coach.data} summary={summary.data} />;
}

class AdminCoachDetails extends Screen {
  state: ScreenState = { active: true };

  /** Values for the live coach (null in design mode). */
  live() {
    const c: Coach | undefined = this.props.coach;
    if (!c) return null;
    const s = this.props.summary || {};
    const fa = (n: number | undefined) => (n == null ? '—' : faDigits(n));
    const st = effectiveCoachStatus(c);
    const prev = s.workoutsPrevWeek;
    return {
      c,
      status: st,
      name: c.name,
      subtitle: [c.branding.appName, SPORT[c.sport] || c.sport, 'مربی از ' + faDate(new Date(c.createdAt))].join(' · '),
      metrics: {
        athletes: fa(s.athletes),
        athletesCap: fa(s.activeAthletes) + ' فعال' + (c.athleteCap ? ' · سقف ' + faDigits(c.athleteCap) : ''),
        programs: fa(s.templates),
        programsCap: 'قالب · ' + fa(s.assigned) + ' نسخه اختصاص‌یافته',
        workouts: fa(s.workoutsWeek),
        workoutsDelta: prev ? Math.round(((s.workoutsWeek - prev) / prev) * 1000) / 10 : undefined,
        login: c.lastLoginAt ? faLastSeen(c.lastLoginAt) : 'هرگز',
      },
      account: [
        { label: 'ایمیل', value: c.email },
        { label: 'نام اپ', value: c.branding.appName },
        { label: 'رشته', value: SPORT[c.sport] || c.sport },
        { label: 'سقف ورزشکار', value: c.athleteCap ? fa(s.athletes) + ' از ' + faDigits(c.athleteCap) + ' استفاده‌شده' : 'نامحدود' },
        { label: 'اعتبار حساب', value: validityBadge(c).label },
        { label: 'یادآوری انقضا', value: faDigits(c.reminderDays) + ' روز قبل' },
        { label: 'تأیید دومرحله‌ای', value: s.twoFactor ? 'فعال' : 'غیرفعال' },
      ],
      branding: c.branding,
    };
  }

  renderVals() {
    const L = this.live();
    const act = L ? L.status === 'active' : this.state.active;
    return {
      L,
      deactLabel: act ? 'غیرفعال‌سازی' : 'فعال‌سازی مجدد',
      deactivate: async () => {
        if (L) {
          try {
            await api.coaches.setStatus(L.c.id, act ? 'inactive' : 'active');
          } catch (e) {
            return toast('انجام نشد', faError(e), 'error');
          }
        } else this.setState({ active: !act });
        toast(act ? 'مربی غیرفعال شد' : 'مربی دوباره فعال شد', act ? 'داده‌های مربی و ورزشکارانش حفظ شد.' : 'دسترسی مربی بازگردانده شد.');
      },
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'سینا توکلی', role: 'مدیر ارشد' }),
      crumbs: [{ label: 'مربیان', to: 'admin:coaches' }, L ? L.name : 'علی احمدی'],
      badges: [{ status: L ? L.status : act ? 'active' : 'inactive' }],
      tabs: [
        { id: 'overview', label: 'نمای کلی' },
        { id: 'branding', label: 'برندینگ' },
        { id: 'athletes', label: 'ورزشکاران', count: L ? L.metrics.athletes : '۲۴' },
        { id: 'access', label: 'دسترسی' },
        { id: 'activity', label: 'فعالیت' },
      ],
      delta: 4.0,
      two: 2,
      account: L
        ? L.account
        : [
            { label: 'ایمیل', value: 'ali@alifitness.app' },
            { label: 'تلفن', value: '۰۹۱۲ ۵۵۵ ۰۱۴۲' },
            { label: 'نام اپ', value: 'Ali Fitness' },
            { label: 'رشته', value: 'فیتنس و قدرتی' },
            { label: 'سقف ورزشکار', value: '۲۴ از ۴۰ استفاده‌شده' },
            { label: 'زبان', value: 'فارسی' },
            { label: 'تأیید دومرحله‌ای', value: 'فعال' },
            { label: 'ایجادکننده', value: 'سینا توکلی' },
          ],
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="admin" active="coaches" brandSub="مدیریت پلتفرم" user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search searchPlaceholder="جستجوی مربی، ورزشکار" />}
      >
        <div style={{ flex: '1 1 auto', padding: '32px 32px 48px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <PageHeader
            back="مربیان"
            backTo="admin:coaches"
            title={v.L ? v.L.name : 'علی احمدی'}
            avatar={v.L ? v.L.name : 'علی احمدی'}
            subtitle={v.L ? v.L.subtitle : 'Ali Fitness · فیتنس و قدرتی · مربی از ۱۲ اسفند ۱۴۰۴'}
            badges={v.badges}
          >
            <Button variant="secondary" icon="minus-circle" onClick={v.deactivate}>
              {v.deactLabel}
            </Button>
            <Button variant="primary" icon="edit" to="admin:create-coach">
              ویرایش مربی
            </Button>
          </PageHeader>
          <Tabs value="overview" tabs={v.tabs} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            {v.L ? (
              <>
                <MetricCard label="ورزشکاران" value={v.L.metrics.athletes} caption={v.L.metrics.athletesCap} icon="users" />
                <MetricCard label="برنامه‌ها" value={v.L.metrics.programs} caption={v.L.metrics.programsCap} icon="clipboard" />
                <MetricCard label="تمرین‌های این هفته" value={v.L.metrics.workouts} delta={v.L.metrics.workoutsDelta} caption="نسبت به هفته قبل" icon="dumbbell" />
                <MetricCard label="آخرین ورود" value={v.L.metrics.login} icon="clock" />
              </>
            ) : (
              <>
                <MetricCard label="ورزشکاران" value="۲۴" caption="۲۱ فعال" icon="users" />
                <MetricCard label="برنامه‌ها" value="۹" caption="قالب · ۲۱ نسخه اختصاص‌یافته" icon="clipboard" />
                <MetricCard label="تمرین‌های این هفته" value="۵۸" delta={v.delta} caption="نسبت به هفته قبل" icon="dumbbell" />
                <MetricCard label="آخرین ورود" value="۰۸:۴۰" caption="امروز · وب" icon="clock" />
              </>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="حساب" actionLabel="ویرایش" actionTo="admin:create-coach">
                <DescriptionList columns={v.two} items={v.account} />
              </Card>
            </div>
            <div
              data-theme={v.L ? v.L.branding.theme || 'brand' : 'ali-fitness'}
              style={{ display: 'contents', ...(v.L ? { ['--brand-primary' as string]: v.L.branding.primary, ['--brand-secondary' as string]: v.L.branding.secondary } : {}) }}
            >
              <Card title="برندینگ" actionLabel="پیکربندی" actionTo={v.L ? 'admin:branding?id=' + v.L.c.id : 'admin:branding'}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
                  <BrandMark name={v.L ? v.L.branding.appName : 'Ali Fitness'} initials={v.L ? v.L.branding.initials : 'AF'} sub="اپ ورزشکار" size="lg" />
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-primary)' }}></div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <p style={{ margin: '0', fontSize: '12px', lineHeight: '16px', color: 'var(--text-muted)' }}>اصلی</p>
                        <span dir="ltr" style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '20px' }}>
                          {v.L ? v.L.branding.primary : '#0F6B5B'}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-secondary)' }}></div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <p style={{ margin: '0', fontSize: '12px', lineHeight: '16px', color: 'var(--text-muted)' }}>ثانویه</p>
                        <span dir="ltr" style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '20px' }}>
                          {v.L ? v.L.branding.secondary : '#C98404'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge tone="success" icon="check-circle" size="sm">
                    کنتراست AA روی همه سطوح
                  </Badge>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
