import React, { useState } from 'react';
import { Brain, Shuffle, Trophy, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

function relu(z: number) {
  return Math.max(0, z);
}

const INPUT_META = [
  { label: 'שמשי וחם', emoji: '☀️' },
  { label: 'יורד גשם', emoji: '🌧️' },
  { label: 'חברים זמינים', emoji: '👫' },
  { label: 'מלא באנרגיה', emoji: '⚡' },
  { label: 'בא לי להירגע', emoji: '🛋️' },
];

const OUTPUT_META = [
  { id: 'beach', label: 'ללכת לים', emoji: '🏖️', color: '#22d3ee' },
  { id: 'football', label: 'כדורגל בפארק', emoji: '⚽', color: '#34d399' },
  { id: 'cinema', label: 'סרט בקולנוע', emoji: '🎬', color: '#a78bfa' },
  { id: 'gaming', label: 'גיימינג בבית', emoji: '🎮', color: '#fbbf24' },
];

const SCENARIOS: Array<{ label: string; values: [number, number, number, number, number] }> = [
  { label: '🏖️ יום קיץ רגוע', values: [1, 0, 1, 0.15, 0.85] },
  { label: '⚽ מלא מרץ בחוץ', values: [1, 0, 1, 1, 0] },
  { label: '🎬 גשום עם חברים', values: [0, 1, 1, 0.15, 0.85] },
  { label: '🎮 גשום ורגוע לבד', values: [0, 1, 0, 0.1, 1] },
];

// Trained 5x5 Input->Hidden weights + biases
const TRAINED_WIH: number[][] = [
  [2.4, -2.5, 1.3, -0.9, 1.2],   // H0: Beach vibe
  [1.7, -2.3, 1.2, 2.8, -2.1],   // H1: Sport vibe
  [-1.4, 2.3, 2.5, -0.9, 1.1],   // H2: Cinema vibe
  [-1.2, 2.0, -2.3, -0.9, 2.5],  // H3: Gaming vibe
  [1.4, -2.0, 1.4, 0.8, -0.8],   // H4: Outdoors energy
];
const TRAINED_BH = [-1.2, -1.3, -1.3, -0.7, -0.5];

// Trained 4x5 Hidden->Output weights
const TRAINED_WHO: number[][] = [
  [3.6, -0.9, -1.2, -1.4, 1.1],  // Beach
  [-0.9, 3.8, -1.2, -1.4, 1.2],  // Football
  [-1.2, -1.1, 3.8, -0.8, -0.6], // Cinema
  [-1.4, -1.2, -0.9, 3.9, -1.1], // Gaming
];

// Scrambled untrained weights for teaching comparison
const SCRAMBLED_WIH: number[][] = [
  [-1.2, 0.9, -1.4, 0.7, -0.8],
  [0.6, 1.3, -0.9, -1.4, 1.1],
  [1.4, -1.1, -0.8, 1.2, -0.7],
  [0.9, -0.8, 1.5, 0.6, -1.3],
  [-0.7, 1.1, -0.6, -0.9, 1.2],
];
const SCRAMBLED_WHO: number[][] = [
  [-1.1, 1.4, 0.9, -0.8, 1.2],
  [1.3, -1.2, 1.1, 0.7, -0.9],
  [0.8, 1.1, -1.4, 1.2, -0.7],
  [-0.9, -0.7, 1.2, -1.3, 1.4],
];

const SingleNeuronBridgeLab: React.FC = () => {
  const [x1, setX1] = useState(0.9);
  const [w1, setW1] = useState(1.6);
  const [x2, setX2] = useState(0.7);
  const [w2, setW2] = useState(-1.0);
  const [bias, setBias] = useState(-0.2);
  const [actFn, setActFn] = useState<'relu' | 'sigmoid'>('sigmoid');

  const z = x1 * w1 + x2 * w2 + bias;
  const out = actFn === 'relu' ? relu(z) : sigmoid(z);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-1">
        <div className="text-xs font-extrabold text-cyan-300">💡 מה קורה בתוך עיגול (נוירון) אחד?</div>
        <p className="text-sm text-white">
          נוירון הוא כמו <strong>שופט בתחרות</strong>: כל קלט מקבל <strong>משקולת (כמה הקול שלו חשוב!)</strong>.
          משקולת חיובית = "בעד ✅", משקולת שלילית = "נגד ❌". בסוף השופט מסכם את הקולות ומחליט כמה חזק להידלק!
        </p>
      </div>

      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-violet-500/35 font-mono text-center text-cyan-300 text-sm" dir="ltr">
        score = (x₁·w₁ + x₂·w₂) + b = {z.toFixed(2)} &nbsp;→&nbsp; output = {actFn}(score) ={' '}
        <span className="text-emerald-300 font-black">{out.toFixed(2)}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-28">☀️ שמש x₁ = {x1.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x1} onChange={(e) => setX1(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300 w-28">חשיבות w₁ = {w1.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(parseFloat(e.target.value))} className="flex-1 accent-amber-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-28">🌧️ גשם x₂ = {x2.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x2} onChange={(e) => setX2(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300 w-28">חשיבות w₂ = {w2.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(parseFloat(e.target.value))} className="flex-1 accent-amber-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-violet-300 w-28">סף הדלקה b = {bias.toFixed(1)}</span>
            <input type="range" min={-1.5} max={1.5} step={0.1} value={bias} onChange={(e) => setBias(parseFloat(e.target.value))} className="flex-1 accent-violet-400" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActFn('sigmoid')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                actFn === 'sigmoid' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Sigmoid (0% עד 100%)
            </button>
            <button
              onClick={() => setActFn('relu')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                actFn === 'relu' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              ReLU (כבוי אם שלילי)
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong>אימון של בינה מלאכותית</strong> זה בסך הכול למצוא אוטומטית את המספרים המדויקים של כל ה-<strong>w</strong> (המשקולות) — במקום שאנחנו נכוון אותם ביד!
          </p>
        </div>
      </div>
    </div>
  );
};

export const Slide06NeuralNet: React.FC = () => {
  const [inputs, setInputs] = useState<[number, number, number, number, number]>(SCENARIOS[0].values);
  const [scrambled, setScrambled] = useState(false);

  const wIH = scrambled ? SCRAMBLED_WIH : TRAINED_WIH;
  const wHO = scrambled ? SCRAMBLED_WHO : TRAINED_WHO;

  // Forward pass: 5 inputs -> 5 hidden -> 4 outputs
  const hidden = wIH.map((row, hIdx) => {
    const sum = row.reduce((acc, w, i) => acc + w * inputs[i], 0) + (scrambled ? -0.3 : TRAINED_BH[hIdx]);
    return sigmoid(sum * 1.4);
  });

  const outLogits = wHO.map((row) =>
    row.reduce((acc, w, h) => acc + w * hidden[h], 0)
  );
  const maxL = Math.max(...outLogits);
  const exps = outLogits.map((l) => Math.exp((l - maxL) * 1.35));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => Math.round((e / sumExp) * 100));

  let winnerIdx = 0;
  probs.forEach((p, idx) => {
    if (p > probs[winnerIdx]) winnerIdx = idx;
  });
  const winner = OUTPUT_META[winnerIdx];

  const inY = [34, 84, 134, 184, 234];
  const hidY = [34, 84, 134, 184, 234];
  const outY = [46, 105, 164, 223];

  const toggleInput = (idx: number) => {
    soundEngine.playPop();
    const next = [...inputs] as [number, number, number, number, number];
    next[idx] = next[idx] > 0.5 ? 0 : 1;
    setInputs(next);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
            שלב 5 — משלבים רמזים להחלטה (רשת נוירונים)
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-0.5">
            איך מוח דיגיטלי מקבל החלטות? ⚡
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך עובד נוירון בודד ומה זה משקולות (Weights)?"
          subtitle="מהשופט בתחרות ועד למיליארדי חיבורים שפועלים במקביל על GPU"
          tabs={[
            {
              id: 'neuron',
              label: 'מעבדת נוירון בודד (השופט)',
              content: <SingleNeuronBridgeLab />,
            },
            {
              id: 'gpu',
              label: 'איך זה הופך ל-ChatGPT? (שכבות ו-GPU)',
              content: (
                <div className="space-y-4 text-sm text-slate-300">
                  <p>
                    ברשת שכאן על המסך יש <strong>5 קלטים, 5 נוירונים באמצע ו-4 החלטות</strong> (45 משקולות בסך הכול).
                    ב-ChatGPT וב-Gemini זה בדיוק אותו רעיון — רק שבמקום 5 נוירונים יש <strong>עשרות אלפי נוירונים בכל שכבה</strong>, ועשרות שכבות אחת אחרי השנייה!
                  </p>
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 font-mono text-center text-cyan-300" dir="ltr">
                    Y = Activation( X · W + b )
                  </div>
                  <p className="text-xs text-slate-400">
                    כרטיסי מסך (GPUs) יודעים לחשב מיליוני חיבורים כאלה באותו הרגע — וככה המודל עונה לכם תוך שנייה!
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Quick Scenario Presets + Shuffle Weights */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.label}
              onClick={() => {
                soundEngine.playPop();
                setInputs(sc.values);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-cyan-600/30 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-slate-100 transition cursor-pointer"
            >
              {sc.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            soundEngine.playPop();
            setScrambled((v) => !v);
          }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition cursor-pointer ${
            scrambled
              ? 'bg-rose-500/25 border-rose-400 text-rose-200'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-300'
          }`}
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>{scrambled ? 'החזר משקולות מאומנות ✅' : 'בלבל משקולות (לפני אימון!)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 5 Interactive Input Switches */}
        <div className="lg:col-span-4 glass-card-bright rounded-3xl p-4 space-y-2.5 border-cyan-500/30 flex flex-col justify-center">
          <div className="text-xs font-extrabold text-cyan-300 mb-1">
            הדליקו / שנו קלטים וראו איזו החלטה מנצחת:
          </div>
          {INPUT_META.map((m, idx) => {
            const active = inputs[idx] > 0.5;
            return (
              <div
                key={m.label}
                className={`p-2.5 rounded-2xl border transition ${
                  active
                    ? 'bg-cyan-500/15 border-cyan-400/50'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <button
                    onClick={() => toggleInput(idx)}
                    className="flex items-center gap-2 text-sm font-bold text-white cursor-pointer"
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                  <span className={`font-mono text-xs font-black ${active ? 'text-cyan-300' : 'text-slate-500'}`}>
                    {Math.round(inputs[idx] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={inputs[idx]}
                  onChange={(e) => {
                    const next = [...inputs] as [number, number, number, number, number];
                    next[idx] = parseFloat(e.target.value);
                    setInputs(next);
                  }}
                  className="w-full h-1.5 accent-cyan-400 cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        {/* Live Animated 5 -> 5 -> 4 SVG Network */}
        <div className="lg:col-span-8 glass-card-bright rounded-3xl p-4 border-violet-500/35 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-3">
            <span>5 קלטים (Inputs)</span>
            <span>שכבה נסתרת (5 נוירונים)</span>
            <span>4 החלטות אפשריות (Outputs)</span>
          </div>

          <svg viewBox="0 0 640 268" className="w-full h-60 md:h-64">
            {/* Input (x=545) -> Hidden (x=335) */}
            {inY.map((y1, i) =>
              hidY.map((y2, h) => {
                const w = wIH[h][i];
                const strength = inputs[i] * Math.abs(w);
                if (strength < 0.25) return null;
                return (
                  <g key={`ih-${i}-${h}`}>
                    <line
                      x1={545}
                      y1={y1}
                      x2={335}
                      y2={y2}
                      stroke={w >= 0 ? '#34d399' : '#fb7185'}
                      strokeWidth={Math.min(4.2, 0.9 + strength * 1.4)}
                      opacity={Math.min(0.85, 0.15 + strength * 0.32)}
                    />
                    {strength > 1.6 && w > 0 && (
                      <circle r="3" fill="#6ee7b7">
                        <animateMotion
                          dur={`${1.1 + ((i + h) % 3) * 0.35}s`}
                          repeatCount="indefinite"
                          path={`M 545 ${y1} L 335 ${y2}`}
                        />
                      </circle>
                    )}
                  </g>
                );
              })
            )}

            {/* Hidden (x=335) -> Output (x=135) */}
            {hidY.map((y1, h) =>
              outY.map((y2, o) => {
                const w = wHO[o][h];
                const strength = hidden[h] * Math.abs(w);
                if (strength < 0.3) return null;
                const isWinnerWire = o === winnerIdx && w > 0;
                return (
                  <g key={`ho-${h}-${o}`}>
                    <line
                      x1={335}
                      y1={y1}
                      x2={135}
                      y2={y2}
                      stroke={w >= 0 ? OUTPUT_META[o].color : '#fb7185'}
                      strokeWidth={isWinnerWire ? Math.min(5, 1.6 + strength * 1.3) : Math.min(3, 0.7 + strength * 0.9)}
                      opacity={isWinnerWire ? 0.9 : Math.min(0.45, strength * 0.22)}
                    />
                    {isWinnerWire && strength > 1.3 && (
                      <circle r="3.5" fill={OUTPUT_META[o].color}>
                        <animateMotion
                          dur="1.2s"
                          repeatCount="indefinite"
                          path={`M 335 ${y1} L 135 ${y2}`}
                        />
                      </circle>
                    )}
                  </g>
                );
              })
            )}

            {/* Input Nodes (Right) */}
            {inY.map((y, i) => (
              <g key={`in-${i}`} onClick={() => toggleInput(i)} className="cursor-pointer">
                <circle
                  cx={545}
                  cy={y}
                  r={18}
                  fill={`rgba(34, 211, 238, ${0.15 + inputs[i] * 0.75})`}
                  stroke="#22d3ee"
                  strokeWidth={inputs[i] > 0.5 ? 2.5 : 1.5}
                />
                <text x={545} y={y + 4} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">
                  {Math.round(inputs[i] * 100)}%
                </text>
                <text x={600} y={y + 4} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
                  {INPUT_META[i].label}
                </text>
              </g>
            ))}

            {/* Hidden Nodes (Middle) */}
            {hidY.map((y, h) => (
              <g key={`hid-${h}`}>
                <circle
                  cx={335}
                  cy={y}
                  r={17}
                  fill={`rgba(139, 92, 246, ${0.15 + hidden[h] * 0.8})`}
                  stroke="#a78bfa"
                  strokeWidth="2"
                />
                <text x={335} y={y + 4} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">
                  {hidden[h].toFixed(2)}
                </text>
              </g>
            ))}

            {/* 4 Output Nodes (Left) */}
            {OUTPUT_META.map((o, idx) => {
              const isWin = idx === winnerIdx;
              const y = outY[idx];
              return (
                <g key={o.id}>
                  {isWin && <circle cx={135} cy={y} r={28} fill={o.color} opacity={0.22} />}
                  <circle
                    cx={135}
                    cy={y}
                    r={isWin ? 22 : 17}
                    fill={o.color}
                    fillOpacity={0.15 + (probs[idx] / 100) * 0.8}
                    stroke={o.color}
                    strokeWidth={isWin ? 3 : 1.5}
                  />
                  <text x={135} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize={isWin ? '12' : '10'} fontWeight="900">
                    {probs[idx]}%
                  </text>
                  <text
                    x={58}
                    y={y + 4}
                    textAnchor="middle"
                    fill={isWin ? '#ffffff' : '#94a3b8'}
                    fontSize={isWin ? '12' : '10.5'}
                    fontWeight={isWin ? '900' : '600'}
                  >
                    {o.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Dynamic Winner Banner */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-950/85 border border-slate-800 text-sm">
            <div className="flex items-center gap-2 font-black text-white">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                {scrambled ? 'משקולות מבולבלות → ' : 'החלטת הרשת: '}
                <span style={{ color: winner.color }}>
                  {winner.emoji} {winner.label} ({probs[winnerIdx]}%)
                </span>
              </span>
            </div>
            <span className="text-xs text-slate-400 hidden sm:flex items-center gap-1">
              <Brain className="w-3.5 h-3.5 text-violet-400" />
              <span>ירוק = מחזק | אדום = בולם</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
