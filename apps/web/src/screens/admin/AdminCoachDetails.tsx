// Ported from design handoff: project/A05 Admin Coach Details.dc.html
import { Badge, BrandMark, Button, Card, DescriptionList, MetricCard, PageHeader, Sidebar, Tabs, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { Screen, type ScreenState } from '../Screen';

export default class AdminCoachDetails extends Screen {
  state: ScreenState = { active: true };
  renderVals() {
    const act = this.state.active;
    return {
      deactLabel: act ? 'غیرفعال‌سازی' : 'فعال‌سازی مجدد',
      deactivate: () => {
        this.setState({ active: !act });
        toast(act ? 'مربی غیرفعال شد' : 'مربی دوباره فعال شد', act ? 'داده‌های مربی و ورزشکارانش حفظ شد.' : 'دسترسی مربی بازگردانده شد.');
      },
      brand: this.props.brand ?? 'brand',
      user: { name: 'سینا توکلی', role: 'مدیر ارشد' },
      crumbs: [{ label: 'مربیان', to: 'admin:coaches' }, 'علی احمدی'],
      badges: [{ status: act ? 'active' : 'inactive' }],
      tabs: [
        { id: 'overview', label: 'نمای کلی' },
        { id: 'branding', label: 'برندینگ' },
        { id: 'athletes', label: 'ورزشکاران', count: '۲۴' },
        { id: 'access', label: 'دسترسی' },
        { id: 'activity', label: 'فعالیت' },
      ],
      delta: 4.0,
      two: 2,
      account: [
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
          <PageHeader back="مربیان" backTo="admin:coaches" title="علی احمدی" avatar="علی احمدی" subtitle="Ali Fitness · فیتنس و قدرتی · مربی از ۱۲ اسفند ۱۴۰۴" badges={v.badges}>
            <Button variant="secondary" icon="minus-circle" onClick={v.deactivate}>
              {v.deactLabel}
            </Button>
            <Button variant="primary" icon="edit" to="admin:create-coach">
              ویرایش مربی
            </Button>
          </PageHeader>
          <Tabs value="overview" tabs={v.tabs} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <MetricCard label="ورزشکاران" value="۲۴" caption="۲۱ فعال" icon="users" />
            <MetricCard label="برنامه‌ها" value="۹" caption="قالب · ۲۱ نسخه اختصاص‌یافته" icon="clipboard" />
            <MetricCard label="تمرین‌های این هفته" value="۵۸" delta={v.delta} caption="نسبت به هفته قبل" icon="dumbbell" />
            <MetricCard label="آخرین ورود" value="۰۸:۴۰" caption="امروز · وب" icon="clock" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="حساب" actionLabel="ویرایش" actionTo="admin:create-coach">
                <DescriptionList columns={v.two} items={v.account} />
              </Card>
            </div>
            <div data-theme="ali-fitness" style={{ display: 'contents' }}>
              <Card title="برندینگ" actionLabel="پیکربندی" actionTo="admin:branding">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
                  <BrandMark name="Ali Fitness" initials="AF" sub="اپ ورزشکار" size="lg" />
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-primary)' }}></div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <p style={{ margin: '0', fontSize: '12px', lineHeight: '16px', color: 'var(--text-muted)' }}>اصلی</p>
                        <span dir="ltr" style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '20px' }}>
                          #0F6B5B
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-secondary)' }}></div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <p style={{ margin: '0', fontSize: '12px', lineHeight: '16px', color: 'var(--text-muted)' }}>ثانویه</p>
                        <span dir="ltr" style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '20px' }}>
                          #C98404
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
