import { describe, expect, it } from 'vitest';
import { faClock, faDate, faDigits, faNumber, fromJalali, iconPrimitives, parseFaNumber, toJalali } from './index';

describe('jalali', () => {
  it('round-trips dates across the year', () => {
    for (let t = Date.UTC(2020, 0, 1); t < Date.UTC(2027, 0, 1); t += 86400000 * 3) {
      const d = new Date(t);
      const { jy, jm, jd } = toJalali(d);
      const back = fromJalali(jy, jm, jd);
      expect([back.getFullYear(), back.getMonth(), back.getDate()]).toEqual([d.getFullYear(), d.getMonth(), d.getDate()]);
    }
  });

  it('matches known dates from the designs', () => {
    expect(toJalali(new Date(2026, 8, 23))).toEqual({ jy: 1405, jm: 7, jd: 1 });
    expect(faDate(new Date(2026, 8, 23), { weekday: true, year: false })).toBe('چهارشنبه ۱ مهر');
    expect(faDate(fromJalali(1404, 12, 12))).toBe('۱۲ اسفند ۱۴۰۴');
  });
});

describe('persian numbers', () => {
  it('formats and parses', () => {
    expect(faDigits(12.5, true)).toBe('۱۲٫۵');
    expect(faNumber(1840)).toBe('۱٬۸۴۰');
    expect(faNumber(67.5)).toBe('۶۷٫۵');
    expect(faNumber(-3)).toBe('−۳');
    expect(parseFaNumber('۸۲٫۴')).toBe(82.4);
    expect(parseFaNumber('')).toBeNull();
    expect(faClock(65)).toBe('۱:۰۵');
  });
});

describe('icons', () => {
  it('parses primitives and falls back to a circle', () => {
    expect(iconPrimitives('check')).toEqual([{ t: 'path', d: 'M4.5 12.5l5 5L20 7', filled: false }]);
    expect(iconPrimitives('nope')[0].t).toBe('circle');
  });
});

import { faJoin, RLM } from './index';

describe('faJoin', () => {
  it('wraps separators in RLMs and skips empty parts', () => {
    expect(faJoin(['حرکت ۴ از ۴', null, '۴ × ۱۲'])).toBe('حرکت ۴ از ۴ ' + RLM + '·' + RLM + ' ۴ × ۱۲');
  });
});
