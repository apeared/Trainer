// Ported from design handoff: project/C29 Coach Body Composition.dc.html
import { Fragment } from 'react';
import { Badge, Button, ChartContainer, LineChart, Modal, PageHeader, RadioGroup, Select, Sidebar, StatCard, Tabs, Tag, TextField, TopBar } from '@/ds';
import { PanelLayout } from '@/app/PanelLayout';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { panelUser } from '@/data/session';
import { Screen, type ScreenState } from '../Screen';

export default class CoachBodyComposition extends Screen {
  state: ScreenState = { ath: 'ali', log: false, draft: {}, added: {}, sched: {}, sOpen: false, sDraft: null };
  renderVals() {
    const fa = (n) =>
      String(n)
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
        .replace('.', '٫');
    const en = (s) =>
      String(s || '')
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace('٫', '.')
        .replace(/[^\d.]/g, '');
    const { ath, log, draft, added, sched, sOpen, sDraft } = this.state;
    let DEF = { freq: 'w1', n: 6, day: 'fr', remind: 'morning', req: ['w', 'f', 'm', 'wa', 'ch', 'ar', 'th', 'hi', 'ca', 'ne'] };
    try {
      const md = JSON.parse(localStorage.getItem('bl-measure-default') || 'null');
      if (md && md.applyAll) DEF = { ...DEF, ...md };
    } catch (e) {}
    const DAYN = { sa: 'شنبه', su: 'یکشنبه', mo: 'دوشنبه', tu: 'سه‌شنبه', we: 'چهارشنبه', th: 'پنجشنبه', fr: 'جمعه' };
    const FREQ = { w1: ['هر هفته', 1], w2: ['هر ۲ هفته', 2], w3: ['هر ۳ هفته', 3], m1: ['هر ماه', 4], custom: ['سفارشی', 0] };
    const cfgOf = (k) => ({ ...DEF, ...(sched[k] || {}) });
    const weeksOf = (c) => (c.freq === 'custom' ? c.n : FREQ[c.freq][1]);
    const freqLabel = (c) => (c.freq === 'custom' ? 'هر ' + String(c.n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) + ' هفته' : FREQ[c.freq][0]);
    const F = [
      ['w', 'وزن', 'kg', null],
      ['f', 'چربی بدن', '٪', 'down'],
      ['m', 'توده عضلانی', 'kg', 'up'],
      ['ch', 'سینه', 'cm', null],
      ['wa', 'دور کمر', 'cm', 'down'],
      ['ar', 'بازو', 'cm', null],
      ['th', 'ران', 'cm', null],
      ['hi', 'باسن', 'cm', null],
      ['ca', 'ساق', 'cm', null],
      ['ne', 'گردن', 'cm', null],
    ];
    const A = {
      ali: {
        name: 'علی رستمی',
        goal: 84,
        dates: ['۳۱ خرداد', '۱۴ تیر', '۲۸ تیر', '۱۱ مرداد', '۲۵ مرداد', '۸ شهریور', '۲۲ شهریور', '۳۰ شهریور'],
        s: {
          w: [78.9, 79.4, 79.8, 80.4, null, 81.2, 81.9, 82.4],
          f: [16.4, 16.2, 16.0, 15.7, null, 15.5, 15.3, 14.8],
          m: [37.6, 37.9, 38.1, 38.5, null, 38.8, 39.3, 39.6],
          ch: [102, 102.5, 102.5, 103, null, 103, 103.5, 104],
          wa: [83, 83, 82.5, 82.5, null, 82.5, 82.5, 82],
          ar: [36, 36, 36.5, 36.5, null, 37, 37, 37.5],
          th: [58.5, 58.5, 59, 59, null, 59.5, 59.5, 60],
          hi: [97.5, 97.5, 98, 98, null, 98, 98, 98],
          ca: [38, 38, 38, 38.5, null, 38.5, 38.5, null],
          ne: [38.5, 38.5, 38.5, 39, null, 39, 39, 39],
        },
      },
      reza: {
        name: 'رضا کریمی',
        goal: 80,
        dates: ['۳۱ خرداد', '۱۴ تیر', '۲۸ تیر', '۱۱ مرداد', '۲۵ مرداد', '۸ شهریور', '۲۲ شهریور', '۳۰ شهریور'],
        s: {
          w: [74.2, 74.6, 74.8, 75.1, 75.3, 75.6, 75.8, 76.0],
          f: [18.2, 18.1, 18.0, 18.0, 17.8, 17.7, 17.7, 17.5],
          m: [34.0, 34.1, 34.3, 34.4, 34.5, 34.6, 34.7, 34.9],
          ch: [98, 98, 98.5, 98.5, 99, 99, 99, 99.5],
          wa: [84, 84, 84, 83.5, 83.5, 83.5, 83, 83],
          ar: [34, 34, 34, 34.5, 34.5, 34.5, 34.5, 35],
          th: [56, 56, 56, 56.5, 56.5, 56.5, 57, 57],
          hi: [96, 96, 96, 96, 96, 96, 96, 96],
          ca: [36, 36, 36, 36, 36, 36, 36.5, 36.5],
          ne: [37, 37, 37, 37, 37, 37, 37, 37],
        },
      },
      amir: {
        name: 'امیر حسینی',
        goal: 86,
        dates: ['۳۱ خرداد', '۱۴ تیر', '۲۸ تیر', '۱۱ مرداد', '۲۵ مرداد', '۸ شهریور', '۲۲ شهریور', '۳۰ شهریور'],
        s: {
          w: [90.1, 89.6, 89.2, 88.9, 88.7, 88.5, 88.3, 88.1],
          f: [19.5, 19.0, 18.6, 18.3, 18.0, 17.8, 17.5, 17.2],
          m: [40.1, 40.2, 40.2, 40.3, 40.4, 40.4, 40.5, 40.6],
          ch: [108, 108, 107.5, 107.5, 107, 107, 107, 107],
          wa: [90, 89.5, 89, 88.5, 88, 87.5, 87, 86.5],
          ar: [39, 39, 39, 39, 39, 39, 39.5, 39.5],
          th: [63, 63, 62.5, 62.5, 62.5, 62, 62, 62],
          hi: [102, 101.5, 101, 101, 100.5, 100.5, 100, 100],
          ca: [40, 40, 40, 40, 40, 40, 40, 40],
          ne: [41, 41, 41, 40.5, 40.5, 40.5, 40.5, 40.5],
        },
      },
    };
    const a = A[ath],
      ext = added[ath];
    const cfg = cfgOf(ath),
      sd = sDraft || cfg,
      wk = weeksOf(cfg);
    const dayIdx = { sa: 0, su: 1, mo: 2, tu: 3, we: 4, th: 5, fr: 6 };
    const todayIdx = 3; // سه‌شنبه ۱ مهر
    const daysAhead = ((dayIdx[cfg.day] - todayIdx + 7) % 7) + (cfg.freq === 'm1' ? 0 : (wk - 1) * 7) + (ext ? 7 * wk : 0);
    const nextDay = 1 + daysAhead,
      nextLabel = nextDay <= 30 ? DAYN[cfg.day] + ' ' + fa(nextDay) + ' مهر' : DAYN[cfg.day] + ' ' + fa(nextDay - 30) + ' آبان';
    const setSD = (patch) => this.setState({ sDraft: { ...sd, ...patch } });
    const FL = { w: 'وزن', f: 'چربی', m: 'عضله', ch: 'سینه', wa: 'کمر', ar: 'بازو', th: 'ران', hi: 'باسن', ca: 'ساق', ne: 'گردن' };
    const dates = ext ? [...a.dates, 'امروز'] : a.dates;
    const ser = (k) => (ext ? [...a.s[k], ext[k] != null ? ext[k] : null] : a.s[k]);
    const lastIdx = (arr) => {
      for (let i = arr.length - 1; i >= 0; i--) if (arr[i] != null) return i;
      return -1;
    };
    const stats = F.map(([k, label, unit, good]) => {
      const v = ser(k),
        li = lastIdx(v),
        isLast = li === v.length - 1;
      let pi = -1;
      for (let i = li - 1; i >= 0; i--)
        if (v[i] != null) {
          pi = i;
          break;
        }
      if (!isLast)
        return {
          label,
          unit,
          none: true,
          cur: '',
          date: '',
          prev: li > -1 ? fa(v[li]) : '',
          prevDate: li > -1 ? dates[li] : '',
          change: null,
          cu: '',
          good: good || 'none',
          spark: [],
        };
      const ch = pi > -1 ? +(v[li] - v[pi]).toFixed(1) : null;
      return {
        label,
        unit,
        none: false,
        cur: fa(v[li]),
        date: dates[li],
        prev: pi > -1 ? fa(v[pi]) : '',
        prevDate: pi > -1 ? dates[pi] : '',
        change: ch,
        cu: k === 'f' ? 'واحد' : unit,
        good: good || 'none',
        spark: k === 'w' || k === 'f' || k === 'm' ? v.filter((x) => x != null).slice(-6) : [],
      };
    });
    const w = ser('w').filter((x) => x != null),
      f = ser('f').filter((x) => x != null);
    const dW = +(w[w.length - 1] - w[0]).toFixed(1),
      dF = +(f[f.length - 1] - f[0]).toFixed(1);
    const perWeek = Math.abs(dW / 13).toFixed(1);
    return {
      brand: this.props.brand ?? 'brand',
      user: panelUser({ name: 'علی احمدی', role: 'سرمربی' }),
      counts: { athletes: '۲۴' },
      crumbs: [{ label: 'تحلیل‌ها', to: 'coach:analytics' }, a.name, 'ترکیب بدن'],
      subtitle:
        a.name +
        ' · اندازه‌گیری ' +
        freqLabel(cfg) +
        '، ' +
        DAYN[cfg.day] +
        '، در اپ ورزشکار · آخرین ' +
        dates[dates.length - 1] +
        (ext ? ' (ثبت توسط مربی)' : ' (ثبت توسط ورزشکار)'),
      exportIt: () => toast('خروجی آماده شد', 'ترکیب-بدن-' + a.name + '.csv'),
      ath,
      athOpts: Object.keys(A).map((k) => ({ value: k, label: A[k].name })),
      setAth: (v) => this.setState({ ath: v }),
      tabs: [
        { id: 'overview', label: 'نمای کلی' },
        { id: 'strength', label: 'قدرت' },
        { id: 'endurance', label: 'استقامت و سرعت' },
        { id: 'body', label: 'ترکیب بدن' },
        { id: 'recovery', label: 'ریکاوری' },
        { id: 'records', label: 'رکوردها' },
      ],
      goTab: (id) => {
        const m = { overview: 'coach:analytics', strength: 'coach:strength', endurance: 'coach:endurance', recovery: 'coach:recovery-analytics', records: 'coach:records' };
        if (m[id]) go(m[id]);
      },
      schedTitle: 'اندازه‌گیری ' + freqLabel(cfg) + ' · ' + DAYN[cfg.day] + (cfg.freq === 'm1' ? ' اول هر ماه' : ''),
      schedSub:
        'اندازه‌گیری بعدی: ' +
        nextLabel +
        ' · ' +
        fa(cfg.req.length) +
        ' شاخص · ' +
        (cfg.remind === 'off' ? 'بدون یادآوری' : 'یادآوری ' + { eve: 'شب قبل', morning: 'صبح همان روز', both: 'شب قبل و صبح همان روز' }[cfg.remind]),
      dueLabel: ext ? 'انجام شد' : daysAhead <= 3 ? fa(daysAhead) + ' روز مانده' : 'برنامه‌ریزی‌شده',
      dueTone: ext ? 'success' : daysAhead <= 3 ? 'warning' : 'neutral',
      schedOpen: sOpen,
      schedDesc: 'برای ' + a.name + '. ورزشکار در روز تعیین‌شده یادآوری می‌گیرد و خودش اندازه‌ها را ثبت می‌کند.',
      openSched: () => this.setState({ sOpen: true, sDraft: { ...cfg } }),
      closeSched: () => this.setState({ sOpen: false, sDraft: null }),
      saveSched: () => {
        this.setState({ sched: { ...sched, [ath]: sd }, sOpen: false, sDraft: null });
        toast('زمان‌بندی ذخیره شد', a.name + ' · ' + freqLabel(sd) + '، ' + DAYN[sd.day]);
      },
      sFreq: sd.freq,
      freqOpts: Object.keys(FREQ).map((k) => ({
        value: k,
        label: FREQ[k][0],
        description: k === 'custom' ? 'تعداد هفته را خودتان تعیین کنید' : k === 'm1' ? 'روز انتخاب‌شده در هفته اول هر ماه' : undefined,
      })),
      setFreq: (v) => setSD({ freq: v }),
      isCustom: sd.freq === 'custom',
      nLabel: 'هر ' + fa(sd.n) + ' هفته',
      nDec: () => setSD({ n: Math.max(2, sd.n - 1) }),
      nInc: () => setSD({ n: Math.min(12, sd.n + 1) }),
      dayLabel: sd.freq === 'm1' ? 'روز (هفته اول ماه)' : 'روز اندازه‌گیری',
      sDay: sd.day,
      dayOpts: Object.keys(DAYN).map((k) => ({ value: k, label: DAYN[k] })),
      setDay: (v) => setSD({ day: v }),
      sRemind: sd.remind,
      remindOpts: [
        { value: 'eve', label: 'شب قبل' },
        { value: 'morning', label: 'صبح همان روز' },
        { value: 'both', label: 'هر دو' },
        { value: 'off', label: 'بدون یادآوری' },
      ],
      setRemind: (v) => setSD({ remind: v }),
      reqChips: Object.keys(FL).map((k) => ({
        label: FL[k],
        on: sd.req.includes(k),
        toggle: () => setSD({ req: sd.req.includes(k) ? sd.req.filter((x) => x !== k) : [...sd.req, k] }),
      })),
      reqNote: sd.req.length ? fa(sd.req.length) + ' شاخص اجباری · بقیه برای ورزشکار اختیاری است' : 'همه شاخص‌ها اختیاری است',
      stats,
      n200: 200,
      n170: 170,
      n560: 560,
      dates,
      wSeries: [{ name: 'وزن', values: ser('w') }],
      wTarget: { value: a.goal, label: 'هدف ' + fa(a.goal) + ' kg' },
      wSummary:
        dW === 0
          ? 'وزن در ۳ ماه اخیر تغییری نکرده است. هدف: ' + fa(a.goal) + ' کیلوگرم.'
          : 'وزن در ۳ ماه اخیر ' +
            fa(Math.abs(dW)) +
            ' کیلوگرم ' +
            (dW > 0 ? 'افزایش' : 'کاهش') +
            ' یافته، یعنی هفته‌ای حدود ' +
            fa(perWeek) +
            ' کیلوگرم. هدف: ' +
            fa(a.goal) +
            ' کیلوگرم.',
      fSeries: [{ name: 'چربی بدن', values: ser('f'), color: 'viz-3' }],
      fSummary:
        (dF === 0 ? 'درصد چربی در ۳ ماه اخیر تغییری نکرده است.' : 'درصد چربی در ۳ ماه اخیر ' + fa(Math.abs(dF)) + ' درصد ' + (dF > 0 ? 'افزایش' : 'کاهش') + ' یافته است.') +
        (dW > 0 && dF < 0
          ? ' چون وزن بالا رفته ولی چربی کم شده، بیشتر وزن اضافه‌شده عضله است.'
          : dW < 0 && dF < 0
            ? ' همراه با کم شدن وزن؛ یعنی بیشتر کاهش وزن از چربی بوده است.'
            : ''),
      logOpen: log,
      logDesc: 'معمولاً ' + a.name + ' خودش در اپ ثبت می‌کند. این اندازه‌گیری با برچسب «ثبت توسط مربی» ذخیره می‌شود. فیلدهای خالی «ثبت نشده» می‌مانند.',
      openLog: () => this.setState({ log: true, draft: {} }),
      closeLog: () => this.setState({ log: false }),
      logFields: F.map(([k, label, unit]) => {
        const v = a.s[k],
          li = lastIdx(v);
        return { label, unit, value: draft[k] || '', ph: li > -1 ? fa(v[li]) : '', set: (val) => this.setState({ draft: { ...this.state.draft, [k]: val } }) };
      }),
      logEmpty: !Object.values(draft).some((v) => +en(v) > 0),
      saveLog: () => {
        const rec = {};
        Object.keys(draft).forEach((k) => {
          const n = +en(draft[k]);
          if (n > 0) rec[k] = n;
        });
        this.setState({ added: { ...added, [ath]: rec }, log: false });
        toast('اندازه‌گیری ثبت شد', fa(Object.keys(rec).length) + ' شاخص برای ' + a.name);
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <PanelLayout
        sampleData
        theme={v.brand}
        sidebar={<Sidebar app="coach" active="analytics" brandName="Ali Fitness" brandInitials="AF" brandSub="فضای کاری مربی" counts={v.counts} user={v.user} />}
        topBar={<TopBar breadcrumbs={v.crumbs} unread search />}
        overlays={
          <>
            {v.schedOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal title="زمان‌بندی اندازه‌گیری" description={v.schedDesc} primaryLabel="ذخیره" secondaryLabel="انصراف" onPrimary={v.saveSched} onClose={v.closeSched}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <RadioGroup label="تناوب" value={v.sFreq} options={v.freqOpts} onChange={v.setFreq} />
                      {v.isCustom ? (
                        <>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '220px' }}>
                            <span style={{ fontSize: '14px', lineHeight: '20px', fontWeight: '500' }}>هر چند هفته یک‌بار</span>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                height: '40px',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-sm)',
                                background: 'var(--surface)',
                                overflow: 'hidden',
                              }}
                            >
                              <button
                                type="button"
                                onClick={v.nDec}
                                aria-label="کاهش"
                                style={{
                                  width: '40px',
                                  height: '100%',
                                  border: '0',
                                  background: 'var(--surface-sunken)',
                                  color: 'var(--text-primary)',
                                  cursor: 'pointer',
                                  font: "600 18px/1 'Vazirmatn',sans-serif",
                                }}
                              >
                                −
                              </button>
                              <span style={{ flex: '1', textAlign: 'center', font: "600 15px/1 'Vazirmatn',sans-serif" }}>{v.nLabel}</span>
                              <button
                                type="button"
                                onClick={v.nInc}
                                aria-label="افزایش"
                                style={{
                                  width: '40px',
                                  height: '100%',
                                  border: '0',
                                  background: 'var(--surface-sunken)',
                                  color: 'var(--text-primary)',
                                  cursor: 'pointer',
                                  font: "600 18px/1 'Vazirmatn',sans-serif",
                                }}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </>
                      ) : null}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '12px' }}>
                        <Select label={v.dayLabel} value={v.sDay} options={v.dayOpts} onChange={v.setDay} />
                        <Select label="یادآوری در اپ ورزشکار" value={v.sRemind} options={v.remindOpts} onChange={v.setRemind} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span style={{ fontSize: '14px', lineHeight: '20px', fontWeight: '500' }}>شاخص‌هایی که ورزشکار باید ثبت کند</span>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {(v.reqChips || []).map((c: any, $index: number) => (
                            <Fragment key={$index}>
                              <div onClick={c?.toggle} style={{ display: 'flex', cursor: 'pointer' }}>
                                <Tag variant="filter" selected={c?.on}>
                                  {c?.label}
                                </Tag>
                              </div>
                            </Fragment>
                          ))}
                        </div>
                        <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.reqNote}</span>
                      </div>
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
            {v.logOpen ? (
              <>
                <div style={{ position: 'absolute', inset: '0' }}>
                  <Modal
                    title="ثبت اندازه‌گیری"
                    description={v.logDesc}
                    primaryLabel="ثبت"
                    primaryDisabled={v.logEmpty}
                    secondaryLabel="انصراف"
                    onPrimary={v.saveLog}
                    onClose={v.closeLog}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '12px' }}>
                      {(v.logFields || []).map((f: any, $index: number) => (
                        <Fragment key={$index}>
                          <TextField label={f?.label} value={f?.value} suffix={f?.unit} placeholder={f?.ph} optional onChange={f?.set} size="sm" />
                        </Fragment>
                      ))}
                    </div>
                  </Modal>
                </div>
              </>
            ) : null}
          </>
        }
      >
        <div style={{ flex: '1 1 auto', padding: '24px 32px 48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <PageHeader title="ترکیب بدن" subtitle={v.subtitle} back="تحلیل‌ها" backTo="coach:analytics">
            <Button variant="secondary" icon="calendar" onClick={v.openSched}>
              زمان‌بندی اندازه‌گیری
            </Button>
            <Button variant="secondary" icon="plus" onClick={v.openLog}>
              ثبت اندازه‌گیری
            </Button>
            <Button variant="secondary" icon="download" onClick={v.exportIt}>
              خروجی
            </Button>
          </PageHeader>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: '220px' }}>
              <Select value={v.ath} icon="user" options={v.athOpts} onChange={v.setAth} />
            </div>
            <div style={{ minWidth: '0', flex: '1 1 auto', overflowX: 'auto' }}>
              <Tabs variant="pill" value="body" tabs={v.tabs} onChange={v.goTab} />
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
              padding: '14px 16px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              minWidth: '0',
            }}
          >
            <span
              style={{
                width: '36px',
                height: '36px',
                flexShrink: '0',
                borderRadius: '10px',
                background: 'var(--brand-primary-subtle)',
                color: 'var(--brand-primary-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
              }}
            >
              ⏲
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: '0', flex: '1' }}>
              <span style={{ fontSize: '14px', lineHeight: '22px', fontWeight: '600' }}>{v.schedTitle}</span>
              <span style={{ fontSize: '12px', lineHeight: '18px', color: 'var(--text-muted)' }}>{v.schedSub}</span>
            </div>
            <Badge tone={v.dueTone} size="sm">
              {v.dueLabel}
            </Badge>
            <Button variant="ghost" size="sm" icon="edit" onClick={v.openSched}>
              تغییر
            </Button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: '16px', alignItems: 'stretch' }}>
            {(v.stats || []).map((s: any, $index: number) => (
              <Fragment key={$index}>
                <StatCard
                  label={s?.label}
                  current={s?.cur}
                  unit={s?.unit}
                  date={s?.date}
                  previous={s?.prev}
                  previousDate={s?.prevDate}
                  change={s?.change}
                  changeUnit={s?.cu}
                  goodDirection={s?.good}
                  spark={s?.spark}
                  sparkWidth={v.n170}
                  notRecorded={s?.none}
                />
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '16px', alignItems: 'start' }}>
            <ChartContainer title="وزن بدن" summary={v.wSummary}>
              <LineChart labels={v.dates} series={v.wSeries} unit="kg" height={v.n200} width={v.n560} target={v.wTarget} area />
            </ChartContainer>
            <ChartContainer title="درصد چربی" summary={v.fSummary}>
              <LineChart labels={v.dates} series={v.fSeries} unit="٪" height={v.n200} width={v.n560} />
            </ChartContainer>
          </div>
        </div>
      </PanelLayout>
    );
  }
}
