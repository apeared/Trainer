# Athlete App — React Native (Expo)

پیاده‌سازی کامل تسک‌های **M-01 تا M-11** (Auth Flow مخصوص Athlete) با تم Light/Dark بر اساس دیزاین ارسالی (پس‌زمینه سفید/سیاه + دکمه‌های Pill نارنجی `#FF7A1A`).

## نصب و اجرا

```bash
cd athlete-app
npm install
npx expo start
```

سپس با Expo Go روی گوشی یا با شبیه‌ساز Android/iOS باز کنید.

## قبل از اجرا — این‌ها را حتماً تنظیم کنید

1. **`src/config/api.ts`**
   - `BASE_URL` را با آدرس واقعی بک‌اند جایگزین کنید.
   - اگر مسیر Refresh Token در بک‌اند شما چیز دیگری‌ست (نه `/api/auth/token/refresh/`) اصلاحش کنید.

2. **فرمت پاسخ Login** — فرض شده بک‌اند چیزی شبیه این برمی‌گرداند:
   ```json
   {
     "access": "...",
     "refresh": "...",
     "user": { "id": 1, "username": "ali", "role": "athlete", "full_name": "Ali Rezaei" }
   }
   ```
   اگر ساختار واقعی فرق دارد، فقط تابع `loginRequest` در `src/api/auth.ts` را اصلاح کنید — بقیه‌ی اپ به این تابع وابسته است و جای دیگری نیاز به تغییر نیست.

3. **فرمت پاسخ Refresh** — فرض شده `{ "access": "..." }` برمی‌گردد (استاندارد SimpleJWT). در `src/api/client.ts` تابع `performRefresh` قابل تنظیم است.

## معماری (مطابق تسک‌ها)

| فایل | وظیفه |
|---|---|
| `src/screens/LoginScreen.tsx` | **M-01** فرم Login + Loading + Error + Show/Hide Password + Keyboard Handling |
| `src/api/auth.ts` | **M-02** اتصال به `POST /api/auth/login/` |
| `src/storage/secureStorage.ts` | **M-03** ذخیره امن accessToken/refreshToken/user با `expo-secure-store` (Keychain/KeyStore) |
| `src/context/AuthContext.tsx` | **M-04** مدیریت مرکزی وضعیت Auth (status/user/role) |
| `AuthContext` → `useEffect` اول | **M-05** Auto Login هنگام باز شدن اپ |
| `src/navigation/RootNavigator.tsx` | **M-06** Navigation شرطی بر اساس Auth Status |
| `AuthContext.login()` | **M-07** رد کردن Login اگر role !== `athlete` |
| `src/api/client.ts` | **M-08** Interceptor خودکار Refresh Token روی خطای 401 |
| `AuthContext.logout()` + `src/api/auth.ts logoutRequest` | **M-09** Logout کامل |
| `src/screens/ChangePasswordScreen.tsx` | **M-10** تغییر رمز عبور |

## تم Light / Dark

- رنگ‌ها: `src/theme/colors.ts`
- Context برای Toggle: `src/theme/ThemeContext.tsx`
- در صفحه‌ی Login و Home یک دکمه‌ی toggle تم گذاشته شده تا هر دو مود قابل تست باشند.
- اگر فونت Poppins ExtraBold دیزاین را می‌خواهید دقیق پیاده کنید: `expo install expo-font` و فونت را در `App.tsx` با `useFonts` لود کنید، سپس مقدار `fonts.heading` در `colors.ts` را ست کنید.

## M-11 — چک‌لیست تست کامل Mobile Auth

این چک‌لیست را روی دستگاه واقعی/شبیه‌ساز و با بک‌اند واقعی اجرا کنید:

- [ ] **Correct Login** — یوزرنیم/پسورد صحیح Athlete → وارد Home می‌شود
- [ ] **Wrong Password** — پیام خطا نمایش داده می‌شود، اپ Crash نمی‌کند
- [ ] **App Close & Reopen** — بعد از بستن کامل اپ، دوباره باز کنید → باید مستقیم وارد Home شود (بدون Login مجدد)
- [ ] **Auto Login** — موقع باز شدن اپ Splash نمایش داده شود و بعد بدون تعامل کاربر وارد شود
- [ ] **Expired Token** — یک Request را دستی با Access Token منقضی بزنید → باید خودکار Refresh شود و Retry شود؛ اگر Refresh Token هم منقضی بود → کاربر خودکار به Login برگردد
- [ ] **Wrong Role** — با اکانت Coach لاگین کنید → پیام `"This account cannot access the athlete application."` نمایش داده شود و وارد اپ نشود
- [ ] **Logout** — بعد از Logout، Storage و State کاملاً پاک شود و برگردد به Login؛ با بستن/باز کردن مجدد اپ هم نباید خودکار Login شود
- [ ] **Change Password** — رمز با موفقیت عوض شود، رمز اشتباه فعلی خطا بدهد، عدم تطابق تکرار رمز خطا بدهد

> توجه: تست‌های "Expired Token" و "Wrong Role" نیاز به هماهنگی با بک‌اند (توکن ساختگی منقضی، یا اکانت تستی با role=coach) دارند.

## تست

راهنمای کامل تست (خودکار با Jest + چک‌لیست دستی M-11) در فایل [`TESTING.md`](./TESTING.md) هست.

اجرای سریع تست‌های خودکار:
```bash
npm install
npm test
```

## پکیج‌های اصلی استفاده‌شده

`expo`, `expo-secure-store`, `@react-navigation/native` + `native-stack`, `axios`, `@expo/vector-icons`
