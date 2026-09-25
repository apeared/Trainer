// Account security (live mode): two-factor login and password. Admins land here when the platform
// requires 2FA; anyone whose password was reset with «force change» lands here to pick a new one.
import { useState } from 'react';
import { AuthShell } from '@/app/auth';
import { TwoFactorPanel } from '@/app/TwoFactorPanel';
import { ApiError, faError, remote } from '@/data/api';
import { logout, refreshUser, signIn, useSessionUser } from '@/data/session';
import { Banner, Button, TextField } from '@/ds';
import { navigate } from '@/lib/nav';
import { toast } from '@/lib/toast';

export default function AccountSecurity() {
  const user = useSessionUser();
  const [cur, setCur] = useState('');
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) {
    navigate('/coach/login');
    return null;
  }
  const home = user.role === 'admin' ? '/admin' : '/coach';
  const blocked = user.mfaSetupRequired || user.forcePasswordChange;

  const changePassword = async () => {
    if (p1.length < 8) return setErr('رمز جدید باید حداقل ۸ کاراکتر باشد.');
    if (p1 !== p2) return setErr('تکرار رمز با رمز جدید یکی نیست.');
    setBusy(true);
    setErr(null);
    try {
      const r = await remote.changePassword(cur, p1);
      signIn(r as Parameters<typeof signIn>[0]);
      toast('رمز عبور تغییر کرد', 'نشست‌های دیگر شما بسته شد.');
      setCur('');
      setP1('');
      setP2('');
    } catch (e) {
      setErr(e instanceof ApiError && e.fields.currentPassword ? 'رمز فعلی درست نیست.' : faError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="امنیت حساب" description={user.name + ' · ' + user.email}>
      {user.forcePasswordChange ? <Banner tone="warning" icon="key" title="رمز عبور را تغییر دهید" description="مدیر برای حساب شما رمز موقت گذاشته است. قبل از ادامه یک رمز جدید انتخاب کنید." /> : null}
      {user.mfaSetupRequired ? (
        <Banner tone="warning" icon="shield" title="ورود دومرحله‌ای الزامی است" description="برای ادامه کار در پنل مدیریت، ورود دومرحله‌ای را فعال کنید." />
      ) : null}
      {user.role !== 'athlete' ? <TwoFactorPanel onEnabled={() => void refreshUser()} /> : null}
      <div style={{ height: 1, background: 'var(--border-subtle)' }} />
      <strong>تغییر رمز عبور</strong>
      <TextField label="رمز فعلی" type="password" onChange={setCur} />
      <TextField label="رمز جدید" type="password" hint="حداقل ۸ کاراکتر" onChange={setP1} />
      <TextField label="تکرار رمز جدید" type="password" onChange={setP2} error={err ?? undefined} />
      <Button variant="secondary" icon="key" loading={busy} disabled={!cur || !p1 || !p2} onClick={changePassword}>
        تغییر رمز
      </Button>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
        <Button variant="primary" disabled={blocked} onClick={() => navigate(home)}>
          ادامه به پنل
        </Button>
        <Button
          variant="ghost"
          icon="log-out"
          onClick={async () => {
            const role = user.role;
            await logout();
            navigate(role === 'admin' ? '/admin/login' : '/coach/login');
          }}
        >
          خروج
        </Button>
      </div>
    </AuthShell>
  );
}
