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
    showMysteryCheckIn: true,
    presenterNote:
      'הסיפור הגדול ב-2 חלקים ו-4 שלבים (רווח/חץ שמאלה): חלק א׳ (1–2): המחשב מבין רק מספרים — איך מייצגים מילים כמספרים ואזורים במרחב. חלק ב׳ (3–4): איך מגלים את המספר הבא ומתרגמים חזרה למילה (לחצו "והוא חזר ← והיא חזרה" כדי לראות את החץ מדלג מעל הכלב עד החתולה!).',
    component: <Slide02BigPicture />,
  },
  {
    id: 'tokens',
    title: 'חלק א׳ (מילים ← מספרים) • שלב 1: תרגום למספרים וחתיכות מילים',
    shortTitle: '1. תרגום למספרים',
    mood: 'discovery',
    showMysteryCheckIn: true,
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
    showMysteryCheckIn: true,
    mapStage: 1,
    bigPictureBridge: 'חלק א׳ (המחשב מבין רק מספרים): שלב 2 — כל מילה היא סט של מספרים במרחב הרעיונות!',
    presenterNote:
      'חלק א׳ (מייצגים מילים למחשב) ב-5 צעדים נקיים (רווח/חץ שמאלה): א׳ המספר הבודד היה פישוט — באמת כל מילה היא סט של מספרים, למשל (25, 55) = אדם זכר (ילד) ← ב׳ 4 נקודות בדו-ממד (ילד, ילדה, חתול, חתולה) ← ג׳ ציר שלישי של מלוכה בתלת-ממד (ילד→נסיך, ילדה→נסיכה) ← ד׳ חתול→אריה, חתולה→לביאה ← ה׳ כדורים בתלת-ממד עם פיל/פילה ובאבר/סלסט!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'חלק ב׳ (מגלים את המספר הבא) • שלב 3: הבנת המשפט כולו (הקשר)',
    shortTitle: '3. הבנת המשפט',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 2,
    bigPictureBridge: 'חלק ב׳: לא מספיק להבין מילים בנפרד — מחברים חצים בין המילים כדי להבין את המשפט כולו!',
    presenterNote:
      '3 שלבים (רווח/חץ שמאלה): א׳ הבעיה — כל מילה בבועה לבד לא מספיקה כדי להבין את המשפט כולו ← ב׳ הפתרון — המילים "מדברות" זו עם זו ומחברות חצי הקשר (לחצו על "תפס", "המהיר", "אדום") ← ג׳ דוגמה חיה: חידת "הוא" ("הכלב תפס את הכדור כי הוא היה מהיר / עגול").',
    component: <Slide05Attention />,
  },
  {
    id: 'neural-net',
    title: 'חלק ב׳ (מגלים את המספר הבא) • שלב 4א׳: משקללים את הרמזים',
    shortTitle: '4א׳. שקלול רמזים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 3,
    bigPictureBridge: 'חלק ב׳ (מגלים את המספר הבא): שלב 4א׳ — משקללים את הרמזים ומחשבים ציון לכל מספר מועמד!',
    presenterNote:
      'לחצו על 4 התרחישים (החתולה חוזרת לעץ, הכלב חוזר למלונה, הכלב רעב לקערה, החתולה נחה בסלון על הספה) והראו איך הרמזים מדליקים החלטות שונות! בדקו את האורחים — כאן הם מתחילים להיפרד!',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'next-word',
    title: 'חלק ב׳ (מגלים את המספר הבא) • שלב 4ב׳: בוחרים מספר ← ומתרגמים חזרה למילה!',
    shortTitle: '4ב׳. המילה הבאה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 4,
    bigPictureBridge: 'חלק ב׳ (סגירת מעגל): בוחרים את המספר הבא, מתרגמים חזרה למילה, וממשיכים מילה אחרי מילה!',
    presenterNote:
      'המשיכו את המשפט של החתולה או של הכלב מילה אחרי מילה (בלחיצה או בהגרלה לפי האחוזים)! כך המספר הבא שנבחר הופך חזרה למילה הבאה ונבנית תשובה שלמה.',
    component: <Slide02NextWord />,
  },
  {
    id: 'transformer',
    title: 'סוגרים את המכסה: כל 4 השלבים עובדים יחד כמכונה אחת!',
    shortTitle: 'המכונה השלמה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 5,
    bigPictureBridge: 'מחברים את שלבים 1 ← 2 ← 3 ← 4 למכונה אחת שלמה (שנקראת "טרנספורמר")!',
    presenterNote:
      'לחצו "שגר את המשפט במכונה!" (ונחליף בין "והיא חזרה" ל-"והוא חזר") כדי לראות את כל 4 השלבים עובדים יחד מקצה לקצה ומוציאים "העץ!" או "המלונה!".',
    component: <Slide06Transformer />,
  },
  {
    id: 'training',
    title: 'איך המכונה לומדת את כל זה? (לומדים מטעויות)',
    shortTitle: 'איך לומדים?',
    mood: 'mystery',
    showMysteryCheckIn: true,
    mapStage: 6,
    bigPictureBridge: 'התשובה לשאלה מסוף שקף 2: איך המכונה גילתה לבד שחתולה חוזרת לעץ וכלב למלונה?',
    presenterNote:
      'לחצו "אמן עוד צעד!" כדי לראות איך המכונה מתחילה מרעש ("קזפף"), טועה, מתקנת את האזורים והחצים, ומגיעה ל"העץ!". הדגישו את כלל הזהב: מכונה יודעת רק את העולם שהיא קראה!',
    component: <Slide07TrainingLoop />,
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
