// Ported from design handoff: project/C12 Coach Athlete Profile.dc.html
import { Fragment } from 'react';
import {
  Button,
  Card,
  ChartContainer,
  DescriptionList,
  LineChart,
  ListRow,
  Modal,
  PRCard,
  PageHeader,
  ProgressBar,
  SensitiveSection,
  Sidebar,
  StatCard,
  Tabs,
  TextField,
  TopBar,
  WorkoutCard,
} from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { Screen, type ScreenState } from '../Screen';

export default class CoachAthleteProfile extends Screen {
  state: ScreenState = { tab: 'overview', modal: null, note: '', weightIn: '', notes: null, weight: 82.4, prevWeight: 81.9, logged: false, range: 'یک سال' };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const toEn = (s) =>
      String(s)
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace('٫', '.')
        .replace(/[^\d.]/g, '');
    const { tab, modal, note, weightIn, weight, prevWeight, logged, range } = this.state;
    const notes = this.state.notes || [
      { text: 'فرم اسکوات در ست آخر افت کرد؛ هفته بعد وزنه ثابت بماند.', date: 'دیروز' },
      { text: 'درد خفیف شانه راست گزارش شد — پرس بالای سر موقتاً حذف شد.', date: '۲۵ شهریور' },
      { text: 'هدف: رسیدن به ۷۰ کیلو در پرس سینه تا پایان برنامه.', date: '۱۰ شهریور' },
      { text: 'ترجیح تمرین صبح؛ برنامه به روزهای زوج منتقل شد.', date: '۲ شهریور' },
    ];
    const pages = {
      programs: 'coach:customize',
      history: 'coach:history',
      perf: 'coach:strength',
      nutrition: 'coach:nutrition',
      recovery: 'coach:recovery',
      progress: 'coach:analytics',
      records: 'coach:records',
    };
    const allLabels = ['۲۲ دی', 'بهمن', 'اسفند', 'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', '۲۴ شهریور'];
    const allVals = [60, 64, 66.5, 70, 72.5, 75, 77.5, 80, 82.5];
    const take = { ماه: 2, '۳ ماه': 4, '۶ ماه': 7, 'یک سال': 9 }[range] || 9;
    const vals = allVals.slice(-take),
      labels = allLabels.slice(-take);
    const pct = (((vals[vals.length - 1] - vals[0]) / vals[0]) * 100).toFixed(1);
    const close = () => this.setState({ modal: null, note: '', weightIn: '' });
    return {
      brand: this.props.brand ?? 'brand',
      user: { name: 'علی احمدی', role: 'سرمربی' },
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'ورزشکاران', to: 'coach:athletes' }, 'علی رستمی'],
      badges: [{ status: 'active' }],
      tabs: [
        { id: 'overview', label: 'نمای کلی' },
        { id: 'personal', label: 'اطلاعات شخصی' },
        { id: 'health', label: 'سلامت' },
        { id: 'measure', label: 'اندازه‌گیری‌ها' },
        { id: 'programs', label: 'برنامه‌ها' },
        { id: 'history', label: 'سابقه تمرین' },
        { id: 'perf', label: 'عملکرد' },
        { id: 'nutrition', label: 'تغذیه' },
        { id: 'recovery', label: 'ریکاوری' },
        { id: 'progress', label: 'پیشرفت' },
        { id: 'records', label: 'رکوردها', count: '۹' },
        { id: 'notes', label: 'یادداشت‌ها', count: fa(notes.length) },
      ],
      onTab: (id) => {
        if (pages[id]) {
          go(pages[id]);
          return false;
        }
        this.setState({ tab: id });
      },
      isOverview: tab === 'overview',
      isPersonal: tab === 'personal',
      isHealth: tab === 'health',
      isMeasure: tab === 'measure',
      isNotes: tab === 'notes',
      ex: 4,
      setsDone: 12,
      setsTotal: 15,
      w: 93,
      wt: 90,
      n: 87,
      nt: 80,
      r: 80,
      rt: 80,
      prDelta: 3.8,
      goRecords: () => go('coach:records'),
      goStrength: () => go('coach:strength'),
      ranges: ['ماه', '۳ ماه', '۶ ماه', 'یک سال'],
      setRange: (v) => this.setState({ range: v }),
      chartSummary: fa(vals[vals.length - 1]) + ' kg اکنون · ' + fa(pct) + '٪+ در این بازه (از ' + fa(vals[0]) + ' kg، ' + labels[0] + ')',
      chartLabels: labels,
      chartSeries: [{ values: vals }],
      chartH: 200,
      chartW: 720,
      chartAnn: [{ index: vals.length - 1 }],
      weight: fa(weight),
      weightDate: logged ? 'امروز' : '۳۰ شهریور',
      weightPrev: fa(prevWeight),
      weightPrevDate: logged ? '۳۰ شهریور' : '۲۳ شهریور',
      weightChange: +(weight - prevWeight).toFixed(1),
      weightSpark: logged ? [79.8, 80.4, 80.9, 81.2, 81.9, 82.4, weight] : [79.8, 80.4, 80.9, 81.2, 81.9, 82.4],
      sparkW: 320,
      revealed: () => toast('اطلاعات سلامت نمایش داده شد', 'این مشاهده در گزارش رویدادها ثبت شد.'),
      one: 1,
      two: 2,
      three: 3,
      four: 4,
      health: [
        { label: 'آسیب‌ها', value: 'درد خفیف شانه راست (۱۴۰۵)' },
        { label: 'شرایط پزشکی', value: 'ندارد' },
        { label: 'داروها', value: 'ندارد' },
      ],
      personal: [
        { label: 'نام', value: 'علی رستمی' },
        { label: 'سن', value: '۲۷' },
        { label: 'جنسیت', value: 'مرد' },
        { label: 'قد', value: '۱۷۸ cm' },
        { label: 'هدف', value: 'عضله‌سازی' },
        { label: 'سطح', value: 'متوسط' },
        { label: 'ایمیل', value: 'ali.rostami@mail.com' },
        { label: 'تلفن', value: '۰۹۱۲ ۳۴۵ ۶۷۸۹' },
        { label: 'عضو از', value: '۱۲ فروردین ۱۴۰۵' },
      ],
      editPersonal: () => toast('ویرایش اطلاعات', 'ورزشکار می‌تواند این اطلاعات را از اپ خود به‌روز کند.'),
      measures: [
        {
          label: 'وزن بدن',
          cur: fa(weight),
          unit: 'kg',
          date: logged ? 'امروز' : '۳۰ شهریور',
          prev: fa(prevWeight),
          prevDate: '۲۳ شهریور',
          change: +(weight - prevWeight).toFixed(1),
        },
        { label: 'دور کمر', cur: '۸۴', unit: 'cm', date: '۲۳ شهریور', prev: '۸۵', prevDate: '۹ شهریور', change: -1 },
        { label: 'درصد چربی', cur: '۱۶٫۲', unit: '%', date: '۲۳ شهریور', prev: '۱۶٫۸', prevDate: '۲۶ مرداد', change: -0.6 },
        { label: 'دور بازو', cur: '۳۷', unit: 'cm', date: '۲۳ شهریور', prev: '۳۶٫۵', prevDate: '۲۶ مرداد', change: 0.5 },
      ],
      notes,
      openNote: () => this.setState({ modal: 'note' }),
      openMeasure: () => this.setState({ modal: 'measure' }),
      closeModal: close,
      noteOpen: modal === 'note',
      measureOpen: modal === 'measure',
      setNote: (v) => this.setState({ note: v }),
      noteEmpty: !note.trim(),
      saveNote: () => {
        this.setState({ notes: [{ text: note.trim(), date: 'همین حالا' }, ...notes], modal: null, note: '', tab: 'notes' });
        toast('یادداشت ذخیره شد');
      },
      setWeight: (v) => this.setState({ weightIn: v }),
      measureEmpty: !(parseFloat(toEn(weightIn)) > 0),
      saveMeasure: () => {
        const v = parseFloat(toEn(weightIn));
        this.setState({ prevWeight: weight, weight: v, logged: true, modal: null, weightIn: '' });
        toast('اندازه‌گیری ثبت شد', 'وزن بدن: ' + fa(v) + ' kg');
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="athletes" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
        overlays={
          <>
            {v.noteOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title="افزودن یادداشت"
                    description="یادداشت‌ها فقط برای شما قابل مشاهده‌اند."
                    primaryLabel="ذخیره یادداشت"
                    secondaryLabel="انصراف"
                    primaryDisabled={v.noteEmpty}
                    onPrimary={v.saveNote}
                    onClose={v.closeModal}
                  >
                    <TextField label="یادداشت" multiline rows={v.four} placeholder="مثلاً فرم اسکوات در ست آخر افت کرد؛ هفته بعد وزنه ثابت بماند." onChange={v.setNote} />
                  </Modal>
                </div>
              </>
            ) : null}
            {v.measureOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title="ثبت اندازه‌گیری"
                    description="مقدار جدید در نمودارها و تحلیل ترکیب بدن نمایش داده می‌شود."
                    primaryLabel="ثبت"
                    secondaryLabel="انصراف"
                    primaryDisabled={v.measureEmpty}
                    onPrimary={v.saveMeasure}
                    onClose={v.closeModal}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px' }}>
                      <TextField label="وزن بدن" suffix="kg" placeholder="مثلاً ۸۲٫۴" onChange={v.setWeight} />
                      <TextField label="دور کمر" suffix="cm" optional placeholder="مثلاً ۸۴" />
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
          </>
        }
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader
            back="ورزشکاران"
            backTo="coach:athletes"
            avatar="علی رستمی"
            title="علی رستمی"
            subtitle="۲۷ · مرد · عضله‌سازی · عضله‌سازی — ۸ هفته، هفته ۴ از ۸"
            badges={v.badges}
          >
            <Button variant="secondary" icon="file-text" onClick={v.openNote}>
              افزودن یادداشت
            </Button>
            <Button variant="secondary" icon="ruler" onClick={v.openMeasure}>
              ثبت اندازه‌گیری
            </Button>
            <Button variant="primary" icon="edit" to="coach:customize">
              ویرایش برنامه
            </Button>
          </PageHeader>
          <Tabs value="overview" tabs={v.tabs} onChange={v.onTab} />
          {v.isOverview ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  <WorkoutCard
                    eyebrow="امروز · شروع ۰۸:۱۴"
                    title="سینه + پشت بازو"
                    subtitle="هفته ۴ · روز ۲"
                    exercises={v.ex}
                    status="in-progress"
                    setsDone={v.setsDone}
                    setsTotal={v.setsTotal}
                    ctaLabel="مشاهده سابقه"
                    ctaTo="coach:history"
                  />
                  <Card title="پایبندی" subtitle="۳۰ روز گذشته · نشانگر = هدف">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '0' }}>
                      <ProgressBar label="تمرین‌ها" value={v.w} valueLabel="٪۹۳" target={v.wt} />
                      <ProgressBar label="تغذیه" value={v.n} valueLabel="٪۸۷" target={v.nt} />
                      <ProgressBar label="ریکاوری" value={v.r} valueLabel="٪۸۰" target={v.rt} />
                    </div>
                  </Card>
                  <div onClick={v.goRecords} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                    <PRCard exercise="پرس سینه" type="حداکثر ۸ تکرار" date="امروز" value="۶۷٫۵" unit="kg" previous="۶۵ kg" delta={v.prDelta} isNew />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  <div style={{ gridColumn: 'span 2', minWidth: '0' }}>
                    <ChartContainer
                      title="پرس سینه · 1RM"
                      ranges={v.ranges}
                      range="یک سال"
                      onRange={v.setRange}
                      summary={v.chartSummary}
                      footnote="1RM آزمون‌شده. مقادیر تخمینی با فرمول Epley: وزنه × (۱ + تکرار ÷ ۳۰)."
                      tableLabel="تحلیل کامل قدرت"
                      onTable={v.goStrength}
                    >
                      <LineChart labels={v.chartLabels} series={v.chartSeries} unit="kg" height={v.chartH} width={v.chartW} annotations={v.chartAnn} points />
                    </ChartContainer>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
                    <StatCard
                      label="وزن بدن"
                      current={v.weight}
                      unit="kg"
                      date={v.weightDate}
                      previous={v.weightPrev}
                      previousDate={v.weightPrevDate}
                      change={v.weightChange}
                      spark={v.weightSpark}
                      sparkWidth={v.sparkW}
                    />
                    <SensitiveSection hidden onReveal={v.revealed} footer="دسترسی در گزارش رویدادها ثبت می‌شود">
                      <DescriptionList columns={v.one} items={v.health} />
                    </SensitiveSection>
                  </div>
                </div>
              </div>
            </>
          ) : null}
          {v.isPersonal ? (
            <>
              <Card title="اطلاعات شخصی" actionLabel="ویرایش" onAction={v.editPersonal}>
                <DescriptionList columns={v.three} items={v.personal} />
              </Card>
            </>
          ) : null}
          {v.isHealth ? (
            <>
              <SensitiveSection hidden onReveal={v.revealed} footer="دسترسی در گزارش رویدادها ثبت می‌شود">
                <DescriptionList columns={v.two} items={v.health} />
              </SensitiveSection>
            </>
          ) : null}
          {v.isMeasure ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                {(v.measures || []).map((m: any, $index: number) => (
                  <Fragment key={$index}>
                    <StatCard label={m?.label} current={m?.cur} unit={m?.unit} date={m?.date} previous={m?.prev} previousDate={m?.prevDate} change={m?.change} />
                  </Fragment>
                ))}
              </div>
            </>
          ) : null}
          {v.isNotes ? (
            <>
              <Card title="یادداشت‌ها" subtitle="فقط برای شما قابل مشاهده است" actionLabel="یادداشت جدید" onAction={v.openNote} padding="none">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  {(v.notes || []).map((nt: any, $index: number) => (
                    <Fragment key={$index}>
                      <ListRow icon="file-text" title={nt?.text} subtitle={nt?.date} chevron={false} />
                    </Fragment>
                  ))}
                </div>
              </Card>
            </>
          ) : null}
        </div>
      </PanelLayout>
    );
  }
}
