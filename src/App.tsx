import React from 'react';
import { TrainingProvider } from './context/TrainingContext';
import { SlideDeck, type SlideMeta } from './components/SlideDeck';
import { Slide01Intro } from './slides/Slide01Intro';
import { Slide02BigPicture } from './slides/Slide02BigPicture';
import { Slide03Tokens } from './slides/Slide03Tokens';
import { Slide04Embeddings } from './slides/Slide04Embeddings';
import { Slide05Attention } from './slides/Slide05Attention';
import { Slide06NeuralNet } from './slides/Slide06NeuralNet';
import { Slide02NextWord } from './slides/Slide02NextWord';
import { Slide06Transformer } from './slides/Slide06Transformer';
import { Slide07TrainingLoop } from './slides/Slide07TrainingLoop';
import { Slide08Reveal } from './slides/Slide08Reveal';
import { Slide09Finale } from './slides/Slide09Finale';

const SLIDES: SlideMeta[] = [
  {
    id: 'intro',
    title: 'פתיחה: איך בינה מלאכותית לומדת לדבר?',
    shortTitle: 'פתיחה + התעלומה',
    mood: 'mystery',
    showMysteryCheckIn: true,
    presenterNote:
      'הציגו את שני האורחים המסתוריים (אורח א׳ ואורח ב׳) בלי להזכיר שהם מודלים! לחצו למטה על "בדוק את האורחים המסתוריים" כדי להראות שכרגע (0%) הם מוציאים אותיות אקראיות לגמרי.',
    component: <Slide01Intro />,
  },
  {
    id: 'big-picture',
    title: 'התמונה הגדולה: ממילים למספרים ← ומספר הבא חזרה למילה!',
    shortTitle: 'התמונה הגדולה',
    mood: 'discovery',
    showMysteryCheckIn: false,
    presenterNote:
      'הסיפור הגדול ב-2 חלקים ו-4 שלבים (רווח/חץ שמאלה): חלק א׳ (1–2): המחשב מבין רק מספרים — איך מייצגים מילים כמספרים ואזורים במרחב. חלק ב׳ (3–4): איך מגלים את המספר הבא ומתרגמים חזרה למילה (לחצו "והוא חזר ← והיא חזרה" כדי לראות את החץ מדלג מעל הכלב עד החתולה!).',
    component: <Slide02BigPicture />,
  },
  {
    id: 'tokens',
    title: 'חלק א׳ (מילים ← מספרים) • שלב 1: תרגום למספרים וחתיכות מילים',
    shortTitle: '1. תרגום למספרים',
    mood: 'discovery',
    showMysteryCheckIn: false,
    mapStage: 0,
    bigPictureBridge: 'חלק א׳ (המחשב מבין רק מספרים): שלב 1 — הופכים מילים וחתיכות מילים למספרים!',
    presenterNote:
      'הדגישו שזה חלק א׳: מחשב לא מבין אותיות — רק מספרים! הראו איך המשפט מקבל את המספרים משקף 2, ואז לחצו על "חתיכות חכמות" כדי להראות איך "החתולה" מתפרקת ל-"ה + חתול + ה" (סיומת נקבה!).',
    component: <Slide03Tokens />,
  },
  {
    id: 'embeddings',
    title: 'חלק א׳ (מילים ← מספרים) • שלב 2: משמעות במספרים (אזורים של רעיונות)',
    shortTitle: '2. אזורי רעיונות',
    mood: 'discovery',
    showMysteryCheckIn: false,
    mapStage: 1,
    bigPictureBridge: 'חלק א׳ (המחשב מבין רק מספרים): שלב 2 — כל מילה היא סט של מספרים במרחב הרעיונות!',
    presenterNote:
      'חלק א׳ (מייצגים מילים למחשב) ב-5 צעדים נקיים (רווח/חץ שמאלה): א׳ המספר הבודד היה פישוט — באמת כל מילה היא סט של מספרים, למשל (25, 55) = אדם זכר (ילד) ← ב׳ 4 נקודות בדו-ממד (ילד, ילדה, חתול, חתולה) ← ג׳ ציר שלישי של מלוכה בתלת-ממד (ילד→נסיך, ילדה→נסיכה) ← ד׳ חתול→אריה, חתולה→לביאה ← ה׳ כדורים בתלת-ממד עם פיל/פילה ובאבר/סלסט!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'חלק ב׳ • שלב 3: הבנת המשפט כולו (קומות של הבנה)',
    shortTitle: '3. הבנת המשפט',
    mood: 'discovery',
    showMysteryCheckIn: false,
    mapStage: 2,
    bigPictureBridge: 'חלק ב׳: מעבירים את המשפט דרך קומות של הבנה — עד שהמילה האחרונה מבינה הכול!',
    presenterNote:
      '3 שלבים (רווח/חץ שמאלה): א׳ הבעיה — מילים בודדות לא מספיקות ← ב׳ "הכלב המהיר תפס כדור אדום" עובר 2 קומות של הבנה עד שהמילה האחרונה מבינה הכול ← ג׳ טקסט ארוך ("יונתן הקטן... אפרוחים [חיפש!]"): רואים איך המילה האחרונה "אפרוחים" מתחילה ב-1% ל"חיפש" (0 קומות) ועולה קומה-קומה ל-20% ← 58% ← 94%!',
    component: <Slide05Attention />,
  },
  {
    id: 'next-word',
    title: 'חלק ב׳ (שימוש / Inference) • שלב 4: בהינתן המילה האחרונה ← מה המילה הבאה?',
    shortTitle: '4. המילה הבאה',
    mood: 'discovery',
    showMysteryCheckIn: false,
    mapStage: 3,
    bigPictureBridge: 'סוף חלק השימוש (Inference): מהמילה האחרונה שכבר מבינה הכול בוחרים את המילה הבאה — וחוזרים שוב!',
    presenterNote:
      'ממשיכים ישירות משקף 5! מהמילה האחרונה שכבר מבינה הכול בוחרים את המילה הבאה ("הכלב המהיר תפס כדור אדום ← בחצר!") ומדביקים למשפט מילה אחרי מילה.',
    component: <Slide02NextWord />,
  },
  {
    id: 'training',
    title: 'חלק ג׳ (אימון / Training): איך המכונה לומדת את מספרי המילים ואת חוגות הקומות?',
    shortTitle: 'איך לומדים?',
    mood: 'mystery',
    showMysteryCheckIn: false,
    mapStage: 4,
    bigPictureBridge: 'עוברים משימוש (Inference) לאימון (Training): מהם 2 סוגי המספרים שהמכונה צריכה ללמוד — ואיך היא מוצאת אותם?',
    presenterNote:
      'פתיחה מסודרת לחלק האימון ב-2 שלבים (רווח/חץ שמאלה): א׳ מפרידים בין שני סוגים שונים של מספרים שהמכונה הייתה צריכה ללמוד לבד — מספרי המילים (משקף 4) וחוגות/משקולות הקומות (משקף 5) ← ב׳ מראים איך היא מוצאת את שניהם ביחד דרך ניחוש, מדידת טעות וכוונון הדרגתי!',
    component: <Slide07TrainingLoop />,
  },
  {
    id: 'neural-net',
    title: 'חלק ג׳ (אימון / Training): רשת נוירונים = מטריצה של משקולות (וכפל מטריצות!)',
    shortTitle: 'רשת ומטריצה',
    mood: 'mystery',
    showMysteryCheckIn: false,
    mapStage: 5,
    bigPictureBridge: 'כל קומה סמנטית היא בעצם רשת נוירונים = טבלת מספרים (מטריצה) שמכפילה את מספרי המילה!',
    presenterNote:
      'מחברים את הציור המפורסם של רשת נוירונים ישירות למה שלמדנו! הקלט הוא מספרי המילה (משקף 4), כל קומה סמנטית היא רשת נוירונים שהיא בעצם טבלת מספרים (מטריצה), והפלט הוא סט מספרים חדש. לחצו בין "החתולה" ל"הכלב", הדגישו שורה בטבלה כדי לראות את כפל המטריצות, והשתמשו בבאנר למטה כדי לדבר על NVIDIA וכרטיסי מסך (GPU)!',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'transformer',
    title: 'התמונה השלמה (Transformer): שלב א׳ האימון (מקדים) ← שלב ב׳ השימוש!',
    shortTitle: 'המכונה השלמה',
    mood: 'discovery',
    showMysteryCheckIn: false,
    mapStage: 6,
    bigPictureBridge: 'מחברים הכול ל-2 שלבים: שלב מקדים של אימון (מכוונים את המפה והמטריצות) ← שלב השימוש (מנחשים מילה אחרי מילה)!',
    presenterNote:
      'סיכום התמונה השלמה של טרנספורמר ב-2 שלבים ברורים: קודם שלב האימון המקדים (פעם אחת מראש — מוצאים את מפת המילים ואת מטריצות הקומות), ורק אז שלב השימוש (Inference) שבו כל שאלה שלנו עוברת דרך המכונה המאומנת. לחצו "שגר במכונה המאומנת!" והחליפו בין "הכלב והכדור" ל"יונתן הקטן"!',
    component: <Slide06Transformer />,
  },
  {
    id: 'reveal',
    title: 'החשיפה הכפולה: מי הם שני האורחים המסתוריים?',
    shortTitle: 'החשיפה!',
    mood: 'finale',
    showMysteryCheckIn: false,
    mapStage: 7,
    bigPictureBridge: 'הכול מתחבר: שני טרנספורמרים אמיתיים התאמנו כאן בזמן אמת בדפדפן שלכם!',
    presenterNote:
      'תנו לכיתה לצעוק את הניחושים שלהם (מדען מול אמן!) — ואז לחצו לחשיפה והראו את גרף הטעות שירד בזמן אמת ואת נקודת הפיצול מעברית משותפת להתמחות!',
    component: <Slide08Reveal />,
  },
  {
    id: 'finale',
    title: 'הגמר הגדול: שאלו את שני המודלים בזמן אמת!',
    shortTitle: 'הגמר הגדול',
    mood: 'finale',
    showMysteryCheckIn: false,
    presenterNote:
      'העבירו את השליטה לכיתה! בחרו התחלות משפט שונות, שחקו עם חוגת היצירתיות (טמפרטורה), ובדקו את האחוזים בכל צעד!',
    component: <Slide09Finale />,
  },
];

export default function App() {
  return (
    <TrainingProvider>
      <SlideDeck slides={SLIDES} />
    </TrainingProvider>
  );
}
