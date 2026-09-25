// Ported from design handoff: project/C16 Coach Exercise Details.dc.html
import { createElement, createRef, Fragment } from 'react';
import { Button, Card, Checkbox, DataTable, DescriptionList, FileUpload, ListRow, PageHeader, RadioGroup, Select, Sidebar, TextField, TopBar, VideoPlayer } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go, param } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { EXERCISES, EX_CATS, EX_EQUIP, EX_DIFF, addExercise } from '@/data/exercises';
import type { Exercise } from '@/data/types';
import { Screen, type ScreenState } from '../Screen';

export default class CoachExerciseDetails extends Screen {
  timer: any;
  state: ScreenState = {
    edit: false,
    desc: null,
    cues: null,
    draftDesc: '',
    draftCues: '',
    saved: null,
    draft: null,
    videoUrl: null,
    fileName: '',
    fileMeta: '',
    uploading: false,
    progress: 0,
  };
  fileRef = createRef<HTMLInputElement>();
  componentWillUnmount() {
    clearInterval(this.timer);
    if (this.state.videoUrl) URL.revokeObjectURL(this.state.videoUrl);
  }
  renderVals() {
    const EX = EXERCISES || [],
      CATS = EX_CATS || {},
      EQ = EX_EQUIP || {},
      DF = EX_DIFF || {};
    const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const id = param('id') || 'bench';
    const ex: Exercise = EX.find((e) => e.id === id) || EX[0] || { id, name: 'حرکت', cat: 'chest', equip: 'barbell', diff: 'intermediate', video: false, metrics: [], used: 0 };
    const defDesc =
      ex.id === 'bench'
        ? 'روی نیمکت صاف دراز بکشید و چشم‌ها زیر میله باشد. میله را کنترل‌شده تا پایین سینه پایین بیاورید، لمس کنید و تا صاف شدن دست‌ها فشار دهید.'
        : 'حرکت را با دامنه کامل و کنترل‌شده اجرا کنید. در فاز منفی ۲ تا ۳ ثانیه زمان بگذارید و فرم را در همه تکرارها حفظ کنید.';
    const defCues =
      ex.id === 'bench'
        ? ['پاها صاف روی زمین، کتف‌ها عقب و پایین', 'در پایین حرکت مچ‌ها دقیقاً بالای آرنج‌ها', 'مکث کوتاه روی سینه؛ بدون ضربه زدن', 'در نیمه بالایی فشار، بازدم کنید']
        : ['گرم کردن با ۲ ست سبک', 'ستون فقرات در حالت خنثی', 'تنفس منظم در تمام حرکت'];
    const desc = this.state.desc ?? defDesc,
      cues = this.state.cues ?? defCues;
    const base = this.state.saved || {
      name: ex.name,
      cat: ex.cat,
      equip: ex.equip,
      diff: ex.diff,
      muscles: ex.id === 'bench' ? 'سینه، سرشانه جلو، پشت بازو' : CATS[ex.cat],
      metrics: ex.metrics || [],
    };
    const dr = this.state.draft || base;
    const ALLM = ['ست', 'تکرار', 'وزنه', 'استراحت', 'RPE', 'تمپو', 'مدت', 'مسافت', 'ضربان قلب'];
    const setD = (patch) => this.setState((s) => ({ draft: { ...(s.draft || base), ...patch } }));
    const hasVideo = ex.video;
    const { edit, videoUrl, fileName, fileMeta, uploading, progress } = this.state;
    const faNum = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    return {
      brand: this.props.brand ?? 'brand',
      user: { name: 'علی احمدی', role: 'سرمربی' },
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'کتابخانه حرکات', to: 'coach:library' }, base.name],
      title: base.name,
      subtitle: [CATS[base.cat], EQ[base.equip], 'فیتنس و قدرتی'].filter(Boolean).join(' · '),
      badges: [{ label: DF[base.diff], tone: 'neutral', icon: 'gauge' }],
      dName: dr.name,
      dCat: dr.cat,
      dEquip: dr.equip,
      dDiff: dr.diff,
      dMuscles: dr.muscles,
      nameErr: dr.name.trim() ? undefined : 'نام حرکت را وارد کنید.',
      setDName: (v) => setD({ name: v }),
      setDCat: (v) => setD({ cat: v }),
      setDEquip: (v) => setD({ equip: v }),
      setDDiff: (v) => setD({ diff: v }),
      setDMuscles: (v) => setD({ muscles: v }),
      catOpts: Object.keys(CATS).map((k) => ({ value: k, label: CATS[k] })),
      equipOpts: Object.keys(EQ).map((k) => ({ value: k, label: EQ[k] })),
      diffOpts: [
        { value: 'beginner', label: 'مبتدی' },
        { value: 'intermediate', label: 'متوسط' },
        { value: 'advanced', label: 'پیشرفته' },
      ],
      metricBoxes: ALLM.map((m) => ({
        label: m,
        on: dr.metrics.includes(m),
        toggle: () => setD({ metrics: dr.metrics.includes(m) ? dr.metrics.filter((x) => x !== m) : [...dr.metrics, m] }),
      })),
      duplicate: () => {
        addExercise({ ...ex, id: ex.id + '-copy' + Date.now(), name: ex.name + ' (کپی)', used: 0 });
        go('coach:library', { title: 'حرکت کپی شد', desc: '«' + ex.name + ' (کپی)» به کتابخانه اضافه شد.' });
      },
      toggleEdit: () => this.setState({ edit: true, draftDesc: desc, draftCues: cues.join('\n'), draft: base }),
      viewMode: !edit,
      editMode: edit,
      one: 1,
      three: 3,
      four: 4,
      desc,
      cues,
      cuesText: cues.join('\n'),
      setDesc: (v) => this.setState({ draftDesc: v }),
      setCues: (v) => this.setState({ draftCues: v }),
      cancelEdit: () => this.setState({ edit: false, draft: null }),
      saveEdit: () => {
        if (!dr.name.trim()) return;
        if (!dr.metrics.length) return toast('شاخصی انتخاب نشده', 'حداقل یک شاخص ثبت انتخاب کنید.', 'error');
        this.setState((s) => ({
          edit: false,
          saved: { ...dr, name: dr.name.trim() },
          draft: null,
          desc: s.draftDesc.trim() || desc,
          cues: s.draftCues
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean),
        }));
        toast('تغییرات ذخیره شد', 'ورزشکاران نسخه جدید را در تمرین بعدی می‌بینند.');
      },
      videoState: hasVideo ? 'idle' : 'empty',
      videoTitle: base.name + ' · تکنیک',
      duration: ex.dur || '0:45',
      fileRef: this.fileRef,
      pickFile: () => {
        if (!edit) this.setState({ edit: true, draftDesc: desc, draftCues: cues.join('\n') });
        this.fileRef.current && this.fileRef.current.click();
      },
      onFile: (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        if (!/^video\//.test(f.type)) return toast('فرمت پشتیبانی نمی‌شود', 'یک فایل ویدیویی MP4، MOV یا WebM انتخاب کنید.', 'error');
        if (f.size > 200 * 1024 * 1024) return toast('فایل خیلی بزرگ است', 'حداکثر حجم ۲۰۰ مگابایت است.', 'error');
        const url = URL.createObjectURL(f);
        const mb = f.size / 1024 / 1024;
        const ext = (f.name.split('.').pop() || '').toUpperCase();
        clearInterval(this.timer);
        if (this.state.videoUrl) URL.revokeObjectURL(this.state.videoUrl);
        this.setState({ uploading: true, progress: 0, fileName: f.name, fileMeta: ext + ' · ' + faNum(mb.toFixed(1)) + ' MB' });
        this.timer = setInterval(
          () =>
            this.setState((s) => {
              const p = Math.min(100, s.progress + 20);
              if (p >= 100) {
                clearInterval(this.timer);
                toast('ویدیو بارگذاری شد', 'این ویدیو جایگزین ویدیوی پیش‌فرض برای ورزشکاران شما می‌شود.');
                return { progress: 100, uploading: false, videoUrl: url };
              }
              return { progress: p };
            }),
          200,
        );
      },
      removeVideo: () => {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        this.setState({ videoUrl: null, fileName: '', fileMeta: '' });
        toast('ویدیو حذف شد', 'ویدیوی پیش‌فرض کتابخانه دوباره نمایش داده می‌شود.');
      },
      hasCustom: !!videoUrl,
      noCustom: !videoUrl,
      customVideo: videoUrl
        ? createElement('video', {
            key: videoUrl,
            src: videoUrl,
            controls: true,
            playsInline: true,
            style: { width: '100%', height: 400, display: 'block', borderRadius: 'var(--radius-md)', background: '#000', objectFit: 'contain' },
          })
        : null,
      uploadState: uploading ? 'uploading' : videoUrl ? 'done' : 'idle',
      progress,
      fileName,
      fileMeta,
      details: [
        { label: 'عضلات اصلی', value: base.muscles || '—' },
        { label: 'تجهیزات', value: ex.id === 'bench' && base.equip === 'barbell' ? 'هالتر، نیمکت صاف، رک' : EQ[base.equip] },
        { label: 'شاخص‌های ثبت', value: base.metrics.join(' · ') || '—' },
        { label: 'ایجاد', value: ex.used ? '۱۲ اسفند ۱۴۰۴ توسط علی احمدی' : 'همین حالا توسط علی احمدی' },
      ],
      usedTitle: ex.used ? 'استفاده در ' + fa(ex.used) + ' برنامه' : 'هنوز در برنامه‌ای استفاده نشده',
      bestCols: [
        { key: 'a', label: 'ورزشکار', type: 'person' },
        { key: 'v', label: 'بهترین', align: 'right' },
        { key: 'd', label: 'تاریخ' },
      ],
      best: [
        { id: '1', a: { name: 'امیر حسینی', sub: '1RM' }, v: '۸۵ kg', d: '۱۰ شهریور', to: 'coach:athlete' },
        { id: '2', a: { name: 'علی رستمی', sub: '1RM' }, v: '۸۲٫۵ kg', d: '۲۴ شهریور', to: 'coach:athlete' },
        { id: '3', a: { name: 'حمید رضایی', sub: 'تخمینی از ۷۰ × ۵' }, v: '≈ ۷۸ kg', d: '۲۷ شهریور', to: 'coach:athlete' },
        { id: '4', a: { name: 'رضا کریمی', sub: '1RM' }, v: '۷۰ kg', d: '۶ شهریور', to: 'coach:athlete' },
      ],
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
          <PageHeader back="کتابخانه حرکات" backTo="coach:library" title={v.title} subtitle={v.subtitle} badges={v.badges}>
            {v.viewMode ? (
              <>
                <Button variant="secondary" icon="copy" onClick={v.duplicate}>
                  کپی
                </Button>
                <Button variant="primary" icon="edit" onClick={v.toggleEdit}>
                  ویرایش
                </Button>
              </>
            ) : null}
            {v.editMode ? (
              <>
                <Button variant="ghost" onClick={v.cancelEdit}>
                  انصراف
                </Button>
                <Button variant="primary" icon="check" onClick={v.saveEdit}>
                  ذخیره تغییرات
                </Button>
              </>
            ) : null}
          </PageHeader>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 2', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input type="file" accept="video/mp4,video/quicktime,video/webm,video/*" ref={v.fileRef} onChange={v.onFile} style={{ display: 'none' }} />
              {v.hasCustom ? <>{v.customVideo}</> : null}
              {v.noCustom ? (
                <>
                  <VideoPlayer state={v.videoState} title={v.videoTitle} duration={v.duration} emptyAction="بارگذاری ویدیو" onEmptyAction={v.pickFile} />
                </>
              ) : null}
              {v.editMode ? (
                <>
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      minWidth: '0',
                    }}
                  >
                    <FileUpload
                      label="ویدیوی آموزشی شما"
                      state={v.uploadState}
                      progress={v.progress}
                      fileName={v.fileName}
                      fileMeta={v.fileMeta}
                      hint="MP4، MOV یا WebM · فقط برای ورزشکاران شما نمایش داده می‌شود"
                      onBrowse={v.pickFile}
                      onReplace={v.pickFile}
                      onRemove={v.removeVideo}
                    />
                  </div>
                </>
              ) : null}
              <Card title="توضیحات و نکات مربیگری">
                {v.viewMode ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
                      <p style={{ margin: '0', fontSize: '14px', lineHeight: '24px', color: 'var(--text-secondary)', textWrap: 'pretty' }}>{v.desc}</p>
                      <ul
                        style={{
                          margin: '0',
                          paddingInlineStart: '18px',
                          fontSize: '14px',
                          lineHeight: '24px',
                          color: 'var(--text-secondary)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        {(v.cues || []).map((c: any, $index: number) => (
                          <Fragment key={$index}>
                            <li>{c}</li>
                          </Fragment>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : null}
                {v.editMode ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
                      <TextField label="توضیحات" multiline rows={v.three} value={v.desc} onChange={v.setDesc} />
                      <TextField label="نکات مربیگری" hint="هر نکته در یک خط" multiline rows={v.four} value={v.cuesText} onChange={v.setCues} />
                    </div>
                  </>
                ) : null}
              </Card>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: '0' }}>
              <Card title="جزئیات">
                {v.viewMode ? (
                  <>
                    <DescriptionList columns={v.one} items={v.details} />
                  </>
                ) : null}
                {v.editMode ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '0' }}>
                      <TextField label="نام حرکت" value={v.dName} onChange={v.setDName} error={v.nameErr} />
                      <Select label="دسته" value={v.dCat} options={v.catOpts} onChange={v.setDCat} />
                      <Select label="تجهیزات" value={v.dEquip} options={v.equipOpts} onChange={v.setDEquip} />
                      <RadioGroup label="سطح" direction="row" value={v.dDiff} options={v.diffOpts} onChange={v.setDDiff} />
                      <TextField label="عضلات اصلی" value={v.dMuscles} placeholder="مثلاً سینه، سرشانه جلو" onChange={v.setDMuscles} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span style={{ fontSize: '14px', lineHeight: '20px', fontWeight: '500' }}>شاخص‌های ثبت</span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '10px' }}>
                          {(v.metricBoxes || []).map((m: any, $index: number) => (
                            <Fragment key={$index}>
                              <Checkbox label={m?.label} checked={m?.on} onChange={m?.toggle} />
                            </Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}
              </Card>
              <Card title={v.usedTitle} actionLabel="همه" actionTo="coach:programs" padding="none">
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                  <ListRow icon="layers" title="عضله‌سازی — ۸ هفته" subtitle="قالب نسخه ۳ · روز ۱، روز ۵" to="coach:programs" />
                  <ListRow icon="layers" title="بلوک قدرتی A" subtitle="قالب نسخه ۱ · روز ۲" to="coach:programs" />
                  <ListRow icon="git-branch" title="امیر حسینی · نسخه شخصی‌سازی‌شده" subtitle="ست‌های کاری ۸۰ کیلوگرم" to="coach:customize" />
                </div>
              </Card>
              <Card title="بهترین رکورد ورزشکاران" padding="none">
                <DataTable bare dense columns={v.bestCols} rows={v.best} />
              </Card>
            </div>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
