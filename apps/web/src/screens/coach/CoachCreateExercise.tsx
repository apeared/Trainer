// Ported from design handoff: project/C15 Coach Create Exercise.dc.html
import { Fragment } from 'react';
import { Button, Checkbox, ExerciseCard, FileUpload, PageHeader, RadioGroup, Select, Sidebar, TextField, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { EX_CATS, EX_EQUIP, EX_DIFF, addExercise } from '@/data/exercises';
import { Screen, type ScreenState } from '../Screen';

export default class CoachCreateExercise extends Screen {
  timer: any;
  state: ScreenState = {
    name: '',
    sport: 'fitness',
    measure: 'load',
    unit: 'kg',
    cat: null,
    equip: null,
    diff: 'intermediate',
    video: 'idle',
    progress: 0,
    image: 'idle',
    metrics: ['sets', 'reps', 'weight', 'rest', 'rpe'],
    tried: false,
    saving: false,
  };
  componentWillUnmount() {
    clearInterval(this.timer);
  }
  renderVals() {
    const CATS = EX_CATS || {},
      EQ = EX_EQUIP || {},
      DF = EX_DIFF || {};
    const { name, sport, measure, unit, cat, equip, diff, video, progress, image, metrics, tried, saving } = this.state;
    const MEAS = {
      load: {
        label: 'وزنه و تکرار',
        units: [
          ['kg', 'کیلوگرم (kg)'],
          ['lb', 'پوند (lb)'],
        ],
        metrics: ['sets', 'reps', 'weight', 'rest', 'rpe'],
        hint: 'ورزشکار ست، تکرار و وزنه را ثبت می‌کند.',
      },
      reps: { label: 'وزن بدن (فقط تکرار)', units: [['rep', 'تکرار']], metrics: ['sets', 'reps', 'rest'], hint: 'بدون وزنه؛ ست و تکرار ثبت می‌شود.' },
      distance: {
        label: 'مسافت',
        units: [
          ['m', 'متر (m)'],
          ['km', 'کیلومتر (km)'],
        ],
        metrics: ['distance', 'duration', 'pace', 'hr'],
        hint: 'ورزشکار مسافت، زمان و پیس را ثبت می‌کند.',
      },
      time: {
        label: 'زمان',
        units: [
          ['s', 'ثانیه'],
          ['min', 'دقیقه'],
        ],
        metrics: ['sets', 'duration', 'rest'],
        hint: 'مثلاً پلانک یا اینتروال؛ مدت هر ست ثبت می‌شود.',
      },
    };
    const SPORT_DEF = { fitness: 'load', running: 'distance', swimming: 'distance', cycling: 'distance' };
    const M = [
      ['sets', 'ست'],
      ['reps', 'تکرار'],
      ['weight', 'وزنه', 'kg'],
      ['rest', 'استراحت', 'ثانیه'],
      ['rpe', 'RPE', 'اختیاری، ۱ تا ۱۰'],
      ['tempo', 'تمپو'],
      ['duration', 'مدت'],
      ['distance', 'مسافت', unit === 'km' ? 'km' : 'm'],
      ['pace', 'پیس', unit === 'km' ? 'دقیقه/km' : 'ثانیه/۱۰۰m'],
      ['hr', 'ضربان قلب', 'اختیاری'],
    ];
    const labelOf = (id) => (M.find((m) => m[0] === id) || [])[1];
    const toggle = (id) => this.setState((s) => ({ metrics: s.metrics.includes(id) ? s.metrics.filter((x) => x !== id) : [...s.metrics, id] }));
    const bad = { name: !name.trim(), cat: !cat, equip: !equip };
    return {
      brand: this.props.brand ?? 'brand',
      user: { name: 'علی احمدی', role: 'سرمربی' },
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'کتابخانه حرکات', to: 'coach:library' }, 'حرکت جدید'],
      three: 3,
      setName: (v) => this.setState({ name: v }),
      nameErr: tried && bad.name ? 'نام حرکت را وارد کنید.' : undefined,
      sports: [
        { value: 'fitness', label: 'فیتنس و قدرتی' },
        { value: 'running', label: 'دویدن' },
        { value: 'swimming', label: 'شنا' },
        { value: 'cycling', label: 'دوچرخه‌سواری' },
      ],
      sport,
      sportLabel: { fitness: 'فیتنس', running: 'دویدن', swimming: 'شنا', cycling: 'دوچرخه‌سواری' }[sport],
      setSport: (v) => {
        const m = SPORT_DEF[v] || 'load';
        this.setState({ sport: v, measure: m, unit: MEAS[m].units[0][0], metrics: MEAS[m].metrics });
      },
      measure,
      measureOpts: Object.keys(MEAS).map((k) => ({ value: k, label: MEAS[k].label })),
      measureHint: MEAS[measure].hint,
      setMeasure: (v) => this.setState({ measure: v, unit: MEAS[v].units[0][0], metrics: MEAS[v].metrics }),
      unit,
      unitOpts: MEAS[measure].units.map(([v, l]) => ({ value: v, label: l })),
      setUnit: (v) => this.setState({ unit: v }),
      catOpts: Object.keys(CATS).map((k) => ({ value: k, label: CATS[k] })),
      setCat: (v) => this.setState({ cat: v }),
      catErr: tried && bad.cat ? 'دسته را انتخاب کنید.' : undefined,
      equipOpts: Object.keys(EQ).map((k) => ({ value: k, label: EQ[k] })),
      setEquip: (v) => this.setState({ equip: v }),
      equipErr: tried && bad.equip ? 'تجهیزات را انتخاب کنید.' : undefined,
      diffOpts: [
        { value: 'beginner', label: 'مبتدی' },
        { value: 'intermediate', label: 'متوسط' },
        { value: 'advanced', label: 'پیشرفته' },
      ],
      setDiff: (v) => this.setState({ diff: v }),
      videoState: video,
      videoProgress: progress,
      uploadVideo: () => {
        clearInterval(this.timer);
        this.setState({ video: 'uploading', progress: 0 });
        this.timer = setInterval(
          () =>
            this.setState((s) => {
              const p = Math.min(100, s.progress + 12);
              if (p >= 100) {
                clearInterval(this.timer);
                toast('ویدیو بارگذاری شد');
                return { progress: 100, video: 'done' };
              }
              return { progress: p };
            }),
          250,
        );
      },
      removeVideo: () => this.setState({ video: 'idle', progress: 0 }),
      imageState: image,
      uploadImage: () => {
        this.setState({ image: 'uploading' });
        setTimeout(() => this.setState({ image: 'done' }), 700);
      },
      removeImage: () => this.setState({ image: 'idle' }),
      metricBoxes: M.map(([id, label, desc]) => ({ label, desc, on: metrics.includes(id), toggle: () => toggle(id) })),
      saveDisabled: video === 'uploading',
      uploadingNote: video === 'uploading',
      saving,
      save: () => {
        if (bad.name || bad.cat || bad.equip) return this.setState({ tried: true });
        if (!metrics.length) return toast('شاخصی انتخاب نشده', 'حداقل یک شاخص برای ثبت انتخاب کنید.', 'error');
        this.setState({ saving: true });
        addExercise({
          id: 'new' + Date.now(),
          name: name.trim(),
          cat,
          equip,
          diff,
          sport,
          measure,
          unit,
          video: video === 'done',
          dur: video === 'done' ? '0:40' : undefined,
          metrics: metrics.map(labelOf),
          used: 0,
        });
        setTimeout(() => go('coach:library', { title: 'حرکت ذخیره شد', desc: '«' + name.trim() + '» به کتابخانه اضافه شد.' }), 500);
      },
      previewName: name.trim() || 'نام حرکت',
      previewCat: cat ? CATS[cat] : 'دسته',
      previewEquip: equip ? EQ[equip] : 'تجهیزات',
      previewDiff: DF[diff],
      hasVideo: video === 'done',
      previewMetrics: metrics.map(labelOf),
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="library" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title="ایجاد حرکت" subtitle="در کتابخانه شما ذخیره می‌شود و در همه برنامه‌ها قابل استفاده است." back="کتابخانه حرکات" backTo="coach:library" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  minWidth: '0',
                }}
              >
                <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>اطلاعات پایه</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  <TextField label="نام حرکت" placeholder="مثلاً پرس سینه دست جمع" onChange={v.setName} error={v.nameErr} />
                  <Select label="رشته" value={v.sport} options={v.sports} onChange={v.setSport} />
                  <Select label="دسته" placeholder="انتخاب کنید" options={v.catOpts} onChange={v.setCat} error={v.catErr} />
                  <Select label="تجهیزات" placeholder="انتخاب کنید" options={v.equipOpts} onChange={v.setEquip} error={v.equipErr} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  <Select label="نوع اندازه‌گیری" value={v.measure} options={v.measureOpts} onChange={v.setMeasure} hint={v.measureHint} />
                  <Select label="واحد" value={v.unit} options={v.unitOpts} onChange={v.setUnit} />
                </div>
                <RadioGroup label="سطح" direction="row" value="intermediate" options={v.diffOpts} onChange={v.setDiff} />
                <TextField label="توضیحات" multiline rows={v.three} optional placeholder="مثلاً دست‌ها به عرض شانه تا فشار به پشت بازو منتقل شود. آرنج‌ها نزدیک بدن بماند." />
              </div>
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  minWidth: '0',
                }}
              >
                <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>رسانه</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  <FileUpload
                    label="ویدیوی آموزشی"
                    optional
                    state={v.videoState}
                    progress={v.videoProgress}
                    fileName="close-grip-bench.mp4"
                    fileMeta="MP4 · ۰:۴۰ · ۱۸ MB"
                    hint="MP4 یا MOV، حداکثر ۶۰ ثانیه"
                    onBrowse={v.uploadVideo}
                    onReplace={v.uploadVideo}
                    onRemove={v.removeVideo}
                  />
                  <FileUpload
                    label="تصویر"
                    optional
                    state={v.imageState}
                    fileName="close-grip.jpg"
                    fileMeta="JPG · ۴:۳ · ۲۴۰ KB"
                    hint="JPG یا PNG، نسبت ۴:۳"
                    onBrowse={v.uploadImage}
                    onReplace={v.uploadImage}
                    onRemove={v.removeImage}
                  />
                </div>
              </div>
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  minWidth: '0',
                }}
              >
                <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>آنچه ورزشکار ثبت می‌کند</h3>
                <p style={{ margin: '0', fontSize: '14px', lineHeight: '24px', color: 'var(--text-secondary)' }}>
                  شاخص‌هایی را که هنگام ثبت این حرکت نمایش داده می‌شوند انتخاب کنید. شاخص‌های اختیاری هرگز مانع تکمیل تمرین نمی‌شوند.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
                  {(v.metricBoxes || []).map((m: any, $index: number) => (
                    <Fragment key={$index}>
                      <Checkbox label={m?.label} description={m?.desc} checked={m?.on} onChange={m?.toggle} />
                    </Fragment>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'flex-end' }}>
                <Button variant="ghost" to="coach:library">
                  انصراف
                </Button>
                <Button variant="primary" disabled={v.saveDisabled} loading={v.saving} onClick={v.save}>
                  ذخیره حرکت
                </Button>
              </div>
              {v.uploadingNote ? (
                <>
                  <p style={{ margin: '0', fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)', textAlign: 'left' }}>پس از پایان بارگذاری ویدیو، ذخیره فعال می‌شود.</p>
                </>
              ) : null}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
              <h3 style={{ margin: '0', fontSize: '16px', lineHeight: '24px', fontWeight: '600' }}>پیش‌نمایش کارت</h3>
              <ExerciseCard
                name={v.previewName}
                category={v.previewCat}
                equipment={v.previewEquip}
                sport={v.sportLabel}
                difficulty={v.previewDiff}
                hasVideo={v.hasVideo}
                duration="۰:۴۰"
                metrics={v.previewMetrics}
                usage="هنوز استفاده نشده"
              />
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
