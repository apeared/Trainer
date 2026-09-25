import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { api, resetMockDb } from '@/data/api';
import { renderScreen } from '@/test/render';
import CoachCreateAthlete from './CoachCreateAthlete';

beforeEach(() => resetMockDb({ latencyMs: 0 }));
afterEach(cleanup);

const field = (label: string) => screen.getByLabelText(label, { selector: 'input' });

describe('C13 · Add athlete', () => {
  it('validates name and email before inviting', () => {
    renderScreen(<CoachCreateAthlete />);
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره و ارسال دعوت' }));
    expect(screen.getByText('نام ورزشکار را وارد کنید.')).toBeTruthy();
    expect(screen.getByText('برای ارسال دعوت، یک ایمیل معتبر وارد کنید.')).toBeTruthy();
  });

  it('saves and invites the athlete, updating the preview as the coach types', async () => {
    renderScreen(<CoachCreateAthlete />);
    fireEvent.change(field('نام و نام خانوادگی'), { target: { value: 'ساناز احمدی' } });
    fireEvent.change(field('ایمیل'), { target: { value: 'sanaz@example.com' } });
    expect(screen.getByText(/با sanaz@example.com وارد شوید/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره و ارسال دعوت' }));
    await waitFor(async () => {
      const list = await api.athletes.list({ coachId: 'c1' });
      expect(list.find((a) => a.email === 'sanaz@example.com')?.status).toBe('invited');
    });
    await screen.findByText('دعوت‌نامه ارسال شد');
  });

  it('copying the invite link saves the athlete as invited', async () => {
    renderScreen(<CoachCreateAthlete />);
    fireEvent.change(field('نام و نام خانوادگی'), { target: { value: 'کاوه' } });
    fireEvent.click(screen.getByRole('button', { name: 'کپی لینک' }));
    await screen.findByRole('button', { name: 'کپی شد' });
    const list = await api.athletes.list({ coachId: 'c1' });
    expect(list.filter((a) => a.name === 'کاوه')).toHaveLength(1);
  });
});
