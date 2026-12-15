// Public coach signup (live mode): the coach creates their own workspace and lands in the panel, no invite needed.
import { useState } from 'react';
import { AuthShell } from '@/app/auth';
import { ApiError, faError } from '@/data/api';
import { signupCoach } from '@/data/session';
import { Button, Checkbox, TextField } from '@/ds';
import { navigate } from '@/lib/nav';

const EMAIL = /^\S+@\S+\.\S+$/;

export default function CoachSignup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [appName, setAppName] = useState('');
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [remember, setRemember] = useState(true);
  const [tried, setTried] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const errors = {
    name: tried && !name.trim() ? 'نام خود را وارد کنید.' : undefined,
    email: tried && !EMAIL.test(email.trim()) ? 'یک ایمیل معتبر وارد کنید.' : undefined,
    p1: tried && p1.length < 8 ? 'رمز باید حداقل ۸ کاراکتر باشد.' : undefined,
    p2: tried && p1.length >= 8 && p1 !== p2 ? 'تکرار رمز با رمز یکی نیست.' : undefined,
  };

  const submit = async () => {
    setTried(true);
    if (!name.trim() || !EMAIL.test(email.trim()) || p1.length < 8 || p1 !== p2) return;
    setBusy(true);
    setErr(null);
    try {
      const user = await signupCoach({ name, email, password: p1, appName: appName.trim() || undefined }, remember);
      navigate(user.mfaSetupRequired ? '/account' : '/coach');
    } catch (e) {
      setErr(e instanceof ApiError && e.status === 404 ? 'ثبت‌نام مربی فعلاً فعال نیست. با پشتیبانی تماس بگیرید.' : faError(e));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="ساخت حساب مربی" description="حساب خودتان را بسازید و همین حالا وارد فضای کاری شوید. اسم و رنگ اپ را بعداً از تنظیمات عوض می‌کنید.">
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextField label="نام و نام خانوادگی" onChange={setName} error={errors.name} />
        <TextField label="ایمیل" type="email" dir="ltr" placeholder="name@example.com" onChange={setEmail} error={errors.email} />
        <TextField label="اسم باشگاه یا برند (اختیاری)" hint="اگر خالی بماند، نام شما استفاده می‌شود." onChange={setAppName} />
        <TextField label="رمز عبور" type="password" hint="حداقل ۸ کاراکتر" onChange={setP1} error={errors.p1} />
        <TextField label="تکرار رمز عبور" type="password" onChange={setP2} error={errors.p2 ?? err ?? undefined} />
        <Checkbox label="من را به خاطر بسپار" checked={remember} onChange={setRemember} />
        <Button variant="primary" size="lg" fullWidth loading={busy} type="submit">
          ساخت حساب
        </Button>
        <a href="/coach/login" style={{ fontSize: 14, lineHeight: '22px', fontWeight: 500 }}>
          حساب دارم، ورود
        </a>
      </form>
    </AuthShell>
  );
}
