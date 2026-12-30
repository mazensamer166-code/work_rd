# work_rd

تطبيق عربي RTL لإدارة وعرض معلومات الصفوف الدراسية والمحاضرات والمراجعات والامتحانات والكتب، مصمم للوصول السريع للمعلومة أثناء مكالمات الدعم الفني.

## التقنية
HTML5 وCSS3 وVanilla JavaScript ES Modules، Firebase Authentication، Cloud Firestore، LocalStorage، GitHub Pages، وGitHub Actions.

## هيكل المشروع
```text
index.html
src/
  css/style.css
  js/
    app.js
    config.js
    utils.js
    data/seed-data.js
scripts/validate-project.mjs
tests/utils.test.js
docs/ARCHITECTURE.md
firestore.rules
server.js
AGENTS.md
```

## التشغيل والفحص
يتطلب Node.js 20 أو أحدث:
```bash
npm run dev
npm run lint
npm test
npm run build
```
`app.js` يظل منسق التطبيق الحالي؛ فصل الخدمات الكبيرة يحتاج خطوة تصميم مستقلة لتحديد ملكية الحالة والـDOM.

## Firebase والأمان
إعدادات Firebase Web ليست أسرار خادم، لكن يجب تقييد المفتاح وحماية البيانات بقواعد Firestore. الجدول مخزن في مستند واحد `schedules/main_schedule`. لأن القواعد لا تستطيع تمييز نوع تعديل مصفوفة كاملة، يتطلب تعديل المشرف العادي الصلاحيات الخمس كلها. الصلاحيات الجزئية للعرض فقط إلى أن تُنقل عمليات الكتابة إلى Cloud Function/API موثوق يتحقق من كل عملية. نشر Firestore Rules منفصل عن GitHub Pages.

راجع `PROJECT.md` و`docs/ARCHITECTURE.md` و`AGENTS.md`.
