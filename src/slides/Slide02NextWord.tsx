import React, { useState } from 'react';
import { Dices, RotateCcw, Sliders, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface ChainStep {
  word: string;
  emoji: string;
  prob: number;
  next?: ChainStep[];
}

const CHAIN_TREE: ChainStep[] = [
  {
    word: 'גלידה',
    emoji: '🍦',
    prob: 48,
    next: [
      {
        word: 'בטעם',
        emoji: '😋',
        prob: 54,
        next: [
          { word: 'שוקולד', emoji: '🍫', prob: 49 },
          { word: 'וניל', emoji: '🍨', prob: 31 },
          { word: 'תות', emoji: '🍓', prob: 20 },
        ],
      },
      {
        word: 'קרה',
        emoji: '❄️',
        prob: 32,
        next: [
          { word: 'וטעימה', emoji: '✨', prob: 61 },
          { word: 'בגביע', emoji: '🧁', prob: 39 },
        ],
      },
      {
        word: 'ענקית',
        emoji: '🤩',
        prob: 14,
        next: [
          { word: 'שנמסה', emoji: '💧', prob: 55 },
          { word: 'עם', emoji: '➕', prob: 45 },
        ],
      },
    ],
  },
  {
    word: 'אבטיח',
    emoji: '🍉',
    prob: 31,
    next: [
      {
        word: 'מתוק',
        emoji: '🍯',
        prob: 58,
        next: [
          { word: 'וקר', emoji: '🧊', prob: 62 },
          { word: 'ואדום', emoji: '❤️', prob: 38 },
        ],
      },
      {
        word: 'עם',
        emoji: '🧀',
        prob: 42,
        next: [
          { word: 'גבינה', emoji: '🧀', prob: 74 },
          { word: 'חברים', emoji: '👫', prob: 26 },
        ],
      },
    ],
  },
  {
    word: 'פיצה',
    emoji: '🍕',
    prob: 16,
    next: [
      {
        word: 'חמה',
        emoji: '🔥',
        prob: 60,
        next: [
          { word: 'עם', emoji: '🫒', prob: 65 },
          { word: 'ומשולשת', emoji: '🔺', prob: 35 },
        ],
      },
      {
        word: 'ענקית',
        emoji: '🤩',
        prob: 40,
        next: [
          { word: 'לבד', emoji: '😎', prob: 50 },
          { word: 'עם', emoji: '👫', prob: 50 },
        ],
      },
    ],
  },
  {
    word: 'דרקון',
    emoji: '🐉',
    prob: 5,
    next: [
      {
        word: 'שירק',
        emoji: '🔥',
        prob: 70,
        next: [
          { word: 'אש', emoji: '🔥', prob: 80 },
          { word: 'בועות', emoji: '🫧', prob: 20 },
        ],
      },
      {
        word: 'כחול',
        emoji: '💙',
        prob: 30,
        next: [
          { word: 'מעופף', emoji: '🪽', prob: 100 },
        ],
      },
    ],
  },
];

const TEMP_CANDIDATES = [
  { word: 'גלידה', logit: 4.2, emoji: '🍦' },
  { word: 'אבטיח', logit: 3.7, emoji: '🍉' },
  { word: 'פיצה', logit: 2.8, emoji: '🍕' },
  { word: 'דרקון', logit: 0.4, emoji: '🐉' },
];

function computeSoftmax(logits: number[], temperature: number): number[] {
  const scaled = logits.map((z) => z / temperature);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

const TemperatureBridgeLab: React.FC = () => {
  const [temp, setTemp] = useState(1.0);
  const probs = computeSoftmax(
    TEMP_CANDIDATES.map((c) => c.logit),
    temp
  );

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-indigo-950/50 border border-indigo-400/30 space-y-1.5">
        <div className="text-xs font-extrabold text-indigo-300">🤔 השאלה הגדולה:</div>
        <p className="text-sm text-white font-semibold">
          למה אם שואלים את ChatGPT את אותה שאלה פעמיים — הוא עונה קצת אחרת בכל פעם?
        </p>
        <p className="text-xs text-slate-300">
          כי הוא לא תמיד בוחר את המילה #1! הוא <strong>מגריל</strong> לפי האחוזים — ויש לו "חוגת יצירתיות" שנקראת <strong>טמפרטורה (Temperature)</strong>!
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-300" />
            <span>סובבו את חוגת הטמפרטורה וראו מה קורה לסיכוי של "דרקון 🐉":</span>
          </span>
          <span className="font-mono font-black text-lg text-amber-300">T = {temp.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.2}
          max={2.4}
          step={0.05}
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="w-full accent-cyan-400 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-400">
          <span>🧊 זהיר ושמרני (כמעט תמיד "גלידה")</span>
          <span>🔥 פרוע ויצירתי (גם "דרקון" במשחק!)</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {TEMP_CANDIDATES.map((c, idx) => {
          const pct = Math.round(probs[idx] * 1000) / 10;
          return (
            <div key={c.word} className="flex items-center gap-3">
              <div className="w-24 text-sm font-bold text-white flex items-center gap-1.5">
                <span>{c.emoji}</span>
                <span>{c.word}</span>
              </div>
              <div className="flex-1 h-7 rounded-xl bg-slate-900 overflow-hidden p-0.5 border border-slate-800">
                <div
                  className={`h-full rounded-lg transition-all duration-200 ${
                    idx === 3
                      ? 'bg-gradient-to-l from-rose-500 to-orange-400'
                      : 'bg-gradient-to-l from-violet-500 to-cyan-400'
                  }`}
                  style={{ width: `${Math.max(2, pct)}%` }}
                />
              </div>
              <span className="w-14 text-left font-mono font-bold text-sm text-cyan-300">
                {pct.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>הנוסחה שהופכת ציונים לאחוזים נקראת <strong className="text-cyan-300">Softmax</strong>:</span>
        <code className="text-amber-300 font-mono" dir="ltr">P(i) = exp(score_i / T) / Σ exp(score_j / T)</code>
      </div>
    </div>
  );
};

export const Slide02NextWord: React.FC = () => {
  const [chosenPath, setChosenPath] = useState<ChainStep[]>([]);
  const [revealed, setRevealed] = useState(false);

  const currentOptions: ChainStep[] =
    chosenPath.length === 0 ? CHAIN_TREE : chosenPath[chosenPath.length - 1].next ?? [];

  const handlePick = (opt: ChainStep) => {
    soundEngine.playPop();
    setChosenPath((prev) => [...prev, opt]);
  };

  const reset = () => {
    soundEngine.playPop();
    setChosenPath([]);
    setRevealed(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">שלב 1 — הרעיון המרכזי</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            מציאת המילה הבאה: מילה אחת בכל פעם! 💬
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך המודל בוחר מילה? (טמפרטורה ו-Softmax)"
          subtitle="למה בינה מלאכותית יכולה להיות פעם מדויקת ופעם יצירתית בטירוף?"
          tabs={[
            {
              id: 'temp',
              label: 'מעבדת הטמפרטורה החיה',
              content: <TemperatureBridgeLab />,
            },
            {
              id: 'loop',
              label: 'למה מילה אחרי מילה? (Autoregression)',
              content: (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30">
                    <p className="text-sm text-white font-semibold">
                      מודל שפה לא "חושב" על תשובה שלמה בראש ואז מדפיס אותה — הוא תמיד מנחש רק <strong>טוקן אחד קדימה</strong>, מדביק אותו לסוף המשפט, ושואל את עצמו שוב: "אוקיי, ומה עכשיו?!"
                    </p>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    לשיטה הזו קוראים <strong>Autoregression</strong> (יצירה עצמית בשלבים). בגלל זה כשרואים את ChatGPT או Gemini עונים, המילים מופיעות אחת אחרי השנייה — הוא ממש ממציא את המילה הבאה בזמן אמת, עד שהוא מנחש סימן סיום מיוחד (<code className="text-amber-300">&lt;EOS&gt;</code>)!
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Interactive Sentence Builder */}
      <div className="glass-card-bright rounded-3xl p-6 md:p-8 space-y-6 border-cyan-500/35 shadow-2xl">
        {/* Live Growing Sentence */}
        <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-700/80 text-center space-y-3">
          <div className="text-xs font-bold text-slate-400">המשפט שהמודל בונה עכשיו — מילה אחרי מילה:</div>
          <div className="text-2xl md:text-4xl font-black text-white flex flex-wrap items-center justify-center gap-2.5">
            <span>הלכתי לים ביום חם ואכלתי</span>
            {chosenPath.map((step, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-2xl bg-gradient-to-l from-cyan-500/30 to-violet-500/30 border border-cyan-400/60 text-cyan-200 animate-slide-up"
              >
                <span>{step.word}</span>
              </span>
            ))}
            {currentOptions.length > 0 && (
              <span className="inline-block px-4 py-1 rounded-2xl border-2 border-dashed border-amber-400/70 text-amber-300 animate-pulse">
                ???
              </span>
            )}
          </div>
        </div>

        {/* Reveal or Interactive Next-Word Cards */}
        {!revealed ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-lg text-slate-300">
              🙋‍♂️ שאלו את הכיתה: איזו מילה הכי הגיונית עכשיו?
            </p>
            <button
              onClick={() => {
                soundEngine.playPop();
                setRevealed(true);
              }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-base shadow-xl cursor-pointer transition hover:scale-105"
            >
              <Dices className="w-5 h-5" />
              <span>חשוף את הניחושים של המודל!</span>
            </button>
          </div>
        ) : currentOptions.length > 0 ? (
          <div className="space-y-4 animate-slide-up">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-bold flex items-center gap-1.5 text-cyan-300">
                <Sparkles className="w-4 h-4" />
                <span>לחצו על אחת המילים כדי להוסיף אותה ולראות מה המודל ינחש אחר כך!</span>
              </span>
              {chosenPath.length > 0 && (
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>התחל מחדש</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {currentOptions.map((opt, idx) => (
                <button
                  key={opt.word}
                  onClick={() => handlePick(opt)}
                  className="group p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 transition-all hover:scale-[1.03] text-right space-y-2.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{opt.emoji}</span>
                    <span
                      className={`font-mono font-black text-lg ${
                        idx === 0 ? 'text-emerald-400' : idx === 3 ? 'text-rose-400' : 'text-cyan-300'
                      }`}
                    >
                      {opt.prob}%
                    </span>
                  </div>
                  <div className="text-xl font-black text-white">{opt.word}</div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        idx === 0
                          ? 'bg-emerald-400'
                          : idx === 3
                          ? 'bg-rose-500'
                          : 'bg-cyan-400'
                      }`}
                      style={{ width: `${Math.max(10, opt.prob)}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-5 text-center space-y-4 animate-slide-up">
            <div className="text-xl font-black text-emerald-300">
              🎉 הנה משפט שלם — שנבנה רק מניחוש של מילה אחת בכל פעם!
            </div>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>בנו משפט אחר!</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
