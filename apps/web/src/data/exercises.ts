/** Exercise library labels (the exercises themselves come from `api.exercises`). */
export const EX_CATS: Record<string, string> = {
  chest: 'سینه',
  back: 'پشت',
  legs: 'پا',
  arms: 'بازو',
  shoulders: 'سرشانه',
  core: 'میان‌تنه',
  conditioning: 'آمادگی هوازی',
  power: 'توان',
  run: 'جلسه دویدن',
  drill: 'تکنیک دویدن',
  mobility: 'کشش و تحرک‌پذیری',
};
export const EX_EQUIP: Record<string, string> = {
  barbell: 'هالتر',
  dumbbell: 'دمبل',
  cable: 'کابل',
  bodyweight: 'وزن بدن',
  machine: 'دستگاه',
  kettlebell: 'کتل‌بل',
  band: 'کش',
  ball: 'توپ طبی',
  box: 'جعبه پرش',
  treadmill: 'تردمیل',
  outdoor: 'فضای باز',
  cardio: 'دستگاه هوازی',
  roller: 'فوم رولر',
  pool: 'استخر',
};
export const EX_DIFF: Record<string, string> = { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };

/** Sports a coach can work in and exercises can belong to (one list for every screen). */
export const SPORTS: Array<[string, string]> = [
  ['fitness', 'فیتنس و قدرتی'],
  ['running', 'دویدن'],
  ['swimming', 'شنا'],
  ['cycling', 'دوچرخه‌سواری'],
  ['triathlon', 'سه‌گانه'],
  ['crossfit', 'کراس‌فیت'],
  ['football', 'فوتبال'],
  ['martial', 'هنرهای رزمی'],
  ['endurance', 'استقامتی'],
];
/** Required credit for the library illustrations (RepDB free tier licence). */
export const LIBRARY_CREDIT = { text: 'Exercise data by RepDB (repdb.co)', href: 'https://repdb.co/' };

export const SPORT_LABEL: Record<string, string> = Object.fromEntries(SPORTS);
