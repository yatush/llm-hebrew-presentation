import React from 'react';
import { TrainingProvider } from './context/TrainingContext';
import { SlideDeck, type SlideMeta } from './components/SlideDeck';
import { Slide01Intro } from './slides/Slide01Intro';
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
      'הציגו את שני האורחים המסתוריים (אורח א׳ ואורח ב׳) בלי להזכיר בינה מלאכותית או ספרים! לחצו למטה על "בדוק את האורחים המסתוריים" כדי להראות שכרגע (0%) הם מדברים קשקוש מוחלט.',
    component: <Slide01Intro />,
  },
  {
    id: 'next-word',
    title: 'משחק הניחוש: חיזוי המילה הבאה',
    shortTitle: 'משחק הניחוש',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'תנו לתלמידים לנחש בקול לפני שלוחצים "חשוף את הניחושים". לתלמידים סקרנים — פתחו "רוצים להעמיק? 🔬" ושחקו עם סליידר הטמפרטורה. בסוף השקופית בדקו את האורחים (16%)!',
    component: <Slide02NextWord />,
  },
  {
    id: 'tokens',
    title: 'שלב 1: טוקנים — איך מחשב קורא מילים?',
    shortTitle: 'טוקנים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'בקשו מתלמיד לתת את שמו או משפט מצחיק והקלידו אותו בתיבה. הראו את ההבדל בין מילים שלמות לתתי-מילים. בסוף השקופית בדקו שוב את האורחים (32%) — הרמזים הראשונים מתחילים להופיע!',
    component: <Slide03Tokens />,
  },
  {
    id: 'embeddings',
    title: 'שלב 2: מפת הטוקנים (Embeddings)',
    shortTitle: 'מפת הטוקנים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'לחצו על מילים במפה והראו שפיצה גרה ליד גלידה וכלב ליד חתול. בהעמקה: הראו מלך − גבר + אישה ≈ מלכה ואת Positional Encoding. בסוף השקופית בדקו את האורחים (48%)!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'שלב 3: קשב (Self-Attention)',
    shortTitle: 'קשב (Attention)',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'לחצו על "הוא" כדי להראות שהוא מקשיב ל"הילד" ולא ל"הכדור". בהעמקה: הסבירו Q, K, V והראו את מטריצת הקשב. בסוף השקופית בדקו את האורחים (65%) — הכיתה כבר תתחיל לנחש!',
    component: <Slide05Attention />,
  },
  {
    id: 'neural-net',
    title: 'שלב 4: רשת נוירונים — איך מוח דיגיטלי חושב?',
    shortTitle: 'רשת נוירונים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'שחקו עם הסליידרים של השמש/חום/חברים והראו איך החיבורים נדלקים. לחצו על "בלבל משקולות" כדי להראות שבלי אימון הרשת מתבלבלת! בסוף בדקו שוב את האורחים המסתוריים!',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'transformer',
    title: 'שלב 5: הטרנספורמר (Transformer)',
    shortTitle: 'הטרנספורמר',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'עברו על 5 תחנות פס הייצור. לתלמידים מתקדמים פתחו את ההעמקה ועברו על LayerNorm, Residual Connections, SwiGLU ו-Causal Mask. בסוף בדקו את האורחים!',
    component: <Slide06Transformer />,
  },
  {
    id: 'training',
    title: 'שלב 6: איך מאמנים מודל? (Training Loop)',
    shortTitle: 'איך מאמנים?',
    mood: 'mystery',
    showMysteryCheckIn: true,
    presenterNote:
      'לחצו כמה פעמים על "אמן עוד צעד!" והדגישו את כלל הזהב למטה: "מודל יודע רק את מה שהוא קרא". בדקו בפעם האחרונה את האורחים (94%) לפני החשיפה!',
    component: <Slide07TrainingLoop />,
  },
  {
    id: 'reveal',
    title: 'החשיפה הכפולה! 🎭',
    shortTitle: 'החשיפה!',
    mood: 'finale',
    showMysteryCheckIn: false,
    presenterNote:
      'תנו לכיתה לצעוק את הניחושים שלהם (הארי פוטר ופוקימון!) — ואז לחצו על כפתור החשיפה! הסבירו ששני מודלים אמיתיים התאמנו ממש כאן בדפדפן לאורך כל המצגת והצביעו על גרף ה-Loss החי!',
    component: <Slide08Reveal />,
  },
  {
    id: 'finale',
    title: 'הגמר הגדול: שאלו את שני המודלים!',
    shortTitle: 'הגמר הגדול',
    mood: 'finale',
    showMysteryCheckIn: false,
    presenterNote:
      'העבירו את השליטה לכיתה! שאלו שאלות פתוחות, עברו למצב "השלמת משפט" כדי להראות את 5 המילים המובילות והאחוזים, ושחקו עם הטמפרטורה!',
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
