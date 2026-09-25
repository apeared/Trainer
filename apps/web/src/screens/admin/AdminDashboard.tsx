// Ported from design handoff: project/A02 Admin Dashboard.dc.html
import { Fragment } from 'react';
import { Badge, Button, Card, DataTable, DescriptionList, ListRow, MetricCard, PageHeader, Sidebar, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { Screen } from '../Screen';

export default class AdminDashboard extends Screen {
  renderVals() {
    const planned = { tone: 'neutral', icon: 'clock', label: 'برنامه‌ریزی‌شده' };
    return {
      brand: this.props.brand ?? 'brand',
      user: { name: 'سینا توکلی', role: 'مدیر ارشد' },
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
          <PageHeader title="نمای کلی پلتفرم" subtitle="سه‌شنبه، ۱ مهر ۱۴۰۵">
            <Button variant="primary" icon="plus" to="admin:create-coach">
              ایجاد مربی
            </Button>
          </PageHeader>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <MetricCard label="مربیان" value="۱۸" caption="۱۶ فعال · ۱ پیش‌نویس · ۱ غیرفعال" icon="building" />
            <MetricCard label="ورزشکاران" value="۳۱۲" delta={v.d1} caption="۲۴+ در این ماه" icon="users" />
            <MetricCard label="تمرین‌های ثبت‌شده، ۷ روز" value="۱٬۹۴۶" delta={v.d2} caption="نسبت به ۷ روز قبل" icon="dumbbell" spark={v.spark} />
            <MetricCard label="ورود مربیان، ۷ روز" value="۱۵" unit="/ ۱۶" caption="فقط مربیان فعال" icon="user" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="مربیان نیازمند راه‌اندازی" subtitle="حساب‌هایی که هنوز کامل فعال نشده‌اند" actionLabel="همه مربیان" actionTo="admin:coaches" padding="none">
                <DataTable bare columns={v.columns} rows={v.rows} />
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
                  <ListRow icon="palette" title="برندینگ Kova Athletics به‌روزرسانی شد" subtitle="رنگ اصلی #F5C400 · رنگ متن‌ها خودکار تنظیم شد" value="۰۹:۰۴" chevron={false} />
                  <ListRow icon="user" title="مربی ایجاد شد: کاوه نیک‌پور" subtitle="توسط سینا توکلی" value="۰۸:۵۷" chevron={false} />
                  <ListRow icon="minus-circle" title="مربی غیرفعال شد: بابک معین" subtitle="توسط هدی کریمی · داده‌ها حفظ شد" value="۲۳ شهریور" chevron={false} />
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
