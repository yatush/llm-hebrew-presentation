import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Unlink,
} from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const BEATS = [
  { id: 'problem', pill: 'א. הבעיה והטריק' },
  { id: 'solution', pill: 'ב. בניין ההבנה (קומות)' },
] as const;

const SIMPLE_LAYERS = [
  {
    id: 0 as const,
    isRule: false,
    pill: 'כניסה: מילים לבד',
    title: 'כניסה: כל מילה יודעת רק את עצמה (עדיין בלי הקשר)',
    subtitle: 'שימו לב לדילמה: מה זה "כדור" — כדור משחק או כדור רפואי? ומי מהיר ומי אדום?',
    arcs: [] as Array<{ from: number; to: number; label: string; color: string; h?: number; labelY?: number }>,
    cards: [
      { word: 'הכלב', understands: 'חיה, זכר', changed: false },
      { word: 'המהיר', understands: 'תכונה של מהירות (של מי?)', changed: false },
      { word: 'תפס', understands: 'פעולת תפיסה (מי תפס?)', changed: false },
      { word: 'כדור', understands: 'משחק או תרופה? (לא ברור!)', changed: false },
      { word: 'אדום', understands: 'צבע אדום (של מה?)', changed: false },
    ],
    summary: 'כרגע כל מילה רואה רק את עצמה. לפני שעולים לקומה 1 — בואו נבין את הכלל של כל קומה!',
  },
  {
    id: 1 as const,
    isRule: true,
    pill: 'איך קומה עובדת?',
    title: 'איך כל קומה עובדת? (לפני שנעלה לקומה 1!)',
    subtitle: 'כל קומה עובדת לפי אותו כלל פשוט — ומה בדיוק כל קומה לומדת תלוי במודל עצמו:',
    arcs: [] as Array<{ from: number; to: number; label: string; color: string; h?: number; labelY?: number }>,
    cards: [] as ReadonlyArray<{ word: string; understands: string; changed: boolean; final?: boolean }>,
    summary: 'זכרו: מה שנראה עכשיו בקומות 1–3 הוא רק דוגמה אחת כדי להבין את הרעיון — במודלים שונים הקומות מתמחות בדברים שונים!',
  },
  {
    id: 2 as const,
    isRule: false,
    pill: 'קומה 1 (דוגמה)',
    title: 'קומה 1 (דוגמה): כל תכונה מתחברת למילה שלה!',
    subtitle: 'דוגמה אחת למה שקומה 1 יכולה לעשות — חיבור תכונות צמודות ("מי מהיר?" ו"מה אדום?"):',
    arcs: [
      { from: 1, to: 0, label: 'הכלב הוא המהיר!', color: '#fbbf24', h: 42, labelY: 42 },
      { from: 4, to: 3, label: 'הכדור אדום (לא הכלב!)', color: '#34d399', h: 42, labelY: 42 },
    ],
    cards: [
      { word: 'הכלב', understands: 'הכלב (חיה, זכר)', changed: false },
      { word: 'המהיר', understands: 'מדבר על הכלב ← "הכלב המהיר!"', changed: true },
      { word: 'תפס', understands: 'פעולת תפיסה (עדיין בודק מי)', changed: false },
      { word: 'כדור', understands: 'משחק או תרופה? (עוד לא בטוח)', changed: false },
      { word: 'אדום', understands: 'כדור אדום (לא כלב אדום!)', changed: true },
    ],
    summary: 'בדוגמה הזו, קומה 1 חיברה את התכונות הקרובות: "המהיר" שייך לכלב, ו"אדום" שייך לכדור. עכשיו עולים לקומה 2!',
  },
  {
    id: 3 as const,
    isRule: false,
    pill: 'קומה 2 (דוגמה)',
    title: 'קומה 2 (דוגמה): מבינה מי תפס מה — ופותר את חידת ה"כדור"!',
    subtitle: 'בדוגמה שלנו, בקומה 2 המילים מחברות את האירוע: אם הכלב המהיר תפס כדור, זה בטוח כדור משחק (לא תרופה)!',
    arcs: [
      { from: 2, to: 1, label: 'הכלב המהיר תפס!', color: '#38bdf8', h: 48, labelY: 36 },
      { from: 3, to: 2, label: 'כדור משחק שנתפס!', color: '#fbbf24', h: 48, labelY: 36 },
    ],
    cards: [
      { word: 'הכלב', understands: 'ראה רק: "הכלב"', changed: false },
      { word: 'המהיר', understands: 'ראה: "הכלב המהיר"', changed: false },
      { word: 'תפס', understands: 'הכלב המהיר הוא זה שתפס!', changed: true },
      { word: 'כדור', understands: 'כדור משחק (לא תרופה!) שנתפס ע"י כלב', changed: true },
      { word: 'אדום', understands: 'כדור אדום (עוד לא אסף את הכלב)', changed: false },
    ],
    summary: 'בדוגמה הזו, בקומה 2 נפתרה הדילמה: "כדור" הוא כדור משחק שנתפס על ידי הכלב המהיר! עכשיו לקומה 3!',
  },
  {
    id: 4 as const,
    isRule: false,
    pill: 'קומה 3 (דוגמה)',
    title: 'קומה 3 (דוגמה): המילה האחרונה ("אדום") כבר מבינה את כל המשפט!',
    subtitle: 'בקומה 3 המילה האחרונה אוספת את כל הסיפור השלם — ומוכנה לחיזוי המילה הבאה:',
    arcs: [
      { from: 4, to: 3, label: 'הכלב המהיר תפס כדור משחק אדום!', color: '#fbbf24', h: 64, labelY: 18 },
    ],
    cards: [
      { word: 'הכלב', understands: 'ראה רק: "הכלב"', changed: false },
      { word: 'המהיר', understands: 'ראה: "הכלב המהיר"', changed: false },
      { word: 'תפס', understands: 'ראה: "הכלב המהיר תפס"', changed: false },
      { word: 'כדור', understands: 'ראה: "הכלב המהיר תפס כדור משחק"', changed: false },
      { word: 'אדום', understands: 'מבינה הכול: "הכלב המהיר תפס כדור משחק אדום!"', changed: true, final: true },
    ],
    summary: 'הקסם: בסוף 3 הקומות, המילה האחרונה ("אדום") כבר מחזיקה את משמעות המשפט כולו — וממנה נגלה את המילה הבאה!',
  },
] as const;

const LayerJourneyAnimation: React.FC = () => {
  const [floor, setFloor] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (floor >= 5) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      soundEngine.playPop();
      setFloor((f) => Math.min(5, f + 1) as 0 | 1 | 2 | 3 | 4 | 5);
    }, 1850);
    return () => clearTimeout(t);
  }, [playing, floor]);

  const FLOORS: Array<{
    id: 0 | 1 | 2 | 3 | 4 | 5;
    tabLabel: string;
    mode: 'entry' | 'attention' | 'mlp' | 'predict';
    name: string;
    role: string;
    accent: string;
    arcs: Array<{
      from: number;
      to: number;
      label: string;
      color: string;
      labelY?: number;
      labelDx?: number;
      h?: number;
      toDx?: number;
      weak?: boolean;
    }>;
    words: Array<{
      word: string;
      input: string;
      output: string;
      q?: string;
      k?: string;
      v?: string;
      mlpThought?: string;
      changed?: { q?: boolean; k?: boolean; v?: boolean; output?: boolean };
      highlight?: 'source' | 'target';
    }>;
    takeaway: string;
    extraNote?: string;
    formula?: string;
    nextWord?: string;
  }> = [
    {
      id: 0,
      tabLabel: 'כניסה',
      mode: 'entry',
      name: 'כניסה למכונה: כל מילה מקבלת סט מספרים ראשוני מהמילון',
      role: 'הפלט של כל שלב הוא בדיוק הקלט של השלב הבא! מספר הקומות (2) קבוע ואינו תלוי במספר המילים.',
      accent: 'border-slate-500/50 bg-slate-900/80 text-slate-200',
      arcs: [],
      words: [
        { word: 'הכלב (#1)', input: 'מילון + מיקום #1', mlpThought: 'שליפה מהמילון הקבוע', output: 'הכלב (חיה, זכר)' },
        { word: 'תפס (#2)', input: 'מילון + מיקום #2', mlpThought: 'שליפה מהמילון הקבוע', output: 'תפס (פעולה)' },
        { word: 'כדור (#3)', input: 'מילון + מיקום #3', mlpThought: 'דו־משמעי! כדור משחק או תרופה?', output: 'כדור (משחק או תרופה?)' },
        { word: 'אדום (#4)', input: 'מילון + מיקום #4', mlpThought: 'שליפה מהמילון הקבוע', output: 'אדום (צבע)' },
      ],
      takeaway: 'שימו לב לדילמה כבר בכניסה: המילה "כדור (#3)" יכולה להיות כדור משחק או כדור רפואי (תרופה)! בואו נראה איך הרשת פותרת את זה.',
      extraNote: 'המילון הקבוע לא משתנה לתמיד — גם אם אותה מילה (כמו "תפס") תופיע פעמיים במשפט, לכל מופע יש מסלול ומיקום משלו!',
    },
    {
      id: 1,
      tabLabel: '1א׳: קשב',
      mode: 'attention',
      name: 'קומה 1 (חלק א׳) — קשב (Attention): דקדוק ותפקידים',
      role: 'הפלט מהכניסה הופך ישירות לתגים (K) ולשאלות (Q) ← נשלחים חצים אחורה ← ויוצא "פלט" מעודכן אל 1ב׳!',
      accent: 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200',
      arcs: [
        { from: 1, to: 0, label: 'מבצע: הכלב (88%)', color: '#fbbf24', labelY: 50, labelDx: 0, h: 40 },
        { from: 2, to: 1, label: 'מה קרה לי? תפס (76%)', color: '#38bdf8', labelY: 36, labelDx: 0, h: 52 },
        { from: 3, to: 2, label: 'תיאור: כדור (72%)', color: '#34d399', labelY: 50, labelDx: 0, h: 40 },
        { from: 3, to: 0, label: 'אולי הכלב אדום? (22%)', color: '#fb7185', labelY: 13, labelDx: 0, h: 86, weak: true },
      ],
      words: [
        {
          word: 'הכלב (#1)',
          input: 'הכלב (חיה, זכר)',
          q: 'אין מילים לפניי',
          k: 'הכלב (חיה, זכר)',
          v: 'הכלב',
          output: 'הכלב (חיה, זכר)',
          highlight: 'target',
        },
        {
          word: 'תפס (#2)',
          input: 'תפס (פעולה)',
          q: 'מי המבצע?',
          k: 'תפס (פעולה)',
          v: 'תפס',
          output: 'הכלב + תפס',
          changed: { q: true, output: true },
          highlight: 'source',
        },
        {
          word: 'כדור (#3)',
          input: 'כדור (משחק או תרופה?)',
          q: 'איזו פעולה עשו עליי?',
          k: 'כדור (משחק או תרופה?)',
          v: 'כדור',
          output: 'כדור שנתפס (עדיין בודק סוג)',
          changed: { q: true, output: true },
          highlight: 'source',
        },
        {
          word: 'אדום (#4)',
          input: 'אדום (צבע)',
          q: 'איזה חפץ אני צובע?',
          k: 'אדום (צבע)',
          v: 'אדום',
          output: 'כדור אדום 72% / כלב? 22%',
          changed: { q: true, output: true },
          highlight: 'source',
        },
      ],
      takeaway: 'בקומה 1א׳ "כדור (#3)" גילה ש"תפסו" אותו, ו"אדום (#4)" עדיין מתלבט בין כדור (72%) לכלב (22%). עכשיו רשת הנוירונים (1ב׳) תכריע!',
      extraNote: 'כמו חיפוש ביוטיוב: משווים את השאלה (Q) מול כל התגים (K) ← מקבלים אחוזים ← ומערבבים את התוכן (V) לפי האחוזים!',
      formula: 'Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V',
    },
    {
      id: 2,
      tabLabel: '1ב׳: רשת (MLP)',
      mode: 'mlp',
      name: 'קומה 1 (חלק ב׳) — רשת הנוירונים (MLP): פותרים את הדילמות עם ידע עולם!',
      role: 'אין חצים! כל מסלול מפעיל ידע עולם על הפלט של 1א׳: כדור שתופסים הוא כדור משחק (לא תרופה!), וכלב לא אדום.',
      accent: 'border-cyan-400/50 bg-cyan-950/30 text-cyan-200',
      arcs: [],
      words: [
        {
          word: 'הכלב (#1)',
          input: 'הכלב (חיה, זכר)',
          mlpThought: 'ידע עולם: חיה פעילה שמשחקת',
          output: 'הכלב (מבצע פעיל)',
          changed: { output: true },
        },
        {
          word: 'תפס (#2)',
          input: 'הכלב + תפס',
          mlpThought: 'מאחד את הרמזים לאירוע ברור',
          output: 'אירוע: הכלב תפס',
          changed: { output: true },
          highlight: 'target',
        },
        {
          word: 'כדור (#3)',
          input: 'כדור שנתפס (עדיין בודק סוג)',
          mlpThought: 'ידע עולם: "תפס כדור" ← כדור משחק, לא כדור רפואי!',
          output: 'כדור משחק (לא תרופה!)',
          changed: { output: true },
          highlight: 'source',
        },
        {
          word: 'אדום (#4)',
          input: 'כדור אדום 72% / כלב? 22%',
          mlpThought: 'ידע עולם: כדור אדום הגיוני, כלב אדום לא!',
          output: 'כדור אדום (ודאי!)',
          changed: { output: true },
          highlight: 'source',
        },
      ],
      takeaway: 'הדילמות נפתרו ב-1ב׳! עכשיו הפלטים האלה עוברים ישירות אל התגים (K) של קומה 2א׳ ("כדור משחק", "אירוע: הכלב תפס", "כדור אדום")!',
      extraNote: 'מה זה Feed-Forward (MLP)? "הזנה קדימה" — רשת נוירונים שזורמת ישר קדימה (בלי לדבר עם מילים אחרות) ומשמשת כ"מחסן ידע העולם" של המודל!',
    },
    {
      id: 3,
      tabLabel: '2א׳: קשב חדש!',
      mode: 'attention',
      name: 'קומה 2 (חלק א׳) — קשב (Attention): סמנטיקה ועלילה (Q, K, V חדשים!)',
      role: 'הפלטים של 1ב׳ הפכו לתגי ה-K החדשים! עכשיו #3 ו-#4 מתחברים אל "אירוע: הכלב תפס" והספק נעלם.',
      accent: 'border-amber-400/50 bg-amber-950/30 text-amber-200',
      arcs: [
        { from: 2, to: 1, label: 'מי תפס אותי? הכלב (86%)', color: '#38bdf8', labelY: 58, labelDx: 0, h: 36, toDx: -18 },
        { from: 3, to: 1, label: 'הכלב תפס כדור משחק אדום! (91%)', color: '#fbbf24', labelY: 35, labelDx: -15, h: 66, toDx: 14 },
        { from: 3, to: 0, label: 'הכלב אדום? ירד ל-2%!', color: '#f43f5e', labelY: 12, labelDx: 80, h: 92, weak: true, toDx: 0 },
      ],
      words: [
        {
          word: 'הכלב (#1)',
          input: 'הכלב (מבצע פעיל)',
          q: 'אין מילים לפניי',
          k: 'הכלב (מבצע פעיל)',
          v: 'הכלב',
          output: 'הכלב (מבצע פעיל)',
        },
        {
          word: 'תפס (#2)',
          input: 'אירוע: הכלב תפס',
          q: 'כבר חובר לכלב',
          k: 'אירוע: הכלב תפס',
          v: 'הכלב תפס',
          output: 'אירוע: הכלב תפס',
          changed: { k: true, v: true },
          highlight: 'target',
        },
        {
          word: 'כדור (#3)',
          input: 'כדור משחק (לא תרופה!)',
          q: 'מי תפס אותי?',
          k: 'כדור משחק (לא תרופה!)',
          v: 'כדור משחק',
          output: 'הכלב תפס כדור משחק',
          changed: { q: true, k: true, v: true, output: true },
          highlight: 'source',
        },
        {
          word: 'אדום (#4)',
          input: 'כדור אדום (ודאי!)',
          q: 'מה קרה לכדור האדום?',
          k: 'כדור אדום (ודאי!)',
          v: 'כדור אדום',
          output: 'הכלב תפס כדור משחק אדום',
          changed: { q: true, k: true, v: true, output: true },
          highlight: 'source',
        },
      ],
      takeaway: 'שימו לב איך הפלט של 1ב׳ נחת ישר בתוך K! החץ השגוי ירד ל-2%, והפלט של #4 הוא עכשיו "הכלב תפס כדור משחק אדום"!',
      extraNote: 'Multi-Head Attention: במודל אמיתי עשרות "ראשי קשב" (בלשים) פועלים במקביל באותה קומה — אחד מחבר פעולות, אחד תכונות ואחד כינויים!',
    },
    {
      id: 4,
      tabLabel: '2ב׳: רשת (MLP)',
      mode: 'mlp',
      name: 'קומה 2 (חלק ב׳) — רשת הנוירונים הפנימית (MLP): עיבוד אחרון בלי חצים!',
      role: 'עדיין בתוך קומה 2: כל מסלול מקבל את הפלט של 2א׳ ומעבד לבד את המסקנה הסופית שלו (עדיין לא בוחרים מילה!).',
      accent: 'border-cyan-400/50 bg-cyan-950/30 text-cyan-200',
      arcs: [],
      words: [
        { word: 'הכלב (#1)', input: 'הכלב (מבצע פעיל)', mlpThought: 'מסכם את מה שראה (מילה 1)', output: 'סט סופי #1 (רק הכלב)' },
        { word: 'תפס (#2)', input: 'אירוע: הכלב תפס', mlpThought: 'מסכם את מה שראה (מילים 1–2)', output: 'סט סופי #2 (הכלב תפס)' },
        { word: 'כדור (#3)', input: 'הכלב תפס כדור משחק', mlpThought: 'מסכם את מה שראה (מילים 1–3)', output: 'סט סופי #3 (הכלב תפס כדור משחק)' },
        {
          word: 'אדום (#4)',
          input: 'הכלב תפס כדור משחק אדום',
          mlpThought: 'ידע עולם: כלב משחק בכדור אדום ← סצנת חצר (לא בית מרקחת!)',
          output: 'משחק בחצר: הכלב תפס כדור אדום',
          changed: { output: true },
          highlight: 'source',
        },
      ],
      takeaway: 'בזכות ההכרעה שזה כדור משחק ולא תרופה, המסקנה ב-2ב׳ היא סצנת משחק בחצר! עכשיו עוברים לשכבת הפלט לחיזוי המילה ה-5.',
    },
    {
      id: 5,
      tabLabel: 'שכבת פלט: חיזוי #5!',
      mode: 'predict',
      name: 'שכבת הפלט (מחוץ לקומות) — בוחרים את המילה ה-5 מהמילון!',
      role: 'זורקים את מסלולים #1–#3 ולוקחים רק את הפלט הסופי של #4 (המילה האחרונה) ← מחשבים אחוז לכל מילה במילון!',
      accent: 'border-violet-400/50 bg-violet-950/30 text-violet-200',
      arcs: [],
      words: [
        { word: 'הכלב (#1)', input: 'סט סופי #1 (רק הכלב)', mlpThought: 'לא משמש לחיזוי מילה #5', output: '— (מדלגים)' },
        { word: 'תפס (#2)', input: 'סט סופי #2 (הכלב תפס)', mlpThought: 'לא משמש לחיזוי מילה #5', output: '— (מדלגים)' },
        { word: 'כדור (#3)', input: 'סט סופי #3 (הכלב תפס כדור)', mlpThought: 'לא משמש לחיזוי מילה #5', output: '— (מדלגים)' },
        {
          word: 'אדום (#4 • אחרונה!)',
          input: 'משחק בחצר: הכלב תפס כדור אדום',
          mlpThought: 'בחצר: 71% • בפה: 19% • בפארק: 7% • בגינה: 3%',
          output: 'המילה ה-5: "בחצר!" (71%)',
          changed: { output: true },
          highlight: 'source',
        },
      ],
      takeaway: 'שכבת הפלט היא שלב נפרד בסוף המכונה: היא הופכת את סט המספרים הסופי של מסלול #4 לאחוזים על כל המילון ← ובוחרים "בחצר!"',
      nextWord: 'בחצר! (71%)',
    },
  ];

  const cur = FLOORS[floor];
  // Centers for 4 equal RTL columns in an 800px SVG: col 0 (rightmost) -> col 3 (leftmost)
  const colX = [700, 500, 300, 100];

  return (
    <div className="space-y-2.5">
      {/* Floor Stepper + Manual Play Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                soundEngine.playPop();
                setPlaying(false);
                setFloor(f.id);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                floor === f.id
                  ? 'bg-gradient-to-l from-violet-600 to-cyan-600 border-white/40 text-white shadow'
                  : floor > f.id
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.tabLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundEngine.playPop();
              setPlaying(false);
              setFloor((f) => Math.max(0, f - 1) as 0 | 1 | 2 | 3 | 4 | 5);
            }}
            disabled={floor === 0}
            className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 text-xs font-bold border border-slate-700 cursor-pointer"
          >
            שלב קודם
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setPlaying(false);
              setFloor((f) => Math.min(5, f + 1) as 0 | 1 | 2 | 3 | 4 | 5);
            }}
            disabled={floor === 5}
            className="px-3 py-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-35 text-slate-950 text-xs font-black cursor-pointer"
          >
            שלב הבא ↑
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              if (playing) {
                setPlaying(false);
              } else {
                setFloor(0);
                setPlaying(true);
              }
            }}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{playing ? 'עצור' : 'הפעל אנימציה'}</span>
          </button>
        </div>
      </div>

      {/* Active Layer Name & Responsibility Banner */}
      <div className={`px-3.5 py-2 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${cur.accent}`}>
        <div>
          <div className="text-sm font-black text-white">{cur.name}</div>
          <div className="text-xs opacity-90">{cur.role}</div>
        </div>
        {cur.nextWord && (
          <div className="px-3 py-1 rounded-xl bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200 text-xs font-black animate-slide-up">
            המילה ה־5: {cur.nextWord}
          </div>
        )}
      </div>

      {/* Animated SVG Arcs + 4 Parallel Word Lanes with Explicit INPUT -> PROCESS -> OUTPUT */}
      <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1">
        <svg viewBox="0 0 800 94" className="w-full h-[86px] overflow-visible pointer-events-none">
          <defs>
            {cur.arcs.map((arc, i) => (
              <marker
                key={`mk-${floor}-${i}`}
                id={`lj-arrow-${floor}-${i}`}
                viewBox="0 0 10 10"
                refX="7.5"
                refY="5"
                markerWidth={arc.weak ? '6' : '5.5'}
                markerHeight={arc.weak ? '6' : '5.5'}
                orient="auto"
                markerUnits="strokeWidth"
              >
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 L 2.8 5 Z" fill={arc.color} />
              </marker>
            ))}
          </defs>

          {cur.arcs.length === 0 ? (
            <text x="400" y="52" textAnchor="middle" fill={cur.mode === 'predict' ? '#c084fc' : cur.mode === 'mlp' ? '#22d3ee' : '#64748b'} fontSize="12.5" fontWeight="800">
              {cur.mode === 'predict'
                ? 'שכבת הפלט (Unembedding + Softmax): מתעלמים מ-#1–#3, ומתרגמים רק את #4 לאחוזים על כל המילון!'
                : cur.mode === 'mlp'
                ? 'שלב רשת הנוירונים (MLP): הגשרים סגורים — כל מסלול הופך לבד את הקלט שלו לפלט משופר!'
                : '(כניסה — הפלט של כל כרטיס למטה יהפוך לקלט של קומה 1א׳!)'}
            </text>
          ) : (
            <>
              {/* Pass 1: Draw ALL curved arrows first with true tangent-aligned arrowheads */}
              {cur.arcs.map((arc, i) => {
                const x1 = colX[arc.from];
                const x2 = colX[arc.to] + (arc.toDx ?? 0);
                const midX = (x1 + x2) / 2;
                const h = arc.h ?? (arc.weak ? 86 : 46);
                const yBase = 88;
                return (
                  <g key={`path-${floor}-${i}`} opacity={arc.weak ? 0.6 : 0.95}>
                    <circle cx={x1} cy={yBase} r={arc.weak ? 2.5 : 3.5} fill={arc.color} />
                    <path
                      d={`M ${x1} ${yBase} Q ${midX} ${yBase - h} ${x2} ${yBase - 3}`}
                      fill="none"
                      stroke={arc.color}
                      strokeWidth={arc.weak ? '2' : '3.5'}
                      strokeDasharray={arc.weak ? '6 5' : undefined}
                      strokeLinecap="round"
                      markerEnd={`url(#lj-arrow-${floor}-${i})`}
                    />
                  </g>
                );
              })}

              {/* Pass 2: Draw ALL labels ON TOP with dark pill backdrops so NO line ever cuts through text! */}
              {cur.arcs.map((arc, i) => {
                const x1 = colX[arc.from];
                const x2 = colX[arc.to] + (arc.toDx ?? 0);
                const midX = (x1 + x2) / 2 + (arc.labelDx ?? 0);
                const y = arc.labelY ?? 20;
                const estW = Math.max(84, arc.label.length * 6.8 + 18);
                return (
                  <g key={`lbl-${floor}-${i}`}>
                    <rect
                      x={midX - estW / 2}
                      y={y - 12}
                      width={estW}
                      height={18}
                      rx={9}
                      fill="#020617"
                      fillOpacity={0.94}
                      stroke={arc.color}
                      strokeOpacity={arc.weak ? 0.45 : 0.65}
                      strokeWidth={1}
                    />
                    <text
                      x={midX}
                      y={y + 1}
                      textAnchor="middle"
                      fill={arc.color}
                      fontSize={arc.weak ? '10.5' : '11.5'}
                      fontWeight={arc.weak ? '700' : '900'}
                    >
                      {arc.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {cur.words.map((w) => (
            <div
              key={w.word}
              className={`p-2.5 rounded-2xl border-2 flex flex-col justify-between gap-1.5 transition-all duration-300 ${
                w.highlight === 'source'
                  ? 'bg-amber-950/30 border-amber-400 shadow-lg'
                  : w.highlight === 'target'
                  ? 'bg-emerald-950/30 border-emerald-400 shadow-lg'
                  : 'bg-slate-900/90 border-slate-700'
              }`}
            >
              {/* Word Title + Show INPUT only when not already identical to K! */}
              <div className="space-y-1">
                <div className="text-sm md:text-base font-black text-white">{w.word}</div>
                {!(cur.mode === 'attention' && w.k === w.input) && (
                  <div
                    key={`in-${floor}-${w.word}`}
                    className="px-2 py-1 rounded-lg bg-slate-950/90 border border-slate-700/80 text-[10.5px] text-slate-300 animate-slide-up"
                  >
                    <span className="text-sky-300 font-extrabold ml-1">קלט:</span>
                    <span>{w.input}</span>
                  </div>
                )}
              </div>

              {/* Middle: Processing (Q/K/V in Attention OR Solo Thought in MLP) */}
              {cur.mode === 'attention' ? (
                <div key={`att-${floor}-${w.word}`} className="space-y-1 text-[10.5px]">
                  <div
                    className={`px-2 py-1 rounded-md border animate-slide-up ${
                      w.changed?.k
                        ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-100 font-bold'
                        : 'bg-slate-950/75 border-cyan-500/35 text-cyan-100 font-semibold'
                    }`}
                  >
                    <strong className="text-cyan-300 font-mono ml-1">K (קלט):</strong>
                    {w.k}
                  </div>
                  <div
                    className={`px-2 py-1 rounded-md border ${
                      w.changed?.q
                        ? 'bg-violet-500/25 border-violet-400 text-violet-100 font-bold'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <strong className="text-violet-300 font-mono ml-1">Q:</strong>
                    {w.q}
                  </div>
                  <div
                    className={`px-2 py-1 rounded-md border ${
                      w.changed?.v
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-bold'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <strong className="text-emerald-300 font-mono ml-1">V:</strong>
                    {w.v}
                  </div>
                </div>
              ) : (
                <div className="px-2 py-2 rounded-lg bg-slate-950/75 border border-cyan-500/25 text-[11px] text-cyan-200 font-semibold leading-snug min-h-[54px] flex items-center">
                  {w.mlpThought}
                </div>
              )}

              {/* Explicit OUTPUT (Becomes next stage's exact INPUT!) */}
              <div
                className={`px-2 py-1 rounded-lg border text-[11px] font-black ${
                  w.changed?.output
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-slate-950/90 border-slate-700 text-slate-200'
                }`}
              >
                <span className="text-emerald-300 font-extrabold ml-1">פלט ←</span>
                <span>{w.output}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Takeaway + Contextual Deep-Dive Insight (QKV formula / Multi-Head / Same-Word) */}
      <div className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 space-y-1.5">
        <div className="text-xs md:text-sm font-bold text-slate-200">{cur.takeaway}</div>
        {(cur.extraNote || cur.formula) && (
          <div className="pt-1.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
            {cur.extraNote && (
              <span className="text-cyan-200/95 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{cur.extraNote}</span>
              </span>
            )}
            {cur.formula && (
              <code className="font-mono text-amber-300 font-bold bg-slate-950 px-2.5 py-0.5 rounded-lg border border-slate-800" dir="ltr">
                {cur.formula}
              </code>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Beat 0 ("הבעיה"): 5 isolated words
const SOLUTION_WORDS = [
  { word: 'הכלב', tag: 'חיה • זכר • רץ' },
  { word: 'המהיר', tag: 'תכונה • מהירות' },
  { word: 'תפס', tag: 'פעולה • תפיסה' },
  { word: 'כדור', tag: 'חפץ • זכר • עגול' },
  { word: 'אדום', tag: 'תכונה • צבע' },
];

export const Slide05Attention: React.FC = () => {
  const [beat, setBeat] = useState(0);
  const [simpleLayer, setSimpleLayer] = useState<0 | 1 | 2 | 3 | 4>(0);

  // Beat 1 measured centers (5 words: הכלב, המהיר, תפס, כדור, אדום)
  const solStageRef = useRef<HTMLDivElement | null>(null);
  const solWordRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [solCenters, setSolCenters] = useState<{ width: number; xs: number[] }>({
    width: 820,
    xs: [740, 575, 410, 245, 80],
  });

  // Never auto-play when entering Beat 1; always start calmly on layer 0
  useEffect(() => {
    if (beat === 1) setSimpleLayer(0);
  }, [beat]);

  const stepForward = () => {
    if (beat === 1 && simpleLayer < 4) {
      soundEngine.playPop();
      setSimpleLayer((s) => (s + 1) as 0 | 1 | 2 | 3 | 4);
      return true;
    }
    if (beat < BEATS.length - 1) {
      soundEngine.playPop();
      setBeat((b) => b + 1);
      return true;
    }
    return false;
  };

  const stepBackward = () => {
    if (beat === 1 && simpleLayer > 0) {
      soundEngine.playPop();
      setSimpleLayer((s) => (s - 1) as 0 | 1 | 2 | 3 | 4);
      return true;
    }
    if (beat > 0) {
      soundEngine.playPop();
      setBeat((b) => b - 1);
      return true;
    }
    return false;
  };

  // Presenter clicker / keyboard stepping through beats & layers manually
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'PageDown') {
        if ((beat === 1 && simpleLayer < 4) || beat < BEATS.length - 1) {
          e.preventDefault();
          stepForward();
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        if ((beat === 1 && simpleLayer > 0) || beat > 0) {
          e.preventDefault();
          stepBackward();
        }
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [beat, simpleLayer]);

  // Measure Beat 1 word centers
  useLayoutEffect(() => {
    if (beat !== 1) return;
    const measure = () => {
      const box = solStageRef.current;
      if (!box) return;
      const boxRect = box.getBoundingClientRect();
      const xs = [0, 1, 2, 3, 4].map((i) => {
        const el = solWordRefs.current[i];
        if (!el) return boxRect.width - ((i + 0.5) * boxRect.width) / 5;
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2 - boxRect.left;
      });
      setSolCenters({ width: Math.max(320, boxRect.width), xs });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [beat, simpleLayer]);

  const curSimple = SIMPLE_LAYERS[simpleLayer];

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-amber-500/30 shadow-2xl px-6 md:px-10 py-3 relative overflow-hidden">
      {/* Top Bar: Beat Pills + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-extrabold">
            חלק 1 • שלב 3: הבנת המשפט כולו
          </span>
          {BEATS.map((b, idx) => {
            const active = idx === beat;
            const done = idx < beat;
            return (
              <button
                key={b.id}
                onClick={() => {
                  soundEngine.playPop();
                  setBeat(idx);
                }}
                className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-amber-500 to-orange-500 text-slate-950 shadow-lg scale-105'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.pill}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {beat > 0 && (
            <button
              onClick={() => {
                soundEngine.playPop();
                setBeat(0);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>מהתחלה</span>
            </button>
          )}
          <DeepDiveDrawer
            title="מסע המשפט בתוך רשת הנוירונים: קשב (Q, K, V) + Feed-Forward קומה אחרי קומה"
            subtitle="קשב (Self-Attention) = דיבור בין מילים • Feed-Forward (MLP) = מחסן ידע העולם של כל מילה לבד"
          >
            <LayerJourneyAnimation />
          </DeepDiveDrawer>
        </div>
      </div>

      {/* MAIN STAGE — 3 CLEAN BEATS */}
      <div className="flex-1 flex flex-col justify-center py-1 z-10">
        {/* BEAT 0: THE QUESTION & THE TRICK — Problem first (only 1 word -> Google Suggest) -> Solution (pack whole sentence into last word!) */}
        {beat === 0 && (
          <div key="b0" className="w-full max-w-5xl mx-auto text-center space-y-2.5 animate-slide-up">
            <div className="space-y-0.5">
              <h2 className="text-xl md:text-3xl font-black text-white leading-tight">
                השאלה: איך מנחשים מילה הבאה ב<span className="text-rose-300">משפט שלם</span> — אם כל מילה יודעת רק את עצמה?
              </h2>
              <p className="text-xs md:text-sm font-bold text-slate-300">
                בשלב 2 נתנו מספרים לכל מילה לבד. עכשיו רוצים לנחש מה בא אחרי <strong className="text-amber-300">"הכלב המהיר תפס כדור אדום"</strong>:
              </p>
            </div>

            {/* Sentence visual: first 4 words feed into the last word */}
            <div className="p-3 rounded-3xl bg-slate-950/85 border border-slate-700/80 space-y-1.5">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {SOLUTION_WORDS.map((item, idx) => {
                  const isLast = idx === SOLUTION_WORDS.length - 1;
                  return (
                    <div
                      key={item.word}
                      className={`px-4 py-1.5 rounded-2xl border-2 text-lg md:text-xl font-black transition ${
                        isLast
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-lg shadow-amber-500/15'
                          : 'bg-slate-900 border-dashed border-slate-700 text-slate-400'
                      }`}
                    >
                      {item.word}
                    </div>
                  );
                })}
                <span className="text-slate-500 font-black text-xl px-1">←</span>
                <div className="px-4 py-1.5 rounded-2xl bg-emerald-500/15 border-2 border-emerald-400/50 text-emerald-300 text-lg md:text-xl font-black">
                  ???
                </div>
              </div>
              <div className="text-xs font-bold text-slate-400">
                אם נותנים למכונה לנחש רק לפי המילה האחרונה (<strong className="text-amber-300">"אדום"</strong>), היא מאבדת את כל שאר המשפט!
              </div>
            </div>

            {/* 2-Card Comparison: The Problem (Google Suggest) -> The Solution (AI Trick) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
              {/* PROBLEM — Google Suggest */}
              <div className="p-4 rounded-3xl bg-slate-900/85 border border-rose-500/40 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-300 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/35">
                    <Unlink className="w-3.5 h-3.5 shrink-0" />
                    <span>הבעיה (בעבר — כמו Google Suggest)</span>
                  </div>
                  <p className="text-xs md:text-sm text-slate-200 leading-snug">
                    בלי הקשר של המשפט — יש רק <strong className="text-rose-300">סט מילים</strong> ומה המילה שאנשים מחפשים הכי הרבה אחריה:
                  </p>
                </div>

                {/* Authentic Google Suggest Mockup */}
                <div className="rounded-2xl bg-white text-slate-800 shadow-lg border border-slate-200 px-3.5 py-2 space-y-1">
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-sm font-bold text-slate-900">אדום</span>
                      <span className="inline-block w-0.5 h-4 bg-blue-500 animate-pulse" />
                    </div>
                    <span className="text-xs font-black tracking-tight select-none" style={{ direction: 'ltr' }}>
                      <span className="text-[#4285F4]">G</span>
                      <span className="text-[#EA4335]">o</span>
                      <span className="text-[#FBBC05]">o</span>
                      <span className="text-[#4285F4]">g</span>
                      <span className="text-[#34A853]">l</span>
                      <span className="text-[#EA4335]">e</span>
                    </span>
                  </div>
                  <div className="space-y-0.5 text-xs">
                    {[
                      { prefix: 'אדום ', bold: 'עולה' },
                      { prefix: 'אדום ', bold: 'לבן' },
                      { prefix: 'אדום ', bold: 'חזה' },
                    ].map((row) => (
                      <div key={row.bold} className="flex items-center gap-2 text-slate-700">
                        <Search className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>
                          {row.prefix}
                          <strong className="font-black text-slate-950">{row.bold}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SOLUTION — The AI Trick */}
              <div className="p-4 rounded-3xl bg-gradient-to-b from-emerald-950/50 to-slate-900/90 border-2 border-emerald-400/50 flex flex-col justify-between gap-2.5 shadow-lg shadow-emerald-500/10">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>הפתרון: הטריק הגאוני של ה-AI!</span>
                  </div>
                  <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                    מכניסים לתוך <strong className="text-amber-300">ה"משמעות" של המילה האחרונה</strong> את כל המילים שלפניה — דרך <strong className="text-emerald-300">בניין ההבנה (שבנוי מקומות)</strong>!
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-emerald-500/40 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                    <span className="text-slate-400 font-bold">טוקן אחרון: <strong className="text-amber-300">אדום</strong></span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold">
                      משמעות: הכלב המהיר תפס כדור משחק אדום!
                    </span>
                  </div>
                  <div className="text-xs font-black text-emerald-300 pt-1.5 border-t border-slate-800">
                    ניחוש המכונה: "אדום" ← בחצר! / בפה! (מבין את כל ההקשר!)
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BEAT 1: SIMPLE SEMANTIC LAYERS — NO "HOW" MATH, JUST WHAT EACH LAYER UNDERSTANDS! */}
        {beat === 1 && (
          <div key="b1" className="w-full max-w-5xl mx-auto text-center space-y-2.5 animate-slide-up">
            {/* Title + 3 Simple Layer Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-right">
                <h2 className="text-xl md:text-2xl font-black text-white">{curSimple.title}</h2>
                <p className="text-xs text-slate-300 mt-0.5">{curSimple.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {SIMPLE_LAYERS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      soundEngine.playPop();
                      setSimpleLayer(st.id);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      simpleLayer === st.id
                        ? 'bg-cyan-500/25 border-cyan-300 text-white shadow'
                        : simpleLayer > st.id
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
            </div>

            {/* Stage: either the "How a Layer Works" explanation screen OR the 5-word interactive floor */}
            {curSimple.isRule ? (
              <div className="rounded-3xl bg-slate-950/90 border border-cyan-500/40 p-4 space-y-3 text-right animate-slide-up">
                {/* Rule 1: Every word looks back at all previous words */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-l from-cyan-950/50 to-slate-900/90 border border-cyan-400/40 space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-300 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>הכלל בכל קומה</span>
                  </div>
                  <p className="text-base md:text-lg font-black text-white leading-snug">
                    מעכשיו, בכל קומה, כל מילה <span className="text-cyan-300">מסתכלת על המשמעות של המילים שלפניה</span> — ו<span className="text-emerald-300">משנה את המשמעות שלה</span> בהתאם!
                  </p>
                  <p className="text-xs md:text-sm font-bold text-slate-200 leading-snug">
                    בקומה הבאה היא שוב תשתנה — אבל הפעם תתבסס על <span className="text-amber-300">המשמעות החדשה</span> של המילים שלפניה, וכן הלאה מקומה לקומה...
                  </p>

                  {/* Mini visual showing look-back (RTL: earlier words on the right, last word on the left) */}
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                    {['הכלב', 'המהיר', 'תפס', 'כדור'].map((w) => (
                      <div
                        key={w}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-cyan-500/40 text-sm font-black text-cyan-200"
                      >
                        {w}
                      </div>
                    ))}
                    <span className="text-cyan-300 font-black text-sm px-1">→ מסתכלת על כולן →</span>
                    <div className="px-4 py-1.5 rounded-xl bg-amber-500/20 border-2 border-amber-400 text-sm font-black text-amber-200 shadow">
                      אדום (מעדכנת משמעות!)
                    </div>
                  </div>
                </div>

                {/* Rule 2: Depends on the model — what follows is ONE example */}
                <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-400/45 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-amber-300">חשוב לדעת! (נראה בהמשך איך זה נלמד באימון)</div>
                    <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                      <strong className="text-white">מה בדיוק קורה בכל קומה — זה תלוי במודל!</strong> לא תמיד "קומה 1" עושה דווקא תכונות צמודות. מיד נראה <strong className="text-amber-300">דוגמה אחת אפשרית</strong> כדי להרגיש איך ההבנה נבנית מקומה לקומה.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      soundEngine.playPop();
                      setSimpleLayer(2);
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs md:text-sm font-black shadow transition hover:scale-105 cursor-pointer"
                  >
                    <span>בואו נראה דוגמה: קומה 1!</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                ref={solStageRef}
                className="rounded-3xl bg-slate-950/90 border border-emerald-500/35 px-5 py-3 relative"
              >
                <svg
                  width={solCenters.width}
                  height={96}
                  viewBox={`0 0 ${solCenters.width} 96`}
                  className="w-full h-[96px] overflow-visible pointer-events-none -mx-5"
                >
                  <defs>
                    {curSimple.arcs.map((arc, i) => (
                      <marker
                        key={`sim-mk-${simpleLayer}-${i}`}
                        id={`sim-arrow-${simpleLayer}-${i}`}
                        viewBox="0 0 10 10"
                        refX="7.5"
                        refY="5"
                        markerWidth="5.5"
                        markerHeight="5.5"
                        orient="auto"
                        markerUnits="strokeWidth"
                      >
                        <path d="M 1 1.5 L 8.5 5 L 1 8.5 L 2.8 5 Z" fill={arc.color} />
                      </marker>
                    ))}
                  </defs>

                  {curSimple.arcs.length === 0 ? (
                    <text
                      x={solCenters.width / 2}
                      y="52"
                      textAnchor="middle"
                      fill="#64748b"
                      fontSize="13.5"
                      fontWeight="800"
                    >
                      (בכניסה כל מילה עומדת לבד — לחצו למטה כדי להבין איך עובדת קומה!)
                    </text>
                  ) : (
                    <>
                      {curSimple.arcs.map((arc, i) => {
                        const x1 = solCenters.xs[arc.from] ?? 400;
                        const x2 = solCenters.xs[arc.to] ?? 200;
                        const midX = (x1 + x2) / 2;
                        const arcH = arc.h ?? 48;
                        const yBase = 90;
                        return (
                          <g key={`p-${simpleLayer}-${i}`}>
                            <circle cx={x1} cy={yBase} r="4" fill={arc.color} />
                            <path
                              d={`M ${x1} ${yBase} Q ${midX} ${yBase - arcH} ${x2} ${yBase - 4}`}
                              fill="none"
                              stroke={arc.color}
                              strokeWidth="4"
                              strokeLinecap="round"
                              markerEnd={`url(#sim-arrow-${simpleLayer}-${i})`}
                            />
                          </g>
                        );
                      })}
                      {curSimple.arcs.map((arc, i) => {
                        const x1 = solCenters.xs[arc.from] ?? 400;
                        const x2 = solCenters.xs[arc.to] ?? 200;
                        const midX = (x1 + x2) / 2;
                        const lblY = arc.labelY ?? 22;
                        const estW = Math.max(110, arc.label.length * 7.2 + 22);
                        return (
                          <g key={`l-${simpleLayer}-${i}`}>
                            <rect
                              x={midX - estW / 2}
                              y={lblY - 13}
                              width={estW}
                              height={20}
                              rx={10}
                              fill="#020617"
                              fillOpacity={0.94}
                              stroke={arc.color}
                              strokeOpacity={0.65}
                            />
                            <text
                              x={midX}
                              y={lblY + 1}
                              textAnchor="middle"
                              fill={arc.color}
                              fontSize="12"
                              fontWeight="900"
                            >
                              {arc.label}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  )}
                </svg>

                <div className="grid grid-cols-5 gap-2.5 -mt-1">
                  {curSimple.cards.map((card, idx) => {
                    const isFinal = 'final' in card && card.final;
                    return (
                      <div
                        key={`${simpleLayer}-${card.word}`}
                        ref={(el) => {
                          solWordRefs.current[idx] = el;
                        }}
                        className={`p-3 rounded-2xl border-2 transition-all duration-300 flex flex-col justify-between gap-2 animate-slide-up ${
                          isFinal
                            ? 'bg-gradient-to-b from-amber-500/30 to-emerald-950/60 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.3)] scale-[1.03]'
                            : card.changed
                            ? 'bg-emerald-950/35 border-emerald-400/75 shadow-lg'
                            : 'bg-slate-900/90 border-slate-700'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-[10px] font-bold text-slate-400">טוקן:</div>
                          <div className="text-lg md:text-xl font-black text-white leading-tight">{card.word}</div>
                        </div>
                        <div
                          className={`text-xs font-bold leading-snug px-2 py-1.5 rounded-xl border text-right ${
                            isFinal
                              ? 'bg-amber-400/20 border-amber-300/60 text-amber-100'
                              : card.changed
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                              : 'bg-slate-950/80 border-slate-800 text-slate-300'
                          }`}
                        >
                          <span
                            className={`text-[10px] font-black ml-1 ${
                              isFinal ? 'text-amber-300' : card.changed ? 'text-emerald-300' : 'text-slate-400'
                            }`}
                          >
                            משמעות:
                          </span>
                          {card.understands}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Summary Bar (shown on entry + 3 example floors) */}
            {!curSimple.isRule && (
              <div className="px-4 py-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-3 text-right">
                <span className="text-xs md:text-sm font-bold text-emerald-100">{curSimple.summary}</span>
                <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-slate-950 border border-slate-700 text-cyan-300 shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>רוצים לראות איך זה קורה בפנים? לחצו "רוצים להעמיק?"</span>
                </span>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Bottom Beat Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pt-1 z-10">
        <button
          onClick={() => stepBackward()}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-30 text-slate-200 text-sm font-bold border border-slate-700 transition cursor-pointer shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <div className="text-center text-xs md:text-sm font-bold text-slate-300">
          {beat === 0 && 'הטריק: לארוז לתוך המשמעות של "אדום" את כל המשפט — כדי שהמילה הבאה תהיה מדויקת!'}
          {beat === 1 && 'בסוף בניין ההבנה, הטוקן האחרון ("אדום") כבר מחזיק את משמעות המשפט כולו!'}
        </div>

        {beat < 1 || simpleLayer < 4 ? (
          <button
            onClick={() => stepForward()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <span>
              {beat === 0
                ? 'בואו ניכנס לבניין ההבנה!'
                : simpleLayer === 0
                ? 'איך קומה עובדת?'
                : simpleLayer === 1
                ? 'בואו נראה דוגמה: קומה 1!'
                : simpleLayer === 2
                ? 'עלה לקומה 2 (דוגמה): מי עשה מה + "כדור"'
                : 'עלה לקומה 3 (דוגמה): הטוקן האחרון מבין הכול!'}
            </span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>שלב 4: מהטוקן האחרון ← למילה הבאה! ←</span>
          </button>
        )}
      </div>
    </div>
  );
};
