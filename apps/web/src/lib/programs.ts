/**
 * Program builder (C19) ↔ API program tree. The builder shows each week as day columns where day
 * `i` is weekday `i` of the Saturday-first week; each exercise row has a set count with one
 * prescription (reps · load · rest · RPE). The API stores one prescription per set.
 */
import type { Exercise, ProgramWeek, Weekday } from '@/data/types';

export const WEEKDAYS: Weekday[] = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];

export interface BuilderExercise {
  uid: string;
  exId: string;
  name: string;
  sets: number;
  reps: string;
  load: string;
  rest: string;
  rpe?: string;
  note?: string;
}

export interface BuilderWeek {
  days: Array<{ focus: string; ex: BuilderExercise[] }>;
}

const toFa = (v: string | number) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]).replace('.', '٫');
const toEn = (v: string) => String(v ?? '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace('٫', '.');
const num = (v: string): number | null => {
  const n = parseFloat(toEn(v).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : null;
};
const uid = () => Math.random().toString(36).slice(2);

export function toBuilderWeeks(weeks: ProgramWeek[] | undefined, exercises: Exercise[]): BuilderWeek[] {
  if (!weeks?.length) return [{ days: [{ focus: 'روز ۱', ex: [] }] }];
  return weeks.map((w) => {
    const byDay = new Map(w.days.map((d) => [WEEKDAYS.indexOf(d.weekday), d]));
    const last = Math.max(0, ...[...byDay.entries()].filter(([, d]) => !d.rest && d.exercises.length).map(([i]) => i));
    return {
      days: Array.from({ length: last + 1 }, (_, i) => {
        const d = byDay.get(i);
        return {
          focus: d?.focus || '',
          ex: (d?.exercises || []).map((slot) => {
            const first = slot.sets[0] || { reps: '', unit: 'kg' };
            return {
              uid: slot.id || uid(),
              exId: slot.exerciseId,
              name: exercises.find((e) => e.id === slot.exerciseId)?.name || 'حرکت',
              sets: slot.sets.length,
              reps: toFa(first.reps || ''),
              load: first.value != null ? toFa(first.value) : '',
              rest: first.restSec != null ? toFa(first.restSec) : '',
              rpe: first.rpe != null ? toFa(first.rpe) : '',
              note: slot.note || '',
            };
          }),
        };
      }),
    };
  });
}

export function fromBuilderWeeks(weeks: BuilderWeek[]): ProgramWeek[] {
  return weeks.map((w, wi) => ({
    index: wi + 1,
    days: w.days.slice(0, 7).map((d, di) => ({
      weekday: WEEKDAYS[di],
      focus: d.focus || undefined,
      rest: d.ex.length === 0,
      exercises: d.ex.map((e) => ({
        id: e.uid,
        exerciseId: e.exId,
        note: e.note || undefined,
        sets: Array.from({ length: Math.max(1, +e.sets || 1) }, () => ({
          reps: toEn(e.reps || '').trim() || '—',
          value: num(e.load),
          unit: 'kg',
          restSec: num(e.rest),
          rpe: num(e.rpe || ''),
        })),
      })),
    })),
  }));
}

/** Sessions per week = the busiest week's training days. */
export function sessionsPerWeek(weeks: BuilderWeek[]): number {
  return Math.max(0, ...weeks.map((w) => w.days.filter((d) => d.ex.length).length));
}
