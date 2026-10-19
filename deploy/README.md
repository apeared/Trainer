# راه‌اندازی indow روی سرور (VPS)

همه‌چیز روی یک سرور اوبونتو با Docker اجرا می‌شود:

| آدرس | چه چیزی |
|---|---|
| `https://DOMAIN` | صفحهٔ معرفی (لندینگ، پوشهٔ `landing/`) |
| `https://DOMAIN/coach/login` | پنل مربی |
| `https://DOMAIN/admin/login` | پنل ادمین |
| `https://DOMAIN/api` | API (و چت زنده روی `/ws/`) |
| `https://DOMAIN/download/` | صفحه دریافت اپ: APK اندروید و راهنمای آیفون |
| `https://APP_DOMAIN` | اپ وب ورزشکار (روی آیفون با Add to Home Screen نصب می‌شود) |

سرویس‌ها: PostgreSQL، Redis، بک‌اند (Django + Daphne) و Caddy (گواهی HTTPS خودکار از Let's Encrypt).

## پیش‌نیاز
- سرور **Ubuntu 22.04 یا 24.04**، ترجیحاً ۲ هسته، ۴ گیگ رم، ۸۰ گیگ دیسک.
- دامنه با دو رکورد **A** به IP سرور: `DOMAIN` (مثلاً `example.ir`) و `APP_DOMAIN` (مثلاً `app.example.ir`).
  قبل از نصب صبر کن تا DNS اعمال شود (`ping example.ir` باید IP سرور را بدهد)، وگرنه گواهی HTTPS گرفته نمی‌شود.
- پورت‌های **80** و **443** باز باشند.

## نصب (یک بار)
```bash
ssh root@IP-سرور
apt-get update && apt-get install -y git
git clone -b api-only-data https://github.com/apeared/Trainer.git baseline
cd baseline/deploy
sudo ./install.sh
```
اسکریپت دامنه‌ها و ایمیل را می‌پرسد، رمزها و کلیدها را می‌سازد (در `deploy/.env`)، همه‌چیز را build و اجرا می‌کند،
و در آخر آدرس‌ها و **رمز ادمین اول** را نشان می‌دهد. بار اول build حدود ۱۰ تا ۲۰ دقیقه طول می‌کشد.

> ریپو خصوصی است: برای `git clone` یک Personal Access Token گیت‌هاب (فقط خواندن) بساز و به‌جای رمز وارد کن.

### اگر دانلودها از ایران بسته بود
اگر build با خطای 403 یا timeout روی Docker Hub، PyPI یا npm متوقف شد، آینه (mirror) ارائه‌دهنده سرور را در
`deploy/.env` بگذار و دوباره `sudo ./install.sh` را اجرا کن:
```
DOCKER_MIRROR=https://آینه-داکر
PIP_INDEX_URL=https://آینه-pypi/simple
NPM_REGISTRY=https://آینه-npm/
APT_MIRROR=https://آینه-دبیان
```
آدرس آینه‌ها را از پشتیبانی یا مستندات ارائه‌دهنده سرور بپرس (بیشتر شرکت‌های ایرانی آینه داخلی دارند).

## بعد از نصب
1. با ایمیل و رمز ادمین وارد `https://DOMAIN/admin/login` شو و رمز را عوض کن.
2. از پنل ادمین، مربی‌ها را بساز و لینک دعوت را برایشان بفرست.
3. مربی از پنل خودش شاگردها را اضافه می‌کند؛ شاگرد با لینک دعوت رمز می‌سازد و وارد اپ می‌شود.
4. APK اندروید را در `deploy/download/baseline.apk` بگذار (پایین را ببین). لینک `https://DOMAIN/download/` را به شاگردها بده.

## تنظیمات `.env`
| کلید | توضیح |
|---|---|
| `SEED_DEMO` | `true` = حساب‌های دمو روی دیتابیس خالی (رمز `baseline-demo`). برای استفاده واقعی `false`. |
| `PUSH_BACKEND` | نوتیف اپ اندروید: `off` · `pushe` (با `PUSHE_API_TOKEN` و `PUSHE_APP_ID`) |
| `WEBPUSH_*` | نوتیف مرورگر و آیفون (خودکار ساخته می‌شود؛ عوضش نکن، وگرنه اشتراک‌ها از کار می‌افتند) |
| `EMAIL_*` | ارسال ایمیل دعوت و فراموشی رمز (اختیاری) |

بعد از تغییر `.env`: `docker compose up -d`

## اگر سایت روی بعضی اینترنت‌ها باز نشد (ERR_TIMED_OUT)
بعضی شبکه‌های ایران بسته‌های بزرگ را دور می‌ریزند. `install.sh` اندازه بسته‌ها را محدود می‌کند (`./mss-clamp.sh`،
بعد از ری‌استارت هم می‌ماند). اگر هنوز روی شبکه‌ای باز نشد، کوچک‌ترش کن: `MSS=1300 ./mss-clamp.sh` (برای حذف: `MSS=0`).

## کارهای روزمره (داخل `deploy/`)
| کار | دستور |
|---|---|
| وضعیت سرویس‌ها | `docker compose ps` |
| لاگ بک‌اند | `docker compose logs -f api` |
| به‌روزرسانی به آخرین کد | `./update.sh` |
| بکاپ دستی | `./backup.sh` |
| ری‌استارت | `docker compose restart` |

کارهای خودکار (cron): کارهای روزانه ساعت ۰۰:۰۵ و **بکاپ روزانه** ساعت ۰۳:۳۰ در `deploy/backups/` (۱۴ روز نگه داشته می‌شود).
بکاپ‌ها را هر از گاهی روی کامپیوتر خودت هم کپی کن: `scp root@IP:~/baseline/deploy/backups/* .`

### بازگردانی بکاپ
```bash
cd ~/baseline/deploy
docker compose stop api
gunzip -c backups/db-YYYY-MM-DD-HHMM.sql.gz | docker compose exec -T db psql -U baseline -d baseline
docker compose run --rm --no-deps api tar xzf - -C /app < backups/media-YYYY-MM-DD-HHMM.tar.gz
docker compose start api
```
(برای بازگردانی کامل روی دیتابیس خالی، قبلش `docker compose down` و حذف volume دیتابیس لازم است.)

## اپ اندروید (APK)
آدرس API در زمان ساخت داخل اپ قرار می‌گیرد: `EXPO_PUBLIC_API_URL=https://DOMAIN/api`.

**راه ۱ — EAS (سرویس ابری Expo، بدون نصب Android Studio):**
```bash
cd apps/mobile
npm i -g eas-cli && eas login
# در eas.json به‌جای YOUR-DOMAIN دامنه خودت را بنویس
eas build -p android --profile apk          # بدون نوتیف
# با نوتیف پوشه: یک بار توکن مانیفست را به‌صورت secret بده، بعد:
# eas env:create --name PUSHE_MANIFEST_TOKEN --value <توکن> --visibility secret
# eas build -p android --profile apk-pushe
```
آخر build لینک دانلود APK را می‌دهد. از ایران ممکن است VPN لازم باشد.

**راه ۲ — روی کامپیوتر خودت (Android Studio + JDK 17):**
```bash
cd apps/mobile
EXPO_PUBLIC_API_URL=https://DOMAIN/api npx expo prebuild -p android --clean
cd android && ./gradlew assembleRelease
# خروجی: android/app/build/outputs/apk/release/app-release.apk
```
برای نوتیف پوشه، قبل از `prebuild` این‌ها را هم بده: `EXPO_PUBLIC_PUSH=pushe PUSHE_MANIFEST_TOKEN=<توکن>`.

**برای کافه‌بازار / مایکت** APK باید با کلید خودت امضا شود. یک بار کلید بساز و **برای همیشه نگهش دار**
(بدون آن آپدیت‌های بعدی منتشر نمی‌شوند):
```bash
keytool -genkeypair -v -keystore baseline.jks -alias baseline -keyalg RSA -keysize 2048 -validity 10000
```
(EAS این کار را خودش انجام می‌دهد و کلید را در حساب Expo نگه می‌دارد.)

بعد APK را روی سرور بگذار:
```bash
scp app-release.apk root@IP:~/baseline/deploy/download/baseline.apk
```

## آیفون
اپ وب ورزشکار (`https://APP_DOMAIN`) یک PWA است: در Safari ← اشتراک‌گذاری ← **Add to Home Screen**.
بعد از باز کردن از صفحه اصلی، در «اعلان‌ها» دکمه «فعال کردن اعلان‌ها» را بزن (iOS 16.4 به بعد).
اعلان از طریق سرویس Web Push اپل ارسال می‌شود؛ اگر از سرور ایران به `web.push.apple.com` دسترسی نبود، در لاگ
`docker compose logs api` خطای `web push failed` دیده می‌شود.
