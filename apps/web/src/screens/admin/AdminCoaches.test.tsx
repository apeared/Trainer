import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetMockDb } from '@/data/api';
import { renderScreen } from '@/test/render';
import AdminCoachesPage from './AdminCoaches';

beforeEach(() => resetMockDb({ latencyMs: 0 }));
afterEach(cleanup);

const bodyRows = () => screen.getAllByRole('row').slice(1);

describe('A03 · Coaches', () => {
  it('paginates the coach list 8 per page', async () => {
    renderScreen(<AdminCoachesPage />);
    await screen.findByText('آرش عبادی');
    expect(bodyRows()).toHaveLength(8);
    expect(screen.getByText('۱–۸ از ۱۸')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'صفحه بعد' }));
    expect(screen.getByText('۹–۱۶ از ۱۸')).toBeTruthy();
  });

  it('filters by status with live counts', async () => {
    renderScreen(<AdminCoachesPage />);
    await screen.findByText('آرش عبادی');
    fireEvent.click(screen.getByRole('button', { name: /دعوت‌شده/ }));
    expect(bodyRows()).toHaveLength(1);
    expect(screen.getByText('نسرین کمالی')).toBeTruthy();
  });

  it('shows an expired coach as inactive and reactivates it by extending 30 days', async () => {
    renderScreen(<AdminCoachesPage />);
    await screen.findByText('آرش عبادی');
    fireEvent.click(screen.getByRole('button', { name: /غیرفعال/ }));
    const row = screen.getByText('بابک معین').closest('tr') as HTMLElement;
    expect(within(row).getByText(/منقضی/)).toBeTruthy();
    fireEvent.click(within(row).getByRole('button', { name: 'اقدامات' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'تمدید ۳۰ روز' }));
    await screen.findByText('اعتبار تمدید شد');
    fireEvent.click(screen.getByRole('button', { name: /فعال/, pressed: false }));
    const active = screen.getByText('بابک معین').closest('tr') as HTMLElement;
    expect(within(active).getByText(/۳۰ روز · تا/)).toBeTruthy();
  });
});
