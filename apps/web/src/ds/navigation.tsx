import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useCoachBrand, useLiveAthleteCount } from '@/data/panel';
import { logout } from '@/data/session';
import { faDigits } from '@/lib/format';
import { go, href } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { IconButton } from './actions';
import { Badge } from './data';
import { SearchField } from './forms';
import { Icon, type IconName } from './Icon';
import { Avatar, BrandMark } from './identity';
import { ThemeToggle } from './ThemeToggle';
import { cx, fmt, num, useSynced, type Numeric } from './utils';
import type { Tone } from './status';

type IconRef = IconName | (string & {});
type NavItem = { id: string; label: string; icon: IconName; locked?: boolean };

const NAV: Record<'coach' | 'coachFoot' | 'admin' | 'adminFoot', NavItem[]> = {
  coach: [
    { id: 'dashboard', label: 'داشبورد', icon: 'dashboard' },
    { id: 'athletes', label: 'ورزشکاران', icon: 'users' },
    { id: 'programs', label: 'برنامه‌ها', icon: 'clipboard' },
    { id: 'library', label: 'کتابخانه حرکات', icon: 'library' },
    { id: 'nutrition', label: 'تغذیه', icon: 'utensils' },
    { id: 'recovery', label: 'ریکاوری', icon: 'moon' },
    { id: 'analytics', label: 'تحلیل‌ها', icon: 'progress' },
    { id: 'chat', label: 'گفتگو', icon: 'chat' },
  ],
  coachFoot: [{ id: 'settings', label: 'تنظیمات', icon: 'settings' }],
  admin: [
    { id: 'dashboard', label: 'نمای کلی', icon: 'dashboard' },
    { id: 'coaches', label: 'مربیان', icon: 'building' },
    { id: 'athletes', label: 'ورزشکاران', icon: 'users' },
    { id: 'branding', label: 'برندینگ', icon: 'palette' },
    { id: 'access', label: 'دسترسی و نقش‌ها', icon: 'key' },
  ],
  adminFoot: [{ id: 'settings', label: 'تنظیمات', icon: 'settings' }],
};

const RAIL_KEY = 'bl-sidebar-rail';

export interface SidebarProps {
  app?: 'coach' | 'admin';
  active?: string;
  counts?: Record<string, ReactNode>;
  user?: { name: string; role: string };
  brandName?: string;
  brandInitials?: string;
  brandSub?: string;
  brandSrc?: string;
  /** Force a state (e.g. in reference boards); otherwise persisted in localStorage. */
  collapsed?: boolean | null;
}

/** Collapsible sidebar; collapses to a 72px icon rail, state persisted in `localStorage('bl-sidebar-rail')`. */
export function Sidebar(p: SidebarProps) {
  const app = p.app || 'coach';
  const liveCount = useLiveAthleteCount(app === 'coach');
  const brand = useCoachBrand();
  if (brand) p = { ...p, brandName: brand.appName, brandInitials: brand.initials };
  const counts = liveCount != null ? { ...p.counts, athletes: faDigits(liveCount) } : p.counts || {};
  const fixed = p.collapsed !== undefined && p.collapsed !== null;
  const [rail, setRail] = useState<boolean>(() => {
    if (fixed) return !!p.collapsed;
    try {
      return localStorage.getItem(RAIL_KEY) === '1';
    } catch {
      return false;
    }
  });
  const toggle = () => {
    const v = !rail;
    setRail(v);
    if (!fixed) {
      try {
        localStorage.setItem(RAIL_KEY, v ? '1' : '0');
      } catch {
        /* ignore */
      }
    }
  };
  const u = p.user || (app === 'admin' ? { name: 'Sina Tavakoli', role: 'مدیر ارشد' } : { name: 'Ali Ahmadi', role: 'سرمربی' });
  const item = (it: NavItem) => {
    const on = it.id === p.active;
    return (
      <li key={it.id}>
        <a
          href={it.locked ? '#' : href(app + ':' + it.id)}
          className={cx('bl-nav-item', on && 'is-on', it.locked && 'is-locked')}
          aria-current={on ? 'page' : undefined}
          title={rail ? it.label : undefined}
        >
          <Icon name={it.icon} size={18} />
          <span className={rail ? 'bl-sr' : 'bl-nav-label'}>
            {it.label}
            {it.locked && rail ? ' (coming soon)' : ''}
          </span>
          {rail && it.locked ? (
            <span className="bl-nav-raillock" aria-hidden="true">
              <Icon name="lock" size={10} stroke={2.5} />
            </span>
          ) : null}
          {!rail && it.locked ? (
            <span className="bl-nav-soon">
              <Icon name="lock" size={12} stroke={2} />
              به‌زودی
            </span>
          ) : null}
          {!rail && counts[it.id] != null ? <span className="bl-nav-count">{counts[it.id]}</span> : null}
        </a>
      </li>
    );
  };
  return (
    <nav className={cx('bl-sidebar', rail && 'is-rail')} aria-label="Main">
      <div className="bl-sidebar-brand">
        <div className="bl-grow bl-minw0">
          <BrandMark
            name={p.brandName || (app === 'admin' ? 'Baseline' : 'Ali Fitness')}
            initials={p.brandInitials || (app === 'admin' ? 'B' : 'AF')}
            sub={p.brandSub || (app === 'admin' ? 'مدیریت پلتفرم' : 'فضای کاری مربی')}
            variant={rail ? 'mark' : 'full'}
            src={p.brandSrc}
            size="sm"
          />
        </div>
        <button
          type="button"
          className="bl-sidebar-toggle"
          onClick={toggle}
          aria-label={rail ? 'باز کردن منو' : 'جمع کردن منو'}
          title={rail ? 'باز کردن منو' : 'جمع کردن منو'}
          aria-expanded={!rail}
        >
          <Icon name={rail ? 'chevron-left' : 'chevron-right'} size={16} />
        </button>
      </div>
      <ul className="bl-nav-list">{NAV[app].map(item)}</ul>
      <div className="bl-grow" />
      <ul className="bl-nav-list">{NAV[app === 'admin' ? 'adminFoot' : 'coachFoot'].map(item)}</ul>
      <div className="bl-sidebar-user">
        <Avatar name={u.name} size="sm" current />
        {rail ? null : (
          <div className="bl-minw0 bl-grow">
            <div className="bl-sidebar-uname">{u.name}</div>
            <div className="bl-sidebar-urole">{u.role}</div>
          </div>
        )}
        {rail ? null : (
          <IconButton
            icon="log-out"
            label="خروج"
            size="sm"
            onClick={() => {
              void logout();
              go(app === 'coach' ? 'coach:login' : 'login');
            }}
          />
        )}
      </div>
    </nav>
  );
}

export type Crumb = ReactNode | { label: ReactNode; to?: string };

function isCrumbObj(t: Crumb): t is { label: ReactNode; to?: string } {
  return !!t && typeof t === 'object' && 'label' in (t as object);
}

export function Breadcrumbs({ items }: { items?: Crumb[] }) {
  const list = items || [];
  return (
    <nav className="bl-crumbs" aria-label="Breadcrumb">
      <ol>
        {list.map((t, i) => {
          const last = i === list.length - 1;
          const label = isCrumbObj(t) ? t.label : t;
          return (
            <li key={i}>
              {last ? <span aria-current="page">{label}</span> : <a href={isCrumbObj(t) && t.to ? href(t.to) : '#'}>{label}</a>}
              {last ? null : <Icon name="chevron-right" size={14} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type SearchEntry = { g?: string; t: string; s?: string; to?: string; ic?: IconRef; act?: () => void };

const ADMIN_INDEX: SearchEntry[] = [
  { g: 'مربی', t: 'علی احمدی', s: 'Ali Fitness · فعال', to: 'admin:coach', ic: 'user' },
  { g: 'مربی', t: 'سارا نوری', s: 'Northline · فعال', to: 'admin:coach', ic: 'user' },
  { g: 'مربی', t: 'کاوه مرادی', s: 'Kova · در انتظار', to: 'admin:coach', ic: 'user' },
  { g: 'صفحه', t: 'داشبورد', to: 'admin:dashboard', ic: 'dashboard' },
  { g: 'صفحه', t: 'مربیان', to: 'admin:coaches', ic: 'users' },
  { g: 'صفحه', t: 'ساخت مربی', to: 'admin:create-coach', ic: 'plus' },
  { g: 'صفحه', t: 'ورزشکاران', to: 'admin:athletes', ic: 'users' },
  { g: 'صفحه', t: 'برندینگ', to: 'admin:branding', ic: 'image' },
  { g: 'صفحه', t: 'دسترسی‌ها', to: 'admin:access', ic: 'shield' },
  { g: 'صفحه', t: 'تنظیمات', to: 'admin:settings', ic: 'settings' },
];
const COACH_INDEX: SearchEntry[] = [
  { g: 'ورزشکار', t: 'علی رستمی', s: 'عضله‌سازی ۸ هفته', to: 'coach:athlete', ic: 'user' },
  { g: 'ورزشکار', t: 'رضا کریمی', s: 'کاهش وزن', to: 'coach:athlete', ic: 'user' },
  { g: 'ورزشکار', t: 'امیر حسینی', s: 'قدرت پایه', to: 'coach:athlete', ic: 'user' },
  { g: 'ورزشکار', t: 'ندا جعفری', s: 'آمادگی عمومی', to: 'coach:athlete', ic: 'user' },
  { g: 'ورزشکار', t: 'سارا مرادی', s: 'استقامت', to: 'coach:athlete', ic: 'user' },
  { g: 'برنامه', t: 'عضله‌سازی ۸ هفته', s: '۴ روز در هفته', to: 'coach:program', ic: 'clipboard' },
  { g: 'برنامه', t: 'قدرت پایه', s: '۳ روز در هفته', to: 'coach:program', ic: 'clipboard' },
  { g: 'برنامه', t: 'کاهش وزن ۱۲ هفته', s: '۵ روز در هفته', to: 'coach:program', ic: 'clipboard' },
  { g: 'حرکت', t: 'پرس سینه', s: 'سینه · هالتر', to: 'coach:exercise', ic: 'dumbbell' },
  { g: 'حرکت', t: 'اسکوات', s: 'پا · هالتر', to: 'coach:exercise', ic: 'dumbbell' },
  { g: 'حرکت', t: 'ددلیفت', s: 'پشت · هالتر', to: 'coach:exercise', ic: 'dumbbell' },
  { g: 'حرکت', t: 'پشت بازو سیم‌کش', s: 'بازو · سیم‌کش', to: 'coach:exercise', ic: 'dumbbell' },
  { g: 'صفحه', t: 'داشبورد', to: 'coach:dashboard', ic: 'dashboard' },
  { g: 'صفحه', t: 'ورزشکاران', to: 'coach:athletes', ic: 'users' },
  { g: 'صفحه', t: 'کتابخانه حرکات', to: 'coach:library', ic: 'dumbbell' },
  { g: 'صفحه', t: 'برنامه‌ها', to: 'coach:programs', ic: 'clipboard' },
  { g: 'صفحه', t: 'تحلیل‌ها', to: 'coach:analytics', ic: 'trend-up' },
  { g: 'صفحه', t: 'ترکیب بدن', to: 'coach:body', ic: 'ruler' },
  { g: 'صفحه', t: 'رکوردهای شخصی', to: 'coach:records', ic: 'trophy' },
  { g: 'صفحه', t: 'گفتگو', to: 'coach:chat', ic: 'chat' },
  { g: 'صفحه', t: 'تنظیمات', to: 'coach:settings', ic: 'settings' },
];
const ADMIN_NOTIF: SearchEntry[] = [
  { t: 'کاوه مرادی دعوت را هنوز نپذیرفته', s: '۲ روز پیش', to: 'admin:coach' },
  { t: 'سهمیه ورزشکاران Northline به ۹۰٪ رسید', s: 'دیروز', to: 'admin:athletes' },
];
const COACH_NOTIF: SearchEntry[] = [
  { t: 'علی رستمی رکورد جدید پرس سینه زد · ۶۷٫۵ kg', s: 'امروز ۰۸:۳۱', to: 'coach:records' },
  { t: 'رضا کریمی کوفتگی ۸ از ۱۰ گزارش کرد', s: 'امروز ۰۷:۱۲', to: 'coach:recovery-analytics' },
  { t: 'پیام جدید از امیر حسینی', s: 'دیروز ۲۲:۰۴', to: 'coach:chat' },
  { t: 'ندا جعفری اندازه‌گیری هفتگی را ثبت کرد', s: 'دیروز', to: 'coach:body' },
];

const popStyle: CSSProperties = {
  position: 'absolute',
  top: 'calc(100% + 6px)',
  insetInlineEnd: 0,
  width: 340,
  maxHeight: 420,
  overflowY: 'auto',
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)',
  boxShadow: '0 12px 32px rgba(0,0,0,.14)',
  zIndex: 50,
  padding: 6,
  textAlign: 'start',
};

export interface TopBarProps {
  breadcrumbs?: Crumb[];
  /** Show the global search (default true). */
  search?: boolean;
  searchPlaceholder?: string;
  unread?: boolean;
  /** Which panel's search index/notifications to show; inferred from the URL when omitted. */
  app?: 'admin' | 'coach';
  children?: ReactNode;
}

/** Top bar: breadcrumbs, global search (`/` to focus), help, notifications and the light/dark toggle. */
export function TopBar(p: TopBarProps) {
  const showSearch = p.search === undefined || p.search;
  const isAdmin = p.app ? p.app === 'admin' : window.location.pathname.startsWith('/admin');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<null | 'search' | 'help' | 'notif'>(null);
  const [read, setRead] = useState(false);
  const [inputKey, setKey] = useState(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(tag)) {
        e.preventDefault();
        const el = document.querySelector<HTMLInputElement>('.bl-topbar-search input');
        el?.focus();
      }
      if (e.key === 'Escape') setOpen(null);
    };
    const onDown = (e: globalThis.MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest || !t.closest('.bl-topbar-pop, .bl-topbar-anchor')) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);
  const IDX = isAdmin ? ADMIN_INDEX : COACH_INDEX;
  const term = q.trim();
  const hits = term ? IDX.filter((x) => (x.t + ' ' + (x.s || '') + ' ' + x.g).indexOf(term) > -1).slice(0, 8) : [];
  const NOTIF = isAdmin ? ADMIN_NOTIF : COACH_NOTIF;
  const HELP: SearchEntry[] = [
    { t: 'کلید / برای جستجو', s: 'از هر صفحه‌ای' },
    { t: 'راهنمای شروع', s: 'ساخت اولین ورزشکار و برنامه', to: isAdmin ? 'admin:create-coach' : 'coach:create-athlete' },
    { t: 'تماس با پشتیبانی', s: 'support@baseline.app', act: () => toast('درخواست پشتیبانی ثبت شد', 'تیم پشتیبانی تا ۲۴ ساعت پاسخ می‌دهد.') },
  ];
  const pick = (x: SearchEntry) => {
    setOpen(null);
    setQ('');
    setKey(inputKey + 1);
    if (x.act) x.act();
    else if (x.to) go(x.to);
  };
  const row = (x: SearchEntry, i: number, hl?: boolean) => (
    <button
      key={i}
      type="button"
      onClick={() => pick(x)}
      style={{
        display: 'flex',
        gap: 10,
        alignItems: 'center',
        width: '100%',
        padding: '8px 10px',
        border: 0,
        borderRadius: 8,
        background: hl ? 'var(--surface-sunken)' : 'transparent',
        cursor: x.to || x.act ? 'pointer' : 'default',
        font: 'inherit',
        color: 'var(--text-primary)',
        textAlign: 'start',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-sunken)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = hl ? 'var(--surface-sunken)' : 'transparent')}
    >
      {x.ic ? <Icon name={x.ic} size={16} /> : null}
      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: 13, lineHeight: '20px', fontWeight: 500 }}>{x.t}</span>
        {x.s ? <span style={{ fontSize: 12, lineHeight: '18px', color: 'var(--text-muted)' }}>{x.s}</span> : null}
      </span>
      {x.g ? <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>{x.g}</span> : null}
    </button>
  );
  const head = (t: string, extra?: ReactNode) => (
    <div style={{ display: 'flex', alignItems: 'center', padding: '6px 10px 4px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
      <span style={{ flex: 1 }}>{t}</span>
      {extra || null}
    </div>
  );
  return (
    <header className="bl-topbar">
      {(p.breadcrumbs || []).length ? <Breadcrumbs items={p.breadcrumbs} /> : <span />}
      <div className="bl-grow" />
      {showSearch ? (
        <div
          className="bl-topbar-search bl-topbar-anchor"
          style={{ position: 'relative' }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && hits[0]) pick(hits[0]);
          }}
        >
          <SearchField
            key={inputKey}
            placeholder={p.searchPlaceholder || (isAdmin ? 'جستجوی مربی یا صفحه' : 'جستجوی ورزشکار، برنامه، حرکت')}
            shortcut="/"
            size="sm"
            onChange={(v) => {
              setQ(v);
              setOpen(v.trim() ? 'search' : null);
            }}
          />
          {open === 'search' && term ? (
            <div className="bl-topbar-pop" style={popStyle}>
              {hits.length ? (
                hits.map((x, i) => row(x, i, i === 0))
              ) : (
                <div style={{ padding: '14px 10px', fontSize: 13, color: 'var(--text-muted)' }}>{'نتیجه‌ای برای «' + term + '» پیدا نشد.'}</div>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="bl-topbar-anchor" style={{ position: 'relative' }}>
        <IconButton icon="help" label="راهنما" onClick={() => setOpen(open === 'help' ? null : 'help')} />
        {open === 'help' ? (
          <div className="bl-topbar-pop" style={{ ...popStyle, width: 280 }}>
            {head('راهنما')}
            {HELP.map((x, i) => row(x, i))}
          </div>
        ) : null}
      </div>
      <div className="bl-topbar-anchor" style={{ position: 'relative' }}>
        <IconButton icon="bell" label="اعلان‌ها" badge={!!p.unread && !read} onClick={() => setOpen(open === 'notif' ? null : 'notif')} />
        {open === 'notif' ? (
          <div className="bl-topbar-pop" style={popStyle}>
            {head(
              'اعلان‌ها',
              read ? null : (
                <button
                  type="button"
                  onClick={() => setRead(true)}
                  style={{ border: 0, background: 'none', color: 'var(--brand-primary-text)', font: 'inherit', fontSize: 12, cursor: 'pointer' }}
                >
                  علامت خوانده‌شده
                </button>
              ),
            )}
            {NOTIF.map((x, i) => (
              <div key={i} style={{ position: 'relative' }}>
                {row(x, i)}
                {read ? null : <span style={{ position: 'absolute', insetInlineEnd: 10, top: 14, width: 6, height: 6, borderRadius: 3, background: 'var(--brand-primary)' }} />}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <ThemeToggle />
      {p.children || null}
    </header>
  );
}

export interface PageBadge {
  label?: ReactNode;
  tone?: Tone;
  icon?: IconRef;
  status?: string;
}

export function PageHeader(p: { title?: ReactNode; subtitle?: ReactNode; back?: ReactNode; backTo?: string; avatar?: string; badges?: PageBadge[]; children?: ReactNode }) {
  return (
    <div className="bl-pagehead">
      {p.back ? (
        <a href={p.backTo ? href(p.backTo) : '#'} className="bl-back">
          <Icon name="arrow-left" size={16} />
          {p.back}
        </a>
      ) : null}
      <div className="bl-pagehead-row">
        {p.avatar ? <Avatar name={p.avatar} size="xl" /> : null}
        <div className="bl-grow bl-minw0">
          <div className="bl-pagehead-titlerow">
            <h1 className="bl-pagehead-title">{p.title}</h1>
            {(p.badges || []).map((b, i) => (
              <Badge key={i} tone={b.tone} icon={b.icon} status={b.status} size="sm">
                {b.label}
              </Badge>
            ))}
          </div>
          {p.subtitle ? <p className="bl-pagehead-sub">{p.subtitle}</p> : null}
        </div>
        {p.children ? <div className="bl-pagehead-actions">{p.children}</div> : null}
      </div>
    </div>
  );
}

export interface TabItem {
  id: string;
  label: ReactNode;
  icon?: IconRef;
  count?: ReactNode;
  locked?: boolean;
  disabled?: boolean;
  demoState?: string;
}

/** Tabs. Returning `false` from `onChange` cancels the switch (e.g. unsaved changes). */
export function Tabs(p: { tabs?: Array<TabItem | string>; value?: string; variant?: 'line' | 'pill' | (string & {}); label?: string; onChange?: (id: string) => boolean | void }) {
  const tabs: TabItem[] = (p.tabs || []).map((t) => (typeof t === 'string' ? { id: t, label: t } : t));
  const [cur, setCur] = useSynced(p.value || (tabs[0] && tabs[0].id));
  return (
    <div className={cx('bl-tabs', 'bl-tabs-' + (p.variant || 'line'))} role="tablist" aria-label={p.label}>
      {tabs.map((t) => {
        const on = t.id === cur;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            className={cx('bl-tab', on && 'is-on', t.locked && 'is-locked', t.demoState && 'is-' + t.demoState)}
            disabled={t.disabled || undefined}
            onClick={() => {
              if (p.onChange && p.onChange(t.id) === false) return;
              setCur(t.id);
            }}
          >
            {t.icon ? <Icon name={t.icon} size={16} /> : null}
            {t.label}
            {t.count != null ? <span className="bl-tab-count">{t.count}</span> : null}
            {t.locked ? <Icon name="lock" size={12} stroke={2} label="coming soon" /> : null}
          </button>
        );
      })}
    </div>
  );
}

const TABS: Array<{ id: string; label: string; icon: IconName }> = [
  { id: 'home', label: 'خانه', icon: 'home' },
  { id: 'workout', label: 'تمرین', icon: 'dumbbell' },
  { id: 'nutrition', label: 'تغذیه', icon: 'utensils' },
  { id: 'recovery', label: 'ریکاوری', icon: 'moon' },
  { id: 'progress', label: 'پیشرفت', icon: 'progress' },
  { id: 'profile', label: 'پروفایل', icon: 'user' },
];

/** Athlete-app bottom navigation (used by the responsive reference boards). */
export function BottomNav(p: { active?: string; routes?: Record<string, string> | null; onChange?: (id: string) => void }) {
  const [cur, setCur] = useState(p.active || 'home');
  const rts = p.routes;
  return (
    <nav className="bl-bnav" aria-label="Main">
      {TABS.map((t) => {
        const on = t.id === cur;
        return (
          <a
            key={t.id}
            href={rts && rts[t.id] ? href(rts[t.id]) : '#'}
            onClick={(e) => {
              if (!(rts && rts[t.id])) {
                e.preventDefault();
                setCur(t.id);
                p.onChange?.(t.id);
              }
            }}
            className={cx('bl-bnav-item', on && 'is-on')}
            aria-current={on ? 'page' : undefined}
          >
            <span className="bl-bnav-pill">
              <Icon name={t.icon} size={22} />
            </span>
            <span className="bl-bnav-label">{t.label}</span>
          </a>
        );
      })}
    </nav>
  );
}

export interface MobileAction {
  icon: IconRef;
  label: string;
  to?: string;
  locked?: boolean;
  dot?: boolean;
  onClick?: () => void;
}

export function MobileHeader(p: {
  title?: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: ReactNode;
  back?: ReactNode;
  backTo?: string;
  backIcon?: IconRef;
  onBack?: () => void;
  brand?: string;
  brandInitials?: string;
  brandSrc?: string;
  actions?: MobileAction[];
  large?: boolean;
  sheet?: boolean;
}) {
  const acts = p.actions || [];
  const large = !!p.large;
  return (
    <header className={cx('bl-mhead', large && 'is-large', p.sheet && 'is-sheet')}>
      <div className="bl-mhead-bar">
        {p.back ? (
          <a
            href={p.backTo ? href(p.backTo) : '#'}
            onClick={(e) => {
              if (p.onBack) {
                e.preventDefault();
                p.onBack();
              } else if (!p.backTo) {
                e.preventDefault();
                history.back();
              }
            }}
            className="bl-mhead-back"
          >
            <Icon name={p.backIcon || 'chevron-right'} size={24} />
            <span>{p.back}</span>
          </a>
        ) : p.brand ? (
          <BrandMark name={p.brand} initials={p.brandInitials} src={p.brandSrc} size="sm" />
        ) : null}
        {!large && p.title ? <h1 className="bl-mhead-title">{p.title}</h1> : <span className="bl-grow" />}
        <div className="bl-mhead-actions">
          {acts.map((a, i) => (
            <button
              key={i}
              type="button"
              title={a.label}
              onClick={() => {
                if (a.onClick) a.onClick();
                else if (a.to) go(a.to);
              }}
              className="bl-mhead-act"
              aria-label={a.label + (a.locked ? ' (coming soon)' : '')}
            >
              <Icon name={a.icon} size={22} />
              {a.locked ? (
                <span className="bl-mhead-lock">
                  <Icon name="lock" size={10} stroke={2.5} />
                </span>
              ) : null}
              {a.dot ? <span className="bl-iconbtn-dot" /> : null}
            </button>
          ))}
        </div>
      </div>
      {large ? (
        <div className="bl-mhead-large">
          {p.eyebrow ? <div className="bl-mhead-eyebrow">{p.eyebrow}</div> : null}
          <h1 className="bl-mhead-ltitle">{p.title}</h1>
          {p.subtitle ? <p className="bl-mhead-sub">{p.subtitle}</p> : null}
        </div>
      ) : null}
    </header>
  );
}

export function StepIndicator(p: { steps?: ReactNode[]; current?: Numeric }) {
  const steps = p.steps || [];
  const cur = num(p.current, 1);
  return (
    <ol className="bl-steps" aria-label="پیشرفت">
      {steps.map((s, i) => {
        const n = i + 1;
        const st = n < cur ? 'done' : n === cur ? 'current' : 'todo';
        return (
          <li key={i} className={'bl-step is-' + st} aria-current={st === 'current' ? 'step' : undefined}>
            <span className="bl-step-n">{st === 'done' ? <Icon name="check" size={14} stroke={2.5} /> : fmt(n)}</span>
            <span className="bl-step-label">
              {s}
              {st === 'done' ? <span className="bl-sr"> (انجام شد)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
