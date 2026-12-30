# Architecture

The browser loads index.html, src/css/style.css and src/js/app.js. The app controller imports Firebase configuration, seed data and pure utility helpers. Firebase Authentication identifies users; Firestore stores users/{uid} and schedules/main_schedule. LocalStorage holds UI preferences and a fallback copy.

The complete schedule is stored as one grades array in one document. Normal writes use a Firestore transaction and a monotonically increasing version; stale revisions are rejected to avoid silent overwrite. Initial seeding also uses a transaction, so two administrators initializing an empty document cannot silently overwrite each other's first successful seed. Local cache is updated after cloud success. A failed write restores the last confirmed or fallback copy.

Firestore Rules cannot infer the intended operation from a full array replacement. Non-super-admin schedule writes therefore require all five permissions. Granular permissions require a trusted backend accepting typed operations. Firestore Rules deployment is separate from GitHub Pages deployment.
