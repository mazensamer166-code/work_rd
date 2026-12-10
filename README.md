# جدول الصفوف الدراسية — خريطة ذهنية وجدول تفاعلي

تطبيق ويب تفاعلي باللغة العربية (**RTL**) لعرض وإدارة الجداول الدراسية، المحاضرات، المراجعات، الامتحانات، والكتب لأربع مراحل دراسية ثانوية، مع مزامنة لحظية عبر **Firebase Firestore** واستضافة مجانية على **GitHub Pages**.

Interactive Arabic (**RTL**) Study Schedule web app featuring an expandable Mind Map view and a Detailed Table view, real-time cloud synchronization via **Firebase Firestore**, and zero-build static hosting on **GitHub Pages**.

---

## هيكل المشروع (Project Structure)

```text
/
├── index.html                        # الواجهة الرئيسية، الشريط العلوي، النوافذ المنبثقة (Modals)، والتذييل
├── style.css                         # التنسيقات المخصصة، خطوط الخريطة الذهنية RTL، والحركات
├── config.js                         # إعدادات Firebase وبيانات مسار مستند Firestore
├── seed-data.js                      # البيانات الأساسية الكاملة (INITIAL_SCHEDULE_DATA)
├── app.js                            # المنطق التفاعلي، المزامنة اللحظية، البحث العربي، وعمليات CRUD
├── firestore.rules                   # قواعد الأمان لقاعدة بيانات Firestore
├── firebase.json                     # إعدادات Firebase CLI لنشر القواعد
├── .github/workflows/deploy-pages.yml # النشر التلقائي على GitHub Pages
└── README.md                         # دليل المشروع
```

---

## المزايا الرئيسية (Features)

- **وضعان للعرض (Dual Views):**
  - **الخريطة الذهنية (Mind Map):** بطاقات ملونة لكل صف دراسي مع أقسام قابلة للطي والتوسيع وخطوط ربط شجرية RTL.
  - **الجدول التفصيلي (Table View):** جدول متجاوب يعرض الصف، التصنيف، العنوان، التفاصيل الكاملة، والشارات.
- **بحث عربي ذكي (Arabic-Normalized Search):** تطبيع تلقائي للهمزات (`أ، إ، آ -> ا`) والتاء المربوطة (`ة -> ه`) والألف اللينة (`ى -> ي`) وإزالة التشكيل مع تظليل النتائج (`<mark>`).
- **إدارة كاملة للبيانات (Full CRUD):** إضافة وتعديل وحذف البنود، تعديل أسماء الأقسام والصفوف، وبناء الشارات الملونة ديناميكياً.
- **مزامنة سحابية لحظية (Real-Time Cloud Sync):** عبر `onSnapshot` على مستند `schedules/main_schedule` مع تهيئة تلقائية (`Auto-Seeding`) عند التشغيل الأول.
- **وضع المعاينة المحلي (Local Preview Fallback):** يعمل التطبيق بكامل مزاياه تلقائياً على البيانات الافتراضية إذا لم يتم إدخال مفاتيح `firebaseConfig` بعد.
- **الوضع الليلي (Dark Mode) ونسخ الملخص:** دعم كامل للوضع الداكن وحفظ تفضيلات الواجهة في `localStorage`، ونسخ ملخص نصي منسق بضغطة زر.

---

## بنية قاعدة البيانات (Firestore Schema)

- **Collection:** `schedules`
- **Document ID:** `main_schedule`
- **Structure:**
  ```json
  {
    "grades": [],
    "updatedAt": "Firestore ServerTimestamp",
    "version": 1
  }
  ```

---

## خطوات إعداد Firebase (Firebase Setup)

1. أنشئ مشروعاً جديداً في [Firebase Console](https://console.firebase.google.com/).
2. فعّل **Cloud Firestore** في وضع **Native Mode**.
3. أضف تطبيق ويب (**Web App**) داخل المشروع وانسخ قيم `firebaseConfig`.
4. الصق القيم في ملف [`config.js`](./config.js):
   ```javascript
   export const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```
5. انشر قواعد الأمان الموجودة في [`firestore.rules`](./firestore.rules) عبر Firebase Console أو باستخدام Firebase CLI:
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add
   npx firebase-tools deploy --only firestore:rules
   ```

---

## النشر على GitHub Pages (Deployment)

يتضمن المستودع ملف [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) للنشر التلقائي على GitHub Pages عند كل `push` إلى فرع `main`:

1. افتح إعدادات المستودع على GitHub: **Settings → Pages**.
2. في قسم **Build and deployment** اختر **Source: GitHub Actions**.
3. ادفع التغييرات إلى فرع `main`؛ سيعمل الـ Workflow تلقائياً وينشر الموقع على:
   `https://<username>.github.io/<repo-name>/`
