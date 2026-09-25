(function () {
  var EX = [
    { id: 'bench', name: 'پرس سینه', cat: 'سینه', eq: 'هالتر', sets: 4, reps: '۸–۱۰', w: 60, rest: 90, step: 2.5, prev: [[60, 10], [60, 10], [62.5, 8], [65, 8]], pr8: 65,
      cues: ['کتف‌ها را جمع و به نیمکت بچسبان', 'میله را تا وسط سینه پایین بیاور', 'پاها محکم روی زمین'], note: 'ست آخر را ۶۷٫۵ بزن اگر تکرارها تمیز بود.' },
    { id: 'incline', name: 'پرس سرشیب دمبل', cat: 'سینه', eq: 'دمبل', sets: 4, reps: '۱۰', w: 22, rest: 75, step: 2, prev: [[22, 10], [22, 10], [22, 9], [22, 8]],
      cues: ['شیب نیمکت ۳۰ درجه', 'آرنج‌ها ۴۵ درجه از بدن', 'پایین آوردن کنترل‌شده، ۲ ثانیه'], note: '' },
    { id: 'fly', name: 'فلای سیم‌کش', cat: 'سینه', eq: 'سیم‌کش', sets: 3, reps: '۱۲', w: 15, rest: 60, step: 2.5, prev: [[15, 12], [15, 12], [15, 11]],
      cues: ['آرنج کمی خم و ثابت', 'دست‌ها جلوی سینه به هم برسند', 'کشش کامل در پایین حرکت'], note: '' },
    { id: 'push', name: 'پشت بازو سیم‌کش', cat: 'بازو', eq: 'سیم‌کش', sets: 4, reps: '۱۲', w: 25, rest: 60, step: 2.5, prev: [[25, 12], [25, 12], [25, 11], [22.5, 12]],
      cues: ['آرنج‌ها کنار بدن قفل', 'فقط ساعد حرکت کند', 'در پایین مکث کوتاه'], note: '۱ تا ۲ تکرار در ذخیره نگه دار. اگر شانه چپ درد گرفت متوقف کن.' }
  ];
  var SEED = { logs: [[[60, 10], [60, 10], [62.5, 8], [67.5, 8]], [[22, 10], [22, 10], [22, 10], [22, 10]], [[15, 12], [15, 12], [15, 12]], [[25, 12]]], start: null, finished: false };
  var KEY = 'bl-m-workout';
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.logs) return s; } catch (e) {} return JSON.parse(JSON.stringify(SEED)); }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function fa(n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }).replace('.', '٫'); }
  function stats(s) {
    var done = 0, total = 0, vol = 0, prs = [];
    EX.forEach(function (e, i) { total += e.sets; var l = s.logs[i] || []; done += Math.min(l.length, e.sets); l.forEach(function (x) { vol += x[0] * x[1]; }); if (e.pr8) l.forEach(function (x) { if (x[1] >= 8 && x[0] > e.pr8) prs.push({ ex: e.name, w: x[0], r: x[1], prev: e.pr8 }); }); });
    var cur = -1; for (var i = 0; i < EX.length; i++) if ((s.logs[i] || []).length < EX[i].sets) { cur = i; break; }
    return { done: done, total: total, vol: vol, prs: prs, cur: cur };
  }
  window.BLW = { EX: EX, load: load, save: save, fa: fa, stats: stats, reset: function () { save(JSON.parse(JSON.stringify(SEED))); } };
})();
