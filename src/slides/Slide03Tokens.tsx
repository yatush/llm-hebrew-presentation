import React, { useState } from 'react';
import { Hash, Scissors, Layers } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { tokenizeForVisualDemo } from '../ml/tokenizer';
import { soundEngine } from '../audio/soundEngine';

const PILL_COLORS = [
  'bg-violet-500/25 border-violet-400/50 text-violet-100',
  'bg-cyan-500/25 border-cyan-400/50 text-cyan-100',
  'bg-amber-500/25 border-amber-400/50 text-amber-100',
  'bg-emerald-500/25 border-emerald-400/50 text-emerald-100',
  'bg-pink-500/25 border-pink-400/50 text-pink-100',
  'bg-sky-500/25 border-sky-400/50 text-sky-100',
];

const BPE_STEPS = [
  {
    step: 0,
    title: 'התחלה: כל אות היא טוקן נפרד',
    tokens: ['ה', 'ק', 'ו', 'ס', 'ם', ' ', 'ו', 'ה', 'ק', 'ו', 'ס', 'מ', 'י', 'ם'],
    merge: 'אין מיזוג עדיין — 14 טוקנים',
  },
  {
    step: 1,
    title: 'צעד 1: הזוג הכי נפוץ הוא "ק + ו"',
    tokens: ['ה', 'קו', 'ס', 'ם', ' ', 'ו', 'ה', 'קו', 'ס', 'מ', 'י', 'ם'],
    merge: 'ממזגים (ק, ו) ← "קו" — ירדנו ל-12 טוקנים',
  },
  {
    step: 2,
    title: 'צעד 2: הזוג הבא הכי נפוץ הוא "קו + ס"',
    tokens: ['ה', 'קוס', 'ם', ' ', 'ו', 'ה', 'קוס', 'מ', 'י', 'ם'],
    merge: 'ממזגים (קו, ס) ← "קוס" — ירדנו ל-10 טוקנים',
  },
  {
    step: 3,
    title: 'צעד 3: "ה + קוס" ו-"י + ם"',
    tokens: ['ה', 'קוס', 'ם', ' ', 'וה', 'קוס', 'מ', 'ים'],
    merge: 'האלגוריתם גילה לבד שורשים, קידומות ("וה") וסיומות ("ים")!',
  },
];

const BPESimulator: React.FC = () => {
  const [step, setStep] = useState(0);
  const current = BPE_STEPS[step];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        <strong>BPE (Byte-Pair Encoding)</strong> הוא האלגוריתם שבונה את המילון של GPT ו-Gemini. במקום לשמור כל מילה אפשרית בשפה (מיליוני הטיות!), הוא מתחיל מאותיות בודדות וממזג שוב ושוב את זוגות התווים הכי נפוצים לתתי-מילים (Subwords):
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
              {t === ' ' ? '␣' : t}
            </span>
          ))}
        </div>

        <div className="text-xs font-semibold text-cyan-300 bg-cyan-950/50 border border-cyan-500/30 px-3.5 py-2 rounded-xl">
          ✨ {current.merge}
        </div>
      </div>
    </div>
  );
};

export const Slide03Tokens: React.FC = () => {
  const [text, setText] = useState('המחשב לא קורא אותיות, הוא מפרק משפטים לטוקנים ומספרים!');
  const [subwordMode, setSubwordMode] = useState(true);

  const tokens = tokenizeForVisualDemo(text, subwordMode);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-300">שלב 2 — תרגום למספרים</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            איך מחשב בכלל קורא מילים? (טוקנים) 🔢
          </h2>
        </div>

        <DeepDiveDrawer
          title="טוקניזציה עמוקה: BPE, עברית ו-Context Window"
          subtitle="איך הופכים כל שפה בעולם לרצף מספרים יעיל?"
          tabs={[
            {
              id: 'bpe',
              label: 'סימולטור BPE חי',
              content: <BPESimulator />,
            },
            {
              id: 'hebrew',
              label: 'האתגר המיוחד של עברית + Context Window',
              content: (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/30 space-y-2">
                      <h4 className="font-bold text-amber-300">למה עברית לוקחת יותר טוקנים מאנגלית?</h4>
                      <p className="text-sm text-slate-300">
                        באנגלית מילה נפוצה כמו <code className="text-white">computer</code> היא לרוב <strong>טוקן אחד</strong>.
                        בעברית יש קידומות מחוברות (<code className="text-cyan-300">וכשהמחשבים</code>) ופחות טקסט באינטרנט לעומת אנגלית, ולכן מילה אחת בעברית מתפרקת לעיתים ל-2 עד 4 טוקנים!
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-2">
                      <h4 className="font-bold text-cyan-300">מה זה Context Window (חלון הקשר)?</h4>
                      <p className="text-sm text-slate-300">
                        לכל מודל יש "שולחן עבודה" בגודל קבוע — למשל <strong>128,000</strong> או <strong>2,000,000 טוקנים</strong>.
                        זה המקסימום שהמודל יכול "לזכור" בבת אחת בשיחה (השאלה שלכם + התשובה שלו).
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 text-xs text-slate-300">
                    <strong>גודל מילון במודלים אמיתיים:</strong> ל-GPT-4 יש ~100,000 טוקנים במילון, ול-Gemini יש ~256,000 טוקנים (מה שעוזר לו לקרוא עברית הרבה יותר ביעילות!).
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      <p className="text-lg md:text-xl text-slate-300 max-w-4xl">
        מחשב מבין רק <strong className="text-cyan-300">מספרים</strong>. לכן לפני שהוא חושב, הוא חותך כל משפט לחתיכות קטנות שנקראות{' '}
        <strong className="text-violet-300">טוקנים (Tokens)</strong> ונותן לכל חתיכה מספר סידורי!
      </p>

      {/* Interactive Hebrew Tokenizer */}
      <div className="glass-card-bright rounded-3xl p-6 space-y-5 border-violet-500/35">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Scissors className="w-4 h-4 text-violet-300" />
            <span>כתבו את השם שלכם או כל משפט בעברית:</span>
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                setSubwordMode(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                !subwordMode ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              חיתוך לפי מילים
            </button>
            <button
              onClick={() => {
                soundEngine.playPop();
                setSubwordMode(true);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                subwordMode ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              תתי-מילים (כמו GPT / Gemini)
            </button>
          </div>
        </div>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full px-5 py-3.5 rounded-2xl bg-slate-950/90 border border-slate-700 focus:border-violet-400 focus:outline-none text-white text-xl font-bold"
          placeholder="הקלידו משפט בעברית..."
        />

        {/* Quick fun presets */}
        <div className="flex flex-wrap gap-2">
          {[
            'שלום כיתה ז׳! אנחנו לומדים איך בינה מלאכותית עובדת.',
            'וכשהילדים התלהבו מהניסוי הם מחאו כפיים!',
            'סופר-קליפרג׳ליסטיק-אקספיאלידושס',
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => {
                soundEngine.playPop();
                setText(preset);
              }}
              className="px-3 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Visual Token Pills + IDs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>ככה המודל רואה את המשפט ({tokens.length} טוקנים):</span>
            </span>
            <span className="font-mono text-cyan-300">תווים: {text.length} ← טוקנים: {tokens.length}</span>
          </div>

          <div className="flex flex-wrap gap-2.5 p-4 rounded-2xl bg-slate-950/85 border border-slate-800 min-h-[100px]">
            {tokens.map((tok, i) => (
              <div
                key={`${tok.text}-${i}`}
                className={`flex flex-col items-center px-3 py-1.5 rounded-xl border transition-transform hover:scale-105 ${
                  PILL_COLORS[tok.colorIndex % PILL_COLORS.length]
                }`}
              >
                <span className="font-bold text-base">{tok.text}</span>
                <span className="text-[10px] font-mono opacity-80 flex items-center gap-0.5 mt-0.5">
                  <Hash className="w-2.5 h-2.5" />
                  {tok.id}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
