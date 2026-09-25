/**
 * Data API used by the screens. Every call is async and returns domain types from `./types`,
 * so swapping the in-memory mock for HTTP calls only touches this file.
 * TODO(backend): replace the mock implementation with fetch calls to the real service.
 */
import { EXERCISES, addExercise } from './exercises';
import { seed, type Db } from './mock/db';
import type { AccountStatus, Admin, AdminRole, Athlete, Coach, Exercise, Gender, Goal, ID, Invite, Program, ResetToken } from './types';

let db: Db = seed();
let version = 0;
const listeners = new Set<() => void>();

/** Mock network latency; 0 in tests. */
let latencyMs = import.meta.env?.MODE === 'test' ? 0 : 250;

function changed(): void {
  version++;
  listeners.forEach((l) => l());
}

function delay<T>(value: T): Promise<T> {
  // Return copies so callers can't mutate the store by accident.
  const out = structuredClone(value);
  return latencyMs ? new Promise((r) => setTimeout(() => r(out), latencyMs)) : Promise.resolve(out);
}

function uid(prefix: string): ID {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function token(): string {
  return Math.random().toString(36).slice(2, 12);
}

const DAY = 86400000;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: 'not_found' | 'conflict' | 'invalid',
  ) {
    super(message);
  }
}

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

export interface NewCoach {
  name: string;
  email: string;
  appName: string;
  sport: string;
  athleteCap: number | null;
  /** `null` = unlimited; otherwise days of validity from activation (1–1095). */
  durationDays: number | null;
  reminderDays: Coach['reminderDays'];
  sendInvite: boolean;
}

export interface NewAthlete {
  coachId: ID;
  name: string;
  email?: string;
  phone?: string;
  gender?: Gender;
  goal?: Goal;
  programId?: ID;
  /** `email`: send the invite by email · `link`: coach shares the link manually · `false`: save only. */
  invite: 'email' | 'link' | false;
}

export const api = {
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
  },

  programs: {
    list: (filter: { coachId?: ID } = {}) => delay(db.programs.filter((p) => !filter.coachId || p.coachId === filter.coachId)),
    get: (id: ID) => delay(db.programs.find((p) => p.id === id) as Program | undefined),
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
    async create(ex: Exercise): Promise<Exercise> {
      addExercise(ex);
      changed();
      return delay(ex);
    },
  },

  auth: {
    /** Admin-initiated password change: ends all sessions and is audit-logged server-side. */
    setPassword: (_userId: ID, password: string, _opts: { forceChange: boolean; emailUser: boolean }) =>
      password.length >= 8 ? delay(undefined) : Promise.reject(new ApiError('Password must be at least 8 characters', 'invalid')),
    /** Reset link: valid 24h, single use. Copying it is audit-logged. */
    resetLink: (userId: ID, host = 'baseline.app'): Promise<ResetToken> =>
      delay({ id: uid('rt'), userId, expiresAt: new Date(Date.now() + DAY).toISOString(), url: `https://${host}/reset/${token()}` }),
    /** Invite link: valid 7 days, single use. */
    inviteLink: (kind: Invite['kind'], email: string, host = 'baseline.app'): Promise<Invite> =>
      delay({ id: uid('iv'), kind, email, expiresAt: new Date(Date.now() + 7 * DAY).toISOString(), url: `https://${host}/invite/${token()}` }),
    /** Self-service forgot password: only ever emails the link (never returns it). */
    requestReset: (_email: string) => delay(undefined),
  },
};

/* ---- store plumbing used by hooks & tests ---- */

export function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function getVersion(): number {
  return version;
}

/** Test helper: reset the mock database and set latency. */
export function resetMockDb(opts: { latencyMs?: number } = {}): void {
  db = seed();
  if (opts.latencyMs != null) latencyMs = opts.latencyMs;
  changed();
}
