window.BL_EXERCISES = [
  { id: 'bench', name: 'پرس سینه هالتر', cat: 'chest', equip: 'barbell', diff: 'intermediate', video: true, dur: '0:42', metrics: ['ست', 'تکرار', 'وزنه', 'استراحت', 'RPE'], used: 6 },
  { id: 'incline', name: 'پرس بالاسینه دمبل', cat: 'chest', equip: 'dumbbell', diff: 'intermediate', video: true, dur: '0:38', metrics: ['ست', 'تکرار', 'وزنه', 'استراحت'], used: 5 },
  { id: 'fly', name: 'قفسه سینه کابل', cat: 'chest', equip: 'cable', diff: 'beginner', video: false, metrics: ['ست', 'تکرار', 'وزنه', 'استراحت'], used: 4 },
  { id: 'pushup', name: 'شنا سوئدی', cat: 'chest', equip: 'bodyweight', diff: 'beginner', video: true, dur: '0:20', metrics: ['ست', 'تکرار'], used: 3 },
  { id: 'squat', name: 'اسکوات هالتر', cat: 'legs', equip: 'barbell', diff: 'advanced', video: true, dur: '1:05', metrics: ['ست', 'تکرار', 'وزنه', 'استراحت', 'RPE'], used: 7 },
  { id: 'rdl', name: 'ددلیفت رومانیایی', cat: 'legs', equip: 'barbell', diff: 'intermediate', video: true, dur: '0:51', metrics: ['ست', 'تکرار', 'وزنه', 'RPE'], used: 5 },
  { id: 'lunge', name: 'لانج راه‌رفتنی', cat: 'legs', equip: 'dumbbell', diff: 'beginner', video: false, metrics: ['ست', 'تکرار', 'وزنه'], used: 4 },
  { id: 'lat', name: 'لت پول‌داون', cat: 'back', equip: 'cable', diff: 'beginner', video: false, metrics: ['ست', 'تکرار', 'وزنه', 'استراحت'], used: 4 },
  { id: 'row', name: 'زیربغل دمبل تک‌دست', cat: 'back', equip: 'dumbbell', diff: 'beginner', video: true, dur: '0:33', metrics: ['ست', 'تکرار', 'وزنه'], used: 5 },
  { id: 'pullup', name: 'بارفیکس', cat: 'back', equip: 'bodyweight', diff: 'advanced', video: true, dur: '0:27', metrics: ['ست', 'تکرار', 'وزنه اضافه'], used: 3 },
  { id: 'pushdown', name: 'پشت بازو سیم‌کش', cat: 'arms', equip: 'cable', diff: 'beginner', video: true, dur: '0:29', metrics: ['ست', 'تکرار', 'وزنه'], used: 6 },
  { id: 'curl', name: 'جلو بازو دمبل', cat: 'arms', equip: 'dumbbell', diff: 'beginner', video: true, dur: '0:25', metrics: ['ست', 'تکرار', 'وزنه'], used: 5 },
  { id: 'ohp', name: 'پرس سرشانه دمبل', cat: 'shoulders', equip: 'dumbbell', diff: 'intermediate', video: true, dur: '0:36', metrics: ['ست', 'تکرار', 'وزنه', 'استراحت'], used: 4 },
  { id: 'lateral', name: 'نشر جانب دمبل', cat: 'shoulders', equip: 'dumbbell', diff: 'beginner', video: false, metrics: ['ست', 'تکرار', 'وزنه'], used: 4 },
  { id: 'treadmill', name: 'اینتروال تردمیل', cat: 'conditioning', equip: 'machine', diff: 'intermediate', video: false, metrics: ['مدت', 'مسافت', 'ضربان قلب', 'RPE'], used: 3 },
  { id: 'bike', name: 'دوچرخه ثابت', cat: 'conditioning', equip: 'machine', diff: 'beginner', video: false, metrics: ['مدت', 'ضربان قلب'], used: 2 },
  { id: 'boxjump', name: 'پرش روی جعبه', cat: 'power', equip: 'box', diff: 'intermediate', video: true, dur: '0:24', metrics: ['ست', 'تکرار', 'ارتفاع'], used: 2 },
  { id: 'clean', name: 'پاور کلین', cat: 'power', equip: 'barbell', diff: 'advanced', video: true, dur: '0:58', metrics: ['ست', 'تکرار', 'وزنه'], used: 1 }
];
window.BL_EX_CATS = { chest: 'سینه', back: 'پشت', legs: 'پا', arms: 'بازو', shoulders: 'سرشانه', conditioning: 'آمادگی هوازی', power: 'توان' };
window.BL_EX_EQUIP = { barbell: 'هالتر', dumbbell: 'دمبل', cable: 'کابل', bodyweight: 'وزن بدن', machine: 'دستگاه', box: 'جعبه پرش' };
window.BL_EX_DIFF = { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };

try { var _n = JSON.parse(sessionStorage.getItem('bl-new-ex') || '[]'); if (_n.length) window.BL_EXERCISES = _n.concat(window.BL_EXERCISES); } catch (e) {}
window.blAddExercise = function (ex) { try { var n = JSON.parse(sessionStorage.getItem('bl-new-ex') || '[]'); n.unshift(ex); sessionStorage.setItem('bl-new-ex', JSON.stringify(n)); } catch (e) {} };
