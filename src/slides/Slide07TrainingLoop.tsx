import React, { useState } from 'react';
import { BookOpen, Dices, Flame, RefreshCw, Ruler, Sparkles, TrendingDown, Wrench } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const GradientDescentLab: React.FC = () => {
  const [lr, setLr] = useState(0.35);
  const [x, setX] = useState(-2.6);
  const [history, setHistory] = useState<number[]>([-2.6]);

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
        איך המכונה יודעת לאיזה כיוון לסובב כל משקולת כדי להקטין את הטעות? באמצעות <strong>Gradient Descent ("ירידה במורד הגבעה")</strong>: מחשבים את שיפוע הטעות (<code className="text-cyan-300">∂Loss/∂w</code>) וצועדים צעד קטן למטה אל תחתית העמק!
      </p>

      <div className="p-4 rounded-2xl bg-slate-950/90 border border-violet-500/35 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <span className="text-xs font-bold text-slate-300 shrink-0">גודל הצעד (Learning Rate):</span>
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
              צעד אחד למטה במדרון!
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
          <circle cx={toSvgX(0)} cy={toSvgY(lossAt(0))} r="4" fill="#34d399" />
          <text x={toSvgX(0)} y={166} textAnchor="middle" fill="#34d399" fontSize="10">
            מינימום הטעות (המטרה!)
          </text>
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
            {lr > 2.7 ? 'צעד ענק מדי — קופץ מצד לצד!' : lr < 0.25 ? 'צעד קטן ובטוח' : 'גודל צעד מצוין!'}
          </span>
        </div>
      </div>
    </div>
  );
};

const TRAINING_MILESTONES = [
  {
    step: 0,
    guess: 'קזפף!',
    loss: 3.7,
    whatHappened: 'לפני אימון: האזורים והחצים אקראיים לגמרי (בדיוק כמו האורחים שלנו בשקף 1!).',
    fix: 'מתחילים ללמוד אותיות ומילים בעברית!',
  },
  {
    step: 60,
    guess: 'המלונה',
    loss: 1.6,
    whatHappened: 'למדה את אזור החיות! אבל החץ של "והיא" עוד התבלבל והצביע על הכלב.',
    fix: 'מכוונים את החץ של "והיא" לחפש נקבה ("החתולה")!',
  },
  {
    step: 250,
    guess: 'החצר',
    loss: 0.6,
    whatHappened: 'החץ כבר מצביע על החתולה! עכשיו רק מחדדים את המקום המדויק שלה.',
    fix: 'מחדדים את משקולות רשת הנוירונים בשלב 4!',
  },
  {
    step: 600,
    guess: 'העץ!',
    loss: 0.1,
    whatHappened: 'בינגו! המכונה בנתה לבד את האזורים, את החץ ל"החתולה", ואת הבחירה ב"העץ"!',
    fix: 'המודל מאומן ומוכן!',
  },
];

export const Slide07TrainingLoop: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(0);
  const cur = TRAINING_MILESTONES[stageIdx];

  const loopCards = [
    {
      num: '1',
      title: 'מסתירים מילה בטקסט',
      desc: 'לוקחים משפט אמיתי מספר ומסתירים למכונה את המילה האחרונה ("העץ").',
      icon: <BookOpen className="w-6 h-6 text-violet-300" />,
    },
    {
      num: '2',
      title: 'המכונה מנחשת',
      desc: 'מריצה את שלבים 1–4 על המשפט ומנחשת מה המילה המוסתרת.',
      icon: <Dices className="w-6 h-6 text-amber-300" />,
    },
    {
      num: '3',
      title: 'מודדים את הטעות',
      desc: 'משווים בין הניחוש למילה האמיתית ("העץ") ומחשבים את גודל הטעות (Loss).',
      icon: <Ruler className="w-6 h-6 text-rose-300" />,
    },
    {
      num: '4',
      title: 'מכוונים אזורים וחצים',
      desc: 'מזיזים טיפה את האזורים, החצים והמשקולות כדי שבפעם הבאה תתקרב ל"העץ"!',
      icon: <Wrench className="w-6 h-6 text-emerald-300" />,
    },
  ];

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-emerald-500/30 shadow-2xl px-6 md:px-10 py-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold">
            איך לומדים את כל זה? • התשובה לשאלה מסוף שקף 2!
          </span>
          <h2 className="text-2xl md:text-4xl font-black text-white mt-1.5">
            לומדים מטעויות: ככה המכונה בונה לבד את האזורים והחצים!
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך מתקנים את הטעות ושני שלבי האימון (Pre-Training ← Fine-Tuning)"
          subtitle="ירידה במדרון הטעות (Gradient Descent) ואיך בונים מומחה לתחום מסוים"
          tabs={[
            {
              id: 'gd',
              label: 'מעבדת ירידה במדרון (Gradient Descent)',
              content: <GradientDescentLab />,
            },
            {
              id: 'stages',
              label: 'אימון בסיס ← התמחות (Fine-Tuning)',
              content: (
                <div className="space-y-3">
                  {[
                    {
                      badge: 'שלב א׳ — אימון בסיס משותף (Pre-Training)',
                      color: 'border-violet-500/40 bg-violet-950/40',
                      text: 'קודם המכונה קוראת טקסטים יומיומיים רגילים כדי ללמוד איך בכלל נראית עברית, איפה יש רווחים ואיך בונים משפט.',
                    },
                    {
                      badge: 'שלב ב׳ — התמחות בעולם מיוחד (Fine-Tuning)',
                      color: 'border-cyan-500/40 bg-cyan-950/40',
                      text: 'אחרי שהמכונה יודעת עברית, נותנים לה לקרוא ספרים מעולם ספציפי (למשל מדע או אמנות!) — והיא מאמצת את אוצר המילים, הדוגמאות וצורת החשיבה של אותו עולם!',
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

      {/* 4-Step Visual Learning Loop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {loopCards.map((item) => (
          <div key={item.num} className="rounded-2xl bg-slate-950/85 border border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">{item.icon}</div>
              <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-black flex items-center justify-center">
                {item.num}
              </span>
            </div>
            <h3 className="font-extrabold text-base md:text-lg text-white">{item.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Interactive Story Training Simulator on OUR exact sentence! */}
      <div className="rounded-3xl bg-slate-950/90 border border-emerald-500/35 p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <TrendingDown className="w-4 h-4" />
              <span>סימולטור אימון — צעד #{cur.step}:</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 font-mono text-cyan-300">
              גודל הטעות (Loss): {cur.loss.toFixed(1)}
            </span>
            <span className="text-slate-400">המילה האמיתית בספר: <strong className="text-emerald-300">"העץ"</strong></span>
          </div>

          <div className="text-lg md:text-2xl font-black text-white">
            "החתולה רדפה אחרי הכלב והיא חזרה אל{' '}
            <span
              className={`px-3 py-0.5 rounded-xl border-2 ${
                stageIdx === 3
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-amber-500/20 border-amber-400 text-amber-200'
              }`}
            >
              {cur.guess}
            </span>
            "
          </div>

          <div className="text-xs md:text-sm text-slate-300">
            {cur.whatHappened} <strong className="text-cyan-300">{cur.fix}</strong>
          </div>
        </div>

        <button
          onClick={() => {
            soundEngine.playPop();
            setStageIdx((n) => (n >= TRAINING_MILESTONES.length - 1 ? 0 : n + 1));
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-sm shadow-lg cursor-pointer shrink-0 transition hover:scale-105"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{stageIdx >= TRAINING_MILESTONES.length - 1 ? 'התחל אימון מאפס' : 'אמן עוד צעדים!'}</span>
        </button>
      </div>

      {/* The Golden Rule (Sets up Slide 10 Reveal!) */}
      <div className="p-4 rounded-3xl bg-gradient-to-l from-amber-500/20 via-orange-500/15 to-rose-500/20 border border-amber-400/45 flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-amber-500/25 text-amber-300 shrink-0">
          <Flame className="w-6 h-6" />
        </div>
        <div>
          <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>כלל הזהב של בינה מלאכותית — והרמז האחרון לתעלומת האורחים שלנו!</span>
          </div>
          <p className="text-base md:text-xl font-black text-white mt-0.5">
            מכונה יודעת לדבר אך ורק על העולם שהיא קראה בזמן האימון! (בדקו את האורחים עכשיו לפני החשיפה!)
          </p>
        </div>
      </div>
    </div>
  );
};
