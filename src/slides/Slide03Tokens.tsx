import React, { useState } from 'react';
import { Hash, Layers, Puzzle, Scissors, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { tokenizeForVisualDemo } from '../ml/tokenizer';
import { soundEngine } from '../audio/soundEngine';

const PILL_COLORS = [
  'bg-violet-500/25 border-violet-400/55 text-violet-100',
  'bg-cyan-500/25 border-cyan-400/55 text-cyan-100',
  'bg-amber-500/25 border-amber-400/55 text-amber-100',
  'bg-emerald-500/25 border-emerald-400/55 text-emerald-100',
  'bg-pink-500/25 border-pink-400/55 text-pink-100',
  'bg-sky-500/25 border-sky-400/55 text-sky-100',
];

const BPE_STEPS = [
  {
    step: 0,
    title: 'התחלה: כל אות היא יחידה נפרדת',
    tokens: ['ה', 'ח', 'ת', 'ו', 'ל', ' ', 'ו', 'ה', 'ח', 'ת', 'ו', 'ל', 'ו', 'ת'],
    merge: 'אין מיזוג עדיין — 14 חתיכות בודדות',
  },
  {
    step: 1,
    title: 'צעד 1: הזוג הכי נפוץ בטקסט הוא "ח + ת"',
    tokens: ['ה', 'חת', 'ו', 'ל', ' ', 'ו', 'ה', 'חת', 'ו', 'ל', 'ו', 'ת'],
    merge: 'ממזגים (ח, ת) ← "חת" — ירדנו ל-12 חתיכות',
  },
  {
    step: 2,
    title: 'צעד 2: ממזגים "חת + ו + ל" לבסיס המילה',
    tokens: ['ה', 'חתול', ' ', 'ו', 'ה', 'חתול', 'ו', 'ת'],
    merge: 'המחשב גילה לבד את הבסיס "חתול"!',
  },
  {
    step: 3,
    title: 'צעד 3: ממזגים קידומות ("וה") וסיומות ("ות")',
    tokens: ['ה', 'חתול', ' ', 'וה', 'חתול', 'ות'],
    merge: 'בלי ללמוד דקדוק — האלגוריתם גילה קידומות, שורשים וסיומות רבות!',
  },
];

const BPESimulator: React.FC = () => {
  const [step, setStep] = useState(0);
  const current = BPE_STEPS[step];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        <strong>BPE (Byte-Pair Encoding)</strong> הוא האלגוריתם שבונה את מילון המספרים של ChatGPT ו-Gemini. במקום לשמור כל מילה אפשרית בשפה (מיליוני הטיות!), הוא מתחיל מאותיות בודדות וממזג שוב ושוב את הזוגות הכי נפוצים לחתיכות חכמות (Subwords):
      </p>

      <div className="p-5 rounded-2xl bg-slate-950/90 border border-violet-500/35 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="font-bold text-violet-300">{current.title}</span>
          <div className="flex gap-2">
            {BPE_STEPS.map((s) => (
              <button
                key={s.step}
                onClick={() => {
                  soundEngine.playPop();
                  setStep(s.step);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  step === s.step ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                צעד {s.step}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 py-2">
          {current.tokens.map((t, i) => (
            <span
              key={i}
              className={`px-3 py-1.5 rounded-xl font-bold text-lg border ${
                t === ' '
                  ? 'bg-slate-800/50 border-slate-700 text-slate-500'
                  : PILL_COLORS[i % PILL_COLORS.length]
              }`}
            >
              {t === ' ' ? 'רווח' : t}
            </span>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 bg-cyan-950/50 border border-cyan-500/30 px-3.5 py-2 rounded-xl">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>{current.merge}</span>
        </div>
      </div>
    </div>
  );
};

const PRESETS = [
  {
    label: 'המשפט שלנו משקף 2',
    text: 'החתולה רדפה אחרי הכלב והוא חזר אל המלונה',
  },
  {
    label: 'עברית עם תוספות',
    text: 'וכשהחתולות קפצו מהגגות הן נחתו בשלום',
  },
  {
    label: 'מילה ארוכה ומומצאת',
    text: 'והסופרקליפרג׳ליסטיקים קפצו בחצר',
  },
];

export const Slide03Tokens: React.FC = () => {
  const [text, setText] = useState(PRESETS[0].text);
  // Start on whole words so kids immediately recognize 208, 520, 88, 204, 14, 612, 31, 418 from Slide 2,
  // then click "חתיכות חכמות" for the big AHA moment!
  const [subwordMode, setSubwordMode] = useState(false);

  const tokens = tokenizeForVisualDemo(text, subwordMode);

  return (
    <div className="w-full rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-violet-500/30 shadow-2xl px-6 md:px-10 py-4 space-y-3">
      {/* Top Header + Deep Dive */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 text-xs font-extrabold">
            חלק א׳: המחשב מבין רק מספרים • שלב 1 — תרגום למספרים
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
            איך מחשב קורא מילים? חותך לחתיכות ומתרגם למספרים!
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך המחשב בונה את מילון החתיכות? (BPE וחלון הקשר)"
          subtitle="למה לא לתת מספר לכל אות בודדת או לכל מילה שלמה?"
          tabs={[
            {
              id: 'bpe',
              label: 'סימולטור בניית חתיכות (BPE)',
              content: <BPESimulator />,
            },
            {
              id: 'hebrew',
              label: 'האתגר המיוחד של עברית + חלון הקשר',
              content: (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/30 space-y-2">
                      <h4 className="font-bold text-amber-300">למה עברית מתפרקת ליותר חתיכות מאנגלית?</h4>
                      <p className="text-sm text-slate-300">
                        באנגלית מילה נפוצה כמו <code className="text-white">cat</code> היא חתיכה אחת. בעברית מדביקים למילה קידומות וסיומות (<code className="text-cyan-300">וכשהחתולות</code>), ולכן מילה אחת בעברית מתפרקת לרוב ל-2 עד 4 חתיכות!
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-2">
                      <h4 className="font-bold text-cyan-300">מה זה חלון הקשר (Context Window)?</h4>
                      <p className="text-sm text-slate-300">
                        לכל מודל יש "שולחן עבודה" בגודל קבוע — למשל <strong>128,000</strong> או <strong>1,000,000 חתיכות (טוקנים)</strong>. זה המקסימום שהמכונה יכולה לראות בבת אחת בשיחה.
                      </p>
                    </div>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Mode Toggle + Sentence Input */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400">נסו משפט מוכן או הקלידו בעצמכם:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  soundEngine.playPop();
                  setText(p.text);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  text === p.text
                    ? 'bg-violet-600/35 border-violet-400 text-white'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Big Clear Split-Mode Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-700">
            <button
              onClick={() => {
                soundEngine.playPop();
                setSubwordMode(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                !subwordMode ? 'bg-violet-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              1. לפי מילים שלמות
            </button>
            <button
              onClick={() => {
                soundEngine.playPop();
                setSubwordMode(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                subwordMode
                  ? 'bg-gradient-to-l from-amber-400 to-cyan-400 text-slate-950 shadow-lg'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>2. חתיכות חכמות (כמו ב-AI אמיתי!)</span>
            </button>
          </div>
        </div>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full px-4 py-2.5 rounded-2xl bg-slate-950/90 border border-slate-700 focus:border-violet-400 focus:outline-none text-white text-lg md:text-xl font-black"
          placeholder="כתבו את השם שלכם או כל משפט בעברית..."
        />
      </div>

      {/* Big Visual Translation Stage: Pieces -> Numbers */}
      <div className="flex flex-col justify-center rounded-3xl bg-slate-950/85 border border-slate-800 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-bold text-slate-300">
            <Layers className="w-4 h-4 text-violet-400" />
            <span>ככה המכונה רואה את המשפט עכשיו ({tokens.length} חתיכות ממוספרות):</span>
          </span>
          <span className="font-mono text-cyan-300">
            אותיות: {text.length} ← חתיכות: {tokens.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 py-1">
          {tokens.map((tok, i) => {
            const compact = tokens.length > 9;
            return (
              <div
                key={`${tok.text}-${i}`}
                className="flex flex-col items-center gap-1 animate-slide-up"
                style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
              >
                <div
                  className={`${
                    compact ? 'px-2.5 py-1 text-base md:text-lg' : 'px-3.5 py-1.5 text-lg md:text-2xl'
                  } rounded-xl border-2 font-black transition-transform hover:scale-105 ${
                    tok.isSuffix
                      ? 'bg-pink-500/25 border-pink-400 text-pink-100'
                      : tok.isPrefix
                      ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                      : PILL_COLORS[tok.colorIndex % PILL_COLORS.length]
                  }`}
                >
                  {tok.text}
                </div>
                <span className="text-violet-400 text-[11px] leading-none font-black">↓</span>
                <div
                  className={`${
                    compact ? 'px-2 py-0.5 text-xs md:text-sm' : 'px-2.5 py-1 text-sm md:text-base'
                  } rounded-lg bg-slate-900 border border-violet-400/50 font-mono font-black text-violet-200 flex items-center gap-0.5 shadow`}
                >
                  <Hash className="w-2.5 h-2.5 text-violet-400" />
                  <span>{tok.id}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Discovery Callout connecting directly to Step 2 & Step 3 */}
      <div
        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
          subwordMode
            ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-100'
            : 'bg-amber-950/40 border-amber-400/40 text-amber-100'
        }`}
      >
        <div className="flex items-center gap-3 text-sm md:text-base font-semibold">
          <Puzzle className={`w-5 h-5 shrink-0 ${subwordMode ? 'text-emerald-300' : 'text-amber-300'}`} />
          {subwordMode ? (
            <span>
              ראיתם את הטריק?! <strong className="text-white">"החתולה"</strong> התפרקה ל-
              <strong className="text-amber-200">ה־ (#12)</strong> +{' '}
              <strong className="text-cyan-200">חתול (#207)</strong> +{' '}
              <strong className="text-pink-200">־ה (#19, סיומת נקבה!)</strong> — ככה המכונה מזהה מיד גם חתול וגם נקבה! לחתיכות האלה קוראים <strong className="text-white">טוקנים</strong>.
            </span>
          ) : (
            <span>
              אלה בדיוק המספרים שראינו בשקף 2! אבל מה אם תכתבו מילה חדשה שהמחשב לא מכיר? לחצו למעלה על{' '}
              <strong className="text-amber-300">"2. חתיכות חכמות"</strong> ותראו איך המכונה פותרת את זה!
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
