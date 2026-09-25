// Ported from design handoff: project/C10 Coach Dashboard.dc.html
import { Fragment } from 'react';
import { AttentionItem, Banner, Button, Card, EmptyState, ListRow, MetricCard, PageHeader, Sidebar, StatusBreakdown, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { toast } from '@/lib/toast';
import { api, faError, remote } from '@/data/api';
import { useLiveQuery } from '@/data/hooks';
import { currentUser, panelUser } from '@/data/session';
import { faDate, faDigits, faLastSeen } from '@/lib/format';
import { Screen, type ScreenState } from '../Screen';

/** Data container: the coach's dashboard in live mode (design data otherwise). */
export default function CoachDashboardPage(props: { brand?: string }) {
  const d = useLiveQuery('coach-dashboard', remote.coachDashboard);
  return <CoachDashboard {...props} live={d.data} />;
}

const REASON: Record<string, string> = { missed: 'تمرین از دست رفت', down: 'افت عملکرد', soreness: 'کوفتگی شدید', nutrition: 'پایبندی پایین به تغذیه', pr: 'رکورد شخصی جدید' };
const fa1 = (n: number) => faDigits(String(Math.round(n * 10) / 10)).replace('.', '٫');

function attentionDetail(a): string {
  switch (a.flag) {
    case 'pr':
      return a.exercise ? `${a.exercise} · ${a.type} · ${fa1(a.value)} کیلوگرم${a.previous ? ` (قبلی ${fa1(a.previous)})` : ''}` : 'رکورد جدید ثبت شد';
    case 'missed':
      return `${faDigits(a.flagValue)} جلسه در ۷ روز گذشته انجام نشد`;
    case 'soreness':
      return `گزارش کوفتگی ${faDigits(a.flagValue)} از ۱۰`;
    case 'nutrition':
      return `${faDigits(a.flagValue)}٪ وعده‌ها در ۷ روز گذشته رعایت شد`;
    case 'down':
      return `تغییر قدرت ${fa1(a.flagValue)}٪ در ۳۰ روز`;
    default:
      return '';
  }
}

class CoachDashboard extends Screen {
  state: ScreenState = { resent: false };

  live() {
    const d = this.props.live;
    if (!d) return null;
    const t = d.today;
    return {
      title: 'سلام، ' + (currentUser()?.name.split(' ')[0] ?? ''),
      subtitle: faDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + faDigits(t.scheduled) + ' تمرین برای امروز برنامه‌ریزی شده',
      exp: d.account.warn
        ? {
            title: faDigits(d.account.daysLeft) + ' روز دیگر حساب شما غیرفعال می‌شود',
            desc:
              'اعتبار حساب ' +
              faDate(new Date(d.account.expiresAt)) +
              ' به پایان می‌رسد. پس از آن شما و ورزشکارانتان نمی‌توانید وارد شوید؛ داده‌ها حفظ می‌شوند و با تمدید برمی‌گردند.',
          }
        : null,
      metrics: {
        total: faDigits(d.athletes.total),
        totalCap: d.athletes.invited ? faDigits(d.athletes.invited) + ' دعوت در انتظار' : d.athletes.cap ? 'از سقف ' + faDigits(d.athletes.cap) : 'بدون دعوت در انتظار',
        active: faDigits(d.athletes.trained7d),
        today: faDigits(t.completed + t.partial),
        todayOf: '/ ' + faDigits(t.scheduled),
        adh: d.adherencePct == null ? 'ثبت نشده' : faDigits(d.adherencePct),
      },
      attn: d.attention.map((a) => ({
        name: a.name,
        kind: a.flag,
        reason: REASON[a.flag] || a.flag,
        detail: attentionDetail(a),
        time: a.at ? faLastSeen(a.at, new Date(), false) : '',
        cta: a.flag === 'pr' ? 'مشاهده' : 'باز کردن',
        to: 'coach:athlete?id=' + a.athleteId,
      })),
      breakdown: [
        { status: 'completed', value: t.completed },
        { status: 'partial', value: t.partial },
        { status: 'missed', value: t.missed },
        { status: 'not-started', value: t.notStarted + t.inProgress },
      ],
      scheduled: faDigits(t.scheduled) + ' برنامه‌ریزی‌شده',
      ending: d.ending,
      invites: d.invites,
    };
  }

  renderVals() {
    const L = this.live();
    const expShow = (!this.state || !this.state.expHidden) && (!this.props.live || !!L?.exp);
    const attn = L
      ? L.attn
      : [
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
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: ['داشبورد'],
      delta: 4.1,
      spark: [84, 86, 85, 88, 90, 89, 93],
      L,
      attn,
      noAttn: attn.length === 0,
      attnSub: L ? faDigits(attn.length) + ' ورزشکار · به ترتیب فوریت' : '۵ ورزشکار · به ترتیب فوریت',
      resendTo: async (inv) => {
        try {
          await api.auth.inviteLink({ kind: 'athlete', id: String(inv.athleteId) }, { send: true });
          toast('دعوت‌نامه دوباره ارسال شد', 'ایمیل دعوت برای ' + inv.name + ' فرستاده شد.');
        } catch (e) {
          toast('ارسال نشد', faError(e), 'error');
        }
      },
      breakdown: L
        ? L.breakdown
        : [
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
          <PageHeader title={v.L ? v.L.title : 'صبح بخیر، علی'} subtitle={v.L ? v.L.subtitle : 'سه‌شنبه، ۱ مهر · ۱۴ تمرین برای امروز برنامه‌ریزی شده'}>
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
                title={v.L?.exp ? v.L.exp.title : '۲ روز دیگر حساب شما غیرفعال می‌شود'}
                description={
                  v.L?.exp ? v.L.exp.desc : 'اعتبار حساب ۵ مهر ۱۴۰۵ به پایان می‌رسد. پس از آن شما و ورزشکارانتان نمی‌توانید وارد شوید؛ داده‌ها حفظ می‌شوند و با تمدید برمی‌گردند.'
                }
                actionLabel="درخواست تمدید"
                onAction={v.renew}
                dismissible
                onDismiss={v.hideExp}
              />
            </>
          ) : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            {v.L ? (
              <>
                <MetricCard label="کل ورزشکاران" value={v.L.metrics.total} caption={v.L.metrics.totalCap} icon="users" />
                <MetricCard label="ورزشکاران فعال" value={v.L.metrics.active} caption="تمرین در ۷ روز گذشته" icon="activity" />
                <MetricCard label="تمرین‌های امروز" value={v.L.metrics.today} unit={v.L.metrics.todayOf} caption="تا این لحظه انجام شده" icon="dumbbell" />
                <MetricCard label="نرخ انجام تمرین، ۳۰ روز" value={v.L.metrics.adh} unit={v.L.metrics.adh === 'ثبت نشده' ? undefined : '٪'} caption="میانگین ورزشکاران فعال" />
              </>
            ) : (
              <>
                <MetricCard label="کل ورزشکاران" value="۲۴" caption="۱ دعوت در انتظار" icon="users" />
                <MetricCard label="ورزشکاران فعال" value="۲۱" caption="تمرین در ۷ روز گذشته" icon="activity" />
                <MetricCard label="تمرین‌های امروز" value="۹" unit="/ ۱۴" caption="تا این لحظه انجام شده" icon="dumbbell" />
                <MetricCard label="نرخ انجام تمرین، ۳۰ روز" value="۹۳" unit="٪" delta={v.delta} caption="نسبت به ۳۰ روز قبل" spark={v.spark} />
              </>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
              <Card title="نیازمند توجه شما" subtitle={v.attnSub} actionLabel="همه هشدارها" actionTo="coach:athletes">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  {(v.attn || []).map((a: any, $index: number) => (
                    <Fragment key={$index}>
                      <AttentionItem name={a?.name} kind={a?.kind} reason={a?.reason} detail={a?.detail} time={a?.time} actionLabel={a?.cta} to={a?.to || 'coach:athlete'} />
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
              <Card title="تمرین‌های امروز" subtitle={v.L ? v.L.scheduled : '۱۴ برنامه‌ریزی‌شده'} actionLabel="مشاهده" actionTo="coach:athletes">
                <StatusBreakdown items={v.breakdown} />
              </Card>
              <Card title="پیش رو" padding="none">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  {v.L ? (
                    <>
                      {v.L.ending.map((e) => (
                        <ListRow
                          key={'e' + e.athleteId}
                          icon="calendar"
                          title={e.name}
                          subtitle={e.program + ' ' + faDate(new Date(e.ends), { weekday: 'long', day: 'numeric', month: 'long' }) + ' تمام می‌شود'}
                          badge="برنامه بعدی"
                          badgeTone="info"
                          to={'coach:athlete?id=' + e.athleteId}
                        />
                      ))}
                      {v.L.invites.map((i) => (
                        <ListRow
                          key={'i' + i.athleteId}
                          icon="mail"
                          title={i.name}
                          subtitle={i.invitedAt ? faLastSeen(i.invitedAt, new Date(), false) + ' دعوت شد · هنوز وارد نشده' : 'هنوز دعوت نشده'}
                          badge="ارسال مجدد"
                          badgeTone="neutral"
                          onClick={() => v.resendTo(i)}
                        />
                      ))}
                      {!v.L.ending.length && !v.L.invites.length ? <ListRow icon="check" title="موردی پیش رو نیست" chevron={false} /> : null}
                    </>
                  ) : (
                    <>
                      <ListRow icon="calendar" title="حمید رضایی" subtitle="بلوک قدرتی A یکشنبه ۶ مهر تمام می‌شود" badge="برنامه بعدی" badgeTone="info" to="coach:programs" />
                      <ListRow icon="mail" title="ساناز احمدی" subtitle={v.inviteSub} badge={v.inviteBadge} badgeTone="neutral" onClick={v.resend} />
                    </>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
