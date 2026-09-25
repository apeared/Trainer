// Ported from design handoff: project/A02 Admin Dashboard.dc.html
import { Fragment } from 'react';
import { Badge, Button, Card, DataTable, DescriptionList, ListRow, MetricCard, PageHeader, Sidebar, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import { panelUser } from '@/data/session';
import { faDate, faDayMonth, faDigits, faLastSeen, faTime } from '@/lib/format';
import { Screen } from '../Screen';

const AUDIT_LABEL: Record<string, [string, string]> = {
  'coach.create': ['user', 'مربی ایجاد شد'],
  'coach.update': ['palette', 'مربی ویرایش شد'],
  'coach.extend': ['calendar', 'اعتبار مربی تمدید شد'],
  'coach.activate': ['check-circle', 'مربی فعال شد'],
  'coach.deactivate': ['minus-circle', 'مربی غیرفعال شد'],
  'coach.expired': ['clock', 'حساب مربی منقضی شد'],
  'password.change': ['key', 'رمز عبور تغییر کرد'],
  'password.reset-link': ['link', 'لینک بازنشانی کپی شد'],
  'password.reset-email': ['mail', 'لینک بازنشانی ایمیل شد'],
  'invite.copy': ['link', 'لینک دعوت کپی شد'],
  'invite.send': ['mail', 'دعوت ارسال شد'],
  'invite.accept': ['check', 'دعوت پذیرفته شد'],
  'athlete.transfer': ['users', 'ورزشکار منتقل شد'],
  'athlete.status': ['users', 'وضعیت ورزشکاران تغییر کرد'],
  'admin.update': ['shield', 'نقش مدیر تغییر کرد'],
  'admin.remove': ['shield', 'دسترسی مدیر حذف شد'],
  'mfa.enable': ['shield', 'ورود دومرحله‌ای فعال شد'],
  'mfa.reset': ['shield', 'ورود دومرحله‌ای بازنشانی شد'],
  'settings.update': ['settings', 'تنظیمات پلتفرم ذخیره شد'],
};

/** Data container: platform KPIs and recent admin activity in live mode (design data otherwise). */
export default function AdminDashboardPage(props: { brand?: string }) {
  const stats = useLiveQuery('admin-stats', remote.adminStats);
  const audit = useLiveQuery('admin-audit', () => remote.auditEvents().catch(() => []));
  return <AdminDashboard {...props} stats={stats.data} audit={audit.data} />;
}

class AdminDashboard extends Screen {
  /** Live values replacing the design's sample numbers. */
  live() {
    const st = this.props.stats;
    if (!st) return null;
    const fa = (n: number) => faDigits(n.toLocaleString('en-US').replace(/,/g, '٬'));
    const c = st.coaches;
    const total = Object.values(c as Record<string, number>).reduce((a, b) => a + b, 0);
    const prev = st.workoutsPrev7d;
    const STATUS = { draft: 'پیش‌نویس', invited: 'دعوت‌شده', inactive: 'غیرفعال' };
    return {
      coaches: { value: fa(total), caption: `${fa(c.active)} فعال · ${fa(c.draft)} پیش‌نویس · ${fa(c.inactive)} غیرفعال` },
      athletes: { value: fa(st.athletes.total), caption: `${fa(st.athletes.newMonth)}+ در ۳۰ روز اخیر` },
      workouts: { value: fa(st.workouts7d), delta: prev ? Math.round(((st.workouts7d - prev) / prev) * 1000) / 10 : undefined, spark: st.workoutsByDay },
      logins: { value: fa(st.coachLogins7d), unit: '/ ' + fa(c.active) },
      rows: st.setup.map((x) => ({
        id: String(x.id),
        a: { name: x.name, sub: x.appName },
        s: x.status,
        n:
          x.status === 'draft'
            ? { label: 'فعال نشده', sub: 'ایجاد: ' + faDate(new Date(x.createdAt)) }
            : x.status === 'invited'
              ? { label: 'هنوز وارد نشده', sub: 'دعوت: ' + faLastSeen(x.createdAt, new Date(), false) }
              : { label: (STATUS[x.status] || x.status) + (x.expiresAt ? ' از ' + faDayMonth(new Date(x.expiresAt)) : ''), sub: fa(x.athletes) + ' ورزشکار' },
        x: '',
        to: 'admin:coach?id=' + x.id,
      })),
      activity: (this.props.audit || []).slice(0, 5).map((e) => {
        const [icon, title] = AUDIT_LABEL[e.action] || ['clock', e.action];
        const at = new Date(e.at);
        const today = new Date().toDateString() === at.toDateString();
        return { icon, title, subtitle: e.actorName ? 'توسط ' + e.actorName : 'سیستم', value: today ? faTime(at) : faDayMonth(at) };
      }),
    };
  }

  renderVals() {
    const planned = { tone: 'neutral', icon: 'clock', label: 'برنامه‌ریزی‌شده' };
    return {
      L: this.live(),
      today: faDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'سینا توکلی', role: 'مدیر ارشد' }),
      crumbs: ['نمای کلی'],
      d1: 8.3,
      d2: 3.1,
      one: 1,
      spark: [1710, 1802, 1766, 1850, 1888, 1887, 1946],
      columns: [
        { key: 'a', label: 'مربی', type: 'person' },
        { key: 's', label: 'وضعیت', type: 'status' },
        { key: 'n', label: 'قدم بعدی' },
        { key: 'x', label: '', type: 'actions', width: 48 },
      ],
      rows: [
        {
          id: 'k',
          a: { name: 'کاوه نیک‌پور', sub: 'Kova Athletics' },
          s: 'draft',
          n: { label: 'برندینگ ذخیره شده · فعال نشده', sub: 'امروز ایجاد شد' },
          x: '',
          to: 'admin:branding',
        },
        { id: 'o', a: { name: 'نسرین کمالی', sub: 'Core Studio' }, s: 'invited', n: { label: 'هنوز وارد نشده', sub: '۵ روز پیش دعوت شد' }, x: '', to: 'admin:coach' },
        { id: 'b', a: { name: 'بابک معین', sub: 'BM Performance' }, s: 'inactive', n: { label: 'غیرفعال از ۲۳ شهریور', sub: '۰ ورزشکار فعال' }, x: '', to: 'admin:coach' },
      ],
      sports: [
        { name: 'فیتنس و قدرتی', tone: 'success', icon: 'check-circle', label: 'فعال' },
        { name: 'دویدن', ...planned },
        { name: 'فوتبال', ...planned },
        { name: 'شنا', ...planned },
        { name: 'کراس‌فیت', ...planned },
        { name: 'هنرهای رزمی', ...planned },
        { name: 'دوچرخه‌سواری', ...planned },
      ],
      platform: [
        { label: 'نسخه پلتفرم', value: 'Baseline 2.4.0' },
        { label: 'منطقه', value: 'اروپا (فرانکفورت)' },
        { label: 'پشتیبانی', value: 'support@baseline.app' },
      ],
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="admin" active="dashboard" brandSub="مدیریت پلتفرم" user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search searchPlaceholder="جستجوی مربی، ورزشکار" />}
      >
        <div style={{ flex: '1 1 auto', padding: '32px 32px 48px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <PageHeader title="نمای کلی پلتفرم" subtitle={v.L ? v.today : 'سه‌شنبه، ۱ مهر ۱۴۰۵'}>
            <Button variant="primary" icon="plus" to="admin:create-coach">
              ایجاد مربی
            </Button>
          </PageHeader>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            {v.L ? (
              <>
                <MetricCard label="مربیان" value={v.L.coaches.value} caption={v.L.coaches.caption} icon="building" />
                <MetricCard label="ورزشکاران" value={v.L.athletes.value} caption={v.L.athletes.caption} icon="users" />
                <MetricCard
                  label="تمرین‌های ثبت‌شده، ۷ روز"
                  value={v.L.workouts.value}
                  delta={v.L.workouts.delta}
                  caption="نسبت به ۷ روز قبل"
                  icon="dumbbell"
                  spark={v.L.workouts.spark}
                />
                <MetricCard label="ورود مربیان، ۷ روز" value={v.L.logins.value} unit={v.L.logins.unit} caption="فقط مربیان فعال" icon="user" />
              </>
            ) : (
              <>
                <MetricCard label="مربیان" value="۱۸" caption="۱۶ فعال · ۱ پیش‌نویس · ۱ غیرفعال" icon="building" />
                <MetricCard label="ورزشکاران" value="۳۱۲" delta={v.d1} caption="۲۴+ در این ماه" icon="users" />
                <MetricCard label="تمرین‌های ثبت‌شده، ۷ روز" value="۱٬۹۴۶" delta={v.d2} caption="نسبت به ۷ روز قبل" icon="dumbbell" spark={v.spark} />
                <MetricCard label="ورود مربیان، ۷ روز" value="۱۵" unit="/ ۱۶" caption="فقط مربیان فعال" icon="user" />
              </>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="مربیان نیازمند راه‌اندازی" subtitle="حساب‌هایی که هنوز کامل فعال نشده‌اند" actionLabel="همه مربیان" actionTo="admin:coaches" padding="none">
                <DataTable bare columns={v.columns} rows={v.L ? v.L.rows : v.rows} emptyTitle="همه مربیان فعال هستند" />
              </Card>
            </div>
            <Card title="ماژول‌های ورزشی" subtitle="حرکات، شاخص‌ها و تحلیل‌ها بر اساس رشته">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' }}>
                {(v.sports || []).map((s: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                      <p style={{ margin: '0', flex: '1', fontSize: '14px', lineHeight: '22px', color: 'var(--text-primary)' }}>{s?.name}</p>
                      <Badge tone={s?.tone} icon={s?.icon} size="sm">
                        {s?.label}
                      </Badge>
                    </div>
                  </Fragment>
                ))}
              </div>
            </Card>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="فعالیت‌های اخیر مدیران" actionLabel="گزارش رویدادها" actionTo="admin:access" padding="none">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {v.L ? (
                    v.L.activity.length ? (
                      v.L.activity.map((a, i) => <ListRow key={i} icon={a.icon} title={a.title} subtitle={a.subtitle} value={a.value} chevron={false} />)
                    ) : (
                      <ListRow icon="clock" title="رویدادی ثبت نشده" chevron={false} />
                    )
                  ) : (
                    <>
                      <ListRow
                        icon="palette"
                        title="برندینگ Kova Athletics به‌روزرسانی شد"
                        subtitle="رنگ اصلی #F5C400 · رنگ متن‌ها خودکار تنظیم شد"
                        value="۰۹:۰۴"
                        chevron={false}
                      />
                      <ListRow icon="user" title="مربی ایجاد شد: کاوه نیک‌پور" subtitle="توسط سینا توکلی" value="۰۸:۵۷" chevron={false} />
                      <ListRow icon="minus-circle" title="مربی غیرفعال شد: بابک معین" subtitle="توسط هدی کریمی · داده‌ها حفظ شد" value="۲۳ شهریور" chevron={false} />
                    </>
                  )}
                </div>
              </Card>
            </div>
            <Card title="پلتفرم">
              <DescriptionList columns={v.one} items={v.platform} />
            </Card>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
