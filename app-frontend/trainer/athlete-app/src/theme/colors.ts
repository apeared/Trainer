export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  mode: ThemeMode;
  background: string;
  surface: string;
  primary: string; // نارنجی برند - در هر دو مود ثابت
  onPrimary: string; // رنگ متن روی دکمه نارنجی
  text: string;
  textSecondary: string;
  border: string;
  inputBackground: string;
  error: string;
  success: string;
  placeholder: string;
}

const primary = '#FF7A1A';

export const lightTheme: ThemeColors = {
  mode: 'light',
  background: '#FFFFFF',
  surface: '#F7F7F8',
  primary,
  onPrimary: '#141414',
  text: '#141414',
  textSecondary: '#6B6B6F',
  border: '#E4E4E6',
  inputBackground: '#F2F2F3',
  error: '#E0392C',
  success: '#2FA35C',
  placeholder: '#9A9A9E',
};

export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#0B0B0C',
  surface: '#1A1A1B',
  primary,
  onPrimary: '#141414',
  text: '#FFFFFF',
  textSecondary: '#B0B0B4',
  border: '#2B2B2D',
  inputBackground: '#1E1E20',
  error: '#FF6B5E',
  success: '#3FCB77',
  placeholder: '#7A7A7E',
};

export const fonts = {
  // اگر می‌خواهید دقیقا شبیه دیزاین (Poppins ExtraBold برای تیترها) باشد
  // این فونت‌ها را با expo-font نصب و لود کنید. تا آن زمان از فونت سیستم بولد استفاده می‌شود.
  heading: undefined as string | undefined,
  body: undefined as string | undefined,
};

export const radii = {
  pill: 999,
  card: 16,
  input: 14,
};
