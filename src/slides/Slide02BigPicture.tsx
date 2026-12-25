import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  HelpCircle,
  Home,
  PawPrint,
  RotateCcw,
  Sparkles,
  TreePine,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

/**
 * Slide 2 — Full-Screen Step-by-Step Story ("התמונה הגדולה").
 *
 * Uses a sentence where BOTH word order AND "הוא" dramatically change the story:
 *   Normal:   "הכלב רדף אחרי החתול והוא ברח אל [ ? ]" -> החתול בורח -> "העץ!"
 *   Reversed: "החתול רדף אחרי הכלב והוא ברח אל [ ? ]" -> הכלב בורח  -> "המלונה!"
 */

const BEATS = [
  { id: 'goal', pill: 'המטרה: המילה הבאה' },
  { id: 'numbers', pill: '1. תרגום למספרים' },
  { id: 'zones', pill: '2. אזור של רעיונות' },
  { id: 'story', pill: '3. מחברים לסיפור אחד' },
  { id: 'choose', pill: '4. בוחרים מילה' },
  { id: 'learn', pill: 'איך לומדים את זה?' },
] as const;

export const Slide02BigPicture: React.FC = () => {
  const [beat, setBeat] = useState(0);
  const [reversed, setReversed] = useState(false);
  const [activeZone, setActiveZone] = useState<'animals' | 'chase' | 'pointer'>('animals');

  // Intercept Space / ArrowLeft / ArrowRight so presenter clicker steps through beats naturally
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'PageDown') {
        if (beat < BEATS.length - 1) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat((b) => b + 1);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        if (beat > 0) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat((b) => b - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [beat]);

  const sentenceTokens = reversed
    ? [
        { word: 'החתול', num: '207' },
        { word: 'רדף', num: '519' },
        { word: 'אחרי', num: '88' },
        { word: 'הכלב', num: '204' },
        { word: 'והוא', num: '14' },
        { word: 'ברח', num: '610' },
        { word: 'אל', num: '31' },
      ]
    : [
        { word: 'הכלב', num: '204' },
        { word: 'רדף', num: '519' },
        { word: 'אחרי', num: '88' },
        { word: 'החתול', num: '207' },
        { word: 'והוא', num: '14' },
        { word: 'ברח', num: '610' },
        { word: 'אל', num: '31' },
      ];

  const flipOrder = () => {
    soundEngine.playPop();
    setReversed((r) => !r);
  };

  return (
    <div className="w-full h-full min-h-[530px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-indigo-500/30 shadow-2xl px-6 md:px-10 py-4 relative overflow-hidden">
      {/* Top Beat Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-1.5">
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
                    ? 'bg-gradient-to-l from-violet-500 to-cyan-500 text-white shadow-lg scale-105'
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

        {beat > 0 && (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat(0);
              setReversed(false);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>מהתחלה</span>
          </button>
        )}
      </div>

      {/* FULL-SCREEN STAGE — ONE FOCUSED IDEA AT A TIME */}
      <div className="flex-1 flex flex-col items-center justify-center py-2 z-10">
        {/* BEAT 0: THE GOAL */}
        {beat === 0 && (
          <div key="b0" className="w-full max-w-5xl text-center space-y-7 animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-sm font-extrabold">
              התמונה הגדולה • מה המטרה של בינה מלאכותית?
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 text-3xl md:text-5xl font-black text-white leading-snug">
              <span>הכלב</span>
              <span>רדף</span>
              <span>אחרי</span>
              <span>החתול</span>
              <span className="text-amber-300 underline decoration-amber-400/60 underline-offset-8">והוא</span>
              <span>ברח</span>
              <span>אל</span>
              <span className="inline-flex items-center justify-center w-20 h-16 rounded-2xl border-4 border-dashed border-amber-400 bg-amber-500/15 text-amber-300 animate-pulse">
                ?
              </span>
            </div>

            <p className="text-lg md:text-2xl text-slate-300 font-medium max-w-3xl mx-auto leading-relaxed">
              כל המטרה של בינה מלאכותית היא <strong className="text-white">למצוא את המילה הבאה</strong> — מילה אחת בכל פעם.
              <br />
              <span className="text-cyan-300 font-bold">בואו נפתח את המכונה ונראה את 4 השלבים שהיא עושה כדי לגלות מה המילה!</span>
            </p>
          </div>
        )}

        {/* BEAT 1: STEP 1 — TRANSLATE TO NUMBERS */}
        {beat === 1 && (
          <div key="b1" className="w-full max-w-5xl text-center space-y-6 animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 text-sm font-extrabold">
              שלב 1 מתוך 4 • תרגום למספרים
            </div>

            <div className="grid grid-cols-7 gap-2.5 md:gap-4 max-w-4xl mx-auto">
              {sentenceTokens.map((t, i) => (
                <div
                  key={`${t.word}-${i}`}
                  className="space-y-2.5 animate-slide-up"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <div className="py-3 px-2 rounded-2xl bg-slate-800/90 border border-slate-700 text-lg md:text-2xl font-black text-white">
                    {t.word}
                  </div>
                  <div className="text-xl text-violet-400 font-black">↓</div>
                  <div className="py-4 px-2 rounded-2xl bg-gradient-to-b from-violet-600/35 to-violet-950/75 border-2 border-violet-400 text-xl md:text-3xl font-mono font-black text-violet-200 shadow-lg">
                    {t.num}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-lg md:text-2xl text-slate-200 font-semibold max-w-3xl mx-auto">
              מחשב לא מבין אותיות ומילים — דבר ראשון הוא מתרגם כל חתיכת מילה <span className="text-violet-300 font-black">למספר</span>.
            </p>
          </div>
        )}

        {/* BEAT 2: STEP 2 — WHAT EACH NUMBER MEANS (MAP OF IDEA ZONES!) */}
        {beat === 2 && (
          <div key="b2" className="w-full max-w-5xl text-center space-y-4 animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-extrabold">
              שלב 2 מתוך 4 • מה כל מספר אומר? (אזורים של רעיונות)
            </div>

            {/* Visual Map Canvas with 3 Organic Idea Clouds / Regions */}
            <div
              className="relative w-full max-w-5xl mx-auto rounded-[2rem] bg-slate-950/85 border border-slate-800 px-5 py-5 overflow-hidden shadow-inner"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.14) 1px, transparent 0)',
                backgroundSize: '26px 26px',
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {/* Zone 1: Animals Cloud */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveZone('animals');
                  }}
                  className={`text-right p-5 rounded-[2.5rem] transition-all cursor-pointer flex flex-col justify-between ${
                    activeZone === 'animals'
                      ? 'bg-emerald-500/18 border-2 border-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.22)] scale-[1.02]'
                      : 'bg-emerald-950/30 border-2 border-dashed border-emerald-500/45 hover:border-emerald-400/75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold">
                      <PawPrint className="w-3.5 h-3.5" />
                      <span>אזור החיות והחצר</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3.5 py-2 rounded-2xl bg-emerald-500/30 border-2 border-emerald-300 text-white font-black text-lg shadow">
                        204 = הכלב
                      </span>
                      <span className="px-3.5 py-2 rounded-2xl bg-emerald-500/30 border-2 border-emerald-300 text-white font-black text-lg shadow">
                        207 = החתול
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-emerald-200/80">שכנים קרובים באותו אזור:</div>
                    <div className="flex flex-wrap gap-1.5 text-xs font-bold text-emerald-100/90">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">פרווה</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">זנב</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">עץ</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">מלונה</span>
                    </div>
                  </div>
                </button>

                {/* Zone 2: Chase & Motion Cloud */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveZone('chase');
                  }}
                  className={`text-right p-5 rounded-[2.5rem] transition-all cursor-pointer flex flex-col justify-between ${
                    activeZone === 'chase'
                      ? 'bg-amber-500/18 border-2 border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.22)] scale-[1.02]'
                      : 'bg-amber-950/30 border-2 border-dashed border-amber-500/45 hover:border-amber-400/75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-extrabold">
                      <Flame className="w-3.5 h-3.5" />
                      <span>אזור המרדף והבריחה</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3.5 py-2 rounded-2xl bg-amber-500/30 border-2 border-amber-300 text-white font-black text-lg shadow">
                        519 = רדף
                      </span>
                      <span className="px-3.5 py-2 rounded-2xl bg-amber-500/30 border-2 border-amber-300 text-white font-black text-lg shadow">
                        610 = ברח
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-amber-200/80">שכנים קרובים באותו אזור:</div>
                    <div className="flex flex-wrap gap-1.5 text-xs font-bold text-amber-100/90">
                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/30">ריצה</span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/30">בהלה</span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/30">מחבוא</span>
                    </div>
                  </div>
                </button>

                {/* Zone 3: Pointer Words ("והוא") Cloud */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveZone('pointer');
                  }}
                  className={`text-right p-5 rounded-[2.5rem] transition-all cursor-pointer flex flex-col justify-between ${
                    activeZone === 'pointer'
                      ? 'bg-cyan-500/18 border-2 border-cyan-400 shadow-[0_0_35px_rgba(34,211,238,0.22)] scale-[1.02]'
                      : 'bg-cyan-950/30 border-2 border-dashed border-cyan-500/45 hover:border-cyan-400/75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-extrabold">
                      <Compass className="w-3.5 h-3.5" />
                      <span>אזור מילות ההצבעה</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-cyan-500/30 border-2 border-cyan-300 text-white font-black text-lg shadow">
                        <span>14 = והוא</span>
                        <HelpCircle className="w-4 h-4 text-cyan-200" />
                      </span>
                      <span className="px-3 py-2 rounded-2xl bg-slate-800/90 border border-slate-600 text-slate-200 font-bold text-base">
                        88 = אחרי • 31 = אל
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 text-xs font-semibold text-cyan-200/90 leading-relaxed">
                    מילה כמו <strong>"והוא"</strong> מצביעה על מישהו — אבל לבד היא עדיין לא יודעת אם זה הכלב או החתול!
                  </div>
                </button>
              </div>
            </div>

            <p className="text-base md:text-xl text-slate-200 font-semibold max-w-4xl mx-auto">
              כל מספר שייך ל<span className="text-emerald-300 font-black">אזור של דברים קרובים</span> — ככה המחשב מבין את הרעיון שמאחורי המספר!
              <span className="text-amber-300 font-bold"> אבל עדיין חסר משהו: מי רודף אחרי מי?</span>
            </p>
          </div>
        )}

        {/* BEAT 3: STEP 3 — CONNECTING INTO ONE STORY (Multiple candidate stories + Word order + "הוא" arc) */}
        {beat === 3 && (
          <div key="b3" className="w-full max-w-5xl text-center space-y-3.5 animate-slide-up">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-sm font-extrabold">
                שלב 3 מתוך 4 • מחברים לסיפור אחד! (סדר המילים + למי שייך "הוא"?)
              </span>
              <button
                onClick={flipOrder}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs shadow-lg transition hover:scale-105 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>הפכו את סדר המילים במשפט!</span>
              </button>
            </div>

            {/* Single-Line Sentence with SVG Glowing Arc linking "והוא" -> "החתול"/"הכלב" */}
            <div className="relative px-5 pt-9 pb-4 rounded-3xl bg-slate-900/90 border border-slate-700 max-w-4xl mx-auto">
              {/* Curved SVG Connection Arc above the words */}
              <svg
                viewBox="0 0 600 52"
                className="w-full max-w-xl h-10 mx-auto -mb-2 overflow-visible pointer-events-none"
              >
                <defs>
                  <linearGradient id="pronounArc" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <path
                  d="M 245 46 Q 305 4 365 46"
                  fill="none"
                  stroke="url(#pronounArc)"
                  strokeWidth="4"
                  strokeDasharray="7 5"
                />
                <circle cx="245" cy="46" r="5" fill="#fbbf24" />
                <circle cx="365" cy="46" r="6" fill="#34d399" />
                <text
                  x="305"
                  y="15"
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="13"
                  fontWeight="800"
                >
                  למי "והוא" מתכוון? ל-{reversed ? 'הכלב!' : 'החתול!'}
                </text>
              </svg>

              <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 text-2xl md:text-3xl font-black text-white">
                <span className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200">
                  {reversed ? 'החתול' : 'הכלב'}
                </span>
                <span className="text-slate-200">רדף אחרי</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.28)]">
                  {reversed ? 'הכלב' : 'החתול'}
                </span>
                <span className="px-3.5 py-1.5 rounded-xl bg-amber-500/25 border-2 border-amber-400 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.25)]">
                  והוא ({reversed ? 'הכלב' : 'החתול'})
                </span>
                <span className="text-slate-200">ברח אל...</span>
              </div>
            </div>

            {/* 3 Competing Stories — showing WHY order & pronoun select THE true story */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 max-w-5xl mx-auto text-right">
              <div className="p-4 rounded-2xl bg-slate-900/65 border border-rose-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-400">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>סיפור אפשרי א׳ — נפסל!</span>
                </div>
                <div className="text-sm font-bold text-slate-200">
                  {reversed ? '"הכלב רודף אחרי החתול"' : '"החתול רודף אחרי הכלב"'}
                </div>
                <div className="text-xs text-slate-400 leading-relaxed">
                  אותם אזורים משלב 2 — אבל <strong className="text-slate-200">סדר המילים</strong> במשפט אומר בדיוק הפוך!
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/65 border border-rose-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-400">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>סיפור אפשרי ב׳ — נפסל!</span>
                </div>
                <div className="text-sm font-bold text-slate-200">
                  {reversed ? '"החתול רדף — ואז החתול ברח?"' : '"הכלב רדף — ואז הכלב ברח?"'}
                </div>
                <div className="text-xs text-slate-400 leading-relaxed">
                  לא הגיוני! הקשר של המילה <strong className="text-slate-200">"והוא"</strong> מצביע על מי שרודפים אחריו.
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/60 border-2 border-emerald-400 shadow-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>הסיפור הנכון שהמכונה הבינה!</span>
                </div>
                <div className="text-base font-black text-white leading-snug">
                  {reversed
                    ? 'החתול רודף ← והכלב ("הוא") בורח למקום מוגן!'
                    : 'הכלב רודף ← והחתול ("הוא") בורח למקום גבוה!'}
                </div>
                <div className="text-xs text-emerald-200/90">
                  סדר המילים + חיבור "והוא" פיצחו יחד את הסיפור!
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BEAT 4: STEP 4 — GIVEN THE PREVIOUS 3 STEPS, CHOOSE THE NEXT WORD! */}
        {beat === 4 && (
          <div key="b4" className="w-full max-w-4xl text-center space-y-4 animate-slide-up">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="px-4 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-sm font-extrabold">
                שלב 4 מתוך 4 • בהינתן שלושת הדברים הקודמים ← בוחרים מילה!
              </span>
              <button
                onClick={flipOrder}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 font-bold text-xs transition cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>נסו להפוך את סדר המילים!</span>
              </button>
            </div>

            {/* 3-Step Summary Feeding Into the Final Decision */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs md:text-sm font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/20 border border-violet-400/40 text-violet-200">
                <Check className="w-3.5 h-3.5 text-violet-300" />
                <span>1. המספרים נקראו</span>
              </span>
              <span className="text-slate-500">+</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>2. אזורי חיות ומרדף</span>
              </span>
              <span className="text-slate-500">+</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/25 border border-amber-400/60 text-amber-200">
                <Check className="w-3.5 h-3.5 text-amber-300" />
                <span>3. הסיפור: {reversed ? 'הכלב בורח מהחתול!' : 'החתול בורח מהכלב!'}</span>
              </span>
            </div>

            {/* Probability Bars */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-700 space-y-3 text-right shadow-2xl">
              {(reversed
                ? [
                    { word: 'המלונה', kind: 'home', pct: 69, win: true, why: 'המקום הבטוח של הכלב!' },
                    { word: 'החצר', kind: 'none', pct: 23, win: false, why: '' },
                    { word: 'העץ', kind: 'tree', pct: 7, win: false, why: 'כלב לא מטפס על עץ...' },
                    { word: 'גלידה', kind: 'none', pct: 1, win: false, why: 'לא קשור לאזורים' },
                  ]
                : [
                    { word: 'העץ', kind: 'tree', pct: 71, win: true, why: 'חתול בורח מכלב למקום גבוה!' },
                    { word: 'הגדר', kind: 'none', pct: 21, win: false, why: '' },
                    { word: 'המלונה', kind: 'home', pct: 7, win: false, why: 'זה הבית של הכלב...' },
                    { word: 'גלידה', kind: 'none', pct: 1, win: false, why: 'לא קשור לאזורים' },
                  ]
              ).map((item) => (
                <div key={item.word} className="flex items-center gap-3">
                  <div
                    className={`w-32 inline-flex items-center gap-2 text-lg md:text-2xl font-black ${
                      item.win ? 'text-emerald-300' : 'text-slate-300'
                    }`}
                  >
                    {item.kind === 'tree' && <TreePine className="w-5 h-5 text-emerald-400 shrink-0" />}
                    {item.kind === 'home' && <Home className="w-5 h-5 text-amber-400 shrink-0" />}
                    <span>{item.word}</span>
                  </div>
                  <div className="relative flex-1 h-9 rounded-2xl bg-slate-950 border border-slate-800 p-1 overflow-hidden flex items-center">
                    <div
                      className={`h-full rounded-xl transition-all duration-500 ${
                        item.win ? 'bg-gradient-to-l from-emerald-400 to-cyan-400 shadow-lg' : 'bg-slate-700'
                      }`}
                      style={{ width: `${Math.max(3, item.pct)}%` }}
                    />
                    {item.why && (
                      <span
                        className={`absolute left-3 text-xs font-extrabold ${
                          item.win ? 'text-emerald-200' : 'text-slate-500'
                        }`}
                      >
                        {item.why}
                      </span>
                    )}
                  </div>
                  <div
                    className={`w-14 text-left font-mono text-lg font-black ${
                      item.win ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {item.pct}%
                  </div>
                </div>
              ))}
            </div>

            <p className="text-base md:text-xl text-slate-200 font-semibold">
              אותם מספרים ואותם אזורים — אבל הסיפור בשלב 3 קובע את הבחירה בשלב 4:{' '}
              <span className="text-emerald-300 font-black">
                "{reversed ? 'החתול רדף אחרי הכלב והוא ברח אל המלונה!' : 'הכלב רדף אחרי החתול והוא ברח אל העץ!'}"
              </span>
            </p>
          </div>
        )}

        {/* BEAT 5: HOW DOES IT LEARN ALL THIS? -> Connects to Training & Mystery Guests */}
        {beat === 5 && (
          <div key="b5" className="w-full max-w-4xl text-center space-y-6 animate-slide-up">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2 rounded-full bg-slate-900 border border-slate-700 text-xs md:text-sm font-bold text-slate-200">
              <span className="text-violet-300">1. תרגום למספרים</span>
              <span className="text-slate-600">←</span>
              <span className="text-emerald-300">2. אזורי רעיונות</span>
              <span className="text-slate-600">←</span>
              <span className="text-amber-300">3. חיבור לסיפור</span>
              <span className="text-slate-600">←</span>
              <span className="text-cyan-300">4. בחירת המילה</span>
            </div>

            <h3 className="text-3xl md:text-5xl font-black text-amber-300 leading-tight">
              אבל מאיפה המכונה בכלל יודעת
              <br />
              שחתול מטפס על עץ וכלב גר במלונה?!
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto text-right">
              <div className="p-5 rounded-3xl bg-rose-950/40 border-2 border-rose-400/50 space-y-2">
                <div className="inline-flex items-center gap-2 text-lg font-black text-rose-200">
                  <Sparkles className="w-5 h-5 text-rose-300" />
                  <span>מכונה חדשה (לפני אימון):</span>
                </div>
                <div className="text-lg font-bold text-white">"הכלב רדף אחרי החתול והוא ברח אל קזפ..."</div>
                <div className="text-xs text-rose-200/80 leading-relaxed">
                  לא מכירה אזורים ולא מבינה סיפורים — <strong>בדיוק כמו שני האורחים המסתוריים שלנו עכשיו!</strong>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-emerald-950/40 border-2 border-emerald-400/50 space-y-2">
                <div className="inline-flex items-center gap-2 text-lg font-black text-emerald-200">
                  <BookOpen className="w-5 h-5 text-emerald-300" />
                  <span>אחרי קריאה של אלפי משפטים:</span>
                </div>
                <div className="text-lg font-bold text-white">היא בונה את האזורים ולומדת מהעולם שהיא קראה!</div>
                <div className="text-xs text-emerald-200/80 leading-relaxed">
                  בשקפים הבאים ניכנס לכל אחד מ-4 השלבים — ונראה את האורחים שלנו מחכימים ברקע!
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Story Navigation */}
      <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800/70 z-10">
        <button
          onClick={() => {
            if (beat > 0) {
              soundEngine.playPop();
              setBeat((b) => b - 1);
            }
          }}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-25 text-slate-200 text-sm font-bold border border-slate-700 transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <span className="text-xs font-mono text-slate-400">
          תמונה גדולה: {beat + 1} / {BEATS.length} (רווח או חץ שמאלה להמשך)
        </span>

        {beat < BEATS.length - 1 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat((b) => b + 1);
            }}
            className="inline-flex items-center gap-2 px-7 py-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-base shadow-xl shadow-amber-950/50 transition hover:scale-105 cursor-pointer"
          >
            <span>השלב הבא</span>
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-extrabold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>עכשיו נצלול לכל שלב! לחצו "הבא" למטה</span>
            <ArrowLeft className="w-4 h-4" />
          </div>
        )}
      </div>
    </div>
  );
};
