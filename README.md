# MOSAFER — RBAC + Driver Onboarding + Pricing (Standalone Runnable Project)

نظام أدوار حقيقي (User / Driver / Merchant / Admin / Support) + اعتماد السواقين +
Pricing Dashboard، مبني فوق **Firebase Spark (المجاني)** — مفيش أي حاجة هنا محتاجة
Blaze أو Cloud Functions.

**ده مشروع جاهز يتشغّل لوحده من غير ما تحتاج تدمجه يدوي** — فك الضغط، `npm install`،
اعمل `.env`، `npm run dev`. لو عايز تدمجه جوه مشروع مسافر الأصلي بتاعك، انسخ مجلد
`src/` بتاعه فوق `src/` بتاعك (هيدمج مع اللي عندك، وفيه تعليمات تحت "الدمج مع مشروع موجود").

## تشغيل المشروع من الصفر

```bash
npm install
cp .env.example .env
# افتح .env واملى قيم Firebase و Cloudinary (خطوات تحتها)
npm run dev
```

هيفتح على `http://localhost:5173`. أول صفحة هتوصلها `/login` (دخول بإيميل/باسورد —
تجريبي بس، مش OTP حقيقي — الشرح ليه واختيار البديل في "المرحلة 7" تحت).

### 1. إعداد Firebase

1. [console.firebase.google.com](https://console.firebase.google.com) → أنشئ مشروع جديد (أو استخدم
   مشروع مسافر الموجود عندك بالفعل لو هتدمج مش تبدأ من صفر).
2. Build → Authentication → Sign-in method → فعّل **Email/Password**.
3. Build → Firestore Database → أنشئ قاعدة بيانات (Start in production mode).
4. Project Settings → Your apps → أضف Web App → انسخ القيم الست (apiKey, authDomain...)
   لملف `.env`.
5. Firestore Database → Rules → الصق محتوى `firestore/firestore.rules`.
6. لو عندك Firebase CLI: `firebase deploy --only firestore:indexes` باستخدام
   `firestore/firestore.indexes.json`. لو مفيش، سيبها — Firestore هيديك لينك جاهز
   في الـ Console error أول ما تشغّل كويري محتاجة إندكس.

### 2. إعداد Cloudinary (لرفع مستندات السواقين)

1. [cloudinary.com](https://cloudinary.com) → حساب مجاني.
2. Settings → Upload → Add upload preset → خليه **Unsigned**.
3. حط الـ Cloud Name واسم الـ Preset في `.env`.

### 3. إعداد رقم واتساب التحقق

في `.env`، حط `VITE_WHATSAPP_BUSINESS_NUMBER` برقم واتساب مسافر الرسمي بصيغة دولية
بدون + أو مسافات (مثلاً `201234567890`). ده الرقم اللي رسايل تحقق المستخدمين هتوصله.

### 4. أول اختبار (End-to-End)

1. `/login` → سجّل حساب جديد بإيميل تجريبي.
2. هيوديك `/onboarding` → اختار "كابتن".
3. هيوديك `/driver/register` → املى البيانات → "التالي: تحقق الرقم".
4. هيوديك `/verify-phone` → دوس "افتح واتساب وابعت الكود" → هيفتحلك واتساب برسالة جاهزة.
5. ارجع للتطبيق (الحالة لسه "مستنيين رسالتك").
6. افتح تاب تاني وسجّل حساب أدمن (خطوة 8 تحت)، وادخل `/admin/phone-verifications` →
   قارن الكود مع اللي وصلك فعليًا على واتساب → دوس "الكود مطابق".
7. ارجع لتاب السواق الأول → هتلاقي الحالة اتغيّرت لـ "تم التحقق" لايف → دوس "كمّل" →
   هيوديك لرفع المستندات → ارفع صورة واحدة على الأقل لكل مستند → "إرسال للمراجعة".
8. هيوديك `/driver/pending-approval`. افتح تاب تالت وسجّل حساب جديد، وخليه أدمن يدويًا:
   Firestore Console → `accounts/{uid}` بتاع الحساب ده → غيّر `role` لـ `"admin"` يدويًا.
9. سجّل دخول بالحساب الأدمن → `/admin` → `/admin/drivers` → افتح السواق ووافق عليه.
10. ارجع لتاب السواق الأول → هتلاقي الحالة اتغيّرت لـ "تم اعتماد حسابك" لايف.

## الفكرة

- الدور (`role`) بيتخزن في مستند واحد لكل حساب: `accounts/{uid}`.
- الإنفاذ الحقيقي بيحصل في `firestore.rules` — مش في الفرونت إند. أي حد يقدر يعدّل
  كود الفرونت من الـ DevTools، لكن مايقدرش يعدّل الـ Security Rules.
- المستخدم العادي مايقدرش يسجّل نفسه كـ `admin` أو `support` — القاعدة بترفض ده صراحةً.
  حسابات الأدمن بتتعمل يدويًا من Firebase Console أو من أدمن موجود بالفعل.
- السواق لما يسجّل، حالته بتبقى `pending` تلقائيًا ومايقدرش يشتغل غير لما أدمن يوافق
  (`status: 'approved'`) — ده اللي بيمنعه من الوصول لـ Driver App قبل المراجعة.

## الملفات

```
src/types/roles.ts              # الأنواع (User/Driver/Merchant/Admin/Support)
src/contexts/AuthContext.tsx    # بيربط Firebase Auth بمستند accounts/{uid}
src/components/RoleGuard.tsx    # حماية الراوتس حسب الدور
src/hooks/useRole.ts            # هوك سريع لمعرفة دور المستخدم الحالي
src/hooks/useRegisterAccount.ts # إنشاء مستند الحساب بعد التسجيل
src/firebase.ts                 # تهيئة Firebase من متغيرات البيئة
src/App.tsx                     # كل الراوتس متجمّعة وشغالة فعليًا
firestore/firestore.rules       # الإنفاذ الحقيقي — ده أهم ملف في المجموعة
```

## النشر على GitHub Pages (زي مشروع الدليل الشامل)

المشروع فيه GitHub Actions جاهز (`.github/workflows/deploy.yml`) بينشر تلقائي على
GitHub Pages كل ما تعمل push على `main` — نفس أسلوب النشر اللي مستخدمه دليل الشامل.

### 1. ارفع المشروع على GitHub

```bash
git init
git add .
git commit -m "Initial commit: RBAC + driver onboarding + pricing"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO_NAME.git
git push -u origin main
```

`.env` متضمّنش في الـ commit خالص (موجود في `.gitignore`) — ده مقصود، القيم السرية
مش المفروض تروح GitHub أبدًا.

### 2. فعّل GitHub Pages

Repo على GitHub → **Settings → Pages** → تحت "Build and deployment" → Source: اختار
**GitHub Actions** (مش "Deploy from a branch").

### 3. أضف الأسرار (Secrets) بدل ملف .env

المتغيرات اللي كانت في `.env` عندك محليًا، لازم تتحط كـ Secrets في GitHub عشان
الـ Workflow يقدر يستخدمها وقت الـ Build من غير ما تتسرب في الكود:

Repo → **Settings → Secrets and variables → Actions → New repository secret**،
وضيف كل واحد من دول بقيمته الحقيقية:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_CLOUDINARY_CLOUD_NAME
VITE_CLOUDINARY_UPLOAD_PRESET
VITE_WHATSAPP_BUSINESS_NUMBER
```

### 4. الـ base path

- **لو هتربط دومين مخصص** (زي `eldalel-elshamel.online`): سيب `vite.config.ts` زي
  ما هو (`base: '/'`)، وضيف الدومين من Settings → Pages → Custom domain.
- **لو من غير دومين مخصص** (يعني الموقع هيبقى على `username.github.io/REPO_NAME/`):
  افتح `vite.config.ts` وشيل الكومنت عن `base: '/repo-name/'` وحط اسم الريبو الفعلي.

### 5. ادفع أي تعديل

كل `git push` على `main` هيشغّل الـ Workflow لوحده، يبني المشروع، وينشره. تقدر تتابع
التقدم من تاب **Actions** في الريبو.

### SPA Routing على GitHub Pages

GitHub Pages مفيهوش server-side rewrites، فلو حد فتح لينك مباشر زي
`/admin/drivers` أو عمل refresh وهو فيه، هيطلعله 404 بشكل افتراضي. حليت المشكلة دي
بنفس الأسلوب المستخدم في دليل الشامل (SPA routing via History API) — عن طريق
`public/404.html` اللي بيعمل redirect ذكي بيحافظ على الرابط الأصلي، بدل ما تحتاج
تحوّل لـ HashRouter.


لو عندك مشروع مسافر شغال بالفعل وعايز تدمج الكود ده جواه بدل ما تشغّله لوحده:

1. متنسخش `package.json`, `vite.config.ts`, `index.html` — دول بتاعين المشروع الأصلي بتاعك.
2. انسخ مجلد `src/` (كل اللي جواه) فوق `src/` بتاعك، وراجع أي تعارض أسماء.
3. تأكد إن `src/firebase.ts` بتاعك بيصدّر `auth` و `db` بنفس الاسم (كل الملفات هنا بتعمل
   `import { auth, db } from '../firebase'`).
4. ادمج محتوى `src/App.tsx` جوه الراوتر الحقيقي بتاعك بدل ما تستبدله بالكامل.
5. باقي الخطوات (Firebase Rules, Cloudinary) زي فوق بالظبط.


## المرحلة 2 — Admin Panel لاعتماد السواقين (مُنفّذة)

الملفات الجديدة:

```
src/services/drivers.ts             # watchDriversByStatus + reviewDriver (transaction + audit log)
src/pages/admin/DriverApprovals.tsx # قائمة السواقين اللي محتاجين مراجعة (loading/empty/error states)
src/pages/admin/DriverDetail.tsx    # عرض المستندات + موافقة/رفض/إيقاف
src/pages/admin/routes.example.tsx  # مثال لدمج الراوتس في الراوتر بتاعك
firestore/firestore.indexes.json    # الإندكس المركّب المطلوب لكويري الحالة
```

**قبل ما تشغّلها:**
1. ادمج `routes.example.tsx` جوه الراوتر الحقيقي بتاعك (مش هيشتغل من نفسه).
2. ارفع `firestore.indexes.json` عن طريق Firebase CLI (`firebase deploy --only firestore:indexes`)
   أو خليه ينشئه لوحده أول مرة تشغّل الكويري (Firestore بيديك لينك في الـ Console error لو الإندكس ناقص).
3. المستندات (`driver_documents/{uid}`) بيفترض إن فيها URLs جاهزة من Cloudinary —
   لسه محتاج تربط شاشة رفع المستندات نفسها في تطبيق السواق (مش موجودة هنا لسه).

**قرار يستاهل التوضيح:** استخدمت `runTransaction` لتحديث حالة السائق + كتابة الـ audit log
سوا، عشان مايحصلش سيناريو إن الحالة تتغير من غير أثر في السجل لو حصل فشل نص الطريق.

## المرحلة 3 — رفع مستندات السائق (مُنفّذة)

الملفات الجديدة:

```
src/services/cloudinary.ts          # رفع الصور لـ Cloudinary (unsigned preset، حد أقصى 8MB)
src/services/driverDocuments.ts     # حفظ الرابط في driver_documents/{uid} + تغيير الحالة لـ under_review
src/pages/DriverDocumentUpload.tsx  # شاشة السائق: رفع 4 مستندات مع حالات uploading/done/error لكل واحد
.env.example                        # القيم الناقصة (Cloudinary cloud name + upload preset)
```

**إعداد Cloudinary (مرة واحدة بس):**
1. من Cloudinary Console → Settings → Upload → Add upload preset.
2. خليه **Unsigned** (عشان يشتغل من الفرونت من غير سيرفر).
3. حط الاسم في `VITE_CLOUDINARY_UPLOAD_PRESET` و الـ Cloud Name في `VITE_CLOUDINARY_CLOUD_NAME`.

**قرار يستاهل التوضيح:** استخدمت Upload مباشر من الفرونت (unsigned) بدل ما يعدي على Backend،
لأن مفيش Backend حقيقي لسه (Firebase Spark بس) — ده نفس الأسلوب اللي المشروع مستخدمه
بالفعل لباقي الصور. لو حصل يوم وبنيت Backend حقيقي، الأفضل تنقلها لـ signed upload
عشان تتحكم في الصلاحيات بشكل أدق.

## المرحلة 4 — Admin Dashboard إحصائيات (مُنفّذة)

الملفات الجديدة:

```
src/services/adminStats.ts     # count() aggregation queries — قراءة واحدة لكل رقم، مش لكل مستند
src/pages/admin/AdminDashboard.tsx  # كروت الإحصائيات (loading/error/empty states)
```

الأرقام المعروضة: إجمالي المستخدمين، إجمالي السائقين، سائقين بانتظار المراجعة (بيودّي على
صفحة المراجعة)، سائقين معتمدين، رحلات نشطة الآن، رحلات مكتملة/ملغية اليوم.

**قرار يستاهل التوضيح:** استخدمت `getCountFromServer` (aggregation queries) بدل ما أجيب
كل المستندات وأعدّها في الفرونت. الطريقة دي بتحسب كقراءة واحدة لكل كويري مهما كان عدد
النتائج، فهي آمنة تمامًا على Spark حتى لو عدد اليوزرز والرحلات كبر كتير — ده أهم قرار في
المرحلة دي لأنه بيفرق بين Dashboard رخيص وDashboard بيستهلك quota الفري تير بسرعة.

**قبل ما تشغّلها:**
- محتاج تضيف الإندكسات الجديدة في `firestore.indexes.json` (لرحلات مكتملة/ملغية اليوم).
- الكويريز بتفترض إن مستندات `trips` فيها حقول `completedAt` و `cancelledAt` (Timestamp) —
  لو مش موجودة عندك بالاسم ده، عدّل الأسماء في `adminStats.ts`.

## المرحلة 5 — ربط التسجيل برفع المستندات (مُنفّذة)

الملفات الجديدة:

```
src/pages/DriverRegistration.tsx     # فورم تسجيل الكابتن (بيانات + validation) -> ينشئ الحساب بـ status: pending
src/pages/DriverPendingApproval.tsx  # شاشة حالة واحدة بتتغيّر تلقائيًا حسب status (pending/under_review/approved/rejected/suspended)
```

رحلة التسجيل بقت متكاملة: `DriverRegistration` → `DriverDocumentUpload` (من المرحلة 3) →
`DriverPendingApproval`. الصفحة الأخيرة بتقرأ الحالة Live من `AuthContext`، فلو الأدمن
وافق على السائق وهو فاتح الصفحة، هيشوف التغيير من غير ما يعمل refresh.

راوتس المرحلة دي في `routes.example.tsx` تحت اسم `DriverOnboardingRoutesExample` —
منفصلة عن `AdminRoutesExample` عشان تقدر تدمج كل واحدة في مكانها المناسب في تطبيقك
(تطبيق اليوزر/السواق مقابل لوحة الأدمن).

**قرار يستاهل التوضيح:** خليت `DriverPendingApproval` صفحة واحدة بتتغيّر حسب الحالة بدل
5 صفحات منفصلة، عشان لما حالة السائق تتغيّر (موافقة/رفض) وهو فاتح الصفحة، يشوف التحديث
فورًا من غير ما يحتاج يرجع أو يعمل reload — أهم حاجة في تجربة الانتظار دي إنها تبقى حية.

## المرحلة 6 — Pricing Dashboard (مُنفّذة)

الملفات الجديدة:

```
src/types/pricing.ts               # PricingConfig + دالة estimateFare (أساسية + مسافة + وقت + ذروة، بحد أدنى)
src/services/pricing.ts            # CRUD كامل (watch/upsert/delete) بـ deterministic doc id
src/pages/admin/PricingSettings.tsx # فورم إضافة/تعديل + جدول كل إعدادات التسعير الحالية
```

كل إعداد تسعير مربوط بـ (دولة، مدينة، نوع سيارة) ومعاه: أجرة أساسية، سعر الكيلومتر،
سعر الدقيقة، الحد الأدنى، عمولة المنصة، ومضاعف وقت الذروة.

**قرار يستاهل التوضيح:** استخدمت `id` ثابت مبني من (country_city_vehicleType) بدل
auto-id عشوائي، عشان لو الأدمن عدّل نفس المدينة/النوع تاني، يحصل تحديث للمستند
الموجود مش تكرار. ده بيمنع مشكلة كلاسيكية وهي وجود أكتر من إعداد تسعير فعّال لنفس
المدينة في نفس الوقت.

**قبل ما تستخدمها:** الـ `estimateFare()` function جاهزة لكن مش متصلة لسه بشاشة حجز
الرحلة الفعلية (المرحلة دي كانت عن الإدارة بس). لما تبني شاشة "احسب السعر التقديري"
في تطبيق اليوزر، هتستدعيها بعد ما تجيب المسافة/الوقت من خرائط Google أو أي مزوّد تاني.

## المرحلة 7 — تحقق الرقم عبر واتساب يدوي (مُنفّذة)

بدل SMS OTP (اللي مفيش منه نسخة مجانية 100% في أي مزوّد — التكلفة بتتحمّلها جهة ما دايمًا)،
اخترنا تحقق يدوي زي أسلوب الإشعارات في "الدليل الشامل": المستخدم يبعت كود لواتساب العمل،
والأدمن يراجعه ويفعّله.

الملفات الجديدة:

```
src/services/phoneVerification.ts    # توليد كود + رابط wa.me + مراقبة الحالة + مراجعة الأدمن
src/pages/PhoneVerification.tsx      # شاشة المستخدم: الكود + زرار واتساب + حالة لايف
src/pages/VerifyPhone.tsx            # غلاف بيوجّه حسب الدور بعد التحقق (سواق -> مستندات، راكب -> الرئيسية)
src/pages/RiderRegistration.tsx      # فورم تسجيل راكب حقيقي (كان قبل كده مجرد زرار)
src/pages/admin/PhoneVerifications.tsx  # طابور مراجعة الأدمن — يقارن الكود مع اللي وصل فعليًا على واتساب
```

رحلة التسجيل الكاملة دلوقتي: `Onboarding` (اختيار الدور) → `RiderRegistration` أو
`DriverRegistration` → `VerifyPhone` (واتساب) → (سواق: `DriverDocumentUpload` →
`DriverPendingApproval`) أو (راكب: الصفحة الرئيسية مباشرة).

**إعداد لازم:** ضيف `VITE_WHATSAPP_BUSINESS_NUMBER` في `.env` (رقم واتساب العمل بصيغة
دولية بدون + أو مسافات، مثلاً `201234567890`) — ده الرقم اللي هيستقبل رسائل التحقق.

**قرار يستاهل التوضيح:** الحقل `phoneVerified` في `accounts/{uid}` محمي بالـ Firestore
Rules بحيث المستخدم نفسه مايقدرش يغيّره حتى لو حاول يعدّل مستنده مباشرة من الـ DevTools —
بس الأدمن يقدر، وبس من خلال دالة `reviewPhoneVerification`. ده مهم لأن التحقق اليدوي
أضعف أمنيًا من SMS تلقائي (حد ممكن يدّعي إنه بعت كود)، فمنع أي مسار للتحايل من غير مراجعة
بشرية حقيقية.

**حد أمانه معروف:** الأسلوب ده بيعتمد على إنك (أو حد من فريقك) يراجع واتساب فعليًا ويقارن
الكود يدويًا — مش أوتوماتيكي، وبيبطّئ عملية التسجيل. لو المشروع كبر وعدد المسجّلين زاد،
هتحتاج تنتقل لحل تلقائي (Firebase Phone Auth بـ Blaze، أو WhatsApp Business Cloud API،
أو مزوّد SMS خارجي) — كلهم بتكلفة، مفيش طريق مجاني تلقائي بديل.

## اللي لسه ناقص (المرحلة الجاية)

- ربط `estimateFare()` بشاشة حجز رحلة فعلية في تطبيق اليوزر.
- ربط `vehicleId` الفعلي (تسجيل بيانات السيارة) بدل ما يفضل فاضي بعد الاعتماد.

## قرار تقني واحد يستاهل التوضيح

اخترت **دور واحد فلات لكل حساب** بدل نظام صلاحيات دقيق (granular permissions)
لأن المشروع لسه مطور واحد وحجم الفريق الإداري صفر — نظام صلاحيات معقد دلوقتي
هيكون overhead بلا فايدة حقيقية. لو دخل موظفين تانيين في الأدمن، سهل نوسّع
`AdminProfile` لصلاحيات أدق وقتها.
