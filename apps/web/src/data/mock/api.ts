/**
 * Data API used by the screens. Every call is async and returns domain types from `./types`,
 * so swapping the in-memory mock for HTTP calls only touches this file.
 * TODO(backend): replace the mock implementation with fetch calls to the real service.
 */
import { EXERCISES, addExercise } from '../exercises';
import { ApiError } from '../errors';
import { changed } from '../store';
import type { AccountStatus, Admin, AdminRole, Athlete, Coach, Exercise, ID, LinkResult, LinkSubject, NewAthlete, NewCoach, Program } from '../types';
import { seed, type Db } from './db';

let db: Db = seed();

type ProgramInput = Pick<Program, 'name' | 'durationWeeks' | 'sessionsPerWeek'> & Partial<Pick<Program, 'goal' | 'weeks'>> & { description?: string; forAthlete?: ID };

/** Mock network latency; 0 in tests. */
let latencyMs = import.meta.env?.MODE === 'test' ? 0 : 250;

function delay<T>(value: T): Promise<T> {
  // Return copies so callers can't mutate the store by accident.
  const out = structuredClone(value);
  return latencyMs ? new Promise((r) => setTimeout(() => r(out), latencyMs)) : Promise.resolve(out);
}

function uid(prefix: string): ID {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function link(kind: 'reset' | 'invite', ttl: number, sent: boolean): LinkResult {
  return { url: sent ? null : `https://app.baseline.fit/${kind}/${token()}`, expiresAt: new Date(Date.now() + ttl).toISOString(), sent };
}

function token(): string {
  return Math.random().toString(36).slice(2, 12);
}

const DAY = 86400000;

function coachOrThrow(id: ID): Coach {
  const c = db.coaches.find((x) => x.id === id);
  if (!c) throw new ApiError('Coach not found', 'not_found');
  return c;
}

/** Coach whose limited validity has passed is treated as inactive (auto-deactivation). */
export function effectiveCoachStatus(c: Coach, now = Date.now()): AccountStatus {
  if (c.status === 'active' && c.validity.kind === 'limited' && c.validity.expiresAt && Date.parse(c.validity.expiresAt) < now) return 'inactive';
  return c.status;
}

export const mockApi = {
  coaches: {
    list: () => delay(db.coaches),
    get: (id: ID) => delay(coachOrThrow(id)),
    async create(input: NewCoach): Promise<Coach> {
      if (input.durationDays != null && (input.durationDays < 1 || input.durationDays > 1095)) throw new ApiError('Duration must be 1–1095 days', 'invalid');
      if (db.coaches.some((c) => c.email.toLowerCase() === input.email.toLowerCase())) throw new ApiError('Email already in use', 'conflict');
      const initials = input.appName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');
      const coach: Coach = {
        id: uid('c'),
        name: input.name,
        email: input.email,
        status: input.sendInvite ? 'invited' : 'draft',
        branding: { appName: input.appName, initials, primary: '#FF9A1F', secondary: '#111418' },
        sport: input.sport,
        athleteCap: input.athleteCap,
        athleteCount: null,
        validity: input.durationDays == null ? { kind: 'unlimited' } : { kind: 'limited', days: input.durationDays },
        reminderDays: input.reminderDays,
        cadence: { kind: 'weekly' },
        customTests: [],
        createdAt: new Date().toISOString(),
      };
      db.coaches = [coach, ...db.coaches];
      changed();
      return delay(coach);
    },
    /** Extends validity by `days` from the later of today and the current end date; reactivates expired accounts. */
    async extend(id: ID, days: number): Promise<Coach> {
      const c = coachOrThrow(id);
      if (c.validity.kind === 'limited') {
        const base = Math.max(Date.now(), c.validity.expiresAt ? Date.parse(c.validity.expiresAt) : Date.now());
        c.validity = { ...c.validity, expiresAt: new Date(base + days * DAY).toISOString() };
        if (c.status === 'inactive') c.status = 'active';
      }
      changed();
      return delay(c);
    },
    /** Branding / limits (live mode sends FormData so a logo can be uploaded). */
    async update(id: ID, data: Partial<Coach> | FormData): Promise<Coach> {
      const c = coachOrThrow(id);
      if (!(data instanceof FormData)) Object.assign(c, data);
      changed();
      return delay(c);
    },
    async setStatus(id: ID, status: AccountStatus): Promise<Coach> {
      const c = coachOrThrow(id);
      c.status = status;
      if (status === 'active' && c.validity.kind === 'limited' && c.validity.expiresAt && Date.parse(c.validity.expiresAt) < Date.now()) {
        c.validity = { ...c.validity, expiresAt: new Date(Date.now() + c.validity.days * DAY).toISOString() };
      }
      changed();
      return delay(c);
    },
  },

  athletes: {
    list: (filter: { coachId?: ID } = {}) => delay(db.athletes.filter((a) => !filter.coachId || a.coachId === filter.coachId)),
    async create(input: NewAthlete): Promise<Athlete> {
      if (input.invite === 'email' && !input.email) throw new ApiError('Email required to invite', 'invalid');
      const athlete: Athlete = {
        id: uid('a'),
        coachId: input.coachId,
        name: input.name,
        email: input.email,
        phone: input.phone,
        gender: input.gender,
        goal: input.goal,
        programId: input.programId,
        programWeek: input.programId ? 1 : undefined,
        status: input.invite ? 'invited' : 'draft',
        stats: { adherencePct: null, strengthChangePct: null },
      };
      db.athletes = [athlete, ...db.athletes];
      const coach = db.coaches.find((c) => c.id === input.coachId);
      if (coach && coach.athleteCount != null) coach.athleteCount++;
      changed();
      return delay(athlete);
    },
    async setStatus(ids: ID[], status: AccountStatus): Promise<void> {
      db.athletes = db.athletes.map((a) => (ids.includes(a.id) ? { ...a, status } : a));
      changed();
      return delay(undefined);
    },
    async transfer(id: ID, coachId: ID): Promise<void> {
      coachOrThrow(coachId);
      db.athletes = db.athletes.map((a) => (a.id === id ? { ...a, coachId } : a));
      changed();
      return delay(undefined);
    },
    async get(id: ID): Promise<Athlete> {
      const a = db.athletes.find((x) => x.id === id);
      if (!a) throw new ApiError('Athlete not found', 'not_found');
      return delay(a);
    },
    async update(id: ID, data: Partial<Athlete>): Promise<Athlete> {
      db.athletes = db.athletes.map((a) => (a.id === id ? { ...a, ...data } : a));
      changed();
      return mockApi.athletes.get(id);
    },
  },

  programs: {
    list: (filter: { coachId?: ID } = {}) => delay(db.programs.filter((p) => !filter.coachId || p.coachId === filter.coachId)),
    get: (id: ID) => delay(db.programs.find((p) => p.id === id) as Program | undefined),
    async create(p: ProgramInput): Promise<Program> {
      const program: Program = { id: uid('p'), coachId: 'c1', kind: 'template', version: 1, updatedAt: new Date().toISOString(), weeks: [], ...p };
      db.programs = [program, ...db.programs];
      changed();
      return delay(program);
    },
    async update(id: ID, p: Partial<ProgramInput>): Promise<Program> {
      db.programs = db.programs.map((x) => (x.id === id ? { ...x, ...p, version: x.kind === 'template' ? x.version + 1 : x.version, updatedAt: new Date().toISOString() } : x));
      changed();
      return delay(db.programs.find((x) => x.id === id) as Program);
    },
    async assign(id: ID, athleteIds: ID[], _startDate?: string): Promise<Program[]> {
      const src = db.programs.find((x) => x.id === id);
      if (!src) throw new ApiError('Program not found', 'not_found');
      const copies = athleteIds.map((athleteId) => ({ ...src, id: uid('p'), kind: 'copy' as const, templateId: id, athleteId }));
      db.programs = [...copies, ...db.programs];
      db.athletes = db.athletes.map((a) => (athleteIds.includes(a.id) ? { ...a, programId: copies.find((c) => c.athleteId === a.id)?.id, programWeek: 1 } : a));
      changed();
      return delay(copies);
    },
    async duplicate(id: ID): Promise<Program> {
      const src = db.programs.find((x) => x.id === id);
      if (!src) throw new ApiError('Program not found', 'not_found');
      return mockApi.programs.create({ ...src, name: src.name + ' (کپی)' });
    },
    async archive(id: ID): Promise<void> {
      db.programs = db.programs.filter((x) => x.id !== id);
      changed();
      return delay(undefined);
    },
  },

  admins: {
    list: () => delay(db.admins),
    async invite(input: { name: string; email: string; role: AdminRole }): Promise<Admin> {
      if (db.admins.some((a) => a.email.toLowerCase() === input.email.toLowerCase())) throw new ApiError('Email already invited', 'conflict');
      const admin: Admin = { id: uid('ad'), ...input, twoFactor: false, pending: true, invitedAt: new Date().toISOString() };
      db.admins = [...db.admins, admin];
      changed();
      return delay(admin);
    },
    async setRole(id: ID, role: AdminRole): Promise<void> {
      db.admins = db.admins.map((a) => (a.id === id ? { ...a, role } : a));
      changed();
      return delay(undefined);
    },
    async remove(id: ID): Promise<void> {
      db.admins = db.admins.filter((a) => a.id !== id);
      changed();
      return delay(undefined);
    },
  },

  exercises: {
    list: () => delay(EXERCISES),
    async create(ex: Exercise | FormData): Promise<Exercise> {
      if (ex instanceof FormData) throw new ApiError('Uploads need the API', 'invalid');
      addExercise(ex);
      changed();
      return delay(ex);
    },
    async get(id: ID): Promise<Exercise> {
      const ex = EXERCISES.find((x) => x.id === id);
      if (!ex) throw new ApiError('Exercise not found', 'not_found');
      return delay(ex);
    },
    async update(id: ID, ex: Partial<Exercise> | FormData): Promise<Exercise> {
      const cur = EXERCISES.find((x) => x.id === id);
      if (!cur) throw new ApiError('Exercise not found', 'not_found');
      if (!(ex instanceof FormData)) Object.assign(cur, ex);
      changed();
      return delay(cur);
    },
    async remove(id: ID): Promise<void> {
      const i = EXERCISES.findIndex((x) => x.id === id);
      if (i >= 0) EXERCISES.splice(i, 1);
      changed();
      return delay(undefined);
    },
  },

  auth: {
    /** Admin-initiated password change: ends all sessions and is audit-logged server-side. */
    setPassword: (_userId: ID, password: string, _opts: { forceChange: boolean; emailUser: boolean }): Promise<void> =>
      password.length >= 8 ? delay(undefined) : Promise.reject(new ApiError('Password must be at least 8 characters', 'invalid')),
    /** Reset link (24 h, single use): `send` emails it, otherwise it is returned for copying (audit-logged). */
    resetLink: (_who: LinkSubject, opts: { send: boolean; email?: string }): Promise<LinkResult> => delay(link('reset', DAY, opts.send)),
    /** Invite link (7 days, single use). */
    inviteLink: (_who: LinkSubject, opts: { send: boolean; email?: string }): Promise<LinkResult> => delay(link('invite', 7 * DAY, opts.send)),
    /** Self-service forgot password: only ever emails the link (never returns it). */
    requestReset: (_email: string): Promise<void> => delay(undefined),
  },

};

/** Test helper: reset the mock database and set latency. */
export function resetMockDb(opts: { latencyMs?: number } = {}): void {
  db = seed();
  if (opts.latencyMs != null) latencyMs = opts.latencyMs;
  changed();
}
