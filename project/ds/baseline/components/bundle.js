/* @ds-bundle: {"format":4,"namespace":"Baseline","components":[{"name":"Icon"},{"name":"BrandMark"},{"name":"Button"},{"name":"IconButton"},{"name":"Menu"},{"name":"Dropdown"},{"name":"TextField"},{"name":"Select"},{"name":"SearchField"},{"name":"Checkbox"},{"name":"Radio"},{"name":"RadioGroup"},{"name":"Switch"},{"name":"Slider"},{"name":"SegmentedControl"},{"name":"DatePicker"},{"name":"NumberStepper"},{"name":"ScaleInput"},{"name":"FileUpload"},{"name":"BrandColorField"},{"name":"Sidebar"},{"name":"TopBar"},{"name":"Breadcrumbs"},{"name":"PageHeader"},{"name":"Tabs"},{"name":"BottomNav"},{"name":"MobileHeader"},{"name":"StepIndicator"},{"name":"Card"},{"name":"Accordion"},{"name":"Tooltip"},{"name":"Modal"},{"name":"Drawer"},{"name":"Badge"},{"name":"Tag"},{"name":"Avatar"},{"name":"DescriptionList"},{"name":"ValueDisplay"},{"name":"ListRow"},{"name":"Table"},{"name":"DataTable"},{"name":"Calendar"},{"name":"MetricCard"},{"name":"StatCard"},{"name":"TrendIndicator"},{"name":"ProgressBar"},{"name":"ProgressRing"},{"name":"StatusBreakdown"},{"name":"ChartContainer"},{"name":"ChartLegend"},{"name":"LineChart"},{"name":"BarChart"},{"name":"Sparkline"},{"name":"ComparisonBar"},{"name":"Toast"},{"name":"Banner"},{"name":"EmptyState"},{"name":"LoadingState"},{"name":"Spinner"},{"name":"ErrorState"},{"name":"Skeleton"},{"name":"LockedFeature"},{"name":"SensitiveSection"},{"name":"VideoPlayer"},{"name":"ExerciseCard"},{"name":"WorkoutCard"},{"name":"ProgramCard"},{"name":"AthleteCard"},{"name":"PRCard"},{"name":"ProgramDay"},{"name":"SetRow"},{"name":"AttentionItem"},{"name":"MealCard"},{"name":"MacroSummary"}]} */
(function () {
  'use strict';
  var W = window;
  function h() { var R = W.React; return R.createElement.apply(R, arguments); }
  function useState(v) { return W.React.useState(v); }
  function useSynced(v) { var s = W.React.useState(v), prev = W.React.useRef(v); if (prev.current !== v) { prev.current = v; if (s[0] !== v) s[1](v); } return s; }
  function useUid(p) { var id = W.React.useId ? W.React.useId() : String(Math.random()); return (p || 'bl') + id.replace(/[^a-zA-Z0-9]/g, ''); }
  function cx() { var o = []; for (var i = 0; i < arguments.length; i++) if (arguments[i]) o.push(arguments[i]); return o.join(' '); }
  function bool(v) { return v === true || v === 'true' || v === ''; }
  function num(v, d) { if (v === undefined || v === null || v === '') return d; var n = Number(v); return isNaN(n) ? d : n; }
  function list(v) { if (Array.isArray(v)) return v; if (typeof v === 'string' && v.trim().charAt(0) === '[') { try { return JSON.parse(v); } catch (e) {} } return []; }
  function obj(v) { if (v && typeof v === 'object') return v; if (typeof v === 'string' && v.trim().charAt(0) === '{') { try { return JSON.parse(v); } catch (e) {} } return null; }
  function fmt(n, d) { if (typeof n !== 'number' || isNaN(n)) return n; return n.toLocaleString('fa-IR', { maximumFractionDigits: d == null ? 1 : d }); }

  /* ---------- Icons: 24px grid, 1.75 stroke. c=circle f=filled circle r=rect p=filled path ---------- */
  var I = {
    'home': 'M3 11 12 4l9 7|M5 10v10h5v-6h4v6h5V10',
    'dashboard': 'r3.5 3.5 7 8.5 1.5|r13.5 3.5 7 5 1.5|r13.5 11.5 7 9 1.5|r3.5 15 7 5.5 1.5',
    'users': 'c9 8 3.5|M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6|M16 4.6a3.5 3.5 0 0 1 0 6.8|M18 14.2c2.1.7 3.5 2.8 3.5 5.8',
    'user': 'c12 8 4|M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5',
    'dumbbell': 'M3 9.5v5|M6 6.5v11|M18 6.5v11|M21 9.5v5|M6 12h12',
    'clipboard': 'r5 4.5 14 16.5 2|M9 3h6v3H9z|M9 11h6|M9 15h4',
    'library': 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z|M5 17a3 3 0 0 1 3-3h11',
    'utensils': 'M6 3v6a2 2 0 0 0 4 0V3|M8 11v10|M18 21V3c-2.2 0-4 2.6-4 6.5 0 2.2 1.1 3.5 4 3.5',
    'moon': 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
    'progress': 'M4 4v16h16|M8 15l3.5-4 3 2.5L20 7',
    'settings': 'M4 6h9|M17 6h3|M4 12h3|M11 12h9|M4 18h11|M19 18h1|c15 6 2|c9 12 2|c17 18 2',
    'chat': 'M4 5h16v11H9l-5 4V5Z|M8 9.5h8|M8 12.5h5',
    'lock': 'r5 10.5 14 10 2|M8 10.5V7a4 4 0 0 1 8 0v3.5',
    'search': 'c11 11 6.5|M20 20l-4.3-4.3',
    'plus': 'M12 5v14|M5 12h14',
    'minus': 'M5 12h14',
    'chevron-right': 'M9 5l7 7-7 7', 'chevron-left': 'M15 5l-7 7 7 7', 'chevron-down': 'M5 9l7 7 7-7', 'chevron-up': 'M5 15l7-7 7 7',
    'check': 'M4.5 12.5l5 5L20 7',
    'x': 'M6 6l12 12|M18 6 6 18',
    'alert-triangle': 'M12 3.5 2.5 20h19L12 3.5Z|M12 10v4.5|M12 17.4v.1',
    'alert-circle': 'c12 12 9|M12 7.5V13|M12 16.4v.1',
    'info': 'c12 12 9|M12 11v5.5|M12 7.6v.1',
    'check-circle': 'c12 12 9|M8 12.5l3 3 5-6',
    'x-circle': 'c12 12 9|M9 9l6 6|M15 9l-6 6',
    'minus-circle': 'c12 12 9|M8 12h8',
    'circle': 'c12 12 8.5',
    'circle-half': 'c12 12 9|pM12 3a9 9 0 0 1 0 18Z',
    'trophy': 'M7 4h10v5a5 5 0 0 1-10 0V4Z|M7 6H4v1a3 3 0 0 0 3 3|M17 6h3v1a3 3 0 0 1-3 3|M12 14v3.5|M8.5 21h7|M9.5 17.5h5V21h-5z',
    'calendar': 'r3.5 5 17 15.5 2|M3.5 10h17|M8 3v4|M16 3v4',
    'clock': 'c12 12 9|M12 7v5l3 2',
    'history': 'M3.5 12a8.5 8.5 0 1 0 2.5-6|M3.5 4v4h4|M12 8v4.5l3 2',
    'heart': 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
    'activity': 'M3 12h4l2.5-6 5 12 2.5-6H21',
    'flame': 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4.5-9.5-1 2.3-2.2 3.4-3.5 3.9C9.5 8 9 6.5 9.5 5 7 7 6 9.8 6 12.5V15a6 6 0 0 0 6 6Z',
    'ruler': 'M3 17 17 3l4 4L7 21l-4-4Z|M7 13l2 2|M10 10l2 2|M13 7l2 2',
    'scale': 'r4 4 16 16 3|M8.5 9.5a5 5 0 0 1 7 0|M12 9.5l1.5-2',
    'droplet': 'M12 3.5s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z',
    'bed': 'M3 19V6|M3 15h18v4|M21 15v-3a3 3 0 0 0-3-3h-7v6|c7 12 1.6',
    'zap': 'M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z',
    'gauge': 'M4 17a8 8 0 1 1 16 0|M12 17l4-5.5',
    'filter': 'M4 5h16l-6 7.5V19l-4 2v-8.5L4 5Z',
    'more': 'f6 12 1.4|f12 12 1.4|f18 12 1.4',
    'more-vertical': 'f12 6 1.4|f12 12 1.4|f12 18 1.4',
    'grip': 'f9 6 1.3|f15 6 1.3|f9 12 1.3|f15 12 1.3|f9 18 1.3|f15 18 1.3',
    'copy': 'r8 8 12 12 2|M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8',
    'trash': 'M4 7h16|M10 11v6|M14 11v6|M6 7l1 13h10l1-13|M9 7V4h6v3',
    'edit': 'M4 20h4L19 9l-4-4L4 16v4Z|M13.5 6.5l4 4',
    'eye': 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z|c12 12 3',
    'eye-off': 'M3 3l18 18|M10.6 6.1c.5-.1.9-.1 1.4-.1 6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.6|M6.6 6.6C3.9 8.3 2.5 12 2.5 12S6 18.5 12 18.5c1.8 0 3.3-.5 4.6-1.2',
    'upload': 'M12 16V4|M7 9l5-5 5 5|M4 16v4h16v-4',
    'download': 'M12 4v12|M7 11l5 5 5-5|M4 20h16',
    'image': 'r3.5 4.5 17 15 2|c9 10 1.8|M20.5 16l-5-5-9 8.5',
    'video': 'r3 6 13 12 2|M16 10.5l5-3v9l-5-3',
    'play': 'pM8 5.5v13l10.5-6.5L8 5.5Z',
    'pause': 'M8.5 5.5v13|M15.5 5.5v13',
    'maximize': 'M4 9V4h5|M20 9V4h-5|M4 15v5h5|M20 15v5h-5',
    'trend-up': 'M3 17l6-6 4 4 8-8|M15 7h6v6',
    'trend-down': 'M3 7l6 6 4-4 8 8|M15 17h6v-6',
    'arrow-right': 'M5 12h14|M13 6l6 6-6 6', 'arrow-left': 'M19 12H5|M11 6l-6 6 6 6',
    'arrow-up': 'M12 19V5|M6 11l6-6 6 6', 'arrow-down': 'M12 5v14|M6 13l6 6 6-6',
    'arrow-up-right': 'M7 17 17 7|M8 7h9v9', 'arrow-down-right': 'M7 7l10 10|M17 8v9H8',
    'shield': 'M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3Z|M8.8 12l2.3 2.3 4.2-4.6',
    'log-out': 'M14 4h5v16h-5|M10 8l-4 4 4 4|M6 12h10',
    'bell': 'M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z|M10 20.5a2 2 0 0 0 4 0',
    'external': 'M14 4h6v6|M20 4l-9 9|M18 14v6H4V6h6',
    'refresh': 'M20 12a8 8 0 1 1-2.3-5.6|M20 4v5h-5',
    'building': 'M4 21V5l8-2v18|M12 7h8v14|M3 21h18|M7.5 8h1|M7.5 12h1|M7.5 16h1|M15.5 11h1|M15.5 15h1',
    'palette': 'M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.8 0-1.2-1-1.6-1-2.7 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3Z|f7.5 11 1.2|f10 7 1.2|f14.5 7 1.2',
    'key': 'c8 15 4|M11 12l9-9|M16 7l3 3',
    'layers': 'M12 3 3 8l9 5 9-5-9-5Z|M3 13l9 5 9-5',
    'git-branch': 'c6 5 2|c6 19 2|c18 7 2|M6 7v10|M18 9v1a4 4 0 0 1-4 4H9a3 3 0 0 0-3 3',
    'link': 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1|M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    'stopwatch': 'c12 13 8|M12 9v4l2.5 1.5|M9.5 2.5h5|M18.5 6.5 20 5',
    'route': 'c6 18 2.5|c18 6 2.5|M8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5',
    'file-text': 'M6 3h8l5 5v13H6V3Z|M14 3v5h5|M9 13h7|M9 17h5',
    'list': 'M9 6h11|M9 12h11|M9 18h11|f4.5 6 1.2|f4.5 12 1.2|f4.5 18 1.2',
    'grid': 'r4 4 7 7 1.5|r13 4 7 7 1.5|r4 13 7 7 1.5|r13 13 7 7 1.5',
    'sort': 'M8 5v14|M5 16l3 3 3-3|M16 19V5|M13 8l3-3 3 3',
    'send': 'M21 3 10 14|M21 3l-7 18-4-7-7-4 18-7Z',
    'target': 'c12 12 9|c12 12 5|f12 12 1.2',
    'mail': 'r3 5 18 14 2|M3.5 6.5l8.5 6 8.5-6',
    'undo': 'M9 14 4 9l5-5|M4 9h10a6 6 0 0 1 0 12h-3',
    'wifi-off': 'M3 3l18 18|M8.5 16.5a5 5 0 0 1 6.2-.6|M5 12.6a10 10 0 0 1 4.2-2.4|M15.8 10.4a10 10 0 0 1 3.2 2.2|M2 8.8a15 15 0 0 1 4.4-2.7|M10.3 5.1A15 15 0 0 1 22 8.8|f12 20 1.1',
    'save': 'M5 4h11l3 3v13H5V4Z|M8 4v5h7V4|M8 20v-6h8v6',
    'help': 'c12 12 9|M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6|M12 17v.1',
    'sparkline': 'M3 16l4-5 4 3 4-7 6 5'
  };
  function Icon(p) {
    var size = num(p.size, 20), d = I[p.name] || I.circle;
    var kids = d.split('|').map(function (s, i) {
      var t = s.charAt(0), a = s.slice(1).trim().split(/[\s,]+/).map(Number);
      if (t === 'c') return h('circle', { key: i, cx: a[0], cy: a[1], r: a[2] });
      if (t === 'f') return h('circle', { key: i, cx: a[0], cy: a[1], r: a[2], fill: 'currentColor', stroke: 'none' });
      if (t === 'r') return h('rect', { key: i, x: a[0], y: a[1], width: a[2], height: a[3], rx: a[4] || 0 });
      if (t === 'p') return h('path', { key: i, d: s.slice(1), fill: 'currentColor' });
      return h('path', { key: i, d: s });
    });
    return h('svg', { className: cx('bl-icon', p.className), width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: num(p.stroke, 1.75), strokeLinecap: 'round', strokeLinejoin: 'round', role: p.label ? 'img' : undefined, 'aria-label': p.label || undefined, 'aria-hidden': p.label ? undefined : 'true', focusable: 'false', style: p.color ? { color: 'var(--' + p.color + ')' } : undefined }, kids);
  }
  var ICON_NAMES = Object.keys(I);

  var STATUS = {
    'completed': { tone: 'success', icon: 'check-circle', label: 'انجام‌شده' },
    'partial': { tone: 'warning', icon: 'circle-half', label: 'ناقص' },
    'missed': { tone: 'error', icon: 'x-circle', label: 'ازدست‌رفته' },
    'planned': { tone: 'neutral', icon: 'circle', label: 'برنامه‌ریزی‌شده' },
    'not-started': { tone: 'neutral', icon: 'circle', label: 'شروع‌نشده' },
    'in-progress': { tone: 'brand', icon: 'circle-half', label: 'در حال انجام' },
    'rest': { tone: 'neutral', icon: 'moon', label: 'روز استراحت' },
    'active': { tone: 'success', icon: 'check-circle', label: 'فعال' },
    'inactive': { tone: 'neutral', icon: 'minus-circle', label: 'غیرفعال' },
    'paused': { tone: 'warning', icon: 'pause', label: 'متوقف' },
    'invited': { tone: 'info', icon: 'mail', label: 'دعوت‌شده' },
    'draft': { tone: 'neutral', icon: 'edit', label: 'پیش‌نویس' },
    'pr': { tone: 'record', icon: 'trophy', label: 'رکورد شخصی' }
  };

  function Spinner(p) { return h('span', { className: cx('bl-spinner', p.size === 'sm' && 'bl-spinner-sm', p.size === 'lg' && 'bl-spinner-lg'), role: p.label ? 'status' : undefined, 'aria-label': p.label || undefined }); }

  /* ---------- Actions ---------- */
  function Button(p) {
    var v = p.variant || 'primary', s = p.size || 'md', loading = bool(p.loading), dis = bool(p.disabled);
    var label = p.children != null ? p.children : p.label, is = s === 'sm' ? 16 : s === 'lg' ? 20 : 18;
    return h('button', { type: p.type || 'button', className: cx('bl-btn', 'bl-btn-' + v, 'bl-btn-' + s, bool(p.fullWidth) && 'bl-btn-block', p.demoState && 'is-' + p.demoState, loading && 'is-loading', p.className), disabled: dis || undefined, 'aria-busy': loading || undefined, 'aria-haspopup': p.ariaHaspopup, 'aria-expanded': p.ariaExpanded, onClick: p.to ? function (e) { if (p.onClick) p.onClick(e); window.blGo && window.blGo(p.to); } : p.onClick, style: p.style },
      loading ? h(Spinner, { size: 'sm' }) : (p.icon ? h(Icon, { name: p.icon, size: is }) : null),
      label != null ? h('span', { className: 'bl-btn-label' }, label) : null,
      p.iconRight && !loading ? h(Icon, { name: p.iconRight, size: is }) : null);
  }
  function IconButton(p) {
    var s = p.size || 'md';
    return h('button', { type: 'button', className: cx('bl-iconbtn', 'bl-iconbtn-' + (p.variant || 'ghost'), 'bl-iconbtn-' + s, p.demoState && 'is-' + p.demoState, p.className), 'aria-label': p.label, title: p.label, disabled: bool(p.disabled) || undefined, onClick: p.onClick },
      h(Icon, { name: p.icon, size: s === 'sm' ? 16 : s === 'lg' ? 22 : 18 }), bool(p.badge) ? h('span', { className: 'bl-iconbtn-dot', 'aria-hidden': 'true' }) : null);
  }
  function Menu(p) {
    return h('div', { className: 'bl-menu', role: 'menu', 'aria-label': p.label, style: p.style }, list(p.items).map(function (it, i) {
      if (it.divider) return h('div', { key: i, className: 'bl-menu-sep', role: 'separator' });
      if (it.section) return h('div', { key: i, className: 'bl-menu-section' }, it.section);
      var chk = it.checked !== undefined;
      return h('button', { key: i, type: 'button', role: chk ? 'menuitemcheckbox' : 'menuitem', 'aria-checked': chk ? !!it.checked : undefined, className: cx('bl-menu-item', it.destructive && 'is-destructive', it.active && 'is-active'), disabled: it.disabled || undefined, onClick: function (e) { if (it.onClick) it.onClick(e); if (p.onSelect) p.onSelect(it, i); } },
        it.icon ? h(Icon, { name: it.icon, size: 16 }) : (chk ? h('span', { className: 'bl-menu-check' }, it.checked ? h(Icon, { name: 'check', size: 16 }) : null) : null),
        h('span', { className: 'bl-menu-label' }, it.label, it.description ? h('span', { className: 'bl-menu-desc' }, it.description) : null),
        it.shortcut ? h('kbd', { className: 'bl-kbd' }, it.shortcut) : null,
        it.badge ? h('span', { className: 'bl-menu-badge' }, it.badge) : null);
    }));
  }
  function RowActions(p) {
    var st = useState(null), pos = st[0], ref = React.useRef(null);
    React.useEffect(function () {
      if (!pos) return;
      function close(e) { if (ref.current && ref.current.contains(e.target)) return; st[1](null); }
      function esc(e) { if (e.key === 'Escape') st[1](null); }
      document.addEventListener('mousedown', close); document.addEventListener('keydown', esc); window.addEventListener('scroll', function () { st[1](null); }, { once: true, capture: true });
      return function () { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
    }, [pos]);
    var items = p.items || [];
    return h('span', { ref: ref, style: { display: 'inline-flex' }, onClick: function (e) { e.stopPropagation(); } },
      h(IconButton, { icon: 'more', label: 'اقدامات', size: 'sm', onClick: function (e) { if (pos) return st[1](null); var b = e.currentTarget.getBoundingClientRect(); st[1]({ top: b.bottom + 4, left: b.left }); } }),
      pos && items.length ? h(Menu, { items: items, label: 'اقدامات', onSelect: function () { st[1](null); }, style: { position: 'fixed', top: pos.top, left: pos.left, right: 'auto', minWidth: 180 } }) : null);
  }
  function Dropdown(p) {
    var st = useState(bool(p.open)), open = st[0];
    return h('div', { className: 'bl-dropdown' },
      h(Button, { variant: p.variant || 'secondary', size: p.size, icon: p.icon, iconRight: 'chevron-down', ariaHaspopup: 'menu', ariaExpanded: open, onClick: function () { st[1](!open); } }, p.label),
      open ? h(Menu, { items: p.items, label: p.label, onSelect: function () { st[1](false); }, style: p.align === 'end' ? { right: 0 } : { left: 0 } }) : null);
  }

  /* ---------- Forms ---------- */
  function Field(p, control, id) {
    return h('div', { className: cx('bl-field', p.className), style: p.style },
      p.label ? h('label', { className: 'bl-label', htmlFor: id }, p.label,
        bool(p.required) ? h('span', { className: 'bl-req', 'aria-hidden': 'true' }, ' *') : null,
        bool(p.optional) ? h('span', { className: 'bl-opt' }, 'اختیاری') : null) : null,
      control,
      p.error ? h('div', { className: 'bl-field-msg bl-field-error', id: id + '-msg' }, h(Icon, { name: 'alert-circle', size: 14, stroke: 2 }), p.error)
        : p.hint ? h('div', { className: 'bl-field-msg', id: id + '-msg' }, p.hint) : null);
  }
  function TextField(p) {
    var id = useUid('tf'), err = !!p.error, dis = bool(p.disabled), ro = bool(p.readOnly), ml = bool(p.multiline), isPw = p.type === 'password' && !ml, rv = useState(false), shown = rv[0];
    var common = { id: id, dir: p.dir, style: p.dir === 'ltr' ? { textAlign: 'right' } : undefined, className: 'bl-input-el', placeholder: p.placeholder, defaultValue: p.value, onChange: p.onChange ? function (e) { p.onChange(e.target.value); } : undefined, disabled: dis || undefined, readOnly: ro || undefined, 'aria-invalid': err || undefined, 'aria-required': bool(p.required) || undefined, 'aria-describedby': (p.error || p.hint) ? id + '-msg' : undefined };
    var el = ml ? h('textarea', Object.assign({ rows: num(p.rows, 3) }, common)) : h('input', Object.assign({ type: isPw ? (shown ? 'text' : 'password') : (p.type || 'text'), inputMode: p.inputMode }, common));
    var box = h('div', { className: cx('bl-input', ml && 'bl-input-ml', p.size === 'lg' && 'bl-input-lg', err && 'is-error', dis && 'is-disabled', ro && 'is-readonly', p.demoState && 'is-' + p.demoState) },
      p.icon ? h(Icon, { name: p.icon, size: 18, className: 'bl-input-icon' }) : null,
      p.prefix ? h('span', { className: 'bl-affix' }, p.prefix) : null, el,
      p.suffix ? h('span', { className: 'bl-affix' }, p.suffix) : null,
      ro ? h(Icon, { name: 'lock', size: 14, className: 'bl-input-icon', label: 'فقط خواندنی' }) : null,
      isPw ? h('button', { type: 'button', className: 'bl-pw-toggle', 'aria-label': shown ? 'پنهان کردن رمز' : 'نمایش رمز', title: shown ? 'پنهان کردن رمز' : 'نمایش رمز', 'aria-pressed': shown, disabled: dis || undefined, onClick: function () { rv[1](!shown); } }, h(Icon, { name: shown ? 'eye-off' : 'eye', size: 18 })) : null);
    return Field(p, box, id);
  }
  function Select(p) {
    var id = useUid('sel'), opts = list(p.options).map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
    var vs = useSynced(p.value), os = useState(bool(p.open)); var cur = opts.filter(function (o) { return o.value === vs[0]; })[0], open = os[0], dis = bool(p.disabled), err = !!p.error;
    var box = h('div', { className: 'bl-select-wrap' },
      h('button', { id: id, type: 'button', className: cx('bl-input', 'bl-select', p.size === 'lg' && 'bl-input-lg', err && 'is-error', dis && 'is-disabled', (open || p.demoState === 'focus') && 'is-focus', p.demoState === 'hover' && 'is-hover'), 'aria-haspopup': 'listbox', 'aria-expanded': open, disabled: dis || undefined, 'aria-invalid': err || undefined, onClick: function () { os[1](!open); }, onBlur: function () { setTimeout(function () { os[1](false); }, 120); } },
        p.icon ? h(Icon, { name: p.icon, size: 18, className: 'bl-input-icon' }) : null,
        h('span', { className: cx('bl-select-val', !cur && 'is-placeholder') }, cur ? cur.label : (p.placeholder || 'انتخاب…')),
        h(Icon, { name: 'chevron-down', size: 18, className: 'bl-input-icon' })),
      open ? h('div', { className: 'bl-menu bl-select-menu', role: 'listbox' }, opts.map(function (o) {
        var on = cur && o.value === cur.value;
        return h('div', { key: o.value, role: 'option', 'aria-selected': !!on, 'aria-disabled': o.disabled || undefined, className: cx('bl-menu-item', on && 'is-active', o.disabled && 'is-disabled'), onMouseDown: function (e) { e.preventDefault(); if (o.disabled) return; vs[1](o.value); os[1](false); if (p.onChange) p.onChange(o.value); } },
          h('span', { className: 'bl-menu-check' }, on ? h(Icon, { name: 'check', size: 16 }) : null), h('span', { className: 'bl-menu-label' }, o.label, o.description ? h('span', { className: 'bl-menu-desc' }, o.description) : null));
      })) : null);
    return Field(p, box, id);
  }
  function SearchField(p) {
    return h('div', { className: cx('bl-input', 'bl-search', p.size === 'sm' && 'bl-input-sm', p.demoState && 'is-' + p.demoState), role: 'search' },
      h(Icon, { name: 'search', size: 18, className: 'bl-input-icon' }),
      h('input', { type: 'search', className: 'bl-input-el', placeholder: p.placeholder || 'جستجو', defaultValue: p.value, onChange: p.onChange ? function (e) { p.onChange(e.target.value); } : undefined, 'aria-label': p.label || p.placeholder || 'جستجو' }),
      p.value ? h('button', { type: 'button', className: 'bl-search-clear', 'aria-label': 'پاک کردن جستجو' }, h(Icon, { name: 'x', size: 14 })) : (p.shortcut ? h('kbd', { className: 'bl-kbd' }, p.shortcut) : null));
  }
  function Checkbox(p) {
    var st = useSynced(bool(p.checked)), on = st[0], ind = bool(p.indeterminate), dis = bool(p.disabled);
    return h('label', { className: cx('bl-check', dis && 'is-disabled', p.demoState && 'is-' + p.demoState, !!p.error && 'is-error') },
      h('input', { type: 'checkbox', className: 'bl-sr', checked: on, disabled: dis || undefined, 'aria-label': p.label ? undefined : p.ariaLabel, 'aria-checked': ind ? 'mixed' : undefined, onChange: function () { st[1](!on); if (p.onChange) p.onChange(!on); } }),
      h('span', { className: cx('bl-check-box', (on || ind) && 'is-on'), 'aria-hidden': 'true' }, ind ? h(Icon, { name: 'minus', size: 14, stroke: 2.5 }) : on ? h(Icon, { name: 'check', size: 14, stroke: 2.5 }) : null),
      (p.label || p.description) ? h('span', { className: 'bl-check-text' }, h('span', { className: 'bl-check-label' }, p.label), p.description ? h('span', { className: 'bl-check-desc' }, p.description) : null) : null);
  }
  function Radio(p) {
    var dis = bool(p.disabled);
    return h('label', { className: cx('bl-check', 'bl-radio', dis && 'is-disabled', p.demoState && 'is-' + p.demoState) },
      h('input', { type: 'radio', className: 'bl-sr', name: p.name, checked: bool(p.checked), onChange: function () { if (p.onChange) p.onChange(p.value); }, disabled: dis || undefined, value: p.value }),
      h('span', { className: cx('bl-radio-dot', bool(p.checked) && 'is-on'), 'aria-hidden': 'true' }),
      h('span', { className: 'bl-check-text' }, h('span', { className: 'bl-check-label' }, p.label), p.description ? h('span', { className: 'bl-check-desc' }, p.description) : null));
  }
  function RadioGroup(p) {
    var name = useUid('rg'), opts = list(p.options), rs = useSynced(p.value);
    return h('fieldset', { className: cx('bl-fieldset', p.direction === 'row' && 'is-row') }, p.label ? h('legend', { className: 'bl-label' }, p.label) : null,
      h('div', { className: 'bl-fieldset-opts' }, opts.map(function (o) { return h(Radio, { key: o.value, name: name, value: o.value, label: o.label, description: o.description, checked: o.value === rs[0], disabled: o.disabled, onChange: function (v) { rs[1](v); if (p.onChange) p.onChange(v); } }); })));
  }
  function Switch(p) {
    var st = useSynced(bool(p.checked)), on = st[0], dis = bool(p.disabled), id = useUid('sw');
    return h('div', { className: cx('bl-switch-row', dis && 'is-disabled') },
      (p.label || p.description) ? h('label', { className: 'bl-check-text bl-grow', htmlFor: id }, h('span', { className: 'bl-check-label' }, p.label), p.description ? h('span', { className: 'bl-check-desc' }, p.description) : null) : null,
      h('button', { id: id, type: 'button', role: 'switch', 'aria-checked': on, 'aria-label': p.label ? undefined : p.ariaLabel, disabled: dis || undefined, className: cx('bl-switch', on && 'is-on', p.demoState && 'is-' + p.demoState), onClick: function () { st[1](!on); if (p.onChange) p.onChange(!on); } }, h('span', { className: 'bl-switch-thumb' }, on ? h(Icon, { name: 'check', size: 12, stroke: 2.5 }) : null)));
  }
  function Slider(p) {
    var min = num(p.min, 0), max = num(p.max, 10), step = num(p.step, 1), st = useSynced(num(p.value, min)), v = st[0], id = useUid('sl'), pct = (v - min) / (max - min) * 100, dis = bool(p.disabled);
    return h('div', { className: cx('bl-slider', dis && 'is-disabled') },
      h('div', { className: 'bl-slider-head' }, h('label', { className: 'bl-label', htmlFor: id }, p.label), h('span', { className: 'bl-slider-val' }, fmt(v, 2), p.unit ? h('span', { className: 'bl-muted' }, ' ' + p.unit) : null)),
      h('div', { className: 'bl-slider-wrap', dir: 'ltr' },
        h('div', { className: 'bl-slider-track' }, h('div', { className: 'bl-slider-fill', style: { width: pct + '%' } })),
        h('div', { className: cx('bl-slider-thumb', p.demoState && 'is-' + p.demoState), style: { left: pct + '%' } }),
        h('input', { id: id, type: 'range', className: 'bl-slider-input', min: min, max: max, step: step, value: v, disabled: dis || undefined, 'aria-valuetext': fmt(v, 2) + (p.unit ? ' ' + p.unit : ''), onChange: function (e) { st[1](Number(e.target.value)); if (p.onChange) p.onChange(Number(e.target.value)); } })),
      (p.lowLabel || p.highLabel) ? h('div', { className: 'bl-slider-anchors', dir: 'ltr' }, h('span', null, p.lowLabel), h('span', null, p.highLabel)) : null);
  }
  function SegmentedControl(p) {
    var opts = list(p.options).map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
    var st = useSynced(p.value !== undefined ? p.value : (opts[0] && opts[0].value)), cur = st[0];
    return h('div', { className: cx('bl-seg', 'bl-seg-' + (p.size || 'md'), bool(p.fullWidth) && 'bl-seg-block', bool(p.disabled) && 'is-disabled'), role: 'radiogroup', 'aria-label': p.label },
      opts.map(function (o) {
        var on = o.value === cur;
        return h('button', { key: o.value, type: 'button', role: 'radio', 'aria-checked': on, className: cx('bl-seg-opt', on && 'is-on'), disabled: (bool(p.disabled) || o.disabled) || undefined, onClick: function () { st[1](o.value); if (p.onChange) p.onChange(o.value); } }, o.icon ? h(Icon, { name: o.icon, size: 16 }) : null, o.label);
      }));
  }
  function NumberStepper(p) {
    var step = num(p.step, 1), st0 = useSynced(num(p.value, 0)), v = st0[0], id = useUid('ns'), mn = num(p.min, 0), mx = p.max != null ? num(p.max) : Infinity;
    var st = [v, function (n) { n = Math.min(mx, Math.max(mn, n)); st0[1](n); if (p.onChange) p.onChange(n); }];
    return h('div', { className: cx('bl-stepper', p.size === 'md' && 'bl-stepper-md') },
      p.label ? h('label', { className: 'bl-label', htmlFor: id }, p.label) : null,
      h('div', { className: 'bl-stepper-row' },
        h('button', { type: 'button', className: 'bl-stepper-btn', 'aria-label': 'کاهش ' + step, onClick: function () { st[1](+(v - step).toFixed(2)); } }, h(Icon, { name: 'minus', size: 22, stroke: 2 })),
        h('div', { className: 'bl-stepper-val' }, h('input', { id: id, className: 'bl-stepper-input', inputMode: 'decimal', value: String(v), onChange: function (e) { var n = Number(e.target.value); if (!isNaN(n)) st[1](n); } }), p.unit ? h('span', { className: 'bl-stepper-unit' }, p.unit) : null),
        h('button', { type: 'button', className: 'bl-stepper-btn', 'aria-label': 'افزایش ' + step, onClick: function () { st[1](+(v + step).toFixed(2)); } }, h(Icon, { name: 'plus', size: 22, stroke: 2 }))),
      p.hint ? h('div', { className: 'bl-field-msg' }, p.hint) : null);
  }
  function ScaleInput(p) {
    var min = num(p.min, 1), max = num(p.max, 10), st = useState(p.value == null || p.value === '' ? null : num(p.value)), v = st[0], id = useUid('sc'), opts = [];
    for (var i = min; i <= max; i++) opts.push(i);
    return h('div', { className: cx('bl-scale', p.size === 'sm' && 'bl-scale-sm') },
      h('div', { className: 'bl-scale-head' }, h('span', { className: 'bl-label', id: id }, p.icon ? h(Icon, { name: p.icon, size: 16 }) : null, p.label),
        h('span', { className: cx('bl-scale-val', v == null && 'is-nr') }, v == null ? 'ثبت نشده' : [String(v), h('span', { key: 'm', className: 'bl-muted' }, ' / ' + max)])),
      h('div', { className: 'bl-scale-opts', role: 'radiogroup', 'aria-labelledby': id }, opts.map(function (o) {
        return h('button', { key: o, type: 'button', role: 'radio', 'aria-checked': o === v, className: cx('bl-scale-opt', o === v && 'is-on'), onClick: function () { var nv = o === v ? null : o; st[1](nv); if (p.onChange) p.onChange(nv); } }, o);
      })),
      h('div', { className: 'bl-scale-anchors' }, h('span', null, p.lowLabel || 'Low'), h('span', null, p.highLabel || 'High')));
  }
  function FileUpload(p) {
    var st = p.state || 'idle';
    return h('div', { className: 'bl-field' }, p.label ? h('span', { className: 'bl-label' }, p.label, bool(p.optional) ? h('span', { className: 'bl-opt' }, 'اختیاری') : null) : null,
      st === 'done' ? h('div', { className: 'bl-upload-file' },
        h('div', { className: 'bl-upload-thumb' }, (p.previewInitials || p.previewSrc) ? h(BrandMark, { initials: p.previewInitials, src: p.previewSrc, variant: 'mark', size: 'md' }) : h(Icon, { name: 'image', size: 18 })),
        h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-upload-name' }, p.fileName), h('div', { className: 'bl-muted bl-small' }, p.fileMeta)),
        h(Button, { variant: 'ghost', size: 'sm', onClick: p.onReplace }, 'جایگزینی'), h(IconButton, { icon: 'trash', label: 'حذف فایل', size: 'sm', onClick: p.onRemove }))
      : h('div', { className: cx('bl-upload', st === 'error' && 'is-error', st === 'drag' && 'is-drag') },
        h(Icon, { name: 'upload', size: 22 }),
        h('div', { className: 'bl-upload-t' }, (p.title || 'فایل را اینجا رها کنید یا') + ' ', h('button', { type: 'button', className: 'bl-link-btn', onClick: p.onBrowse }, 'انتخاب فایل')),
        p.hint ? h('div', { className: 'bl-muted bl-small' }, p.hint) : null,
        st === 'uploading' ? h('div', { style: { width: '100%' } }, h(ProgressBar, { value: num(p.progress, 40), label: 'در حال بارگذاری', size: 'sm' })) : null),
      p.error ? h('div', { className: 'bl-field-msg bl-field-error' }, h(Icon, { name: 'alert-circle', size: 14, stroke: 2 }), p.error) : null);
  }
  function BrandColorField(p) {
    var checks = list(p.checks), hex = (p.value || '').replace('#', '').toUpperCase(), hs = useState(hex), cur = hs[0], valid = /^[0-9A-F]{6}$/.test(cur);
    return h('div', { className: 'bl-field bl-colorfield' }, h('span', { className: 'bl-label' }, p.label),
      h('div', { className: 'bl-colorfield-row' }, h('span', { className: 'bl-swatch', style: { background: valid ? '#' + cur : p.value }, 'aria-hidden': 'true' }),
        h('div', { className: 'bl-input bl-grow' }, h('span', { className: 'bl-affix' }, '#'), h('input', { className: 'bl-input-el bl-mono', value: cur, maxLength: 6, onChange: function (e) { var v = e.target.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase().slice(0, 6); hs[1](v); if (p.onChange && /^[0-9A-F]{6}$/.test(v)) p.onChange('#' + v); }, 'aria-label': p.label + ', hex value' }))),
      checks.length ? h('ul', { className: 'bl-checks' }, checks.map(function (c, i) {
        var s = c.status || 'pass';
        return h('li', { key: i, className: 'bl-checkline is-' + s }, h(Icon, { name: s === 'fail' ? 'x-circle' : s === 'fixed' ? 'refresh' : 'check-circle', size: 16, stroke: 2 }),
          h('span', { className: 'bl-grow' }, c.label), c.ratio ? h('span', { className: 'bl-mono bl-checkline-r' }, c.ratio) : null,
          h('span', { className: 'bl-checkline-s' }, s === 'fail' ? 'رد AA' : s === 'fixed' ? 'تنظیم خودکار' : 'قبول AA'));
      })) : null,
      p.hint ? h('div', { className: 'bl-field-msg' }, p.hint) : null);
  }
  function DatePicker(p) {
    var id = useUid('dp');
    var box = h('div', { className: 'bl-select-wrap' },
      h('button', { id: id, type: 'button', className: cx('bl-input', 'bl-select', bool(p.open) && 'is-focus', !!p.error && 'is-error', bool(p.disabled) && 'is-disabled'), 'aria-haspopup': 'dialog', 'aria-expanded': bool(p.open), disabled: bool(p.disabled) || undefined },
        h(Icon, { name: 'calendar', size: 18, className: 'bl-input-icon' }), h('span', { className: cx('bl-select-val', !p.value && 'is-placeholder') }, p.value || p.placeholder || 'انتخاب تاریخ')),
      bool(p.open) ? h('div', { className: 'bl-popover', role: 'dialog', 'aria-label': 'انتخاب تاریخ' }, h(Calendar, { month: p.month, startOffset: p.startOffset, daysInMonth: p.daysInMonth, today: p.today, selected: p.selected, size: 'sm' })) : null);
    return Field(p, box, id);
  }

  /* ---------- Identity ---------- */
  function BrandMark(p) {
    var s = p.size || 'md';
    return h('div', { className: cx('bl-brand', 'bl-brand-' + s) },
      h('span', { className: 'bl-brand-tile', 'aria-hidden': p.variant === 'mark' ? undefined : 'true', role: p.variant === 'mark' ? 'img' : undefined, 'aria-label': p.variant === 'mark' ? (p.name || 'Logo') : undefined, style: p.src ? { background: 'var(--surface)', overflow: 'hidden', padding: 0 } : undefined }, p.src ? h('img', { src: p.src, alt: '', style: { width: '100%', height: '100%', objectFit: 'contain', display: 'block' } }) : h('span', null, p.initials || 'B'), p.src ? null : h('span', { className: 'bl-brand-bar' })),
      p.variant !== 'mark' ? h('span', { className: 'bl-brand-text' }, h('span', { className: 'bl-brand-name', style: bool(p.inverse) ? { color: '#fff' } : undefined }, p.name || 'Baseline'), p.sub ? h('span', { className: 'bl-brand-sub', style: bool(p.inverse) ? { color: '#bdbdbd' } : undefined }, p.sub) : null) : null);
  }
  function Avatar(p) {
    var name = p.name || '', ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    return h('span', { className: cx('bl-avatar', 'bl-avatar-' + (p.size || 'md'), bool(p.current) && 'is-current'), role: 'img', 'aria-label': name, title: name }, p.src ? h('img', { src: p.src, alt: '' }) : ini);
  }

  /* ---------- Navigation ---------- */
  var NAV = {
    coach: [{ id: 'dashboard', label: 'داشبورد', icon: 'dashboard' }, { id: 'athletes', label: 'ورزشکاران', icon: 'users' }, { id: 'programs', label: 'برنامه‌ها', icon: 'clipboard' }, { id: 'library', label: 'کتابخانه حرکات', icon: 'library' }, { id: 'nutrition', label: 'تغذیه', icon: 'utensils' }, { id: 'recovery', label: 'ریکاوری', icon: 'moon' }, { id: 'analytics', label: 'تحلیل‌ها', icon: 'progress' }, { id: 'chat', label: 'گفتگو', icon: 'chat' }],
    coachFoot: [{ id: 'settings', label: 'تنظیمات', icon: 'settings' }],
    admin: [{ id: 'dashboard', label: 'نمای کلی', icon: 'dashboard' }, { id: 'coaches', label: 'مربیان', icon: 'building' }, { id: 'athletes', label: 'ورزشکاران', icon: 'users' }, { id: 'branding', label: 'برندینگ', icon: 'palette' }, { id: 'access', label: 'دسترسی و نقش‌ها', icon: 'key' }],
    adminFoot: [{ id: 'settings', label: 'تنظیمات', icon: 'settings' }]
  };
  function Sidebar(p) {
    var app = p.app || 'coach', counts = obj(p.counts) || {};
    var fixed = p.collapsed !== undefined && p.collapsed !== null;
    var rs0 = useState(function () { if (fixed) return bool(p.collapsed); try { return localStorage.getItem('bl-sidebar-rail') === '1'; } catch (e) { return false; } });
    var rail = rs0[0], setRail = rs0[1];
    function toggle() { var v = !rail; setRail(v); if (!fixed) { try { localStorage.setItem('bl-sidebar-rail', v ? '1' : '0'); } catch (e) {} } }
    var u = obj(p.user) || (app === 'admin' ? { name: 'Sina Tavakoli', role: 'مدیر ارشد' } : { name: 'Ali Ahmadi', role: 'سرمربی' });
    function item(it) {
      var on = it.id === p.active;
      return h('li', { key: it.id }, h('a', { href: it.locked ? '#' : (window.blHref && window.blHref(app + ':' + it.id) || '#'), className: cx('bl-nav-item', on && 'is-on', it.locked && 'is-locked'), 'aria-current': on ? 'page' : undefined, title: rail ? it.label : undefined },
        h(Icon, { name: it.icon, size: 18 }), h('span', { className: rail ? 'bl-sr' : 'bl-nav-label' }, it.label, it.locked && rail ? ' (coming soon)' : ''),
        (rail && it.locked) ? h('span', { className: 'bl-nav-raillock', 'aria-hidden': 'true' }, h(Icon, { name: 'lock', size: 10, stroke: 2.5 })) : null,
        (!rail && it.locked) ? h('span', { className: 'bl-nav-soon' }, h(Icon, { name: 'lock', size: 12, stroke: 2 }), 'به‌زودی') : null,
        (!rail && counts[it.id] != null) ? h('span', { className: 'bl-nav-count' }, counts[it.id]) : null));
    }
    return h('nav', { className: cx('bl-sidebar', rail && 'is-rail'), 'aria-label': 'Main' },
      h('div', { className: 'bl-sidebar-brand' }, h('div', { className: 'bl-grow bl-minw0' }, h(BrandMark, { name: p.brandName || (app === 'admin' ? 'Baseline' : 'Ali Fitness'), initials: p.brandInitials || (app === 'admin' ? 'B' : 'AF'), sub: p.brandSub || (app === 'admin' ? 'مدیریت پلتفرم' : 'فضای کاری مربی'), variant: rail ? 'mark' : 'full', src: p.brandSrc, size: 'sm' })), h('button', { type: 'button', className: 'bl-sidebar-toggle', onClick: toggle, 'aria-label': rail ? 'باز کردن منو' : 'جمع کردن منو', title: rail ? 'باز کردن منو' : 'جمع کردن منو', 'aria-expanded': !rail }, h(Icon, { name: rail ? 'chevron-left' : 'chevron-right', size: 16 }))),
      h('ul', { className: 'bl-nav-list' }, NAV[app].map(item)), h('div', { className: 'bl-grow' }),
      h('ul', { className: 'bl-nav-list' }, NAV[app + 'Foot'].map(item)),
      h('div', { className: 'bl-sidebar-user' }, h(Avatar, { name: u.name, size: 'sm', current: true }),
        rail ? null : h('div', { className: 'bl-minw0 bl-grow' }, h('div', { className: 'bl-sidebar-uname' }, u.name), h('div', { className: 'bl-sidebar-urole' }, u.role)),
        rail ? null : h(IconButton, { icon: 'log-out', label: 'خروج', size: 'sm', onClick: function () { window.blGo && window.blGo(app === 'coach' ? 'coach:login' : 'login'); } })));
  }
  function Breadcrumbs(p) {
    var items = list(p.items);
    return h('nav', { className: 'bl-crumbs', 'aria-label': 'Breadcrumb' }, h('ol', null, items.map(function (t, i) {
      var last = i === items.length - 1;
      return h('li', { key: i }, last ? h('span', { 'aria-current': 'page' }, t && t.label != null ? t.label : t) : h('a', { href: t && t.to ? (window.blHref && window.blHref(t.to) || '#') : '#' }, t && t.label != null ? t.label : t), last ? null : h(Icon, { name: 'chevron-right', size: 14 }));
    })));
  }
  function TopBar(p) {
    var showSearch = p.search === undefined || bool(p.search);
    var isAdmin = /^A\d/.test(decodeURIComponent(location.pathname.split('/').pop() || ''));
    var qs = useState(''), q = qs[0], setQ = qs[1];
    var os = useState(null), open = os[0], setOpen = os[1];
    var rs = useState(false), read = rs[0], setRead = rs[1];
    var ks = useState(0), inputKey = ks[0], setKey = ks[1];
    React.useEffect(function () {
      function onKey(e) { if (e.key === '/' && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); var el = document.querySelector('.bl-topbar-search input'); if (el) el.focus(); } if (e.key === 'Escape') setOpen(null); }
      function onDown(e) { if (!e.target.closest || !e.target.closest('.bl-topbar-pop, .bl-topbar-anchor')) setOpen(null); }
      document.addEventListener('keydown', onKey); document.addEventListener('mousedown', onDown);
      return function () { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
    }, []);
    var IDX = isAdmin ? [
      { g: 'مربی', t: 'علی احمدی', s: 'Ali Fitness · فعال', to: 'admin:coach', ic: 'user' }, { g: 'مربی', t: 'سارا نوری', s: 'Northline · فعال', to: 'admin:coach', ic: 'user' }, { g: 'مربی', t: 'کاوه مرادی', s: 'Kova · در انتظار', to: 'admin:coach', ic: 'user' },
      { g: 'صفحه', t: 'داشبورد', to: 'admin:dashboard', ic: 'dashboard' }, { g: 'صفحه', t: 'مربیان', to: 'admin:coaches', ic: 'users' }, { g: 'صفحه', t: 'ساخت مربی', to: 'admin:create-coach', ic: 'plus' }, { g: 'صفحه', t: 'ورزشکاران', to: 'admin:athletes', ic: 'users' }, { g: 'صفحه', t: 'برندینگ', to: 'admin:branding', ic: 'image' }, { g: 'صفحه', t: 'دسترسی‌ها', to: 'admin:access', ic: 'shield' }, { g: 'صفحه', t: 'تنظیمات', to: 'admin:settings', ic: 'settings' }
    ] : [
      { g: 'ورزشکار', t: 'علی رستمی', s: 'عضله‌سازی ۸ هفته', to: 'coach:athlete', ic: 'user' }, { g: 'ورزشکار', t: 'رضا کریمی', s: 'کاهش وزن', to: 'coach:athlete', ic: 'user' }, { g: 'ورزشکار', t: 'امیر حسینی', s: 'قدرت پایه', to: 'coach:athlete', ic: 'user' }, { g: 'ورزشکار', t: 'ندا جعفری', s: 'آمادگی عمومی', to: 'coach:athlete', ic: 'user' }, { g: 'ورزشکار', t: 'سارا مرادی', s: 'استقامت', to: 'coach:athlete', ic: 'user' },
      { g: 'برنامه', t: 'عضله‌سازی ۸ هفته', s: '۴ روز در هفته', to: 'coach:program', ic: 'clipboard' }, { g: 'برنامه', t: 'قدرت پایه', s: '۳ روز در هفته', to: 'coach:program', ic: 'clipboard' }, { g: 'برنامه', t: 'کاهش وزن ۱۲ هفته', s: '۵ روز در هفته', to: 'coach:program', ic: 'clipboard' },
      { g: 'حرکت', t: 'پرس سینه', s: 'سینه · هالتر', to: 'coach:exercise', ic: 'dumbbell' }, { g: 'حرکت', t: 'اسکوات', s: 'پا · هالتر', to: 'coach:exercise', ic: 'dumbbell' }, { g: 'حرکت', t: 'ددلیفت', s: 'پشت · هالتر', to: 'coach:exercise', ic: 'dumbbell' }, { g: 'حرکت', t: 'پشت بازو سیم‌کش', s: 'بازو · سیم‌کش', to: 'coach:exercise', ic: 'dumbbell' },
      { g: 'صفحه', t: 'داشبورد', to: 'coach:dashboard', ic: 'dashboard' }, { g: 'صفحه', t: 'ورزشکاران', to: 'coach:athletes', ic: 'users' }, { g: 'صفحه', t: 'کتابخانه حرکات', to: 'coach:library', ic: 'dumbbell' }, { g: 'صفحه', t: 'برنامه‌ها', to: 'coach:programs', ic: 'clipboard' }, { g: 'صفحه', t: 'تحلیل‌ها', to: 'coach:analytics', ic: 'trending-up' }, { g: 'صفحه', t: 'ترکیب بدن', to: 'coach:body', ic: 'ruler' }, { g: 'صفحه', t: 'رکوردهای شخصی', to: 'coach:records', ic: 'trophy' }, { g: 'صفحه', t: 'گفتگو', to: 'coach:chat', ic: 'chat' }, { g: 'صفحه', t: 'تنظیمات', to: 'coach:settings', ic: 'settings' }
    ];
    var term = q.trim(), hits = term ? IDX.filter(function (x) { return (x.t + ' ' + (x.s || '') + ' ' + x.g).indexOf(term) > -1; }).slice(0, 8) : [];
    var NOTIF = isAdmin ? [
      { t: 'کاوه مرادی دعوت را هنوز نپذیرفته', s: '۲ روز پیش', to: 'admin:coach' }, { t: 'سهمیه ورزشکاران Northline به ۹۰٪ رسید', s: 'دیروز', to: 'admin:athletes' }
    ] : [
      { t: 'علی رستمی رکورد جدید پرس سینه زد · ۶۷٫۵ kg', s: 'امروز ۰۸:۳۱', to: 'coach:records' }, { t: 'رضا کریمی کوفتگی ۸ از ۱۰ گزارش کرد', s: 'امروز ۰۷:۱۲', to: 'coach:recovery-analytics' }, { t: 'پیام جدید از امیر حسینی', s: 'دیروز ۲۲:۰۴', to: 'coach:chat' }, { t: 'ندا جعفری اندازه‌گیری هفتگی را ثبت کرد', s: 'دیروز', to: 'coach:body' }
    ];
    var HELP = [{ t: 'کلید / برای جستجو', s: 'از هر صفحه‌ای' }, { t: 'راهنمای شروع', s: 'ساخت اولین ورزشکار و برنامه', to: isAdmin ? 'admin:create-coach' : 'coach:create-athlete' }, { t: 'تماس با پشتیبانی', s: 'support@baseline.app', act: function () { window.blToast && window.blToast('درخواست پشتیبانی ثبت شد', 'تیم پشتیبانی تا ۲۴ ساعت پاسخ می‌دهد.'); } }];
    var popStyle = { position: 'absolute', top: 'calc(100% + 6px)', insetInlineEnd: 0, width: 340, maxHeight: 420, overflowY: 'auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', boxShadow: '0 12px 32px rgba(0,0,0,.14)', zIndex: 50, padding: 6, textAlign: 'start' };
    function go(x) { setOpen(null); setQ(''); setKey(inputKey + 1); if (x.act) x.act(); else if (x.to && window.blGo) window.blGo(x.to); }
    function row(x, i, hl) { return h('button', { key: i, type: 'button', onClick: function () { go(x); }, style: { display: 'flex', gap: 10, alignItems: 'center', width: '100%', padding: '8px 10px', border: 0, borderRadius: 8, background: hl ? 'var(--surface-sunken)' : 'transparent', cursor: x.to || x.act ? 'pointer' : 'default', font: 'inherit', color: 'var(--text-primary)', textAlign: 'start' }, onMouseEnter: function (e) { e.currentTarget.style.background = 'var(--surface-sunken)'; }, onMouseLeave: function (e) { e.currentTarget.style.background = hl ? 'var(--surface-sunken)' : 'transparent'; } },
      x.ic ? h(Icon, { name: x.ic, size: 16 }) : null,
      h('span', { style: { display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 } }, h('span', { style: { fontSize: 13, lineHeight: '20px', fontWeight: 500 } }, x.t), x.s ? h('span', { style: { fontSize: 12, lineHeight: '18px', color: 'var(--text-muted)' } }, x.s) : null),
      x.g ? h('span', { style: { fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 } }, x.g) : null); }
    var head = function (t, extra) { return h('div', { style: { display: 'flex', alignItems: 'center', padding: '6px 10px 4px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' } }, h('span', { style: { flex: 1 } }, t), extra || null); };
    return h('header', { className: 'bl-topbar' }, list(p.breadcrumbs).length ? h(Breadcrumbs, { items: p.breadcrumbs }) : h('span', null), h('div', { className: 'bl-grow' }),
      showSearch ? h('div', { className: 'bl-topbar-search bl-topbar-anchor', style: { position: 'relative' }, onKeyDown: function (e) { if (e.key === 'Enter' && hits[0]) go(hits[0]); } },
        h(SearchField, { key: inputKey, placeholder: p.searchPlaceholder || (isAdmin ? 'جستجوی مربی یا صفحه' : 'جستجوی ورزشکار، برنامه، حرکت'), shortcut: '/', size: 'sm', onChange: function (v) { setQ(v); setOpen(v.trim() ? 'search' : null); } }),
        open === 'search' && term ? h('div', { className: 'bl-topbar-pop', style: popStyle }, hits.length ? hits.map(function (x, i) { return row(x, i, i === 0); }) : h('div', { style: { padding: '14px 10px', fontSize: 13, color: 'var(--text-muted)' } }, 'نتیجه‌ای برای «' + term + '» پیدا نشد.')) : null) : null,
      h('div', { className: 'bl-topbar-anchor', style: { position: 'relative' } }, h(IconButton, { icon: 'help', label: 'راهنما', onClick: function () { setOpen(open === 'help' ? null : 'help'); } }),
        open === 'help' ? h('div', { className: 'bl-topbar-pop', style: Object.assign({}, popStyle, { width: 280 }) }, head('راهنما'), HELP.map(function (x, i) { return row(x, i); })) : null),
      h('div', { className: 'bl-topbar-anchor', style: { position: 'relative' } }, h(IconButton, { icon: 'bell', label: 'اعلان‌ها', badge: bool(p.unread) && !read, onClick: function () { setOpen(open === 'notif' ? null : 'notif'); } }),
        open === 'notif' ? h('div', { className: 'bl-topbar-pop', style: popStyle }, head('اعلان‌ها', read ? null : h('button', { type: 'button', onClick: function () { setRead(true); }, style: { border: 0, background: 'none', color: 'var(--brand-primary-text)', font: 'inherit', fontSize: 12, cursor: 'pointer' } }, 'علامت خوانده‌شده')),
          NOTIF.map(function (x, i) { return h('div', { key: i, style: { position: 'relative' } }, row(x, i), read ? null : h('span', { style: { position: 'absolute', insetInlineEnd: 10, top: 14, width: 6, height: 6, borderRadius: 3, background: 'var(--brand-primary)' } })); })) : null),
      p.children || null);
  }
  function PageHeader(p) {
    return h('div', { className: 'bl-pagehead' },
      p.back ? h('a', { href: p.backTo ? (window.blHref && window.blHref(p.backTo) || '#') : '#', className: 'bl-back' }, h(Icon, { name: 'arrow-left', size: 16 }), p.back) : null,
      h('div', { className: 'bl-pagehead-row' }, p.avatar ? h(Avatar, { name: p.avatar, size: 'xl' }) : null,
        h('div', { className: 'bl-grow bl-minw0' },
          h('div', { className: 'bl-pagehead-titlerow' }, h('h1', { className: 'bl-pagehead-title' }, p.title), list(p.badges).map(function (b, i) { return h(Badge, { key: i, tone: b.tone, icon: b.icon, status: b.status, size: 'sm' }, b.label); })),
          p.subtitle ? h('p', { className: 'bl-pagehead-sub' }, p.subtitle) : null),
        p.children ? h('div', { className: 'bl-pagehead-actions' }, p.children) : null));
  }
  function Tabs(p) {
    var tabs = list(p.tabs).map(function (t) { return typeof t === 'string' ? { id: t, label: t } : t; });
    var st = useSynced(p.value || (tabs[0] && tabs[0].id)), cur = st[0];
    return h('div', { className: cx('bl-tabs', 'bl-tabs-' + (p.variant || 'line')), role: 'tablist', 'aria-label': p.label }, tabs.map(function (t) {
      var on = t.id === cur;
      return h('button', { key: t.id, type: 'button', role: 'tab', 'aria-selected': on, tabIndex: on ? 0 : -1, className: cx('bl-tab', on && 'is-on', t.locked && 'is-locked', t.demoState && 'is-' + t.demoState), disabled: t.disabled || undefined, onClick: function () { if (p.onChange && p.onChange(t.id) === false) return; st[1](t.id); } },
        t.icon ? h(Icon, { name: t.icon, size: 16 }) : null, t.label, t.count != null ? h('span', { className: 'bl-tab-count' }, t.count) : null, t.locked ? h(Icon, { name: 'lock', size: 12, stroke: 2, label: 'coming soon' }) : null);
    }));
  }
  var TABS = [{ id: 'home', label: 'خانه', icon: 'home' }, { id: 'workout', label: 'تمرین', icon: 'dumbbell' }, { id: 'nutrition', label: 'تغذیه', icon: 'utensils' }, { id: 'recovery', label: 'ریکاوری', icon: 'moon' }, { id: 'progress', label: 'پیشرفت', icon: 'progress' }, { id: 'profile', label: 'پروفایل', icon: 'user' }];
  function BottomNav(p) {
    var bs = useState(p.active || 'home'); var rts = p.routes || (p.app === 'none' ? null : { home: 'm:home', workout: 'm:workout', nutrition: 'm:nutrition', recovery: 'm:recovery', progress: 'm:progress', profile: 'm:profile' });
    return h('nav', { className: 'bl-bnav', 'aria-label': 'Main' }, TABS.map(function (t) {
      var on = t.id === bs[0];
      return h('a', { key: t.id, href: (rts && rts[t.id] && window.blHref) ? window.blHref(rts[t.id]) : '#', onClick: function (e) { if (rts && rts[t.id] && window.BL_PENDING && window.BL_PENDING[rts[t.id]]) { e.preventDefault(); window.blGo(rts[t.id]); return; } if (!(rts && rts[t.id])) { e.preventDefault(); bs[1](t.id); if (p.onChange) p.onChange(t.id); } }, className: cx('bl-bnav-item', on && 'is-on'), 'aria-current': on ? 'page' : undefined }, h('span', { className: 'bl-bnav-pill' }, h(Icon, { name: t.icon, size: 22 })), h('span', { className: 'bl-bnav-label' }, t.label));
    }));
  }
  function MobileHeader(p) {
    var acts = list(p.actions), large = bool(p.large);
    return h('header', { className: cx('bl-mhead', large && 'is-large', bool(p.sheet) && 'is-sheet') },
      h('div', { className: 'bl-mhead-bar' },
        p.back ? h('a', { href: (p.backTo && window.blHref) ? window.blHref(p.backTo) : '#', onClick: function (e) { if (p.onBack) { e.preventDefault(); p.onBack(); } else if (!p.backTo) { e.preventDefault(); history.back(); } }, className: 'bl-mhead-back' }, h(Icon, { name: p.backIcon || 'chevron-right', size: 24 }), h('span', null, p.back))
          : (p.brand ? h(BrandMark, { name: p.brand, initials: p.brandInitials, src: p.brandSrc, size: 'sm' }) : null),
        (!large && p.title) ? h('h1', { className: 'bl-mhead-title' }, p.title) : h('span', { className: 'bl-grow' }),
        h('div', { className: 'bl-mhead-actions' }, acts.map(function (a, i) {
          return h('button', { key: i, type: 'button', title: a.label, onClick: function () { if (a.onClick) a.onClick(); else if (a.to && window.blGo) window.blGo(a.to); }, className: 'bl-mhead-act', 'aria-label': a.label + (a.locked ? ' (coming soon)' : '') }, h(Icon, { name: a.icon, size: 22 }),
            a.locked ? h('span', { className: 'bl-mhead-lock' }, h(Icon, { name: 'lock', size: 10, stroke: 2.5 })) : null, a.dot ? h('span', { className: 'bl-iconbtn-dot' }) : null);
        }))),
      large ? h('div', { className: 'bl-mhead-large' }, p.eyebrow ? h('div', { className: 'bl-mhead-eyebrow' }, p.eyebrow) : null, h('h1', { className: 'bl-mhead-ltitle' }, p.title), p.subtitle ? h('p', { className: 'bl-mhead-sub' }, p.subtitle) : null) : null);
  }
  function StepIndicator(p) {
    var steps = list(p.steps), cur = num(p.current, 1);
    return h('ol', { className: 'bl-steps', 'aria-label': 'پیشرفت' }, steps.map(function (s, i) {
      var n = i + 1, st = n < cur ? 'done' : n === cur ? 'current' : 'todo';
      return h('li', { key: i, className: 'bl-step is-' + st, 'aria-current': st === 'current' ? 'step' : undefined },
        h('span', { className: 'bl-step-n' }, st === 'done' ? h(Icon, { name: 'check', size: 14, stroke: 2.5 }) : fmt(n)), h('span', { className: 'bl-step-label' }, s, st === 'done' ? h('span', { className: 'bl-sr' }, ' (انجام شد)') : null));
    }));
  }

  /* ---------- Containers & overlays ---------- */
  function Card(p) {
    var act = obj(p.action) || (p.actionLabel ? { label: p.actionLabel, iconRight: 'arrow-left' } : null);
    return h('section', { className: cx('bl-card', bool(p.interactive) && 'is-interactive', bool(p.selected) && 'is-selected', p.padding === 'none' && 'bl-card-flush', p.padding === 'sm' && 'bl-card-sm', p.demoState && 'is-' + p.demoState), style: p.style },
      (p.title || p.eyebrow) ? h('header', { className: 'bl-card-head' },
        h('div', { className: 'bl-grow bl-minw0' }, p.eyebrow ? h('div', { className: 'bl-card-eyebrow' }, p.eyebrow) : null,
          p.title ? h('h3', { className: 'bl-card-title' }, p.icon ? h(Icon, { name: p.icon, size: 18 }) : null, p.title, p.badge ? h(Badge, { size: 'sm', tone: p.badgeTone || 'neutral', icon: p.badgeIcon }, p.badge) : null) : null,
          p.subtitle ? h('p', { className: 'bl-card-sub' }, p.subtitle) : null),
        act ? h(Button, { variant: 'ghost', size: 'sm', icon: act.icon, iconRight: act.iconRight, to: p.actionTo, onClick: act.onClick || p.onAction }, act.label) : null) : null,
      h('div', { className: 'bl-card-body' }, p.children),
      p.footer ? h('footer', { className: 'bl-card-foot' }, p.footer) : null);
  }
  function Accordion(p) {
    var items = list(p.items), st = useState(items.map(function (it) { return !!it.open; })), open = st[0];
    return h('div', { className: 'bl-acc' }, items.map(function (it, i) {
      var id = 'acc' + i + (it.title || '').replace(/\W/g, '');
      return h('div', { key: i, className: cx('bl-acc-item', open[i] && 'is-open') },
        h('h3', { className: 'bl-acc-h' }, h('button', { type: 'button', className: 'bl-acc-btn', 'aria-expanded': !!open[i], 'aria-controls': id, onClick: function () { var n = open.slice(); n[i] = !n[i]; st[1](n); } },
          it.icon ? h(Icon, { name: it.icon, size: 18 }) : null, h('span', { className: 'bl-grow' }, it.title), it.meta ? h('span', { className: 'bl-acc-meta' }, it.meta) : null, h(Icon, { name: 'chevron-down', size: 18, className: 'bl-acc-chev' }))),
        open[i] ? h('div', { className: 'bl-acc-panel', id: id, role: 'region' }, it.content) : null);
    }));
  }
  function Tooltip(p) {
    return h('span', { className: 'bl-tip-wrap' }, p.children, bool(p.open) || p.open === undefined ? h('span', { role: 'tooltip', className: 'bl-tip bl-tip-' + (p.placement || 'top') }, p.label) : null);
  }
  function Modal(p) {
    if (p.open !== undefined && !bool(p.open)) return null;
    var id = useUid('dlg'), destr = p.tone === 'destructive';
    return h('div', { className: 'bl-layer' }, h('div', { className: 'bl-scrim', 'aria-hidden': 'true' }),
      h('div', { className: cx('bl-modal', 'bl-modal-' + (p.size || 'md')), role: destr ? 'alertdialog' : 'dialog', 'aria-modal': 'true', 'aria-labelledby': id + 't', 'aria-describedby': p.description ? id + 'd' : undefined },
        h('div', { className: 'bl-modal-head' }, destr ? h('span', { className: 'bl-modal-ic' }, h(Icon, { name: 'alert-triangle', size: 20 })) : null,
          h('div', { className: 'bl-grow' }, h('h2', { className: 'bl-modal-title', id: id + 't' }, p.title), p.description ? h('p', { className: 'bl-modal-desc', id: id + 'd' }, p.description) : null),
          h(IconButton, { icon: 'x', label: 'بستن', size: 'sm', onClick: p.onClose })),
        p.children ? h('div', { className: 'bl-modal-body' }, p.children) : null,
        h('div', { className: 'bl-modal-foot' }, p.footNote ? h('span', { className: 'bl-modal-note' }, p.footNote) : null,
          p.secondaryLabel ? h(Button, { variant: 'secondary', onClick: p.onSecondary || p.onClose }, p.secondaryLabel) : null,
          p.primaryLabel ? h(Button, { variant: destr ? 'destructive' : 'primary', disabled: p.primaryDisabled, loading: p.loading, onClick: p.onPrimary }, p.primaryLabel) : null)));
  }
  function Drawer(p) {
    if (p.open !== undefined && !bool(p.open)) return null;
    var id = useUid('dr');
    return h('div', { className: 'bl-layer bl-layer-end' }, bool(p.scrim) === false && p.scrim !== undefined ? null : h('div', { className: 'bl-scrim', 'aria-hidden': 'true' }),
      h('aside', { className: 'bl-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id + 't', style: p.width ? { width: num(p.width, 480) } : undefined },
        h('div', { className: 'bl-drawer-head' }, h('div', { className: 'bl-grow' }, h('h2', { className: 'bl-modal-title', id: id + 't' }, p.title), p.subtitle ? h('p', { className: 'bl-modal-desc' }, p.subtitle) : null), h(IconButton, { icon: 'x', label: 'بستن', size: 'sm', onClick: p.onClose })),
        h('div', { className: 'bl-drawer-body' }, p.children),
        (p.primaryLabel || p.secondaryLabel) ? h('div', { className: 'bl-modal-foot' }, p.footNote ? h('span', { className: 'bl-modal-note' }, p.footNote) : null, p.secondaryLabel ? h(Button, { variant: 'secondary' }, p.secondaryLabel) : null, p.primaryLabel ? h(Button, { variant: 'primary', loading: p.loading }, p.primaryLabel) : null) : null));
  }
  var TONE_ICON = { success: 'check-circle', error: 'alert-circle', warning: 'alert-triangle', info: 'info', record: 'trophy', neutral: 'info', brand: 'info' };
  function Toast(p) {
    var tone = p.tone || 'success';
    return h('div', { className: 'bl-toast', role: tone === 'error' ? 'alert' : 'status' },
      h('span', { className: 'bl-tone-' + tone + ' bl-toast-ic' }, h(Icon, { name: p.icon || TONE_ICON[tone], size: 20, stroke: 2 })),
      h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-toast-title' }, p.title), p.description ? h('div', { className: 'bl-toast-desc' }, p.description) : null),
      p.actionLabel ? h('button', { type: 'button', className: 'bl-link-btn', onClick: p.onAction }, p.actionLabel) : null,
      h(IconButton, { icon: 'x', label: 'نادیده گرفتن', size: 'sm', onClick: function (e) { if (p.onDismiss) p.onDismiss(); else { var el = e.currentTarget.closest('.bl-toast'); if (el) el.style.display = 'none'; } } }));
  }
  function Banner(p) {
    var tone = p.tone || 'info';
    return h('div', { className: cx('bl-banner', 'bl-banner-' + tone), role: tone === 'error' ? 'alert' : 'status' },
      h('span', { className: 'bl-tone-' + tone }, h(Icon, { name: p.icon || TONE_ICON[tone], size: 18, stroke: 2 })),
      h('div', { className: 'bl-grow bl-minw0' }, p.title ? h('div', { className: 'bl-banner-title' }, p.title) : null, p.description ? h('div', { className: 'bl-banner-desc' }, p.description) : null, p.children || null),
      p.actionLabel ? h(Button, { variant: 'secondary', size: 'sm', onClick: p.onAction, to: p.actionTo }, p.actionLabel) : null,
      bool(p.dismissible) ? h(IconButton, { icon: 'x', label: 'نادیده گرفتن', size: 'sm', onClick: p.onDismiss }) : null);
  }

  /* ---------- Data display ---------- */
  function Badge(p) {
    var S = p.status ? STATUS[p.status] : null, tone = p.tone || (S ? S.tone : 'neutral'), icon = p.icon || (S ? S.icon : null), label = p.children != null ? p.children : (p.label != null ? p.label : (S ? S.label : ''));
    return h('span', { className: cx('bl-badge', 'bl-badge-' + tone, p.size === 'sm' && 'bl-badge-sm', bool(p.dot) && 'bl-badge-dot', p.className) },
      icon && !bool(p.dot) ? h(Icon, { name: icon, size: p.size === 'sm' ? 12 : 14, stroke: 2 }) : (bool(p.dot) ? h('span', { className: 'bl-dot', 'aria-hidden': 'true' }) : null), label);
  }
  function Tag(p) {
    var sel = bool(p.selected), filt = p.variant === 'filter', lbl = p.children != null ? p.children : p.label;
    var inner = [sel && filt ? h(Icon, { key: 'i', name: 'check', size: 14, stroke: 2 }) : (p.icon ? h(Icon, { key: 'i', name: p.icon, size: 14 }) : null), h('span', { key: 'l' }, lbl), p.count != null ? h('span', { key: 'c', className: 'bl-tag-count' }, p.count) : null,
      bool(p.removable) ? h('button', { key: 'x', type: 'button', className: 'bl-tag-x', 'aria-label': 'حذف ' + lbl, onClick: p.onRemove }, h(Icon, { name: 'x', size: 12, stroke: 2 })) : null];
    return filt ? h('button', { type: 'button', className: cx('bl-tag', 'bl-tag-filter', sel && 'is-on'), 'aria-pressed': sel }, inner) : h('span', { className: cx('bl-tag', sel && 'is-on') }, inner);
  }
  function DescriptionList(p) {
    return h('dl', { className: cx('bl-dl', 'bl-dl-' + num(p.columns, 2)) }, list(p.items).map(function (it, i) {
      var empty = it.value == null || it.value === '';
      return h('div', { key: i, className: 'bl-dl-item' }, h('dt', null, it.label), h('dd', null, empty ? h('span', { className: 'bl-nr' }, it.empty || 'ارائه نشده') : it.value));
    }));
  }
  function ValueDisplay(p) {
    var nr = bool(p.notRecorded) || p.value == null || p.value === '';
    return h('div', { className: cx('bl-vd', p.size && 'bl-vd-' + p.size, p.layout === 'row' && 'bl-vd-row') },
      h('span', { className: 'bl-vd-label' }, p.icon ? h(Icon, { name: p.icon, size: 14 }) : null, p.label),
      nr ? h('span', { className: 'bl-nr bl-vd-nr' }, p.notRecordedLabel || 'ثبت نشده', p.addLabel ? h('button', { type: 'button', className: 'bl-link-btn', onClick: p.onAdd }, p.addLabel) : null)
        : h('span', { className: 'bl-vd-val' }, bool(p.estimated) ? h('span', { className: 'bl-vd-est', 'aria-hidden': 'true' }, '\u2248') : null, p.value, p.unit ? h('span', { className: 'bl-vd-unit' }, p.unit) : null, bool(p.estimated) ? h('span', { className: 'bl-vd-tag' }, 'تخمینی') : null));
  }
  function ListRow(p) {
    return h('div', { className: cx('bl-lrow', bool(p.locked) && 'is-locked', bool(p.danger) && 'is-danger'), style: (p.to || p.onClick) ? { cursor: 'pointer' } : undefined, onClick: (p.to || p.onClick) ? function (e) { if (p.onClick) p.onClick(e); if (p.to && window.blGo) window.blGo(p.to); } : undefined },
      p.icon ? h('span', { className: 'bl-lrow-ic' }, h(Icon, { name: p.icon, size: 18 })) : null,
      h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-lrow-title' }, p.title), p.subtitle ? h('div', { className: 'bl-lrow-sub' }, p.subtitle) : null),
      p.value ? h('span', { className: 'bl-lrow-val' }, p.value) : null,
      p.badge ? h(Badge, { size: 'sm', tone: p.badgeTone || 'neutral', icon: p.badgeIcon }, p.badge) : null,
      bool(p.locked) ? h(Icon, { name: 'lock', size: 16, label: 'قفل' }) : (p.chevron === false || p.chevron === 'false' ? null : h(Icon, { name: 'chevron-right', size: 18, className: 'bl-lrow-chev' })));
  }
  function Cell(col, row) {
    var v = row[col.key];
    switch (col.type) {
      case 'person': return h('div', { className: 'bl-td-person' }, h(Avatar, { name: v && v.name ? v.name : v, size: 'sm' }), h('div', { className: 'bl-minw0' }, h('div', { className: 'bl-td-strong' }, v && v.name ? v.name : v), v && v.sub ? h('div', { className: 'bl-td-sub' }, v.sub) : null));
      case 'status': return v ? h(Badge, { status: v, size: 'sm' }) : null;
      case 'badge': return v ? h(Badge, { tone: v.tone, icon: v.icon, size: 'sm' }, v.label) : h('span', { className: 'bl-muted' }, '\u2014');
      case 'progress': return v == null ? h('span', { className: 'bl-nr' }, 'بدون داده') : h('div', { className: 'bl-td-prog' }, h('div', { className: 'bl-pbar-track bl-pbar-sm', 'aria-hidden': 'true' }, h('div', { className: 'bl-pbar-fill', style: { width: num(v, 0) + '%' } })), h('span', { className: 'bl-td-num' }, '٪' + fmt(v)));
      case 'delta': return v == null ? h('span', { className: 'bl-muted' }, '\u2014') : h(TrendIndicator, { value: v, unit: col.unit, goodDirection: row.lowerIsBetter ? 'down' : (col.goodDirection || 'up'), size: 'sm' });
      case 'number': return (v == null || v === '') ? h('span', { className: 'bl-nr' }, col.empty || 'ثبت نشده') : h('span', { className: 'bl-td-num' }, fmt(v));
      case 'tags': return h('div', { className: 'bl-td-tags' }, list(v).map(function (t, i) { return h('span', { key: i, className: 'bl-chip' }, t); }));
      case 'actions': return h(RowActions, { items: list(row && row.actions || col.actions) });
      case 'link': return h('a', { href: '#', className: 'bl-td-link' }, v);
      case 'mono': return h('span', { className: 'bl-mono' }, v);
      default:
        if (v == null || v === '') return h('span', { className: 'bl-muted' }, '\u2014');
        if (typeof v === 'object') return h('div', { className: 'bl-minw0' }, h('div', { className: 'bl-td-strong' }, v.label), v.sub ? h('div', { className: 'bl-td-sub' }, v.sub) : null);
        return v;
    }
  }
  function DataTable(p) {
    var cols = list(p.columns), rows = list(p.rows), sel = bool(p.selectable), selIds = list(p.selected), sort = obj(p.sort) || {}, pg = obj(p.pagination), span = cols.length + (sel ? 1 : 0);
    var head = h('thead', null, h('tr', null,
      sel ? h('th', { className: 'bl-td-check', scope: 'col' }, h(Checkbox, { key: 'all' + selIds.length, checked: rows.length > 0 && selIds.length === rows.length, indeterminate: selIds.length > 0 && selIds.length < rows.length, ariaLabel: 'انتخاب همه ردیف‌ها', onChange: function () { if (p.onSelectChange) p.onSelectChange(selIds.length === rows.length ? [] : rows.map(function (x, k) { return x.id || String(k); })); } })) : null,
      cols.map(function (c) {
        var on = sort.key === c.key;
        return h('th', { key: c.key, scope: 'col', className: cx(c.align === 'right' && 'is-right'), style: c.width ? { width: c.width } : undefined, 'aria-sort': on ? (sort.dir === 'desc' ? 'descending' : 'ascending') : undefined },
          c.sortable ? h('button', { type: 'button', className: cx('bl-th-sort', on && 'is-on'), onClick: p.onSort ? function () { p.onSort(c.key, on && sort.dir === 'asc' ? 'desc' : 'asc'); } : undefined }, c.label, h(Icon, { name: on ? (sort.dir === 'desc' ? 'arrow-down' : 'arrow-up') : 'sort', size: 14 })) : c.label);
      })));
    var body;
    if (bool(p.loading)) body = h('tbody', { 'aria-busy': 'true' }, [0, 1, 2, 3, 4].map(function (i) { return h('tr', { key: i }, sel ? h('td', { className: 'bl-td-check' }, h('span', { className: 'bl-skel', style: { width: 18, height: 18 } })) : null, cols.map(function (c, j) { return h('td', { key: c.key }, h('span', { className: 'bl-skel bl-skel-text', style: { width: (35 + ((i * 17 + j * 23) % 45)) + '%' } })); })); }));
    else if (bool(p.error)) body = h('tbody', null, h('tr', null, h('td', { colSpan: span, className: 'bl-td-empty' }, h(ErrorState, { title: p.errorTitle || 'فهرست بارگذاری نشد', description: p.errorDescription || 'اتصال خود را بررسی و دوباره تلاش کنید. فیلترها حفظ شده‌اند.', actionLabel: 'تلاش دوباره', onAction: p.onRetry, compact: true }))));
    else if (!rows.length) body = h('tbody', null, h('tr', null, h('td', { colSpan: span, className: 'bl-td-empty' }, h(EmptyState, { icon: p.emptyIcon || 'search', title: p.emptyTitle || 'نتیجه‌ای یافت نشد', description: p.emptyDescription, actionLabel: p.emptyAction, onAction: p.onEmptyAction, compact: true }))));
    else body = h('tbody', null, rows.map(function (r, i) {
      var isSel = selIds.indexOf(r.id) >= 0;
      return h('tr', { key: r.id || i, className: cx(isSel && 'is-selected', r.muted && 'is-muted', r.highlight && 'is-highlight'), 'aria-selected': sel ? isSel : undefined, style: (r.to || p.onRowClick) ? { cursor: 'pointer' } : undefined, onClick: (r.to || p.onRowClick) ? function (e) { if (e.target.closest('input,button,label,a')) return; if (p.onRowClick) p.onRowClick(r); if (r.to) window.blGo && window.blGo(r.to); } : undefined },
        sel ? h('td', { className: 'bl-td-check' }, h(Checkbox, { key: 's' + isSel, checked: isSel, ariaLabel: 'انتخاب ردیف', onChange: function () { var id = r.id || String(i); if (p.onSelectChange) p.onSelectChange(isSel ? selIds.filter(function (x) { return x !== id; }) : selIds.concat([id])); } })) : null,
        cols.map(function (c) { return h('td', { key: c.key, className: cx(c.align === 'right' && 'is-right') }, Cell(c, r)); }));
    }));
    return h('div', { className: cx('bl-dt', bool(p.dense) && 'is-dense', bool(p.bare) && 'is-bare') },
      (sel && selIds.length && list(p.bulkActions).length) ? h('div', { className: 'bl-dt-bulk', role: 'status' }, h('span', { className: 'bl-dt-bulk-n' }, fmt(selIds.length) + ' مورد انتخاب شد'), list(p.bulkActions).map(function (a, i) { return h(Button, { key: i, variant: a.destructive ? 'ghost' : 'secondary', size: 'sm', icon: a.icon, className: a.destructive ? 'bl-text-error' : undefined, onClick: function () { if (p.onBulkAction) p.onBulkAction(a, selIds); } }, a.label); })) : null,
      h('div', { className: 'bl-dt-scroll' }, h('table', { className: 'bl-table' }, p.caption ? h('caption', { className: 'bl-sr' }, p.caption) : null, head, body)),
      pg ? h('div', { className: 'bl-dt-foot' }, h('span', null, pg.label), h('div', { className: 'bl-row-8' }, h(IconButton, { icon: 'chevron-right', label: 'صفحه قبل', size: 'sm', variant: 'secondary', disabled: pg.prevDisabled, onClick: pg.onPrev }), h(IconButton, { icon: 'chevron-left', label: 'صفحه بعد', size: 'sm', variant: 'secondary', disabled: pg.nextDisabled, onClick: pg.onNext }))) : null);
  }
  function Table(p) { return h(DataTable, Object.assign({}, p, { selectable: false, pagination: null, bare: p.bare === undefined ? true : p.bare })); }
  function Calendar(p) {
    var start = num(p.startOffset, 1), n = num(p.daysInMonth, 30), st = obj(p.statuses) || {}, today = num(p.today), sel = num(p.selected), cells = [], d, i;
    for (i = 0; i < start; i++) cells.push(null);
    for (d = 1; d <= n; d++) cells.push(d);
    while (cells.length % 7) cells.push(null);
    var WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], month = p.month || 'September 2026';
    return h('div', { className: cx('bl-cal', p.size === 'sm' && 'bl-cal-sm') },
      h('div', { className: 'bl-cal-head' }, h(IconButton, { icon: 'chevron-right', label: 'ماه قبل', size: 'sm' }), h('div', { className: 'bl-cal-title', 'aria-live': 'polite' }, month), h(IconButton, { icon: 'chevron-left', label: 'ماه بعد', size: 'sm' })),
      h('div', { className: 'bl-cal-grid', role: 'grid', 'aria-label': month },
        WD.map(function (w) { return h('div', { key: w, className: 'bl-cal-wd', role: 'columnheader' }, w); }),
        cells.map(function (day, k) {
          if (!day) return h('div', { key: 'e' + k, className: 'bl-cal-cell is-empty', 'aria-hidden': 'true' });
          var S = st[day] ? STATUS[st[day]] : null;
          return h('button', { key: k, type: 'button', role: 'gridcell', className: cx('bl-cal-cell', day === today && 'is-today', day === sel && 'is-selected'), 'aria-label': day + ' ' + month + (S ? ', ' + S.label : '') + (day === today ? ', today' : ''), 'aria-selected': day === sel || undefined },
            h('span', { className: 'bl-cal-num' }, day), h('span', { className: cx('bl-cal-mark', S && 'bl-tone-' + S.tone) }, S ? h(Icon, { name: S.icon, size: 12, stroke: 2.25 }) : null));
        })),
      bool(p.legend) ? h('div', { className: 'bl-cal-legend' }, ['completed', 'partial', 'missed', 'rest', 'planned'].map(function (k) { return h('span', { key: k, className: 'bl-cal-leg' }, h('span', { className: 'bl-tone-' + STATUS[k].tone }, h(Icon, { name: STATUS[k].icon, size: 12, stroke: 2.25 })), STATUS[k].label); })) : null);
  }

  /* ---------- Feedback ---------- */
  function EmptyState(p) {
    return h('div', { className: cx('bl-empty', bool(p.compact) && 'is-compact') },
      h('span', { className: 'bl-empty-ic' }, h(Icon, { name: p.icon || 'info', size: bool(p.compact) ? 20 : 24 })),
      h('h3', { className: 'bl-empty-title' }, p.title), p.description ? h('p', { className: 'bl-empty-desc' }, p.description) : null,
      (p.actionLabel || p.secondaryLabel) ? h('div', { className: 'bl-row-8' }, p.secondaryLabel ? h(Button, { variant: 'secondary', size: bool(p.compact) ? 'sm' : 'md' }, p.secondaryLabel) : null, p.actionLabel ? h(Button, { to: p.actionTo, onClick: p.onAction, variant: 'primary', icon: p.actionIcon, size: bool(p.compact) ? 'sm' : 'md' }, p.actionLabel) : null) : null);
  }
  function LoadingState(p) { return h('div', { className: cx('bl-loading', bool(p.compact) && 'is-compact'), role: 'status', 'aria-live': 'polite' }, h(Spinner, { size: bool(p.compact) ? 'md' : 'lg' }), h('span', null, p.label || 'در حال بارگذاری…'), p.description ? h('span', { className: 'bl-muted bl-small' }, p.description) : null); }
  function ErrorState(p) {
    return h('div', { className: cx('bl-empty', 'bl-error', bool(p.compact) && 'is-compact'), role: 'alert' },
      h('span', { className: 'bl-empty-ic' }, h(Icon, { name: p.icon || 'alert-circle', size: 24 })),
      h('h3', { className: 'bl-empty-title' }, p.title || 'مشکلی پیش آمد'), p.description ? h('p', { className: 'bl-empty-desc' }, p.description) : null,
      p.actionLabel ? h(Button, { variant: 'secondary', icon: 'refresh', size: bool(p.compact) ? 'sm' : 'md', onClick: p.onAction }, p.actionLabel) : null,
      p.code ? h('span', { className: 'bl-mono bl-muted bl-small' }, p.code) : null);
  }
  function Skeleton(p) {
    var v = p.variant || 'text', lines = num(p.lines, 3), i, o = [];
    if (v === 'circle') return h('span', { className: 'bl-skel bl-skel-circle', style: { width: num(p.size, 40), height: num(p.size, 40) }, 'aria-hidden': 'true' });
    if (v === 'rect') return h('span', { className: 'bl-skel', style: { display: 'block', width: p.width || '100%', height: num(p.height, 80) }, 'aria-hidden': 'true' });
    if (v === 'chart') { for (i = 0; i < 12; i++) o.push(h('span', { key: i, className: 'bl-skel', style: { height: (30 + ((i * 37) % 60)) + '%' } })); return h('div', { className: 'bl-skel-chart', style: { height: num(p.height, 200) }, 'aria-hidden': 'true' }, o); }
    if (v === 'card') return h('div', { className: 'bl-skel-card', 'aria-hidden': 'true' }, h('span', { className: 'bl-skel bl-skel-text', style: { width: '40%' } }), h('span', { className: 'bl-skel', style: { height: 32, width: '60%' } }), h('span', { className: 'bl-skel bl-skel-text', style: { width: '80%' } }));
    if (v === 'list') { for (i = 0; i < lines; i++) o.push(h('div', { key: i, className: 'bl-skel-row' }, h('span', { className: 'bl-skel bl-skel-circle', style: { width: 36, height: 36 } }), h('div', { className: 'bl-grow' }, h('span', { className: 'bl-skel bl-skel-text', style: { width: (50 + (i * 13) % 30) + '%' } }), h('span', { className: 'bl-skel bl-skel-text', style: { width: (30 + (i * 7) % 20) + '%' } })))); return h('div', { 'aria-hidden': 'true' }, o); }
    for (i = 0; i < lines; i++) o.push(h('span', { key: i, className: 'bl-skel bl-skel-text', style: { width: i === lines - 1 ? '60%' : '100%' } }));
    return h('div', { className: 'bl-skel-lines', 'aria-hidden': 'true' }, o);
  }
  function LockedFeature(p) {
    return h('div', { className: cx('bl-locked', p.variant === 'compact' && 'is-compact') },
      h('span', { className: 'bl-locked-ic' }, h(Icon, { name: p.icon || 'chat', size: 24 })), h(Badge, { tone: 'neutral', icon: 'lock', size: 'sm' }, p.badge || 'به‌زودی'),
      h('h3', { className: 'bl-locked-title' }, p.title || 'گفتگو به‌زودی فعال می‌شود'), p.description ? h('p', { className: 'bl-locked-desc' }, p.description) : null,
      list(p.points).length ? h('ul', { className: 'bl-locked-list' }, list(p.points).map(function (t, i) { return h('li', { key: i }, h(Icon, { name: 'check', size: 16, stroke: 2 }), t); })) : null,
      p.note ? h('p', { className: 'bl-locked-note' }, h(Icon, { name: 'info', size: 14 }), p.note) : null);
  }
  function SensitiveSection(p) {
    var hs = useState(bool(p.hidden)), hidden = hs[0], id = useUid('sens');
    return h('section', { className: 'bl-sens', 'aria-labelledby': id },
      h('header', { className: 'bl-sens-head' }, h('span', { className: 'bl-sens-ic' }, h(Icon, { name: 'shield', size: 18 })),
        h('div', { className: 'bl-grow bl-minw0' }, h('h3', { className: 'bl-card-title', id: id }, p.title || 'اطلاعات سلامت'), h('p', { className: 'bl-sens-note' }, p.accessNote || 'فقط برای ورزشکار و مربی‌اش قابل مشاهده است. هر مشاهده و ویرایش ثبت می‌شود.')),
        h(Badge, { tone: 'neutral', icon: 'lock', size: 'sm' }, p.badge || 'محدود')),
      hidden ? h('div', { className: 'bl-sens-hidden' }, h(Icon, { name: 'eye-off', size: 18 }), h('div', { className: 'bl-grow' }, h('div', { className: 'bl-sens-ht' }, p.hiddenTitle || 'جزئیات روی صفحه پنهان است'), h('div', { className: 'bl-muted bl-small' }, p.hiddenNote || 'برای مشاهده، نمایش دهید. این دسترسی در گزارش ثبت می‌شود.')), h(Button, { variant: 'secondary', size: 'sm', icon: 'eye', onClick: function () { hs[1](false); if (p.onReveal) p.onReveal(); } }, 'نمایش'))
        : h('div', { className: 'bl-sens-body' }, p.children, p.hidden !== undefined ? h('div', { style: { marginTop: 12 } }, h(Button, { variant: 'ghost', size: 'sm', icon: 'eye-off', onClick: function () { hs[1](true); } }, 'پنهان کردن')) : null),
      p.footer ? h('footer', { className: 'bl-sens-foot' }, h(Icon, { name: 'history', size: 14 }), p.footer) : null);
  }

  /* ---------- Metrics ---------- */
  function TrendIndicator(p) {
    var v = num(p.value, 0), u = p.unit == null ? '%' : p.unit, g = p.goodDirection || 'up', dir = v > 0 ? 'up' : v < 0 ? 'down' : 'flat';
    var tone = dir === 'flat' || g === 'none' ? 'neutral' : (dir === g ? 'success' : 'error');
    var txt = (v > 0 ? '+' : v < 0 ? '\u2212' : '\u00b1') + fmt(Math.abs(v), num(p.decimals, 1)) + (u === '%' ? '٪' : (u ? ' ' + u : ''));
    return h('span', { className: cx('bl-trend', 'bl-trend-' + tone, p.size === 'sm' && 'bl-trend-sm') },
      h(Icon, { name: dir === 'up' ? 'arrow-up-right' : dir === 'down' ? 'arrow-down-right' : 'arrow-right', size: p.size === 'sm' ? 12 : 14, stroke: 2.25 }),
      h('span', { className: 'bl-sr' }, dir === 'up' ? 'افزایش ' : dir === 'down' ? 'کاهش ' : 'بدون تغییر '), h('span', null, txt),
      p.label ? h('span', { className: 'bl-trend-label' }, p.label) : null);
  }
  function Sparkline(p) {
    var vals = list(p.values).map(function (v) { return v == null ? null : Number(v); }), w = num(p.width, 96), ht = num(p.height, 28), pad = 3;
    var nums = vals.filter(function (v) { return v != null; });
    if (nums.length < 2) return h('svg', { width: w, height: ht, className: 'bl-spark', 'aria-hidden': 'true' }, h('line', { x1: 0, x2: w, y1: ht / 2, y2: ht / 2, className: 'bl-spark-empty' }));
    var mn = Math.min.apply(null, nums), mx = Math.max.apply(null, nums), rng = mx - mn || 1;
    function X(i) { return pad + i * (w - 2 * pad) / (vals.length - 1); } function Y(v) { return ht - pad - (v - mn) / rng * (ht - 2 * pad); }
    var d = '', pen = false; vals.forEach(function (v, i) { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
    var li = vals.length - 1; while (li >= 0 && vals[li] == null) li--;
    return h('svg', { width: w, height: ht, viewBox: '0 0 ' + w + ' ' + ht, className: 'bl-spark', 'aria-hidden': 'true', style: { color: 'var(--' + (p.color || 'viz-1') + ')' } },
      h('path', { d: d, fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinejoin: 'round', strokeLinecap: 'round' }),
      li >= 0 ? h('circle', { cx: X(li), cy: Y(vals[li]), r: 2.5, fill: 'currentColor' }) : null);
  }
  function MetricCard(p) {
    var empty = bool(p.notRecorded) || p.value == null || p.value === '';
    return h('div', { className: cx('bl-metric', bool(p.flat) && 'is-flat', p.size === 'sm' && 'bl-metric-sm') },
      h('div', { className: 'bl-metric-label' }, p.icon ? h(Icon, { name: p.icon, size: 16 }) : null, h('span', null, p.label)),
      h('div', { className: 'bl-metric-row' }, empty ? h('span', { className: 'bl-nr bl-metric-empty' }, p.emptyLabel || 'هنوز داده‌ای نیست') : h('span', { className: 'bl-metric-value' }, p.value, p.unit ? h('span', { className: 'bl-metric-unit' }, p.unit) : null),
        (list(p.spark).length && !empty) ? h(Sparkline, { values: p.spark, width: 80, height: 32, color: p.sparkColor }) : null),
      (!empty && (p.delta != null || p.caption)) ? h('div', { className: 'bl-metric-foot' }, p.delta != null ? h(TrendIndicator, { value: p.delta, unit: p.deltaUnit, goodDirection: p.goodDirection, size: 'sm' }) : null, p.caption ? h('span', { className: 'bl-metric-cap' }, p.caption) : null) : (empty && p.emptyHint ? h('div', { className: 'bl-metric-foot' }, h('span', { className: 'bl-metric-cap' }, p.emptyHint)) : null));
  }
  function StatCard(p) {
    var nr = bool(p.notRecorded) || p.current == null || p.current === '', u = p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '';
    return h('div', { className: cx('bl-stat', bool(p.selected) && 'is-selected') },
      h('div', { className: 'bl-stat-head' }, h('span', { className: 'bl-stat-label' }, p.label), p.date && !nr ? h('span', { className: 'bl-stat-date' }, p.date) : null),
      nr ? h('div', { className: 'bl-stat-value bl-nr' }, 'ثبت نشده') : h('div', { className: 'bl-stat-value' }, p.current, p.unit ? h('span', { className: 'bl-metric-unit' }, p.unit) : null),
      h('dl', { className: 'bl-stat-dl' },
        h('div', null, h('dt', null, nr ? 'آخرین ثبت' : 'قبلی'), h('dd', null, h('bdi', { style: { unicodeBidi: 'isolate', whiteSpace: 'nowrap' } }, p.previous != null ? p.previous + u : '\u2014'), p.previousDate ? h('span', { className: 'bl-muted', style: { display: 'block', whiteSpace: 'nowrap' } }, p.previousDate) : null)),
        h('div', null, h('dt', null, 'تغییر'), h('dd', null, (!nr && p.change != null) ? h(TrendIndicator, { value: p.change, unit: p.changeUnit != null ? p.changeUnit : p.unit, goodDirection: p.goodDirection || 'none', size: 'sm' }) : h('span', { className: 'bl-muted' }, '\u2014')))),
      list(p.spark).length ? h('div', { className: 'bl-stat-spark', style: { width: '100%', overflow: 'hidden' } }, h(Sparkline, { values: p.spark, width: num(p.sparkWidth, 200), height: 28, color: 'viz-1' })) : null);
  }
  function ProgressBar(p) {
    var max = num(p.max, 100), v = Math.max(0, Math.min(num(p.value, 0), max)), pct = max ? v / max * 100 : 0, t = num(p.target);
    return h('div', { className: cx('bl-pbar', p.size && 'bl-pbar-' + p.size) },
      (p.label || p.valueLabel) ? h('div', { className: 'bl-pbar-head' }, h('span', { className: 'bl-pbar-label' }, p.label), h('span', { className: 'bl-pbar-val' }, p.valueLabel != null ? p.valueLabel : Math.round(pct) + '%')) : null,
      h('div', { className: 'bl-pbar-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': v, 'aria-label': p.label || p.ariaLabel, 'aria-valuetext': p.valueLabel },
        h('div', { className: cx('bl-pbar-fill', p.tone && 'bl-bg-' + p.tone), style: { width: pct + '%' } }),
        t !== undefined ? h('div', { className: 'bl-pbar-target', style: { insetInlineStart: (t / max * 100) + '%' }, title: 'هدف' }) : null),
      p.hint ? h('div', { className: 'bl-pbar-hint' }, p.hint) : null);
  }
  function ProgressRing(p) {
    var size = num(p.size, 96), sw = num(p.stroke, size >= 88 ? 8 : 6), r = (size - sw) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(num(p.value, 0), 100));
    return h('div', { className: 'bl-ring', style: { width: size, height: size }, role: 'img', 'aria-label': p.ariaLabel || ((p.label || 'پیشرفت') + ' ' + (p.valueLabel || v + '%')) },
      h('svg', { width: size, height: size, viewBox: '0 0 ' + size + ' ' + size, 'aria-hidden': 'true' },
        h('circle', { cx: size / 2, cy: size / 2, r: r, className: 'bl-ring-track', strokeWidth: sw, fill: 'none' }),
        v > 0 ? h('circle', { cx: size / 2, cy: size / 2, r: r, className: cx('bl-ring-fill', p.tone && 'bl-stroke-' + p.tone), strokeWidth: sw, fill: 'none', strokeDasharray: c, strokeDashoffset: c * (1 - v / 100), transform: 'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')', strokeLinecap: 'round' }) : null),
      h('div', { className: 'bl-ring-center', 'aria-hidden': 'true' }, h('span', { className: size >= 88 ? 'bl-ring-val' : 'bl-ring-val-sm' }, p.valueLabel != null ? p.valueLabel : v + '%'), p.label && size >= 72 ? h('span', { className: 'bl-ring-label' }, p.label) : null));
  }
  function StatusBreakdown(p) {
    var items = list(p.items);
    return h('div', { className: 'bl-sbd' },
      h('div', { className: 'bl-sbd-bar', role: 'img', 'aria-label': items.map(function (i) { return i.value + ' ' + (i.label || STATUS[i.status].label); }).join(', ') }, items.map(function (it, k) {
        var S = STATUS[it.status] || STATUS.planned; return num(it.value, 0) ? h('span', { key: k, className: 'bl-sbd-seg bl-bg-' + (S.tone === 'neutral' ? 'muted' : S.tone), style: { flexGrow: num(it.value, 0) } }) : null;
      })),
      h('ul', { className: 'bl-sbd-list' }, items.map(function (it, k) {
        var S = STATUS[it.status] || STATUS.planned;
        return h('li', { key: k }, h('span', { className: 'bl-tone-' + S.tone }, h(Icon, { name: S.icon, size: 16, stroke: 2 })), h('span', { className: 'bl-sbd-label' }, it.label || S.label), h('span', { className: 'bl-sbd-val' }, fmt(it.value)));
      })));
  }

  /* ---------- Charts ---------- */
  function nice(min, max, count) {
    if (min === max) { min -= 1; max += 1; }
    var raw = (max - min) / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), nrm = raw / mag;
    var step = (nrm <= 1 ? 1 : nrm <= 2 ? 2 : nrm <= 2.5 ? 2.5 : nrm <= 5 ? 5 : 10) * mag;
    var lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, t = [], v;
    for (v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(6));
    return { lo: lo, hi: hi, ticks: t };
  }
  function ChartEmpty(p) {
    return h('div', { className: 'bl-chart-empty', style: { height: num(p.height, 200) } }, h(Icon, { name: p.icon || 'sparkline', size: 22 }), h('div', { className: 'bl-chart-empty-t' }, p.title || 'در این بازه داده‌ای نیست'), p.description ? h('div', { className: 'bl-muted bl-small' }, p.description) : null);
  }
  function LineChart(p) {
    var series = list(p.series), labels = list(p.labels), W0 = num(p.width, 640), H0 = num(p.height, 220), m = { t: 16, r: num(p.padRight, 24), b: 28, l: 44 };
    var all = [], tgt = obj(p.target), ann = list(p.annotations);
    series.forEach(function (s) { list(s.values).forEach(function (v) { if (v != null) all.push(Number(v)); }); });
    if (tgt) all.push(Number(tgt.value));
    if (!all.length) return h(ChartEmpty, { height: H0, title: p.emptyTitle, description: p.emptyDescription });
    var sc = nice(p.yMin != null ? num(p.yMin) : Math.min.apply(null, all), p.yMax != null ? num(p.yMax) : Math.max.apply(null, all), num(p.ticks, 4));
    var n = Math.max(labels.length, Math.max.apply(null, series.map(function (s) { return list(s.values).length; }))), iw = W0 - m.l - m.r, ih = H0 - m.t - m.b;
    function X(i) { return m.l + (n <= 1 ? iw / 2 : i * iw / (n - 1)); } function Y(v) { return m.t + ih - (v - sc.lo) / (sc.hi - sc.lo) * ih; }
    var every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(iw / 64)))), unit = p.unit ? ' ' + p.unit : '';
    var g = [];
    sc.ticks.forEach(function (t, i) { g.push(h('line', { key: 'g' + i, x1: m.l, x2: W0 - m.r, y1: Y(t), y2: Y(t), className: i === 0 ? 'bl-ax-base' : 'bl-ax-grid' })); g.push(h('text', { key: 'gt' + i, x: m.l - 8, y: Y(t) + 4, className: 'bl-ax-t', textAnchor: 'end' }, fmt(t, 1))); });
    labels.forEach(function (l, i) { if (i % every === 0 || i === n - 1) g.push(h('text', { key: 'x' + i, x: X(i), y: H0 - 8, className: 'bl-ax-t', textAnchor: i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle' }, l)); });
    if (tgt) { g.push(h('line', { key: 'tg', x1: m.l, x2: W0 - m.r, y1: Y(tgt.value), y2: Y(tgt.value), className: 'bl-ax-target' })); g.push(h('text', { key: 'tgt', x: W0 - m.r, y: Y(tgt.value) - 6, className: 'bl-ax-t bl-ax-tl', textAnchor: 'end' }, tgt.label || 'هدف')); }
    series.forEach(function (s, si) {
      var vals = list(s.values), col = 'var(--' + (s.color || 'viz-' + (si + 1)) + ')', segs = [], cur = '', gaps = [];
      vals.forEach(function (v, i) { if (v == null) { if (cur) segs.push(cur); cur = ''; return; } cur += (cur ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
      if (cur) segs.push(cur);
      var prev = -1; vals.forEach(function (v, i) { if (v != null) { if (prev >= 0 && i - prev > 1) gaps.push([prev, i]); prev = i; } });
      if (bool(p.area) && si === 0) { var fi = vals.findIndex(function (v) { return v != null; }), la = vals.length - 1; while (la >= 0 && vals[la] == null) la--; var ad = ''; vals.forEach(function (v, i) { if (v != null) ad += (ad ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }); g.push(h('path', { key: 'a' + si, d: ad + 'L' + X(la).toFixed(1) + ' ' + Y(sc.lo) + 'L' + X(fi).toFixed(1) + ' ' + Y(sc.lo) + 'Z', fill: 'var(--viz-area)', stroke: 'none' })); }
      gaps.forEach(function (gp, gi) { g.push(h('line', { key: 'gap' + si + gi, x1: X(gp[0]), y1: Y(vals[gp[0]]), x2: X(gp[1]), y2: Y(vals[gp[1]]), className: 'bl-ax-gap', style: { stroke: col } })); });
      segs.forEach(function (d, k) { g.push(h('path', { key: 's' + si + k, d: d, fill: 'none', style: { stroke: col }, strokeWidth: s.width || 2, strokeDasharray: s.dashed ? '5 4' : undefined, strokeLinejoin: 'round', strokeLinecap: 'round' })); });
      vals.forEach(function (v, i) { if (v != null && (bool(p.points) || s.points)) g.push(h('circle', { key: 'p' + si + i, cx: X(i), cy: Y(v), r: 3, style: { fill: 'var(--surface)', stroke: col }, strokeWidth: 2 })); });
      var li = vals.length - 1; while (li >= 0 && vals[li] == null) li--;
      if (li >= 0 && si === 0 && !bool(p.hideLast)) { g.push(h('circle', { key: 'last' + si, cx: X(li), cy: Y(vals[li]), r: 4, style: { fill: col } })); g.push(h('text', { key: 'lastt' + si, x: X(li) - 8, y: Y(vals[li]) - 10, className: 'bl-ax-val', textAnchor: 'end' }, fmt(vals[li], 1) + unit)); }
    });
    ann.forEach(function (a, k) { var s0 = list(series[0] && series[0].values), v = s0[a.index]; if (v == null) return; g.push(h('g', { key: 'an' + k }, h('rect', { x: X(a.index) - 5, y: Y(v) - 5, width: 10, height: 10, transform: 'rotate(45 ' + X(a.index) + ' ' + Y(v) + ')', className: 'bl-ax-pr' }), a.label ? h('text', { x: X(a.index), y: Y(v) + 20, className: 'bl-ax-t bl-ax-prl', textAnchor: 'middle' }, a.label) : null)); });
    return h('div', { className: 'bl-chart' }, h('svg', { width: '100%', height: H0, viewBox: '0 0 ' + W0 + ' ' + H0, preserveAspectRatio: 'xMinYMin meet', role: 'img', 'aria-label': p.summary || p.ariaLabel || 'Line chart' }, g));
  }
  function BarChart(p) {
    var labels = list(p.labels), series = list(p.series), W0 = num(p.width, 640), H0 = num(p.height, 220), stacked = bool(p.stacked), m = { t: 16, r: 16, b: 28, l: 44 }, tgt = obj(p.target), n = labels.length, unit = p.unit ? ' ' + p.unit : '';
    var totals = labels.map(function (_, i) { var s = 0, mx = 0; series.forEach(function (se) { var v = list(se.values)[i]; if (v != null) { s += Number(v); mx = Math.max(mx, Number(v)); } }); return stacked ? s : mx; });
    var top = Math.max.apply(null, totals.concat(tgt ? [Number(tgt.value)] : [0]));
    if (!n || top === 0 && !series.some(function (se) { return list(se.values).some(function (v) { return v != null; }); })) return h(ChartEmpty, { height: H0, title: p.emptyTitle, description: p.emptyDescription });
    var sc = nice(0, p.yMax != null ? num(p.yMax) : top, num(p.ticks, 4)), iw = W0 - m.l - m.r, ih = H0 - m.t - m.b, band = iw / n, inner = Math.min(band * 0.64, num(p.maxBar, 40));
    function Y(v) { return m.t + ih - v / sc.hi * ih; }
    var g = [];
    sc.ticks.forEach(function (t, i) { g.push(h('line', { key: 'g' + i, x1: m.l, x2: W0 - m.r, y1: Y(t), y2: Y(t), className: i === 0 ? 'bl-ax-base' : 'bl-ax-grid' })); g.push(h('text', { key: 'gt' + i, x: m.l - 8, y: Y(t) + 4, className: 'bl-ax-t', textAnchor: 'end' }, fmt(t, 1) + (p.tickSuffix || ''))); });
    labels.forEach(function (l, i) {
      var cx0 = m.l + band * i + band / 2, x0 = cx0 - inner / 2, acc = 0, anyVal = false;
      g.push(h('text', { key: 'x' + i, x: cx0, y: H0 - 8, className: 'bl-ax-t', textAnchor: 'middle' }, l));
      series.forEach(function (se, si) {
        var v = list(se.values)[i], col = 'var(--' + (se.color || 'viz-' + (si + 1)) + ')';
        if (v == null) return; anyVal = true; v = Number(v);
        var bw = stacked ? inner : (inner - (series.length - 1) * 2) / series.length, bx = stacked ? x0 : x0 + si * (bw + 2);
        if (v === 0) { if (!stacked) { g.push(h('rect', { key: 'b' + i + si, x: bx, y: Y(0) - 2, width: bw, height: 2, style: { fill: col } })); if (bool(p.valueLabels)) g.push(h('text', { key: 'v' + i + si, x: bx + bw / 2, y: Y(0) - 8, className: 'bl-ax-val', textAnchor: 'middle' }, '0')); } return; }
        var y1 = stacked ? Y(acc + v) : Y(v), y0 = stacked ? Y(acc) : Y(0);
        g.push(h('rect', { key: 'b' + i + si, x: bx, y: y1 + (stacked && acc ? 1 : 0), width: bw, height: Math.max(1, y0 - y1 - (stacked && acc ? 1 : 0)), rx: stacked ? 0 : 2, style: { fill: col } }, h('title', null, (se.name ? se.name + ', ' : '') + l + ': ' + fmt(v, 1) + unit)));
        if (bool(p.valueLabels) && !stacked) g.push(h('text', { key: 'v' + i + si, x: bx + bw / 2, y: y1 - 6, className: 'bl-ax-val', textAnchor: 'middle' }, fmt(v, 1)));
        acc += v;
      });
      if (!anyVal) g.push(h('text', { key: 'nd' + i, x: cx0, y: Y(0) - 8, className: 'bl-ax-t bl-ax-nd', textAnchor: 'middle' }, '\u2013'));
    });
    if (tgt) { g.push(h('line', { key: 'tg', x1: m.l, x2: W0 - m.r, y1: Y(tgt.value), y2: Y(tgt.value), className: 'bl-ax-target' })); g.push(h('text', { key: 'tgt', x: W0 - m.r, y: Y(tgt.value) - 6, className: 'bl-ax-t bl-ax-tl', textAnchor: 'end' }, tgt.label || 'هدف')); }
    return h('div', { className: 'bl-chart' }, h('svg', { width: '100%', height: H0, viewBox: '0 0 ' + W0 + ' ' + H0, preserveAspectRatio: 'xMinYMin meet', role: 'img', 'aria-label': p.summary || 'Bar chart' }, g));
  }
  function ChartLegend(p) {
    return h('ul', { className: 'bl-legend' }, list(p.items).map(function (it, i) {
      return h('li', { key: i }, h('span', { className: cx('bl-legend-sw', it.dashed && 'is-dashed', it.shape === 'bar' && 'is-bar', it.shape === 'diamond' && 'is-diamond'), style: { color: 'var(--' + (it.color || 'viz-' + (i + 1)) + ')' }, 'aria-hidden': 'true' }), it.label);
    }));
  }
  function chartTableFrom(p) {
    var t = obj(p.table); if (t && t.columns) return t;
    var found = [], walk = function (kids) { React.Children.forEach(kids, function (c) { if (!c || !c.props) return; var q = c.props; if (q.series && q.labels) found.push({ k: 'series', q: q }); else if (q.first != null && q.current != null) found.push({ k: 'cmp', q: q }); if (q.children) walk(q.children); }); };
    walk(p.children);
    if (!found.length) return null;
    var fmtV = function (v, u) { return v == null || v === '' ? '—' : fmt(Number(v), 2) + (u ? ' ' + u : ''); };
    if (found[0].k === 'cmp') return { columns: [{ key: 'l', label: 'شاخص' }, { key: 'a', label: 'اولین' }, { key: 'b', label: 'فعلی' }, { key: 'd', label: 'تغییر' }], rows: found.filter(function (f) { return f.k === 'cmp'; }).map(function (f, i) { var q = f.q, a = num(q.first), b = num(q.current); return { id: String(i), l: q.label, a: fmtV(a, q.unit) + (q.firstDate ? ' · ' + q.firstDate : ''), b: fmtV(b, q.unit) + (q.currentDate ? ' · ' + q.currentDate : ''), d: (a ? (b >= a ? '+' : '') + fmt((b - a) / a * 100, 1) + '٪' : '—') }; }) };
    var q = found[0].q, S = list(q.series), L = list(q.labels);
    var cols = [{ key: 'x', label: q.xLabel || (L.some(function (l) { return !l; }) ? 'دوره' : 'مورد') }].concat(S.map(function (s, i) { return { key: 's' + i, label: s.name || ('سری ' + (i + 1)) }; }));
    var rows = L.map(function (lab, j) { var r = { id: String(j), x: lab || (L[j - 1] ? L[j - 1] + ' (۲)' : '—') }; S.forEach(function (s, i) { r['s' + i] = fmtV(list(s.values)[j], q.unit); }); return r; });
    return { columns: cols, rows: rows };
  }
  function ChartContainer(p) {
    var ranges = list(p.ranges), tv = useState(false), showT = tv[0], tbl = showT ? chartTableFrom(p) : null;
    return h('section', { className: cx('bl-chartbox', bool(p.flat) && 'is-flat') },
      h('header', { className: 'bl-chartbox-head' }, h('div', { className: 'bl-grow bl-minw0' }, h('h3', { className: 'bl-card-title' }, p.title), p.subtitle ? h('p', { className: 'bl-card-sub' }, p.subtitle) : null),
        ranges.length ? h(SegmentedControl, { options: ranges, value: p.range, size: 'sm', label: 'بازه زمانی', onChange: p.onRange }) : null),
      p.summary ? h('div', { className: 'bl-chartbox-summary' }, p.summary) : null,
      list(p.legend).length ? h(ChartLegend, { items: p.legend }) : null,
      h('div', { className: 'bl-chartbox-body' }, bool(p.loading) ? h(Skeleton, { variant: 'chart', height: num(p.height, 200) }) : bool(p.error) ? h(ErrorState, { title: p.errorTitle || 'نمودار بارگذاری نشد', description: p.errorDescription || 'داده‌ها محفوظ است. کمی بعد دوباره تلاش کنید.', actionLabel: 'تلاش دوباره', onAction: p.onRetry, compact: true }) : bool(p.empty) ? h(ChartEmpty, { title: p.emptyTitle, description: p.emptyDescription, height: num(p.height, 200) }) : showT ? (tbl ? h(Table, { columns: tbl.columns, rows: tbl.rows, dense: true }) : h('p', { className: 'bl-muted' }, 'داده‌ای برای نمایش جدولی نیست.')) : p.children),
      (p.footnote || p.tableToggle !== false) ? h('footer', { className: 'bl-chartbox-foot' }, p.footnote ? h('span', null, p.footnote) : h('span', null), p.tableToggle === false || p.tableToggle === 'false' ? null : h('button', { type: 'button', className: 'bl-link-btn', 'aria-pressed': showT, onClick: function () { tv[1](!showT); if (p.onTable) p.onTable(!showT); } }, h(Icon, { name: showT ? 'bar-chart' : 'list', size: 14 }), showT ? 'نمایش به‌صورت نمودار' : (p.tableLabel || 'نمایش به‌صورت جدول'))) : null);
  }
  function ComparisonBar(p) {
    var a = num(p.first, 0), b = num(p.current, 0), mx = Math.max(a, b) * 1.06 || 1, lower = bool(p.lowerIsBetter), pct = a ? (b - a) / a * 100 : 0, u = p.unit ? ' ' + p.unit : '';
    return h('div', { className: 'bl-cmp' },
      h('div', { className: 'bl-cmp-head' }, h('span', { className: 'bl-cmp-label' }, p.label), h(TrendIndicator, { value: +pct.toFixed(1), goodDirection: lower ? 'down' : 'up', size: 'sm' })),
      [['اولین', a, p.firstDate, 'is-first'], ['فعلی', b, p.currentDate, 'is-cur']].map(function (r) {
        return h('div', { key: r[0], className: 'bl-cmp-row' }, h('span', { className: 'bl-cmp-k' }, r[0]), h('div', { className: 'bl-cmp-track', 'aria-hidden': 'true' }, h('div', { className: 'bl-cmp-bar ' + r[3], style: { width: (r[1] / mx * 100) + '%' } })), h('span', { className: 'bl-cmp-v' }, fmt(r[1], 2) + u), r[2] ? h('span', { className: 'bl-cmp-d' }, r[2]) : null);
      }));
  }

  /* ---------- Media ---------- */
  function VideoPlayer(p) {
    var st = p.state || 'idle', R = W.React;
    var toSec = function (s) { var m = String(s || '0:45').split(':'); return (+m[0]) * 60 + (+m[1] || 0); };
    var fmtT = function (t) { t = Math.round(t); return fmt(Math.floor(t / 60)) + ':' + (t % 60 < 10 ? '۰' : '') + fmt(t % 60); };
    var total = toSec(p.duration), ps = useState(st === 'playing'), pos = useState(0), cc = useState(bool(p.captions)), playing = ps[0];
    R.useEffect(function () {
      if (!playing) return;
      var t = setInterval(function () { pos[1](function (x) { if (x + 0.25 >= total) { ps[1](false); return total; } return x + 0.25; }); }, 250);
      return function () { clearInterval(t); };
    }, [playing, total]);
    var toggle = function () { if (!playing && pos[0] >= total) pos[1](0); ps[1](!playing); };
    if (st === 'empty') return h('div', { className: 'bl-video is-empty' }, h(Icon, { name: 'video', size: 28 }), h('div', { className: 'bl-video-empty-t' }, p.emptyTitle || 'هنوز ویدیویی نیست'), p.emptyAction ? h(Button, { variant: 'secondary', size: 'sm', icon: 'upload', onClick: p.onEmptyAction }, p.emptyAction) : null);
    var pct = total ? pos[0] / total * 100 : 0;
    return h('div', { className: cx('bl-video', st === 'error' && 'is-error'), role: 'region', 'aria-label': 'ویدیو: ' + (p.title || 'نمایش حرکت') },
      h('div', { className: 'bl-video-stage', onClick: st === 'idle' || st === 'playing' ? toggle : undefined, style: { cursor: 'pointer' } },
        st === 'error' ? h('div', { className: 'bl-video-msg' }, h(Icon, { name: 'alert-circle', size: 24 }), h('span', null, 'این ویدیو در حال حاضر قابل پخش نیست.'), h(Button, { variant: 'secondary', size: 'sm', icon: 'refresh' }, 'تلاش دوباره'))
          : st === 'loading' ? h(Spinner, { size: 'lg', label: 'در حال بارگذاری ویدیو' })
            : (!playing ? h('button', { type: 'button', className: 'bl-video-play', 'aria-label': 'پخش ' + (p.title || 'ویدیو') }, h(Icon, { name: 'play', size: 26 })) : null),
        p.title && !playing ? h('div', { className: 'bl-video-title' }, p.title) : null,
        cc[0] && playing ? h('div', { style: { position: 'absolute', bottom: 12, insetInline: 0, textAlign: 'center' } }, h('span', { style: { background: 'rgba(0,0,0,.7)', color: '#fff', padding: '4px 10px', borderRadius: 4, fontSize: 14 } }, p.caption || 'میله را کنترل‌شده تا پایین سینه پایین بیاورید.')) : null),
      st !== 'error' ? h('div', { className: 'bl-video-bar' },
        h('button', { type: 'button', className: 'bl-video-ctl', 'aria-label': playing ? 'توقف' : 'پخش', onClick: toggle }, h(Icon, { name: playing ? 'pause' : 'play', size: 16 })),
        h('span', { className: 'bl-video-time', dir: 'ltr' }, fmtT(pos[0]) + ' / ' + fmtT(total)),
        h('div', { className: 'bl-video-track', role: 'slider', 'aria-label': 'جابه‌جایی', 'aria-valuenow': Math.round(pct), 'aria-valuemin': 0, 'aria-valuemax': 100, tabIndex: 0, style: { cursor: 'pointer' }, onClick: function (e) { var r = e.currentTarget.getBoundingClientRect(), rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; var f = rtl ? (r.right - e.clientX) / r.width : (e.clientX - r.left) / r.width; pos[1](Math.max(0, Math.min(1, f)) * total); } }, h('div', { className: 'bl-video-prog', style: { width: pct + '%' } })),
        h('button', { type: 'button', className: 'bl-video-ctl', 'aria-label': 'زیرنویس', 'aria-pressed': cc[0], onClick: function () { cc[1](!cc[0]); }, style: cc[0] ? { color: 'var(--brand-primary)' } : undefined }, h('span', { className: 'bl-video-cc' }, 'CC')),
        h('button', { type: 'button', className: 'bl-video-ctl', 'aria-label': 'تمام صفحه', onClick: function (e) { var el = e.currentTarget.closest('.bl-video'); if (el && el.requestFullscreen) el.requestFullscreen().catch(function () {}); } }, h(Icon, { name: 'maximize', size: 16 }))) : null);
  }

  /* ---------- Coaching domain ---------- */
  var LEVELS = { 'مبتدی': 1, 'متوسط': 2, 'پیشرفته': 3,  beginner: 1, intermediate: 2, advanced: 3 };
  function Difficulty(p) { var lv = LEVELS[(p.level || '').toLowerCase()] || 1; return h('span', { className: 'bl-diff-lv' }, h('span', { className: 'bl-diff-bars', 'aria-hidden': 'true' }, [1, 2, 3].map(function (i) { return h('span', { key: i, className: i <= lv ? 'is-on' : '' }); })), p.level); }
  function ExerciseCard(p) {
    var metrics = list(p.metrics), v = p.variant || 'grid';
    if (v === 'row') return h('div', { className: cx('bl-exrow', bool(p.selected) && 'is-selected', bool(p.dragging) && 'is-dragging') },
      bool(p.draggable) ? h('span', { className: 'bl-grip', 'aria-hidden': 'true' }, h(Icon, { name: 'grip', size: 16 })) : null,
      h('span', { className: 'bl-exrow-thumb', 'aria-hidden': 'true' }, h(Icon, { name: bool(p.hasVideo) ? 'play' : 'image', size: 14 })),
      h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-exrow-name' }, p.name), h('div', { className: 'bl-exrow-meta' }, [p.category, p.equipment].filter(Boolean).join(' \u00b7 '))),
      p.actionIcon === 'none' ? null : h(IconButton, { icon: p.actionIcon || 'plus', label: 'افزودن ' + p.name, size: 'sm', variant: 'secondary', onClick: p.onAction }));
    return h('article', { className: cx('bl-excard', bool(p.selected) && 'is-selected', p.demoState && 'is-' + p.demoState), style: (p.to || p.onClick) ? { cursor: 'pointer' } : undefined, onClick: (p.to || p.onClick) ? function (e) { if (p.onClick) p.onClick(e); if (p.to && window.blGo) window.blGo(p.to); } : undefined },
      h('div', { className: 'bl-excard-media' }, bool(p.hasVideo) ? h('span', { className: 'bl-excard-play' }, h(Icon, { name: 'play', size: 14 }), p.duration || 'ویدیو') : h('span', { className: 'bl-excard-nomedia' }, h(Icon, { name: 'image', size: 16 }), 'بدون رسانه'), p.sport ? h('span', { className: 'bl-excard-sport' }, p.sport) : null),
      h('div', { className: 'bl-excard-body' }, h('h3', { className: 'bl-excard-name' }, p.name), h('div', { className: 'bl-excard-meta' }, [p.category, p.equipment].filter(Boolean).join(' \u00b7 ')),
        p.difficulty ? h(Difficulty, { level: p.difficulty }) : null,
        metrics.length ? h('div', { className: 'bl-excard-metrics', 'aria-label': 'شاخص‌های پایش‌شده' }, metrics.map(function (m) { return h('span', { key: m, className: 'bl-chip' }, m); })) : null),
      p.usage != null ? h('footer', { className: 'bl-excard-foot' }, h(Icon, { name: 'layers', size: 14 }), p.usage) : null);
  }
  function WorkoutCard(p) {
    var st = p.status || 'planned', v = p.variant || 'default', done = num(p.setsDone, 0), total = num(p.setsTotal);
    if (st === 'rest') return h('article', { className: cx('bl-wcard', 'is-rest', v === 'hero' && 'is-hero') }, p.eyebrow ? h('div', { className: 'bl-wcard-eyebrow' }, p.eyebrow) : null, h('h3', { className: 'bl-wcard-title' }, h(Icon, { name: 'moon', size: 20 }), p.title || 'روز استراحت'), p.subtitle ? h('p', { className: 'bl-wcard-meta' }, p.subtitle) : null);
    return h('article', { className: cx('bl-wcard', v === 'hero' && 'is-hero', v === 'compact' && 'is-compact') },
      h('div', { className: 'bl-wcard-top' }, h('div', { className: 'bl-grow bl-minw0' }, p.eyebrow ? h('div', { className: 'bl-wcard-eyebrow' }, p.eyebrow) : null, h('h3', { className: 'bl-wcard-title' }, p.title),
        h('div', { className: 'bl-wcard-meta' }, [p.subtitle, p.exercises != null ? fmt(p.exercises) + ' حرکت' : null, p.duration].filter(Boolean).join(' \u00b7 '))), h(Badge, { status: st, size: 'sm' })),
      (total !== undefined && v !== 'compact') ? h(ProgressBar, { value: done, max: total, label: 'پیشرفت', valueLabel: fmt(done) + ' از ' + fmt(total) + ' ست \u00b7 ٪' + fmt(Math.round(done / total * 100)), size: v === 'hero' ? 'lg' : undefined }) : null,
      p.ctaLabel ? h(Button, { variant: 'primary', size: v === 'hero' ? 'lg' : 'md', fullWidth: v === 'hero', iconRight: 'arrow-left', to: p.ctaTo, onClick: p.onCta }, p.ctaLabel) : null);
  }
  var KIND = { template: { icon: 'layers', label: 'قالب', tone: 'neutral' }, copy: { icon: 'link', label: 'نسخه ورزشکار', tone: 'info' }, customized: { icon: 'git-branch', label: 'شخصی‌سازی‌شده', tone: 'brand' } };
  function ProgramCard(p) {
    var K = KIND[p.kind || 'template'], acts = list(p.actions), ms = useState(false), open = ms[0];
    return h('article', { className: cx('bl-pcard', bool(p.selected) && 'is-selected'), style: Object.assign({ position: 'relative' }, (p.to || p.onClick) ? { cursor: 'pointer' } : {}), onClick: (p.to || p.onClick) ? function (e) { if (e.target.closest('button,[role=menu]')) return; if (p.onClick) p.onClick(e); if (p.to && window.blGo) window.blGo(p.to); } : undefined },
      h('div', { className: 'bl-pcard-top' }, h(Badge, { tone: K.tone, icon: K.icon, size: 'sm' }, K.label), p.version ? h('span', { className: 'bl-pcard-ver' }, p.version) : null, h('span', { className: 'bl-grow' }), h('div', { style: { position: 'relative' }, onBlur: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) ms[1](false); } }, h(IconButton, { icon: 'more', label: 'اقدامات ' + p.name, size: 'sm', onClick: function () { ms[1](!open); } }),
        open && acts.length ? h('div', { className: 'bl-menu', role: 'menu', style: { position: 'absolute', top: 'calc(100% + 4px)', insetInlineEnd: 0, zIndex: 30, minWidth: 180 } }, acts.map(function (a, i) { return h('button', { key: i, type: 'button', role: 'menuitem', className: cx('bl-menu-item', a.destructive && 'bl-text-error'), style: { width: '100%', cursor: 'pointer', textAlign: 'start' }, onMouseDown: function (e) { e.preventDefault(); }, onClick: function () { ms[1](false); if (a.onClick) a.onClick(); if (a.to && window.blGo) window.blGo(a.to); } }, a.icon ? h(Icon, { name: a.icon, size: 16 }) : null, h('span', { className: 'bl-menu-label' }, a.label)); })) : null)),
      h('h3', { className: 'bl-pcard-name' }, p.name), p.goal ? h('p', { className: 'bl-pcard-goal' }, p.goal) : null,
      h('dl', { className: 'bl-pcard-dl' }, [['مدت', p.weeks], ['تکرار', p.frequency], ['رشته', p.sport]].filter(function (r) { return r[1]; }).map(function (r) { return h('div', { key: r[0] }, h('dt', null, r[0]), h('dd', null, r[1])); })),
      h('footer', { className: 'bl-pcard-foot' }, p.assigned != null ? h('span', { className: 'bl-pcard-assigned' }, h(Icon, { name: 'users', size: 14 }), p.assigned) : null, p.updated ? h('span', { className: 'bl-muted' }, p.updated) : null));
  }
  function AthleteCard(p) {
    var flags = list(p.flags);
    return h('article', { className: 'bl-acard' },
      h('div', { className: 'bl-acard-top' }, h(Avatar, { name: p.name, size: 'lg' }), h('div', { className: 'bl-grow bl-minw0' }, h('h3', { className: 'bl-acard-name' }, p.name), h('div', { className: 'bl-acard-meta' }, [p.goal, p.sport].filter(Boolean).join(' \u00b7 '))), h(Badge, { status: p.status || 'active', size: 'sm' })),
      p.program ? h('div', { className: 'bl-acard-prog' }, h(Icon, { name: 'clipboard', size: 14 }), h('span', { className: 'bl-grow bl-minw0 bl-ellipsis' }, p.program), p.week ? h('span', { className: 'bl-muted' }, p.week) : null) : h('div', { className: 'bl-acard-prog bl-muted' }, h(Icon, { name: 'clipboard', size: 14 }), 'برنامه‌ای اختصاص نیافته'),
      h('div', { className: 'bl-acard-stats' }, [['تمرین‌ها', p.workouts], ['تغذیه', p.nutrition], ['ریکاوری', p.recovery]].map(function (r) { return h('div', { key: r[0] }, h('span', { className: 'bl-acard-k' }, r[0]), h('span', { className: 'bl-acard-v' }, r[1] != null ? r[1] : h('span', { className: 'bl-nr' }, 'بدون داده'))); })),
      flags.length ? h('div', { className: 'bl-acard-flags' }, flags.map(function (f, i) { return h(Badge, { key: i, tone: f.tone, icon: f.icon, size: 'sm' }, f.label); })) : null,
      p.lastActive ? h('div', { className: 'bl-acard-foot' }, 'Last active ' + p.lastActive) : null);
  }
  function PRCard(p) {
    var isNew = bool(p.isNew);
    return h('article', { className: cx('bl-prcard', isNew && 'is-new', p.size === 'sm' && 'is-sm') },
      h('span', { className: 'bl-prcard-ic', 'aria-hidden': 'true' }, h(Icon, { name: p.icon || 'trophy', size: p.size === 'sm' ? 18 : 20 })),
      h('div', { className: 'bl-grow bl-minw0' },
        h('div', { className: 'bl-prcard-top' }, h('h3', { className: 'bl-prcard-ex' }, p.exercise), isNew ? h(Badge, { tone: 'record', size: 'sm' }, 'رکورد جدید') : null),
        h('div', { className: 'bl-prcard-type' }, [p.type, p.date].filter(Boolean).join(' \u00b7 ')),
        h('div', { className: 'bl-prcard-val' }, p.value, p.unit ? h('span', { className: 'bl-metric-unit' }, p.unit) : null),
        p.previous ? h('div', { className: 'bl-prcard-prev' }, h('span', null, 'قبلی ' + p.previous), p.delta != null ? h(TrendIndicator, { value: p.delta, unit: p.deltaUnit, goodDirection: bool(p.lowerIsBetter) ? 'down' : 'up', size: 'sm' }) : null) : null));
  }
  function renderRx(e) {
    var out = [];
    function add(k, v, from) { if (!v) return; if (out.length) out.push(h('span', { key: k + 's', className: 'bl-sep', 'aria-hidden': 'true' }, '\u00b7')); out.push(from ? h('span', { key: k, className: 'bl-diff' }, h('del', null, from), h('ins', null, v)) : h('span', { key: k }, v)); }
    add('s', e.sets, e.setsFrom); add('l', e.load, e.loadFrom); add('r', e.rest, e.restFrom); add('p', e.rpe, e.rpeFrom);
    return out;
  }
  function ProgramDay(p) {
    var ex = list(p.exercises), rest = bool(p.rest);
    return h('section', { className: cx('bl-pday', bool(p.selected) && 'is-selected', rest && 'is-rest', bool(p.dropTarget) && 'is-drop', bool(p.compact) && 'is-compact'), 'aria-label': p.day + (rest ? '، روز استراحت' : '، ' + (p.focus || '')) },
      h('header', { className: 'bl-pday-head' }, h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-pday-day' }, p.day), h('div', { className: 'bl-pday-focus' }, rest ? 'استراحت' : (p.focus || 'روز بدون عنوان'))), bool(p.readOnly) ? null : h(IconButton, { icon: 'more', label: 'اقدامات ' + p.day, size: 'sm', onClick: p.onMore })),
      rest ? h('div', { className: 'bl-pday-rest' }, h(Icon, { name: 'moon', size: 18 }), h('span', null, 'روز استراحت'), bool(p.readOnly) ? null : h('span', { className: 'bl-muted bl-small' }, 'یک حرکت اینجا رها کنید تا روز تمرین شود'))
        : h('ol', { className: 'bl-pday-list' }, ex.map(function (e, i) {
          return h('li', { key: i, className: cx('bl-pex', e.selected && 'is-selected', e.dragging && 'is-dragging', e.changed && 'is-changed', e.ghost && 'is-ghost') },
            e.dropBefore ? h('span', { className: 'bl-drop-line', 'aria-hidden': 'true' }) : null,
            bool(p.readOnly) ? null : h('span', { className: 'bl-grip', 'aria-hidden': 'true' }, h(Icon, { name: 'grip', size: 14 })),
            h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-pex-name' }, h('span', { className: 'bl-pex-idx' }, e.code || String.fromCharCode(65 + i)), h('span', { className: 'bl-ellipsis' }, e.name)),
              h('div', { className: 'bl-pex-rx' }, renderRx(e)),
              e.note ? h('div', { className: 'bl-pex-note' }, h(Icon, { name: 'file-text', size: 12 }), e.note) : null,
              e.changed ? h('div', { className: 'bl-pex-chg' }, h(Icon, { name: 'git-branch', size: 12 }), 'فقط برای این ورزشکار تغییر کرده') : null));
        })),
      (!rest && !bool(p.readOnly)) ? h('button', { type: 'button', className: 'bl-pday-add' }, h(Icon, { name: 'plus', size: 14 }), 'افزودن حرکت') : null,
      p.summary ? h('footer', { className: 'bl-pday-foot' }, p.summary) : null);
  }
  function SetRow(p) {
    if (bool(p.header)) return h('div', { className: 'bl-setrow is-header', 'aria-hidden': 'true' }, h('span', null, 'ست'), h('span', null, 'قبلی'), h('span', null, p.unit || 'kg'), h('span', null, 'تکرار'), h('span', null, 'انجام شد'));
    var st = p.state || 'pending', unit = p.unit || 'kg', dis = st === 'skipped';
    return h('div', { className: cx('bl-setrow', 'is-' + st), role: 'group', 'aria-label': 'Set ' + p.index + (st === 'done' ? ', completed' : st === 'skipped' ? ', skipped' : '') },
      h('span', { className: 'bl-setrow-n' }, p.index), h('span', { className: 'bl-setrow-prev' }, p.previous || '\u2014'),
      h('div', { className: 'bl-setrow-in' }, h('input', { className: 'bl-setrow-input', inputMode: 'decimal', 'aria-label': 'Weight in ' + unit, defaultValue: p.weight, placeholder: p.weightPlaceholder, disabled: dis || undefined, onChange: p.onWeight ? function (e) { p.onWeight(e.target.value); } : undefined })),
      h('div', { className: 'bl-setrow-in' }, h('input', { className: 'bl-setrow-input', inputMode: 'numeric', 'aria-label': 'تکرار', defaultValue: p.reps, placeholder: p.repsPlaceholder, disabled: dis || undefined, onChange: p.onReps ? function (e) { p.onReps(e.target.value); } : undefined })),
      h('button', { type: 'button', className: cx('bl-setrow-done', st === 'done' && 'is-on'), 'aria-pressed': st === 'done', 'aria-label': st === 'done' ? 'انجام شد، برای بازگردانی بزنید' : 'ثبت ست ' + p.index, disabled: dis || undefined, onClick: p.onToggle }, h(Icon, { name: dis ? 'minus' : 'check', size: 20, stroke: 2.25 })),
      bool(p.isPR) ? h('span', { className: 'bl-setrow-pr' }, h(Icon, { name: 'trophy', size: 12, stroke: 2 }), 'رکورد') : null);
  }
  var ATTN = { missed: { tone: 'error', icon: 'x-circle' }, down: { tone: 'warning', icon: 'trend-down' }, pr: { tone: 'record', icon: 'trophy' }, soreness: { tone: 'warning', icon: 'activity' }, nutrition: { tone: 'warning', icon: 'utensils' }, info: { tone: 'info', icon: 'info' } };
  function AttentionItem(p) {
    var K = ATTN[p.kind] || ATTN.info;
    return h('div', { className: 'bl-attn' }, h(Avatar, { name: p.name, size: 'md' }),
      h('div', { className: 'bl-grow bl-minw0' }, h('div', { className: 'bl-attn-top' }, h('span', { className: 'bl-attn-name' }, p.name), h(Badge, { tone: K.tone, icon: K.icon, size: 'sm' }, p.reason)), h('div', { className: 'bl-attn-detail' }, p.detail)),
      p.time ? h('span', { className: 'bl-attn-time' }, p.time) : null, h(Button, { variant: 'secondary', size: 'sm', to: p.to, onClick: p.onAction }, p.actionLabel || 'مشاهده'));
  }
  var MEAL = { followed: { tone: 'success', icon: 'check-circle', label: 'رعایت شد' }, partial: { tone: 'warning', icon: 'circle-half', label: 'تا حدی رعایت شد' }, skipped: { tone: 'error', icon: 'x-circle', label: 'رعایت نشد' }, unlogged: { tone: 'neutral', icon: 'circle', label: 'ثبت نشده' } };
  function MealCard(p) {
    var st = p.status || 'unlogged', ed = bool(p.editable);
    return h('article', { className: 'bl-meal' },
      h('header', { className: 'bl-meal-head' }, h('div', { className: 'bl-grow bl-minw0' }, h('h3', { className: 'bl-meal-name' }, p.meal), p.time ? h('span', { className: 'bl-meal-time' }, p.time) : null), !ed ? h(Badge, { tone: MEAL[st].tone, icon: MEAL[st].icon, size: 'sm' }, MEAL[st].label) : null),
      h('p', { className: 'bl-meal-items' }, p.items), p.macros ? h('div', { className: 'bl-meal-macros' }, p.macros) : null,
      ed ? h(SegmentedControl, { options: [{ value: 'followed', label: 'رعایت شد' }, { value: 'partial', label: 'تا حدی' }, { value: 'skipped', label: 'رد شد' }], value: st === 'unlogged' ? null : st, size: 'md', fullWidth: true, label: 'Did you follow ' + p.meal + '?', onChange: p.onChange }) : null);
  }
  function MacroSummary(p) {
    return h('div', { className: cx('bl-macros', p.layout === 'grid' && 'is-grid') }, list(p.items).map(function (r, i) {
      var v = r.value == null ? null : num(r.value), t = num(r.target, 1);
      return h('div', { key: i, className: 'bl-macro' },
        h('div', { className: 'bl-macro-head' }, h('span', { className: 'bl-macro-label' }, r.label), h('span', { className: 'bl-macro-val' }, v == null ? h('span', { className: 'bl-nr' }, 'ثبت نشده') : [fmt(v, 1), h('span', { key: 't', className: 'bl-muted' }, ' / ' + fmt(t, 1) + ' ' + (r.unit || ''))])),
        h('div', { className: 'bl-pbar-track', role: 'progressbar', 'aria-label': r.label, 'aria-valuenow': v == null ? undefined : v, 'aria-valuemax': t, 'aria-valuemin': 0 }, v != null ? h('div', { className: 'bl-pbar-fill', style: { width: Math.min(100, v / t * 100) + '%' } }) : null));
    }));
  }

  var Baseline = {
    Icon: Icon, ICON_NAMES: ICON_NAMES, BrandMark: BrandMark,
    Button: Button, IconButton: IconButton, Dropdown: Dropdown, Menu: Menu,
    TextField: TextField, Select: Select, SearchField: SearchField, Checkbox: Checkbox, Radio: Radio, RadioGroup: RadioGroup, Switch: Switch, Slider: Slider, SegmentedControl: SegmentedControl, DatePicker: DatePicker, NumberStepper: NumberStepper, ScaleInput: ScaleInput, FileUpload: FileUpload, BrandColorField: BrandColorField,
    Sidebar: Sidebar, TopBar: TopBar, PageHeader: PageHeader, Tabs: Tabs, Breadcrumbs: Breadcrumbs, BottomNav: BottomNav, MobileHeader: MobileHeader, StepIndicator: StepIndicator,
    Card: Card, Accordion: Accordion, Modal: Modal, Drawer: Drawer, Tooltip: Tooltip,
    Badge: Badge, Tag: Tag, Avatar: Avatar, DescriptionList: DescriptionList, ValueDisplay: ValueDisplay, ListRow: ListRow, Table: Table, DataTable: DataTable, Calendar: Calendar,
    MetricCard: MetricCard, StatCard: StatCard, TrendIndicator: TrendIndicator, ProgressBar: ProgressBar, ProgressRing: ProgressRing, StatusBreakdown: StatusBreakdown,
    ChartContainer: ChartContainer, ChartLegend: ChartLegend, LineChart: LineChart, BarChart: BarChart, Sparkline: Sparkline, ComparisonBar: ComparisonBar,
    Toast: Toast, Banner: Banner, EmptyState: EmptyState, LoadingState: LoadingState, Spinner: Spinner, ErrorState: ErrorState, Skeleton: Skeleton, LockedFeature: LockedFeature,
    VideoPlayer: VideoPlayer,
    ExerciseCard: ExerciseCard, WorkoutCard: WorkoutCard, ProgramCard: ProgramCard, AthleteCard: AthleteCard, PRCard: PRCard, ProgramDay: ProgramDay, SetRow: SetRow, AttentionItem: AttentionItem, MealCard: MealCard, MacroSummary: MacroSummary, SensitiveSection: SensitiveSection
  };
  W.Baseline = Object.assign(W.Baseline || {}, Baseline);
})();
