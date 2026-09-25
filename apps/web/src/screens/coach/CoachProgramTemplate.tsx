// Ported from design handoff: project/C20 Coach Program Template.dc.html
import { Fragment } from 'react';
import { Banner, Button, Card, Checkbox, DataTable, DescriptionList, ListRow, Modal, PageHeader, Sidebar, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go, param } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { Screen, type ScreenState } from '../Screen';

export default class CoachProgramTemplate extends Screen {
  state: ScreenState = { upd: false, pick: ['pn'], updated: [], ver: null };
  renderVals() {
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const P = {
      mg: { name: 'عضله‌سازی — ۸ هفته', goal: 'عضله‌سازی', desc: 'هایپرتروفی', weeks: 8, s: 4, v: 'v3', n: 12 },
      fl: { name: 'پایه‌های کاهش چربی', goal: 'کاهش چربی', desc: 'هوازی + قدرتی', weeks: 6, s: 3, v: 'v2', n: 5 },
      sa: { name: 'بلوک قدرتی A', goal: 'قدرت', desc: 'تکرار کم روی حرکات اصلی', weeks: 6, s: 4, v: 'v1', n: 2 },
      fd: { name: 'پایه — ۴ هفته', goal: 'آمادگی عمومی', desc: 'تازه‌کارها · اول تکنیک', weeks: 4, s: 3, v: 'v4', n: 2 },
      dl: { name: 'هفته دیلود', goal: 'ریکاوری', desc: 'حجم کمتر', weeks: 1, s: 3, v: 'v1', n: 0 },
    };
    const id = param('id') || 'mg';
    const p = P[id] || P.mg;
    const { upd, pick, updated, ver } = this.state;
    const link = { label: 'کپی از v3', tone: 'info', icon: 'link' };
    const copies = [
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
    const vers = [
      { key: 'v3', icon: 'layers', title: 'v3 · فعلی', sub: '۲۳ شهریور · هفته ۵–۶ سنگین‌تر، آزمون دیلود اضافه شد', badge: 'فعلی' },
      { key: 'v2', icon: 'history', title: 'v2', sub: '۱۲ خرداد · ' + (updated.includes('pn') ? 'هیچ ورزشکاری روی آن نیست' : '۱ ورزشکار هنوز روی آن است') },
      { key: 'v1', icon: 'history', title: 'v1', sub: '۲۲ دی · نسخه اولیه' },
    ];
    const updList = copies.filter((c) => c.old || c.custom);
    const vObj = vers.find((v) => v.key === ver);
    return {
      brand: this.props.brand ?? 'brand',
      user: { name: 'علی احمدی', role: 'سرمربی' },
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'برنامه‌ها', to: 'coach:programs' }, p.name],
      title: p.name,
      subtitle: p.desc + ' · ' + fa(p.weeks) + ' هفته · ' + fa(p.s) + ' جلسه در هفته · فیتنس و قدرتی',
      badges: [{ label: 'قالب ' + p.v, tone: 'neutral', icon: 'layers' }],
      assignTo: 'coach:assign?id=' + id,
      duplicate: () => go('coach:programs', { title: 'قالب کپی شد', desc: '«' + p.name + ' (کپی)» در پیش‌نویس‌ها قرار گرفت.' }),
      copiesSub: fa(p.n) + ' ورزشکار · ' + fa(copies.length) + ' نمایش داده شده',
      openUpdate: () => this.setState({ upd: true }),
      copyCols: [
        { key: 'a', label: 'ورزشکار', type: 'person' },
        { key: 'k', label: 'نسخه', type: 'badge' },
        { key: 'w', label: 'پیشرفت' },
        { key: 'c', label: 'انجام تمرین', type: 'progress' },
      ],
      copies: copies.map((c) => ({ ...c, to: c.custom ? 'coach:customize' : 'coach:athlete' })),
      weekCols: [
        { key: 'w', label: 'هفته' },
        { key: 'f', label: 'تمرکز' },
        { key: 's', label: 'حجم', align: 'right' },
        { key: 'r', label: 'شدت' },
      ],
      weekRows: focus.slice(0, p.weeks).map((f, i) => ({ id: String(i), w: 'هفته ' + fa(i + 1), f, s: fa(sets[i]) + ' ست', r: 'RPE ' + rpe[i], to: 'coach:program-builder' })),
      one: 1,
      about: [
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
      doUpdate: () => {
        const n = pick.filter((x) => !updated.includes(x));
        this.setState({ updated: [...updated, ...n], upd: false, pick: [] });
        toast('نسخه‌ها به‌روز شد', fa(n.length) + ' ورزشکار از هفته بعد v3 را می‌گیرند.');
      },
      closeUpdate: () => this.setState({ upd: false }),
      verOpen: !!vObj,
      verTitle: vObj ? 'نسخه ' + vObj.title : '',
      verDesc: vObj ? vObj.sub : '',
      verPrimary: ver === 'v3' ? 'باز کردن در برنامه‌ساز' : 'بازگردانی به‌عنوان پیش‌نویس',
      verItems: [
        { label: 'هفته‌ها', value: fa(p.weeks) },
        { label: 'جلسه در هفته', value: fa(p.s) },
        { label: 'حجم کل', value: fa(sets.slice(0, p.weeks).reduce((a, b) => a + b, 0) - (ver === 'v3' ? 0 : ver === 'v2' ? 24 : 40)) + ' ست' },
      ],
      verAction: () => {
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
            <Button variant="secondary" icon="edit" to="coach:program-builder">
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
