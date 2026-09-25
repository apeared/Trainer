// Ported from design handoff: project/C10 Coach Dashboard.dc.html
import { Fragment } from 'react';
import { AttentionItem, Banner, Button, Card, EmptyState, ListRow, MetricCard, PageHeader, Sidebar, StatusBreakdown, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { Screen, type ScreenState } from '../Screen';

export default class CoachDashboard extends Screen {
  state: ScreenState = { resent: false };
  renderVals() {
    const expShow = !this.state || !this.state.expHidden;
    const attn = [
      { name: 'رضا کریمی', kind: 'missed', reason: 'تمرین از دست رفت', detail: 'پایین‌تنه A · دوشنبه ۳۱ شهریور · دومین غیبت در ۱۴ روز', time: '۱ روز', cta: 'باز کردن' },
      { name: 'امیر حسینی', kind: 'down', reason: 'افت عملکرد', detail: '۱RM تخمینی پرس سینه ۶٪− در ۳ هفته (۸۵ ← ۸۰ کیلوگرم)', time: '۳ ساعت', cta: 'باز کردن' },
      { name: 'سارا مرادی', kind: 'soreness', reason: 'کوفتگی شدید', detail: 'گزارش ۸ از ۱۰ در دوشنبه و سه‌شنبه', time: '۵ ساعت', cta: 'باز کردن' },
      { name: 'ندا جعفری', kind: 'nutrition', reason: 'پایبندی پایین به تغذیه', detail: '۵۲٪ وعده‌ها در ۷ روز گذشته رعایت شد (هدف ۸۰٪)', time: '۱ روز', cta: 'باز کردن' },
      { name: 'علی رستمی', kind: 'pr', reason: 'رکورد شخصی جدید', detail: 'پرس سینه حداکثر ۸ تکرار · ۶۷٫۵ کیلوگرم (قبلی ۶۵)', time: '۲۵ دقیقه', cta: 'مشاهده' },
    ];
    const { resent } = this.state;
    return {
      expShow,
      hideExp: () => this.setState({ expHidden: true }),
      renew: () => {
        this.setState({ expHidden: true });
        toast('درخواست تمدید ارسال شد', 'مدیر پلتفرم از طریق ایمیل با شما هماهنگ می‌کند.');
      },
      brand: this.props.brand ?? 'brand',
      user: { name: 'علی احمدی', role: 'سرمربی' },
      counts: { athletes: '۲۴' },
      crumbs: ['داشبورد'],
      delta: 4.1,
      spark: [84, 86, 85, 88, 90, 89, 93],
      attn,
      noAttn: attn.length === 0,
      attnSub: '۵ ورزشکار · به ترتیب فوریت',
      breakdown: [
        { status: 'completed', value: 9 },
        { status: 'partial', value: 2 },
        { status: 'missed', value: 1 },
        { status: 'not-started', value: 2 },
      ],
      inviteSub: resent ? 'دعوت‌نامه همین حالا دوباره ارسال شد' : '۳ روز پیش دعوت شد · هنوز وارد نشده',
      inviteBadge: resent ? 'ارسال شد' : 'ارسال مجدد',
      resend: () => {
        if (resent) return;
        this.setState({ resent: true });
        toast('دعوت‌نامه دوباره ارسال شد', 'ایمیل دعوت برای ساناز احمدی فرستاده شد.');
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="dashboard" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title="صبح بخیر، علی" subtitle="سه‌شنبه، ۱ مهر · ۱۴ تمرین برای امروز برنامه‌ریزی شده">
            <Button variant="secondary" icon="plus" to="coach:create-athlete">
              افزودن ورزشکار
            </Button>
            <Button variant="primary" icon="clipboard" to="coach:create-program">
              ایجاد برنامه
            </Button>
          </PageHeader>
          {v.expShow ? (
            <>
              <Banner
                tone="warning"
                icon="clock"
                title="۲ روز دیگر حساب شما غیرفعال می‌شود"
                description="اعتبار حساب ۵ مهر ۱۴۰۵ به پایان می‌رسد. پس از آن شما و ورزشکارانتان نمی‌توانید وارد شوید؛ داده‌ها حفظ می‌شوند و با تمدید برمی‌گردند."
                actionLabel="درخواست تمدید"
                onAction={v.renew}
                dismissible
                onDismiss={v.hideExp}
              />
            </>
          ) : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <MetricCard label="کل ورزشکاران" value="۲۴" caption="۱ دعوت در انتظار" icon="users" />
            <MetricCard label="ورزشکاران فعال" value="۲۱" caption="تمرین در ۷ روز گذشته" icon="activity" />
            <MetricCard label="تمرین‌های امروز" value="۹" unit="/ ۱۴" caption="تا این لحظه انجام شده" icon="dumbbell" />
            <MetricCard label="نرخ انجام تمرین، ۳۰ روز" value="۹۳" unit="٪" delta={v.delta} caption="نسبت به ۳۰ روز قبل" spark={v.spark} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="نیازمند توجه شما" subtitle={v.attnSub} actionLabel="همه هشدارها" actionTo="coach:athletes">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  {(v.attn || []).map((a: any, $index: number) => (
                    <Fragment key={$index}>
                      <AttentionItem name={a?.name} kind={a?.kind} reason={a?.reason} detail={a?.detail} time={a?.time} actionLabel={a?.cta} to="coach:athlete" />
                    </Fragment>
                  ))}
                  {v.noAttn ? (
                    <>
                      <EmptyState icon="check-circle" title="همه چیز مرتب است" description="فعلاً ورزشکاری نیاز به پیگیری ندارد." compact />
                    </>
                  ) : null}
                </div>
              </Card>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
              <Card title="تمرین‌های امروز" subtitle="۱۴ برنامه‌ریزی‌شده" actionLabel="مشاهده" actionTo="coach:athletes">
                <StatusBreakdown items={v.breakdown} />
              </Card>
              <Card title="پیش رو" padding="none">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  <ListRow icon="calendar" title="حمید رضایی" subtitle="بلوک قدرتی A یکشنبه ۶ مهر تمام می‌شود" badge="برنامه بعدی" badgeTone="info" to="coach:programs" />
                  <ListRow icon="mail" title="ساناز احمدی" subtitle={v.inviteSub} badge={v.inviteBadge} badgeTone="neutral" onClick={v.resend} />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
