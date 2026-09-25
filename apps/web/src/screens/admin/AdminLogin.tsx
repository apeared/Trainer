// Ported from design handoff: project/A01 Admin Login.dc.html
import { type CSSProperties } from 'react';
import { Button, Checkbox, Icon, TextField } from '@/ds';
import { go } from '@/lib/nav';
import { toast } from '@/lib/toast';
import { Screen, type ScreenState } from '../Screen';

export default class AdminLogin extends Screen {
  state: ScreenState = { loading: false, email: '', pw: '', tried: false };
  renderVals() {
    const brand = this.props.brand ?? 'brand';
    const { email, pw, tried } = this.state;
    const emailBad = !/^\S+@\S+\.\S+$/.test(email);
    return {
      brand,
      loading: this.state.loading,
      setEmail: (v) => this.setState({ email: v }),
      setPw: (v) => this.setState({ pw: v }),
      emailError: tried && emailBad ? 'یک ایمیل معتبر وارد کنید.' : undefined,
      pwError: this.props.showError ? 'ایمیل یا رمز عبور درست نیست. دوباره تلاش کنید.' : tried && !pw ? 'رمز عبور را وارد کنید.' : undefined,
      iconSize: 16,
      forgot: (e) => {
        e.preventDefault();
        toast('لینک بازیابی ارسال شد', 'اگر این ایمیل ثبت شده باشد، لینک تغییر رمز برایتان ارسال می‌شود.');
      },
      signIn: () => {
        if (emailBad || !pw) return this.setState({ tried: true });
        this.setState({ loading: true });
        setTimeout(() => go('admin:dashboard'), 700);
      },
    };
  }

  render() {
    const v = this.vals();
    return (
      <div
        data-theme={v.brand}
        dir="rtl"
        style={
          {
            width: '100%',
            minHeight: '100vh',
            position: 'relative',
            overflow: 'hidden',
            backgroundColor: '#0a0a0a',
            backgroundImage:
              'linear-gradient(135deg, rgba(10,10,10,0) 0%, rgba(10,10,10,0.6) 55%, #0a0a0a 90%), repeating-linear-gradient(45deg, transparent 0 38px, rgba(255,154,31,0.45) 38px 40px)',
            color: 'var(--text-primary)',
            fontFamily: "'Vazirmatn',var(--font-sans)",
            '--font-sans': "'Vazirmatn',system-ui,sans-serif",
            boxSizing: 'border-box',
            display: 'flex',
          } as CSSProperties
        }
      >
        <div style={{ flex: '1 1 0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', boxSizing: 'border-box' }}>
          <div
            style={{
              width: '420px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '32px', fontWeight: '600' }}>ورود به پنل مدیریت</h2>
              <p style={{ margin: '0', fontSize: '14px', lineHeight: '24px', color: 'var(--text-secondary)' }}>با حساب مدیر Baseline وارد شوید.</p>
            </div>
            <TextField label="ایمیل" placeholder="name@example.com" type="email" onChange={v.setEmail} error={v.emailError} />
            <TextField label="رمز عبور" placeholder="رمز عبور خود را وارد کنید" type="password" onChange={v.setPw} error={v.pwError} />
            <Checkbox label="من را به خاطر بسپار" />
            <Button variant="primary" size="lg" fullWidth loading={v.loading} onClick={v.signIn}>
              ورود
            </Button>
            <a href="#" onClick={v.forgot} style={{ fontSize: '14px', lineHeight: '22px', fontWeight: '500' }}>
              رمز عبور را فراموش کرده‌اید؟
            </a>
            <div style={{ height: '1px', background: 'var(--border-subtle)' }}></div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <Icon name="shield" size={v.iconSize} color="text-muted" />
              <p style={{ margin: '0', fontSize: '12px', lineHeight: '20px', color: 'var(--text-muted)' }}>دسترسی مدیر نیازمند تأیید دومرحله‌ای است. همه ورودها ثبت می‌شوند.</p>
            </div>
            <a href="C09%20Coach%20Login.dc.html" style={{ fontSize: '14px', lineHeight: '22px', fontWeight: '500' }}>
              مربی هستید؟ ورود به فضای کاری مربی
            </a>
          </div>
        </div>
      </div>
    );
  }
}
