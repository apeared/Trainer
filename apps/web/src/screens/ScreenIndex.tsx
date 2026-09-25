// Ported from design handoff: project/Index.dc.html
import { go, href } from '@/lib/nav';
import { pathFor } from '@/lib/routes';
import { faDigits } from '@/lib/format';

type Entry = [code: string, title: string, routeKey: string];

const GROUPS: Array<[string, Entry[]]> = [
  [
    'پنل مدیر',
    [
      ['A01', 'ورود مدیر', 'login'],
      ['A02', 'داشبورد', 'admin:dashboard'],
      ['A03', 'مربی‌ها', 'admin:coaches'],
      ['A04', 'ساخت مربی', 'admin:create-coach'],
      ['A05', 'جزئیات مربی', 'admin:coach'],
      ['A06', 'ورزشکاران', 'admin:athletes'],
      ['A07', 'برندینگ', 'admin:branding'],
      ['A08', 'دسترسی‌ها', 'admin:access'],
    ],
  ],
  [
    'پنل مربی · ورزشکاران و حرکات',
    [
      ['C09', 'ورود مربی', 'coach:login'],
      ['C10', 'داشبورد', 'coach:dashboard'],
      ['C11', 'ورزشکاران', 'coach:athletes'],
      ['C12', 'پروفایل ورزشکار', 'coach:athlete'],
      ['C13', 'ساخت ورزشکار', 'coach:create-athlete'],
      ['C14', 'کتابخانه حرکات', 'coach:library'],
      ['C15', 'ساخت حرکت', 'coach:create-exercise'],
      ['C16', 'جزئیات حرکت', 'coach:exercise'],
    ],
  ],
  [
    'پنل مربی · برنامه‌ها',
    [
      ['C17', 'برنامه‌ها', 'coach:programs'],
      ['C18', 'ساخت برنامه', 'coach:create-program'],
      ['C19', 'برنامه‌ساز', 'coach:program-builder'],
      ['C20', 'قالب برنامه', 'coach:program'],
      ['C21', 'اختصاص برنامه', 'coach:assign'],
      ['C22', 'شخصی‌سازی', 'coach:customize'],
      ['C23', 'سابقه تمرین', 'coach:history'],
      ['C24', 'برنامه تغذیه', 'coach:nutrition'],
      ['C25', 'برنامه ریکاوری', 'coach:recovery'],
    ],
  ],
  [
    'پنل مربی · تحلیل و تنظیمات',
    [
      ['C26', 'نمای کلی تحلیل', 'coach:analytics'],
      ['C27', 'تحلیل قدرت', 'coach:strength'],
      ['C28', 'استقامت و سرعت', 'coach:endurance'],
      ['C29', 'ترکیب بدن', 'coach:body'],
      ['C30', 'تحلیل ریکاوری', 'coach:recovery-analytics'],
      ['C31', 'رکوردهای شخصی', 'coach:records'],
      ['C32', 'تنظیمات', 'coach:settings'],
      ['C33', 'گفتگو', 'coach:chat'],
    ],
  ],
  [
    'اپ ورزشکار (موبایل)',
    [
      ['M48', 'دعوت ایمیلی', 'm:invite'],
      ['M34', 'ورود', 'm:login'],
      ['M35', 'خانه', 'm:home'],
      ['M36', 'تمرین امروز', 'm:workout'],
      ['M37', 'جزئیات حرکت', 'm:exercise'],
      ['M38', 'ثبت ست', 'm:log'],
      ['M39', 'پایان تمرین', 'm:complete'],
      ['M40', 'تغذیه', 'm:nutrition'],
      ['M41', 'ریکاوری', 'm:recovery'],
      ['M42', 'اندازه‌گیری', 'm:measure'],
      ['M43', 'پیشرفت', 'm:progress'],
      ['M44', 'رکوردها', 'm:records'],
      ['M45', 'پروفایل', 'm:profile'],
      ['M46', 'پروفایل سلامت', 'm:health'],
      ['M47', 'گفتگو', 'm:chat'],
    ],
  ],
];

/** Entry page listing every screen (the prototype's Index). Athlete-app screens live in apps/mobile. */
export default function ScreenIndex({ brand = 'brand' }: { brand?: string }) {
  return (
    <div
      data-theme={brand}
      dir="rtl"
      style={{
        minHeight: '100vh',
        boxSizing: 'border-box',
        padding: '48px clamp(16px,4vw,56px)',
        backgroundColor: '#0a0a0a',
        backgroundImage:
          'linear-gradient(135deg, rgba(10,10,10,0) 0%, rgba(10,10,10,0.75) 45%, #0a0a0a 80%), repeating-linear-gradient(45deg, transparent 0 30px, rgba(255,154,31,0.35) 30px 32px)',
        color: '#f2f2f2',
        fontFamily: "'Vazirmatn',system-ui,sans-serif",
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 900 }}>
        <span style={{ fontSize: 13, lineHeight: '20px', color: '#FF9A1F', fontWeight: 600 }}>Ali Fitness · پروتوتایپ</span>
        <h1 style={{ margin: 0, fontSize: 'clamp(28px,4vw,40px)', lineHeight: 1.3, fontWeight: 700 }}>فهرست همه صفحه‌ها</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: '26px', color: '#bdbdbd' }}>
          از هر صفحه شروع کنید؛ همه صفحه‌ها به هم لینک دارند. پیشنهاد: از «ورود مدیر» یا «ورود مربی» شروع کنید.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 20 }}>
        {GROUPS.map(([title, items]) => (
          <div
            key={title}
            style={{ background: 'rgba(22,22,22,.92)', border: '1px solid #2a2a2a', borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
              <span style={{ fontSize: 17, lineHeight: '26px', fontWeight: 700, flex: 1 }}>{title}</span>
              <span style={{ fontSize: 12, lineHeight: '18px', color: '#8a8a8a', whiteSpace: 'nowrap', flexShrink: 0 }}>{faDigits(items.length) + ' صفحه'}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {items.map(([code, t, key]) => {
                const onWeb = !!pathFor(key);
                return (
                  <a
                    key={code}
                    className="hv-index-link"
                    href={href(key)}
                    onClick={onWeb ? undefined : () => go(key)}
                    style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 40, padding: '0 8px', borderRadius: 8, color: onWeb ? '#e8e8e8' : '#8a8a8a' }}
                  >
                    <span style={{ font: "500 12px/1 'IBM Plex Mono',monospace", color: '#FF9A1F', width: 34, flexShrink: 0 }}>{code}</span>
                    <span style={{ fontSize: 14, lineHeight: '22px' }}>{t}</span>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
