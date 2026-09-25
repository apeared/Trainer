import { createStore } from './store';

/** One exercise in today's session (from the coach's program). */
export interface WorkoutExercise {
  id: string;
  name: string;
  cat: string;
  eq: string;
  sets: number;
  reps: string;
  /** Target load (kg). */
  w: number;
  /** Rest between sets (s). */
  rest: number;
  /** Last session's sets: [kg, reps]. */
  prev: Array<[number, number]>;
  /** Current best for 8+ reps (kg) — beating it is a PR. */
  pr8?: number;
  cues: string[];
  note: string;
}

export const SESSION = {
  title: 'سینه + پشت بازو',
  week: 4,
  day: 2,
  program: 'عضله‌سازی ۸ هفته',
  weeks: 8,
  minutes: 60,
  coachNote: 'روی پشت بازو ۱ تا ۲ تکرار در ذخیره نگه دار. اگر شانه چپ درد گرفت متوقف کن.',
};

export const EXERCISES: WorkoutExercise[] = [
  {
    id: 'bench',
    name: 'پرس سینه',
    cat: 'سینه',
    eq: 'هالتر',
    sets: 4,
    reps: '۸–۱۰',
    w: 60,
    rest: 90,
    prev: [
      [60, 10],
      [60, 10],
      [62.5, 8],
      [65, 8],
    ],
    pr8: 65,
    cues: ['کتف‌ها را جمع و به نیمکت بچسبان', 'میله را تا وسط سینه پایین بیاور', 'پاها محکم روی زمین'],
    note: 'ست آخر را ۶۷٫۵ بزن اگر تکرارها تمیز بود.',
  },
  {
    id: 'incline',
    name: 'پرس سرشیب دمبل',
    cat: 'سینه',
    eq: 'دمبل',
    sets: 4,
    reps: '۱۰',
    w: 22,
    rest: 75,
    prev: [
      [22, 10],
      [22, 10],
      [22, 9],
      [22, 8],
    ],
    cues: ['شیب نیمکت ۳۰ درجه', 'آرنج‌ها ۴۵ درجه از بدن', 'پایین آوردن کنترل‌شده، ۲ ثانیه'],
    note: '',
  },
  {
    id: 'fly',
    name: 'فلای سیم‌کش',
    cat: 'سینه',
    eq: 'سیم‌کش',
    sets: 3,
    reps: '۱۲',
    w: 15,
    rest: 60,
    prev: [
      [15, 12],
      [15, 12],
      [15, 11],
    ],
    cues: ['آرنج کمی خم و ثابت', 'دست‌ها جلوی سینه به هم برسند', 'کشش کامل در پایین حرکت'],
    note: '',
  },
  {
    id: 'push',
    name: 'پشت بازو سیم‌کش',
    cat: 'بازو',
    eq: 'سیم‌کش',
    sets: 4,
    reps: '۱۲',
    w: 25,
    rest: 60,
    prev: [
      [25, 12],
      [25, 12],
      [25, 11],
      [22.5, 12],
    ],
    cues: ['آرنج‌ها کنار بدن قفل', 'فقط ساعد حرکت کند', 'در پایین مکث کوتاه'],
    note: '۱ تا ۲ تکرار در ذخیره نگه دار. اگر شانه چپ درد گرفت متوقف کن.',
  },
];

export type SetLog = [kg: number, reps: number];

export interface WorkoutState {
  /** Logged sets per exercise, in order. */
  logs: SetLog[][];
  finished: boolean;
  rpe: number | null;
}

/** The design's mid-session state: 12 of 15 sets done, bench PR on the last set. */
export const SEED: WorkoutState = {
  logs: [
    [
      [60, 10],
      [60, 10],
      [62.5, 8],
      [67.5, 8],
    ],
    [
      [22, 10],
      [22, 10],
      [22, 10],
      [22, 10],
    ],
    [
      [15, 12],
      [15, 12],
      [15, 12],
    ],
    [[25, 12]],
  ],
  finished: false,
  rpe: null,
};

export const workout = createStore<WorkoutState>('workout', SEED);

export interface PR {
  ex: string;
  w: number;
  r: number;
  prev: number;
}

export function isPR(e: WorkoutExercise, [w, r]: SetLog): boolean {
  return !!e.pr8 && r >= 8 && w > e.pr8;
}

export function stats(s: WorkoutState, ex: WorkoutExercise[] = EXERCISES) {
  let done = 0;
  let total = 0;
  let vol = 0;
  const prs: PR[] = [];
  ex.forEach((e, i) => {
    total += e.sets;
    const l = s.logs[i] || [];
    done += Math.min(l.length, e.sets);
    l.forEach((x) => {
      vol += x[0] * x[1];
      if (e.pr8 && isPR(e, x)) prs.push({ ex: e.name, w: x[0], r: x[1], prev: e.pr8 });
    });
  });
  const cur = ex.findIndex((e, i) => (s.logs[i] || []).length < e.sets);
  return { done, total, vol, prs, cur };
}

/** Next exercise with sets left, searching after `from` and wrapping; -1 when all done. */
export function nextUnfinished(s: WorkoutState, from: number, ex: WorkoutExercise[] = EXERCISES): number {
  for (let k = 1; k <= ex.length; k++) {
    const j = (from + k) % ex.length;
    if ((s.logs[j] || []).length < ex[j].sets) return j;
  }
  return -1;
}

export function logSet(e: number, set: SetLog): void {
  workout.set((s) => {
    const logs = s.logs.map((l) => l.slice());
    logs[e] = [...(logs[e] || []), set];
    return { logs };
  });
}

export function undoLastSet(e: number): void {
  workout.set((s) => {
    const logs = s.logs.map((l) => l.slice());
    logs[e] = (logs[e] || []).slice(0, -1);
    return { logs };
  });
}

export function finishWorkout(rpe: number | null = null): void {
  workout.set({ finished: true, rpe });
}
