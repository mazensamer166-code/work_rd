# PROJECT.md — work_rd

## Purpose
تطبيق عربي RTL للوصول السريع لمعلومات الصفوف والمحاضرات والمراجعات أثناء مكالمات الدعم الفني.

## Stack
- HTML/CSS/Vanilla JavaScript ES Modules.
- Tailwind CSS وLucide Icons عبر CDN.
- Firebase Authentication وFirestore Web SDK 10.14.1.
- LocalStorage لتفضيلات الواجهة والنسخة المحلية.
- GitHub Pages للاستضافة وExpress للتطوير المحلي.

## Source map
- `index.html`: تسجيل الدخول ومساحة العمل والنوافذ.
- `src/js/app.js`: منسق التطبيق والحالة والمصادقة والعرض والأحداث.
- `src/js/utils.js`: دوال نقية للبحث العربي والهروب من HTML والتطهير والمعرفات.
- `src/js/config.js`: إعدادات Firebase ومسار البيانات والجلسة.
- `src/js/data/seed-data.js`: البيانات الافتراضية.
- `src/css/style.css`: التنسيقات والحركات وRTL.
- `firestore.rules`: التفويض والتحقق من مستندات Firestore.
- `server.js`: سيرفر التطوير المحلي.

## Data model
- `schedules/main_schedule`: `grades`, `updatedAt`, `version`.
- `users/{uid}`: الدور والاعتماد والصلاحيات.

## Important constraints
- Firestore Rules هي حد التفويض الفعلي؛ إخفاء الأزرار ليس حماية.
- لأن الجدول مستند واحد، لا يمكن للقواعد تمييز إضافة/تعديل/حذف عنصر داخل مصفوفة كاملة. الكتابة للمشرف العادي تتطلب الصلاحيات الخمس كلها حتى توفير backend موثوق لعمليات typed.
- LocalStorage session expiry ليست بديلاً عن التحقق من Firebase.
- Firebase Web Config ظاهر في المتصفح بطبيعته؛ لا تضع أسرار Admin SDK في الواجهة.
- نشر Firestore Rules منفصل عن GitHub Pages.
- حفظ الجدول يستخدم transaction مع version لمنع الكتابة فوق نسخة أحدث، ويحدّث LocalStorage بعد نجاح الحفظ السحابي فقط.

## Validation
`npm run lint`, `npm test`, `npm run build`. اختبار Firebase الحي يحتاج بيئة وحساب اختبار مصرحاً به.
