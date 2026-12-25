import React, { useState } from 'react';
import { Dices, Sparkles, Sliders } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface PromptExample {
  prompt: string;
  candidates: Array<{ word: string; logit: number; emoji: string }>;
}

const EXAMPLES: PromptExample[] = [
  {
    prompt: 'הלכתי לים ביום חם ואכלתי...',
    candidates: [
      { word: 'גלידה', logit: 4.2, emoji: '🍦' },
      { word: 'אבטיח', logit: 3.7, emoji: '🍉' },
      { word: 'ארטיק', logit: 3.0, emoji: '🍧' },
      { word: 'פיצה', logit: 2.1, emoji: '🍕' },
      { word: 'דרקון', logit: -0.5, emoji: '🐉' },
    ],
  },
  {
    prompt: 'הקבוצה הבקיעה שער בדקה ה-90 וכל האצטדיון...',
    candidates: [
      { word: 'קפץ', logit: 4.1, emoji: '🎉' },
      { word: 'צעק', logit: 3.8, emoji: '📢' },
      { word: 'חגג', logit: 3.4, emoji: '🏆' },
      { word: 'שתק', logit: 1.5, emoji: '🤫' },
      { word: 'נרדם', logit: -0.4, emoji: '😴' },
    ],
  },
  {
    prompt: 'פתחתי את הדלת החורקת ובתוך החדר חיכה לי...',
    candidates: [
      { word: 'חתול', logit: 3.8, emoji: '🐱' },
      { word: 'רובוט', logit: 3.5, emoji: '🤖' },
      { word: 'חבר', logit: 3.2, emoji: '👋' },
      { word: 'מפלצת', logit: 2.8, emoji: '👾' },
      { word: 'מקרר', logit: 0.4, emoji: '🧊' },
    ],
  },
];

function computeSoftmax(logits: number[], temperature: number): number[] {
  const scaled = logits.map((z) => z / temperature);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

const SoftmaxInteractiveLab: React.FC = () => {
  const [temp, setTemp] = useState(1.0);
  const base = EXAMPLES[0].candidates;
  const probs = computeSoftmax(
    base.map((c) => c.logit),
    temp
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        המודל לא מוציא אחוזים ישירות — הוא מוציא ציון גולמי לכל מילה במילון שנקרא <strong>Logit (z)</strong>.
        כדי להפוך אותם להסתברויות שסכומן 100%, מפעילים את פונקציית <strong>Softmax עם טמפרטורה (T)</strong>:
      </p>

      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-violet-500/30 font-mono text-center text-cyan-300 text-sm md:text-base" dir="ltr">
        P(word_i) = exp(z_i / T) / Σ_j exp(z_j / T)
      </div>

      {/* Temperature Slider */}
      <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-300" />
            <span>שחקו עם הטמפרטורה (T):</span>
          </span>
          <span className="font-mono font-black text-lg text-amber-300">T = {temp.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.2}
          max={2.2}
          step={0.05}
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="w-full accent-cyan-400 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-400">
          <span>🧊 T=0.2 (שמרני / דטרמיניסטי — תמיד בוחר את #1)</span>
          <span>🔥 T=2.2 (יצירתי / משוגע — אפילו "דרקון" מקבל סיכוי!)</span>
        </div>
      </div>

      {/* Live Softmax Bars */}
      <div className="space-y-2">
        {base.map((c, idx) => {
          const pct = Math.round(probs[idx] * 1000) / 10;
          return (
            <div key={c.word} className="flex items-center gap-3">
              <div className="w-24 text-sm font-bold text-white flex items-center gap-1.5">
                <span>{c.emoji}</span>
                <span>{c.word}</span>
              </div>
              <span className="w-16 text-xs font-mono text-slate-400" dir="ltr">
                z={c.logit.toFixed(1)}
              </span>
              <div className="flex-1 h-6 rounded-lg bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-lg bg-gradient-to-l from-violet-500 to-cyan-400 transition-all duration-200"
                  style={{ width: `${Math.max(1.5, pct)}%` }}
                />
              </div>
              <span className="w-14 text-left font-mono font-bold text-sm text-cyan-300">
                {pct.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-xs space-y-1">
          <div className="font-bold text-violet-300">Top-K Sampling</div>
          <p className="text-slate-300">חותכים את הרשימה ל-K המילים הכי סבירות בלבד (למשל 40 מילים מתוך 100,000) כדי למנוע בחירת שטויות.</p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-xs space-y-1">
          <div className="font-bold text-cyan-300">Top-P (Nucleus) Sampling</div>
          <p className="text-slate-300">לוקחים את קבוצת המילים הקטנה ביותר שסכום ההסתברויות שלהן מגיע ל-P (למשל 90%) — גמיש יותר מ-Top-K!</p>
        </div>
      </div>
    </div>
  );
};

export const Slide02NextWord: React.FC = () => {
  const [exIdx, setExIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const current = EXAMPLES[exIdx];
  const probs = computeSoftmax(
    current.candidates.map((c) => c.logit),
    1.0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">הרעיון הבסיסי #1</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            הסוד הגדול: משחק הניחוש הכי חכם בעולם 🎲
          </h2>
        </div>

        <DeepDiveDrawer
          title="Autoregression, Softmax וטמפרטורה (Temperature)"
          subtitle="איך מודל שפה הופך ציונים מתמטיים (Logits) לבחירת מילה אחת בכל צעד?"
          tabs={[
            {
              id: 'softmax',
              label: 'מעבדת Softmax וטמפרטורה',
              content: <SoftmaxInteractiveLab />,
            },
            {
              id: 'autoregression',
              label: 'איך נוצר משפט שלם? (Autoregression)',
              content: (
                <div className="space-y-4">
                  <p className="text-slate-200">
                    מודל שפה לא מתכנן פסקה שלמה מראש ואז מדפיס אותה. הוא פועל בלולאה <strong>אוטו-רגרסיבית (Autoregressive)</strong> — מילה אחת בכל פעם:
                  </p>
                  <div className="space-y-2.5 font-medium text-sm">
                    {[
                      { step: 1, input: 'הלכתי לים ואכלתי', pred: 'גלידה' },
                      { step: 2, input: 'הלכתי לים ואכלתי גלידה', pred: 'בטעם' },
                      { step: 3, input: 'הלכתי לים ואכלתי גלידה בטעם', pred: 'שוקולד' },
                      { step: 4, input: 'הלכתי לים ואכלתי גלידה בטעם שוקולד', pred: '.' },
                    ].map((row) => (
                      <div key={row.step} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                        <span className="w-7 h-7 rounded-full bg-violet-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {row.step}
                        </span>
                        <span className="text-slate-300">{row.input}</span>
                        <span className="text-cyan-400 font-bold">←</span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold">
                          {row.pred}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400">
                    בכל צעד המודל מקבל את כל הטקסט שנוצר עד עכשיו, מריץ את כל הרשת מחדש (בעזרת זיכרון מטמון שנקרא <strong>KV-Cache</strong> כדי לא לחשב שוב את העבר), ומגריל טוקן אחד נוסף — עד שהוא בוחר טוקן עצירה מיוחד (<code className="text-amber-300">&lt;EOS&gt;</code>).
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Main Intuition */}
      <p className="text-lg md:text-xl text-slate-300 max-w-4xl">
        איך ChatGPT כותב סיפור, קוד או תשובה למבחן? בתוך תוכו הוא עושה פעולה אחת פשוטה שוב ושוב:{' '}
        <span className="text-amber-300 font-extrabold">מנחש מה המילה הבאה הכי הגיונית!</span>
      </p>

      {/* Classroom Mini-Game */}
      <div className="glass-card-bright rounded-3xl p-6 md:p-8 space-y-6 border-cyan-500/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {EXAMPLES.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  soundEngine.playPop();
                  setExIdx(i);
                  setRevealed(false);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  exIdx === i
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                משפט #{i + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              soundEngine.playPop();
              setRevealed((v) => !v);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm shadow-lg cursor-pointer transition hover:scale-105"
          >
            <Dices className="w-4 h-4" />
            <span>{revealed ? 'הסתר ניחושים' : 'חשוף את הניחושים של המודל!'}</span>
          </button>
        </div>

        {/* Prompt Display */}
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-700/80 text-center">
          <div className="text-2xl md:text-4xl font-extrabold text-white tracking-wide">
            "{current.prompt}"
          </div>
        </div>

        {/* Probability Bars */}
        {revealed ? (
          <div className="space-y-3 animate-slide-up">
            {current.candidates.map((c, idx) => {
              const pct = Math.round(probs[idx] * 100);
              return (
                <div key={c.word} className="flex items-center gap-4">
                  <div className="w-28 md:w-32 flex items-center gap-2 font-bold text-lg text-white">
                    <span className="text-2xl">{c.emoji}</span>
                    <span>{c.word}</span>
                  </div>
                  <div className="flex-1 h-9 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden p-1">
                    <div
                      className={`h-full rounded-lg transition-all duration-700 flex items-center px-3 font-bold text-xs text-slate-950 ${
                        idx === 0
                          ? 'bg-gradient-to-l from-emerald-400 to-cyan-400'
                          : idx === 1
                          ? 'bg-gradient-to-l from-cyan-400 to-blue-400'
                          : idx === 4
                          ? 'bg-gradient-to-l from-rose-500 to-pink-500 text-white'
                          : 'bg-gradient-to-l from-violet-400 to-indigo-400'
                      }`}
                      style={{ width: `${Math.max(8, pct)}%` }}
                    >
                      {pct >= 12 ? `${pct}%` : ''}
                    </div>
                  </div>
                  <div className="w-14 text-left font-mono font-extrabold text-lg text-cyan-300">
                    {pct}%
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-slate-400 pt-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>המודל נותן לכל מילה בעולם אחוז סיכוי — ואז בוחר מילה אחת וממשיך לנחש את הבאה!</span>
            </p>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-base">
            🙋‍♂️ שאלו את הכיתה: איזו מילה הייתם מנחשים? ואז לחצו על <strong>"חשוף את הניחושים"</strong>!
          </div>
        )}
      </div>
    </div>
  );
};
