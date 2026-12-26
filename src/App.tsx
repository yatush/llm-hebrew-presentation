import React from 'react';
import { SlideDeck, type SlideMeta } from './components/SlideDeck';
import { Slide01Intro } from './slides/Slide01Intro';
import { Slide02BigPicture } from './slides/Slide02BigPicture';
import { Slide03Tokens } from './slides/Slide03Tokens';
import { Slide04Embeddings } from './slides/Slide04Embeddings';
import { Slide05Attention } from './slides/Slide05Attention';
import { Slide02NextWord } from './slides/Slide02NextWord';
import { Slide07TrainingLoop } from './slides/Slide07TrainingLoop';
import { Slide06NeuralNet } from './slides/Slide06NeuralNet';
import { Slide06Transformer } from './slides/Slide06Transformer';
import { Slide09LabPrep } from './slides/Slide09LabPrep';
import { Slide10HarryPotterLab } from './slides/Slide10HarryPotterLab';
import { Slide11TransformerLens } from './slides/Slide11TransformerLens';

const SLIDES: SlideMeta[] = [
  {
    id: 'intro',
    title: 'פתיחה: איך בינה מלאכותית לומדת לדבר?',
    shortTitle: 'פתיחה',
    mood: 'discovery',
    presenterNote:
      'פתיחה נקייה למצגת: מה קורה באמת בתוך ChatGPT ו-Gemini, ומה נגלה בשלושת החלקים (מספרים ← שימוש ← אימון ומעבדת הארי פוטר!).',
    component: <Slide01Intro />,
  },
  {
    id: 'big-picture',
    title: 'חלק 1 (ממעוף הציפור): איך המכונה עובדת ב-4 שלבים?',
    shortTitle: 'ממעוף הציפור',
    mood: 'discovery',
    presenterNote:
      'שקף אחד נקי שמראה ממעוף הציפור את 4 השלבים שנעבור עכשיו בחלק 1 (איך המכונה עובדת): 1. מספרים ← 2. מרחב רעיונות ← 3. קומות הבנה ← 4. המילה הבאה — לפני שנעבור בחלק 2 לאיך בונים ומאמנים אותה!',
    component: <Slide02BigPicture />,
  },
  {
    id: 'tokens',
    title: 'חלק 1 (איך המכונה עובדת) • שלב 1: תרגום למספרים וחתיכות מילים',
    shortTitle: '1. תרגום למספרים',
    mood: 'discovery',
    mapStage: 0,
    bigPictureBridge: 'חלק א׳ (המחשב מבין רק מספרים): שלב 1 — הופכים מילים וחתיכות מילים למספרים!',
    presenterNote:
      'הדגישו שזה חלק א׳: מחשב לא מבין אותיות — רק מספרים! הראו איך המשפט מקבל מספרים, ואז לחצו על "חתיכות חכמות" כדי להראות איך מילים מתפרקות לטוקנים.',
    component: <Slide03Tokens />,
  },
  {
    id: 'embeddings',
    title: 'חלק 1 (איך המכונה עובדת) • שלב 2: משמעות במספרים (מרחב הרעיונות)',
    shortTitle: '2. אזורי רעיונות',
    mood: 'discovery',
    mapStage: 1,
    bigPictureBridge: 'חלק א׳ (המחשב מבין רק מספרים): שלב 2 — כל מילה היא סט של מספרים במרחב הרעיונות!',
    presenterNote:
      'חלק א׳ (מייצגים מילים למחשב) ב-5 צעדים נקיים (רווח/חץ שמאלה): א׳ סט של מספרים ← ב׳ 4 נקודות בדו-ממד ← ג׳ ציר שלישי של מלוכה בתלת-ממד (ילד→נסיך, ילדה→נסיכה) ← ד׳ חתול→אריה, חתולה→לביאה ← ה׳ כדורים בתלת-ממד עם פיל/פילה ובאבר/סלסט!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'חלק 1 (איך המכונה עובדת) • שלב 3: הבנת המשפט כולו (קומות של הבנה)',
    shortTitle: '3. הבנת המשפט',
    mood: 'discovery',
    mapStage: 2,
    bigPictureBridge: 'חלק ב׳: מעבירים את המשפט דרך קומות של הבנה — עד שהמילה האחרונה מבינה הכול!',
    presenterNote:
      '3 שלבים (רווח/חץ שמאלה): א׳ הבעיה — מילים בודדות לא מספיקות ← ב׳ "הכלב המהיר תפס כדור אדום" עובר 2 קומות של הבנה ← ג׳ טקסט ארוך ("יונתן הקטן... חור גדול [במכנסיו!]"): כל קומה מעמיקה סמנטיקה עד שהחריזה מרימה את "במכנסיו" ל-95%!',
    component: <Slide05Attention />,
  },
  {
    id: 'next-word',
    title: 'חלק 1 (איך המכונה עובדת) • שלב 4: בהינתן המילה האחרונה ← מה המילה הבאה?',
    shortTitle: '4. המילה הבאה',
    mood: 'discovery',
    mapStage: 3,
    bigPictureBridge: 'סוף חלק השימוש (Inference): מהמילה האחרונה שכבר מבינה הכול בוחרים את המילה הבאה — וחוזרים שוב!',
    presenterNote:
      'ממשיכים ישירות משקף 5! מהמילה האחרונה שכבר מבינה הכול בוחרים את המילה הבאה ("הכלב המהיר תפס כדור אדום ← בחצר!") ומדביקים למשפט מילה אחרי מילה.',
    component: <Slide02NextWord />,
  },
  {
    id: 'training',
    title: 'חלק 2 (איך בונים את המכונה — אימון): איך מוצאים את מספרי המילים וחוגות הקומות?',
    shortTitle: 'איך לומדים?',
    mood: 'mystery',
    mapStage: 4,
    bigPictureBridge: 'עוברים משימוש (Inference) לאימון (Training): מהם 2 סוגי המספרים — ואיך מודדים טעות כמרחק בתלת-ממד?',
    presenterNote:
      'פתיחה מסודרת לחלק האימון ב-2 שלבים (רווח/חץ שמאלה): א׳ מפרידים בין מספרי המילים (משקף 4) וחוגות/משקולות הקומות (משקף 5) ← ב׳ לומדים מטעויות עם אנימציית מרחק הטעות במרחב הרעיונות התלת-ממדי!',
    component: <Slide07TrainingLoop />,
  },
  {
    id: 'neural-net',
    title: 'חלק 2 (איך בונים את המכונה — אימון): רשת נוירונים = מטריצה של משקולות!',
    shortTitle: 'רשת ומטריצה',
    mood: 'mystery',
    mapStage: 5,
    bigPictureBridge: 'כל קומה סמנטית היא בעצם רשת נוירונים = טבלת מספרים (מטריצה) שמכפילה את מספרי המילה!',
    presenterNote:
      'מחברים את הציור המפורסם של רשת נוירונים ישירות לטבלת מספרים (מטריצה 3×3) וכפל מטריצות. החליפו בין 3 הדוגמאות ובין מצב מאומן לאקראי, ודברו על NVIDIA וכרטיסי מסך (GPU)!',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'transformer',
    title: 'חלק 2 (סיכום): התמונה השלמה — קודם בונים ומאמנים, ואז משתמשים!',
    shortTitle: 'המכונה השלמה',
    mood: 'discovery',
    mapStage: 6,
    bigPictureBridge: 'מחברים הכול ל-2 שלבים: שלב מקדים של אימון ← שלב השימוש במכונה המאומנת!',
    presenterNote:
      'סיכום התמונה השלמה של טרנספורמר ב-2 שלבים: קודם שלב האימון המקדים (פעם אחת מראש), ורק אז שלב השימוש (Inference). לחצו "שגר במכונה המאומנת!" והחליפו בין "הכלב והכדור" ל"יונתן הקטן"!',
    component: <Slide06Transformer />,
  },
  {
    id: 'lab-prep',
    title: 'חלק 3 (בונים ומאמנים על הארי פוטר!) • הכנה: מוויקיפדיה ועד 35 מיליון פעולות חישוב!',
    shortTitle: 'הכנה למעבדה',
    mood: 'discovery',
    mapStage: 7,
    bigPictureBridge: 'איך מאמנים את המודלים החיים שלנו? טקסטים מוויקיפדיה, הסתרת מילים, ומספר הפעולות האמיתי לעומת ChatGPT!',
    presenterNote:
      'הכנה קצרה וברורה לפני 2 הניסויים החיים: מסבירים שלקחנו טקסטים על הארי פוטר (6,658 משפטים), שמסתירים כל פעם מילה ומכריחים את המחשב לנחש, ומשווים את המספרים האמיתיים (~35 מיליון פעולות ב-2 שניות) מול ChatGPT/Gemini.',
    component: <Slide09LabPrep />,
  },
  {
    id: 'harry-potter-lab',
    title: 'חלק 3 (בונים ומאמנים על הארי פוטר!) • ניסוי 1: מתמטיקה של מילים ובלש הממדים',
    shortTitle: 'הארי פוטר (וקטורים)',
    mood: 'discovery',
    mapStage: 8,
    bigPictureBridge: 'משחקים בעצמנו במרחב מילים אמיתי (שכבה 1, 24 ממדים) שאומן חי בדפדפן על עולם הארי פוטר!',
    presenterNote:
      'דוגמה #1 (שכבה 1 — Embeddings): אימון חי בדפדפן של 137 מילים ב-24 ממדים, מתמטיקה של מילים עם מרחקים אמיתיים, ובלש הממדים!',
    component: <Slide10HarryPotterLab />,
  },
  {
    id: 'transformer-lens',
    title: 'חלק 3 (בונים ומאמנים על הארי פוטר!) • ניסוי 2: טרנספורמר 3-שכבתי חי (Logit Lens)',
    shortTitle: '3 קומות (Lens)',
    mood: 'finale',
    mapStage: 9,
    bigPictureBridge: 'מאמנים טרנספורמר אמיתי עם 3 קומות בדפדפן ומציצים (Logit Lens) מה כל קומה מבינה ומה היא מנחשת!',
    presenterNote:
      'דוגמה #2 (3 קומות אמיתיות!): לחצו "הפעל אימון חי!" כדי לאמן 9,570 משקולות בזמן אמת, ואז החליפו בין "וולדמורט מול הארי" ל"הארי מול וולדמורט" ו"הארי מול סוהרסן" — ולחצו על קומה 0 ← 1 ← 2 ← 3 כדי לראות איך הקשב והניחוש משתנים מקומה לקומה!',
    component: <Slide11TransformerLens />,
  },
];

export const App: React.FC = () => {
  return <SlideDeck slides={SLIDES} />;
};

export default App;
