import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderScreen } from '@/test/render';
import CoachSignup from './CoachSignup';

const user = { id: 7, email: 'reza@example.com', name: 'رضا کریمی', role: 'coach', mfaSetupRequired: false, forcePasswordChange: false, theme: 'system', branding: { appName: 'Reza Fit' } };
let calls: Array<{ path: string; body: any }>;

function stub(status: number, body: unknown) {
  calls = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    calls.push({ path: String(url).replace(/^.*?\/api/, ''), body: JSON.parse(String(init.body ?? 'null')) });
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  });
}
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { selector: 'input' }), { target: { value } });
const fill = (p2 = 'Str0ng-pass-9') => {
  type('نام و نام خانوادگی', 'رضا کریمی');
  type('ایمیل', 'reza@example.com');
  type('رمز عبور', 'Str0ng-pass-9');
  type('تکرار رمز عبور', p2);
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Coach signup', () => {
  it('validates before calling the API', () => {
    stub(201, {});
    renderScreen(<CoachSignup />);
    fireEvent.click(screen.getByRole('button', { name: 'ساخت حساب' }));
    expect(screen.getByText('نام خود را وارد کنید.')).toBeTruthy();
    expect(screen.getByText('یک ایمیل معتبر وارد کنید.')).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it('refuses mismatching passwords', () => {
    stub(201, {});
    renderScreen(<CoachSignup />);
    fill('different-pass');
    fireEvent.click(screen.getByRole('button', { name: 'ساخت حساب' }));
    expect(screen.getByText('تکرار رمز با رمز یکی نیست.')).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it('creates the account and signs in', async () => {
    stub(201, { access: 'a', refresh: 'r', user });
    renderScreen(<CoachSignup />);
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'ساخت حساب' }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toMatchObject({ path: '/auth/coach-signup/', body: { name: 'رضا کریمی', email: 'reza@example.com', password: 'Str0ng-pass-9' } });
    await waitFor(() => expect(localStorage.getItem('bl:auth')).toContain('"access":"a"'));
  });

  it('shows a duplicate email error from the server', async () => {
    stub(400, { code: 'conflict', email: ['Email already in use.'] });
    renderScreen(<CoachSignup />);
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'ساخت حساب' }));
    expect(await screen.findByText('این ایمیل قبلاً ثبت شده است.')).toBeTruthy();
  });
});
