# Shiri Fit

אפליקציית אימוני חדר כושר פשוטה (PWA, עברית/RTL). בלי חשבון ובלי שרת: הכל נשמר בטלפון.

- **תוכניות מוכנות**: כל הגוף, אקספרס 30 דקות, ישבן ורגליים, עליון/תחתון, דחיפה/משיכה/רגליים. 4–6 תרגילי בסיס לאימון.
- **אימון פעיל**: סטים עם ק״ג וחזרות, טיימר מנוחה, "איך עושים" עם הדגמה והסבר בעברית, והחלפת תרגיל כשמכונה תפוסה.
- **התקדמות**: טווח חזרות לכל תרגיל. כשכל הסטים מגיעים לראש הטווח, האפליקציה מציעה להעלות משקל. שיאים, יעד שבועי ורצף שבועות.
- **גיבוי**: שמירה וטעינה של קובץ JSON (דף היסטוריה).

Stack: Next.js 16 (App Router, כולו סטטי) · Tailwind v4 · localStorage.

## הפעלה

```bash
npm i
npm run dev
npm test      # בדיקות לוגיקה (התקדמות, תוכניות, נתוני תרגילים)
```

## מבנה

- `lib/programs.ts`: התוכניות והאימונים. כאן משנים תרגילים, סטים וטווחי חזרות.
- `lib/exercise-data.ts`: תרגילים מובנים (שם ושלבים בעברית, תמונות). נוצר ע״י `scripts/build-exercises.mjs` מתוך [free-exercise-db](https://github.com/yuhonas/free-exercise-db) ו-`scripts/exercises-he.json`.
- `lib/progress.ts`: הצעת משקל (double progression), רצף שבועות, האימון הבא.
- `lib/store.ts`: שמירה ב-localStorage (אימונים, אימון פתוח, יעד שבועי).

## להוסיף תרגיל לתוכנית

1. מוסיפים את ה-id (מ-free-exercise-db) ל-`lib/programs.ts`, ואם אין לו תרגום, ל-`scripts/exercises-he.json`.
2. `node --experimental-strip-types scripts/build-exercises.mjs /path/to/exercises.json`
3. `npm test`
