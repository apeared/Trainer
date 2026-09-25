import { beforeEach, describe, expect, it } from 'vitest';
import { api, ApiError, effectiveCoachStatus, resetMockDb } from './api';

beforeEach(() => resetMockDb({ latencyMs: 0 }));

describe('api.coaches', () => {
  it('treats a coach past their end date as inactive (auto-deactivation)', async () => {
    const babak = await api.coaches.get('c8');
    expect(babak.status).toBe('active');
    expect(effectiveCoachStatus(babak)).toBe('inactive');
  });

  it('extending an expired account reactivates it and counts from today', async () => {
    const c = await api.coaches.extend('c8', 30);
    expect(effectiveCoachStatus(c)).toBe('active');
    const days = (Date.parse((c.validity as { expiresAt: string }).expiresAt) - Date.now()) / 86400000;
    expect(Math.round(days)).toBe(30);
  });

  it('creates coaches as drafts and rejects out-of-range durations and duplicate emails', async () => {
    const base = { name: 'تست', email: 'new@coach.app', appName: 'Test Fit', sport: 'fitness', athleteCap: 20, reminderDays: 2 as const, sendInvite: false };
    const c = await api.coaches.create({ ...base, durationDays: 45 });
    expect(c.status).toBe('draft');
    expect(c.branding.initials).toBe('TF');
    expect(c.validity).toEqual({ kind: 'limited', days: 45 });
    await expect(api.coaches.create({ ...base, email: 'x@y.z', durationDays: 2000 })).rejects.toBeInstanceOf(ApiError);
    await expect(api.coaches.create({ ...base, durationDays: null })).rejects.toMatchObject({ code: 'conflict' });
  });
});

describe('api.athletes', () => {
  it('lists only the coach’s athletes', async () => {
    const mine = await api.athletes.list({ coachId: 'c1' });
    expect(mine).toHaveLength(24);
    expect(mine.every((a) => a.coachId === 'c1')).toBe(true);
  });

  it('saves an athlete as invited when the coach shares the link manually (no email needed)', async () => {
    const a = await api.athletes.create({ coachId: 'c1', name: 'ساناز', invite: 'link' });
    expect(a.status).toBe('invited');
    await expect(api.athletes.create({ coachId: 'c1', name: 'بدون ایمیل', invite: 'email' })).rejects.toMatchObject({ code: 'invalid' });
  });

  it('transfers athletes between coaches', async () => {
    await api.athletes.transfer('a13', 'c2');
    const c2 = await api.athletes.list({ coachId: 'c2' });
    expect(c2.map((a) => a.id)).toContain('a13');
  });
});

describe('api.auth', () => {
  it('issues single-use links with the documented lifetimes', async () => {
    const reset = await api.auth.resetLink({ kind: 'athlete', id: 'a1' }, { send: false });
    const invite = await api.auth.inviteLink({ kind: 'athlete', id: 'a1' }, { send: false });
    expect(reset.url).toMatch(/\/reset\//);
    expect((await api.auth.inviteLink({ kind: 'coach', id: 'c1' }, { send: true })).url).toBeNull();
    const h = (iso: string) => Math.round((Date.parse(iso) - Date.now()) / 3600000);
    expect(h(reset.expiresAt)).toBe(24);
    expect(h(invite.expiresAt)).toBe(7 * 24);
  });

  it('requires passwords of at least 8 characters', async () => {
    await expect(api.auth.setPassword('a1', 'short', { forceChange: true, emailUser: true })).rejects.toBeInstanceOf(ApiError);
    await expect(api.auth.setPassword('a1', 'long-enough', { forceChange: true, emailUser: true })).resolves.toBeUndefined();
  });
});
