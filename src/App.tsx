import React from 'react';
import { TrainingProvider } from './context/TrainingContext';
import { SlideDeck, type SlideMeta } from './components/SlideDeck';
import { Slide01Intro } from './slides/Slide01Intro';
import { Slide02BigPicture } from './slides/Slide02BigPicture';
import { Slide02NextWord } from './slides/Slide02NextWord';
import { Slide03Tokens } from './slides/Slide03Tokens';
import { Slide04Embeddings } from './slides/Slide04Embeddings';
import { Slide05Attention } from './slides/Slide05Attention';
import { Slide06NeuralNet } from './slides/Slide06NeuralNet';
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
      'הציגו את שני האורחים המסתוריים (אורח א׳ ואורח ב׳) בלי להזכיר בינה מלאכותית! לחצו למטה על "בדוק את האורחים המסתוריים" כדי להראות שכרגע (0%) הם מדברים רעש מוחלט.',
    component: <Slide01Intro />,
  },
  {
    id: 'big-picture',
    title: 'התמונה הגדולה: מפת המסע של בינה מלאכותית',
    shortTitle: 'התמונה הגדולה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'הסיפור הגדול ב-6 מסכים נקיים (לחצו רווח/חץ שמאלה): המטרה ← 1. מספרים ← 2. אזורים של רעיונות ← 3. מחברים לסיפור אחד (לחצו על "והוא חזר ← והיא חזרה" כדי לראות איך החץ מדלג מעל הכלב עד החתולה בתחילת המשפט, וגם "החליפו סדר חיות"!) ← 4. בוחרים מילה (המלונה מול העץ!) ← איך המכונה לומדת את כל זה.',
    component: <Slide02BigPicture />,
  },
  {
    id: 'next-word',
    title: 'המטרה: איך מוצאים את המילה הבאה?',
    shortTitle: 'המטרה: המילה הבאה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 0,
    bigPictureBridge: 'לפני שפותחים את מכסה המנוע — הנה המטרה היחידה של כל בינה מלאכותית!',
    presenterNote:
      'תנו לתלמידים לבחור מילים ולראות איך המודל בונה משפט שלם צעד אחר צעד. בסוף השקופית בדקו את האורחים — הם רק מתחילים לגלות רווחים ואותיות בעברית!',
    component: <Slide02NextWord />,
  },
  {
    id: 'tokens',
    title: 'בתוך המכונה (א׳): איך מחשב בכלל קורא מילים?',
    shortTitle: 'א׳: מספרים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 1,
    bigPictureBridge: 'פתחנו את מכסה המנוע! חלק א׳: מתרגמים מילים למספרים (טוקנים).',
    presenterNote:
      'הקלידו שם של תלמיד או משפט מצחיק והראו איך הוא נחתך לטוקנים ומספרים. בסוף השקופית בדקו את האורחים — שניהם עדיין לומדים עברית משותפת!',
    component: <Slide03Tokens />,
  },
  {
    id: 'embeddings',
    title: 'בתוך המכונה (ב׳): קשרים בין רעיונות',
    shortTitle: 'ב׳: מפת רעיונות',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 2,
    bigPictureBridge: 'חלק ב׳: מסדרים את המספרים על מפה דו-ממדית של משמעות!',
    presenterNote:
      'לחצו על מילים במפה והראו שפיצה גרה ליד גלידה. בסוף השקופית בדקו את האורחים — שניהם כבר מדברים עברית יומיומית כמעט זהה (סיום ה-Pre-Training המשותף)!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'בתוך המכונה (ג׳): להבין את ההקשר במשפט',
    shortTitle: 'ג׳: הקשר',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 3,
    bigPictureBridge: 'חלק ג׳: המילים במשפט מחברות חוטים כדי להבין למי הכוונה!',
    presenterNote:
      'לחצו על "רעב" מול "טעים" כדי להראות איך קרן האור קופצת מ"הילד" ל"התפוח"! בסוף בדקו את האורחים — כאן מתחיל ה-Fine-Tuning והם מתחילים להיפרד!',
    component: <Slide05Attention />,
  },
  {
    id: 'neural-net',
    title: 'בתוך המכונה (ד׳): איך מוח דיגיטלי מקבל החלטות?',
    shortTitle: 'ד׳: החלטות',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 4,
    bigPictureBridge: 'חלק ד׳: משלבים את כל הרמזים להחלטה אחת!',
    presenterNote:
      'לחצו על 4 התרחישים (ים, כדורגל, קולנוע, גיימינג) והראו איך כל שילוב קלטים מדליק החלטה אחרת! לחצו "בלבל משקולות" להראות מה קורה בלי אימון.',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'transformer',
    title: 'סוגרים את המכסה: איך ארבעת החלקים עובדים יחד?',
    shortTitle: 'המכונה השלמה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 5,
    bigPictureBridge: 'מחברים את א׳–ד׳ למכונה אחת שלמה שנקראת "טרנספורמר"!',
    presenterNote:
      'לחצו "שגר משפט! 🚀" כדי לראות את כל 5 התחנות שלמדנו עובדות יחד כטרנספורמר אחד! בסוף בדקו את האורחים — הרמזים כבר ממש ברורים!',
    component: <Slide06Transformer />,
  },
  {
    id: 'training',
    title: 'איך המכונה לומדת? (ללמוד מטעויות)',
    shortTitle: 'איך לומדים?',
    mood: 'mystery',
    showMysteryCheckIn: true,
    mapStage: 6,
    bigPictureBridge: 'בנינו את המכונה — ככה היא מתקנת את עצמה והופכת מרעש לחכמה!',
    presenterNote:
      'הראו את כלל הזהב: "מודל יודע רק את מה שהוא קרא!" בדקו בפעם האחרונה את האורחים לפני החשיפה!',
    component: <Slide07TrainingLoop />,
  },
  {
    id: 'reveal',
    title: 'החשיפה הכפולה! 🎭',
    shortTitle: 'החשיפה!',
    mood: 'finale',
    showMysteryCheckIn: false,
    mapStage: 7,
    bigPictureBridge: 'הכול מתחבר: שני טרנספורמרים אמיתיים התאמנו כאן מולכם (Pre-Training → Fine-Tuning)!',
    presenterNote:
      'תנו לכיתה לצעוק את הניחושים שלהם (מדען ואמן!) — ואז לחצו על כפתור החשיפה והראו את גרף ה-Loss עם קו תחילת ה-Fine-Tuning!',
    component: <Slide08Reveal />,
  },
  {
    id: 'finale',
    title: 'הגמר הגדול: שאלו את שני המודלים!',
    shortTitle: 'הגמר הגדול',
    mood: 'finale',
    showMysteryCheckIn: false,
    presenterNote:
      'העבירו את השליטה לכיתה! נסו התחלות משפט שונות ושחקו עם הטמפרטורה כדי לראות את ההבדל בין המדען לאמן!',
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
