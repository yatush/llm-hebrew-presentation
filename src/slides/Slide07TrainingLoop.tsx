import React, { useState } from 'react';
import { RefreshCw, TrendingDown, Flame, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const GradientDescentLab: React.FC = () => {
  const [lr, setLr] = useState(0.35);
  const [x, setX] = useState(-2.6);
  const [history, setHistory] = useState<number[]>([-2.6]);

  // Convex parabola loss: L(w) = 0.35 * w^2 + 0.5
  const lossAt = (w: number) => 0.35 * w * w + 0.5;
  const gradAt = (w: number) => 0.7 * w;

  const stepOnce = () => {
    soundEngine.playPop();
    const next = x - lr * gradAt(x);
    const clamped = Math.max(-3.2, Math.min(3.2, next));
    setX(clamped);
    setHistory((h) => [...h.slice(-10), clamped]);
  };

  const reset = () => {
    setX(-2.6);
    setHistory([-2.6]);
  };

  // Map w in [-3.2, 3.2] to SVG x in [20, 380], L in [0, 4.5] to SVG y in [150, 15]
  const toSvgX = (w: number) => 200 + (w / 3.2) * 175;
  const toSvgY = (l: number) => 155 - (Math.min(4.2, l) / 4.2) * 135;

  const curvePath = Array.from({ length: 65 })
    .map((_, i) => {
      const w = -3.2 + (i / 64) * 6.4;
      return `${i === 0 ? 'M' : 'L'} ${toSvgX(w).toFixed(1)} ${toSvgY(lossAt(w)).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        איך המודל יודע לאיזה כיוון לתקן מיליארדי משקולות? באמצעות <strong>Backpropagation (כלל השרשרת בחדו"א)</strong> ו-<strong>Gradient Descent ("ירידה במדרון")</strong>:
        מחשבים את שיפוע הטעות (<code className="text-cyan-300">∂Loss/∂w</code>) וצועדים צעד קטן במורד הגבעה!
      </p>

      <div className="p-4 rounded-2xl bg-slate-950/90 border border-violet-500/35 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <span className="text-xs font-bold text-slate-300 shrink-0">קצב למידה (Learning Rate η):</span>
            <input
              type="range"
              min={0.1}
              max={3.1}
              step={0.05}
              value={lr}
              onChange={(e) => setLr(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400 cursor-pointer"
            />
            <span className="font-mono font-bold text-amber-300 text-sm w-12">{lr.toFixed(2)}</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={stepOnce}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
            >
              בצע צעד Gradient Descent!
            </button>
            <button
              onClick={reset}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
            >
              איפוס
            </button>
          </div>
        </div>

        <svg viewBox="0 0 400 170" className="w-full h-44">
          <path d={curvePath} fill="none" stroke="#38bdf8" strokeWidth="3" />
          {/* Minimum target */}
          <circle cx={toSvgX(0)} cy={toSvgY(lossAt(0))} r="4" fill="#34d399" />
          <text x={toSvgX(0)} y={166} textAnchor="middle" fill="#34d399" fontSize="10">
            מינימום הטעות (המטרה!)
          </text>
          {/* Trail */}
          {history.map((hw, i) => (
            <circle
              key={i}
              cx={toSvgX(hw)}
              cy={toSvgY(lossAt(hw))}
              r={i === history.length - 1 ? 7 : 3.5}
              fill={i === history.length - 1 ? '#fbbf24' : '#a78bfa'}
              opacity={i === history.length - 1 ? 1 : 0.45}
            />
          ))}
        </svg>

        <div className="flex items-center justify-between text-xs font-mono text-slate-300">
          <span>משקולת w = {x.toFixed(2)}</span>
          <span>טעות Loss = {lossAt(x).toFixed(3)}</span>
          <span className={lr > 2.7 ? 'text-rose-400 font-bold' : 'text-emerald-300'}>
            {lr > 2.7 ? '⚠️ קצב גדול מדי — קופץ מצד לצד!' : lr < 0.25 ? '🐢 קצב איטי ובטוח' : '✅ קצב אופטימלי!'}
          </span>
        </div>
      </div>
    </div>
  );
};

export const Slide07TrainingLoop: React.FC = () => {
  const [stepNum, setStepNum] = useState(0);
  const simulatedLosses = [6.4, 4.9, 3.6, 2.4, 1.5, 0.9];
  const simulatedGuesses = ['בננה 🍌', 'חלון 🪟', 'כלב 🐶', 'ספרים 📚', 'חברים 👫', 'הפתעה 🎁'];
  const currentLoss = simulatedLosses[Math.min(stepNum, simulatedLosses.length - 1)];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">שלב 7 — איך הופכים לחכמים?</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            ללמוד מטעויות: ככה המוח מתאמן ומשתפר! 🎯
          </h2>
        </div>

        <DeepDiveDrawer
          title="Cross-Entropy Loss, Gradient Descent ושלבי האימון"
          subtitle="איך מתקנים מיליארדי משקולות — ואיך הופכים 'משלים טקסט' לעוזר שיחה?"
          tabs={[
            {
              id: 'gd',
              label: 'מעבדת Gradient Descent',
              content: <GradientDescentLab />,
            },
            {
              id: 'stages',
              label: 'Pre-Training ← SFT ← RLHF',
              content: (
                <div className="space-y-3">
                  {[
                    {
                      badge: 'שלב 1 — Pre-Training (אימון בסיסי)',
                      color: 'border-violet-500/40 bg-violet-950/40',
                      text: 'המודל קורא טריליוני מילים מהאינטרנט וספרים ומתאמן רק על משימה אחת: לנחש את הטוקן הבא. כאן הוא רוכש שפה, היגיון וידע עולם.',
                    },
                    {
                      badge: 'שלב 2 — SFT (Supervised Fine-Tuning)',
                      color: 'border-cyan-500/40 bg-cyan-950/40',
                      text: 'מאמנים אותו על אלפי דוגמאות של שאלה ← תשובה איכותית, כדי שיידע לנהל שיחה ולא סתם להמשיך לכתוב מאמרים.',
                    },
                    {
                      badge: 'שלב 3 — RLHF / DPO (יישור להעדפות אדם)',
                      color: 'border-emerald-500/40 bg-emerald-950/40',
                      text: 'בני אדם מדרגים איזו תשובה טובה, בטוחה וכנה יותר — והמודל לומד להיות עוזר מועיל ואחראי.',
                    },
                  ].map((s) => (
                    <div key={s.badge} className={`p-4 rounded-2xl border ${s.color}`}>
                      <div className="font-extrabold text-white text-sm">{s.badge}</div>
                      <p className="text-xs md:text-sm text-slate-300 mt-1">{s.text}</p>
                    </div>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* 4-Step Visual Loop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { num: '1', icon: '📖', title: 'קורא טקסט', desc: 'לוקח משפט אמיתי ומסתיר את המילה האחרונה.' },
          { num: '2', icon: '🎲', title: 'מנחש מילה', desc: 'בהתחלה הניחושים שלו אקראיים ומצחיקים לגמרי!' },
          { num: '3', icon: '📏', title: 'מודד טעות (Loss)', desc: 'כמה רחוק הניחוש מהמילה האמיתית? (מספר הטעות).' },
          { num: '4', icon: '🔧', title: 'מתקן משקולות', desc: 'מכוון קצת את "חוגות" המוח כדי שבפעם הבאה יצליח יותר!' },
        ].map((item) => (
          <div key={item.num} className="glass-card-bright rounded-2xl p-4 space-y-2 border-slate-700/70">
            <div className="flex items-center justify-between">
              <span className="text-3xl">{item.icon}</span>
              <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center">
                {item.num}
              </span>
            </div>
            <h3 className="font-extrabold text-lg text-white">{item.title}</h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Interactive Mini Training Step */}
      <div className="glass-card-bright rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 border-emerald-500/35">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4" />
            <span>הדגמה מהירה — צעד אימון #{stepNum}:</span>
          </div>
          <div className="text-lg font-bold text-white">
            "ליום ההולדת הכינו לו מסיבת <span className="text-amber-300">{simulatedGuesses[Math.min(stepNum, 5)]}</span>"
          </div>
          <div className="text-xs font-mono text-slate-400">
            מדד הטעות (Loss): <strong className="text-cyan-300">{currentLoss.toFixed(1)}</strong>{' '}
            {stepNum >= 5 && <span className="text-emerald-400 font-sans font-bold">← בינגו! המודל למד!</span>}
          </div>
        </div>

        <button
          onClick={() => {
            soundEngine.playPop();
            setStepNum((n) => (n >= 5 ? 0 : n + 1));
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-l from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-sm shadow-lg cursor-pointer shrink-0 transition hover:scale-105"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{stepNum >= 5 ? 'התחל מהתחלה' : 'אמן עוד צעד!'}</span>
        </button>
      </div>

      {/* The Golden Rule (Sets up Slide 8!) */}
      <div className="p-5 rounded-3xl bg-gradient-to-l from-amber-500/20 via-orange-500/15 to-rose-500/20 border border-amber-400/45 flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-amber-500/25 text-amber-300 shrink-0">
          <Flame className="w-7 h-7" />
        </div>
        <div>
          <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>כלל הזהב של בינה מלאכותית (ורמז ענק לתעלומה שלנו!)</span>
          </div>
          <p className="text-lg md:text-2xl font-black text-white mt-0.5">
            מודל שפה יודע אך ורק את העולם שהוא קרא בזמן האימון!
          </p>
        </div>
      </div>
    </div>
  );
};
