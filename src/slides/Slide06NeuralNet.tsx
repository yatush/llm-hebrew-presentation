import React, { useState } from 'react';
import { Brain, Check, CheckCircle2, Home, Shuffle, Sparkles, TreePine, Trophy, Utensils, Sofa } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

function relu(z: number) {
  return Math.max(0, z);
}

const INPUT_META = [
  { label: 'החץ מצביע על: החתולה', short: 'החתולה' },
  { label: 'החץ מצביע על: הכלב', short: 'הכלב' },
  { label: 'הסיפור: חוזרים למקום שלהם', short: 'חזרה למקום' },
  { label: 'הסיפור: רעבים ומחפשים אוכל', short: 'רעב ואוכל' },
  { label: 'האזור: בחוץ בחצר (לא בסלון)', short: 'בחוץ בחצר' },
];

const OUTPUT_META = [
  { id: 'tree', label: 'העץ', color: '#34d399' },
  { id: 'kennel', label: 'המלונה', color: '#fbbf24' },
  { id: 'bowl', label: 'הקערה', color: '#22d3ee' },
  { id: 'sofa', label: 'הספה', color: '#c084fc' },
];

const SCENARIOS: Array<{
  label: string;
  sentence: string;
  values: [number, number, number, number, number];
}> = [
  {
    label: '1. החתולה חזרה בחצר ("והיא חזרה אל...")',
    sentence: 'החתולה רדפה אחרי הכלב והיא חזרה אל',
    values: [1, 0, 1, 0, 1],
  },
  {
    label: '2. הכלב חזר בחצר ("והוא חזר אל...")',
    sentence: 'החתולה רדפה אחרי הכלב והוא חזר אל',
    values: [0, 1, 1, 0, 1],
  },
  {
    label: '3. הכלב רעב ומחפש אוכל',
    sentence: 'הכלב הריח אוכל טעים במטבח ורץ אל',
    values: [0, 1, 0, 1, 0],
  },
  {
    label: '4. החתולה נחה בתוך הבית',
    sentence: 'בערב בתוך הסלון החתולה קפצה לנוח על',
    values: [1, 0, 1, 0, 0],
  },
];

// Trained 5x5 Input->Hidden weights + biases mapping Story Clues -> 4 Next-Word Decisions!
const TRAINED_WIH: number[][] = [
  [2.4, -2.4, 1.6, -2.0, 2.8],  // H0: Cat climbing outdoors -> העץ
  [-2.4, 2.4, 1.6, -2.0, 2.6],  // H1: Dog home outdoors -> המלונה
  [0.8, 1.2, -2.2, 3.4, -0.8],  // H2: Hungry & food -> הקערה
  [1.8, 1.0, 1.8, -2.0, -3.0],  // H3: Cozy indoors rest -> הספה
  [0.9, 0.9, 0.6, -0.8, 2.2],   // H4: Outdoor yard context
];
const TRAINED_BH = [-4.5, -4.3, -2.0, -1.3, -2.0];

// Trained 4x5 Hidden->Output weights
const TRAINED_WHO: number[][] = [
  [3.8, -1.5, -1.6, -1.2, 0.9],  // העץ
  [-1.5, 3.8, -1.6, -1.4, 0.9],  // המלונה
  [-1.4, -1.4, 4.0, -1.2, -0.6], // הקערה
  [-1.1, -1.3, -1.5, 3.9, -1.0], // הספה
];

// Scrambled untrained weights (before learning!)
const SCRAMBLED_WIH: number[][] = [
  [-1.3, 1.1, -1.4, 0.8, -0.9],
  [0.7, -1.5, 0.9, 1.3, -1.1],
  [1.4, -1.1, 1.2, -1.5, 0.8],
  [-0.9, 1.2, -1.3, 0.9, 1.4],
  [-1.1, 0.8, -0.9, 1.1, -1.2],
];
const SCRAMBLED_WHO: number[][] = [
  [-1.2, 1.5, 0.9, -0.8, 1.1],
  [1.4, -1.3, 1.1, 0.8, -0.9],
  [0.9, 1.2, -1.5, 1.3, -0.7],
  [-1.0, -0.8, 1.3, -1.4, 1.4],
];

const SingleNeuronBridgeLab: React.FC = () => {
  const [x1, setX1] = useState(1.0);
  const [w1, setW1] = useState(1.8);
  const [x2, setX2] = useState(1.0);
  const [w2, setW2] = useState(-1.4);
  const [bias, setBias] = useState(-0.2);
  const [actFn, setActFn] = useState<'relu' | 'sigmoid'>('sigmoid');

  const z = x1 * w1 + x2 * w2 + bias;
  const out = actFn === 'relu' ? relu(z) : sigmoid(z);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 space-y-1">
        <div className="text-xs font-extrabold text-cyan-300">מה קורה בתוך עיגול (נוירון) אחד?</div>
        <p className="text-sm text-white">
          כל עיגול הוא כמו <strong>שופט קטן</strong> שבודק את הרמזים משלבים 2 ו-3: לכל רמז יש <strong>משקולת (כמה הוא תומך או מתנגד)</strong>. משקולת ירוקה = מחזקת, משקולת אדומה = בולמת!
        </p>
      </div>

      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-violet-500/35 font-mono text-center text-cyan-300 text-sm" dir="ltr">
        score = (x₁·w₁ + x₂·w₂) + b = {z.toFixed(2)} &nbsp;→&nbsp; output = {actFn}(score) ={' '}
        <span className="text-emerald-300 font-black">{out.toFixed(2)}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-32">רמז "חתולה" x₁ = {x1.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x1} onChange={(e) => setX1(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-emerald-300 w-32">משקולת w₁ = {w1.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(parseFloat(e.target.value))} className="flex-1 accent-emerald-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-32">רמז "בסלון" x₂ = {x2.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x2} onChange={(e) => setX2(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-rose-300 w-32">משקולת w₂ = {w2.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(parseFloat(e.target.value))} className="flex-1 accent-rose-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-violet-300 w-32">סף הדלקה b = {bias.toFixed(1)}</span>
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
            <strong>בזמן האימון</strong> המחשב לא מכוון את המספרים האלה ביד — הוא מכוונן אוטומטית מיליוני משקולות (<code className="text-amber-300">w</code>) עד שהמילה הנכונה מנצחת!
          </p>
        </div>
      </div>
    </div>
  );
};

const OutputIcon: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'tree') return <TreePine className="w-4 h-4 text-emerald-300" />;
  if (id === 'kennel') return <Home className="w-4 h-4 text-amber-300" />;
  if (id === 'bowl') return <Utensils className="w-4 h-4 text-cyan-300" />;
  return <Sofa className="w-4 h-4 text-violet-300" />;
};

export const Slide06NeuralNet: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [inputs, setInputs] = useState<[number, number, number, number, number]>(SCENARIOS[0].values);
  const [scrambled, setScrambled] = useState(false);

  const wIH = scrambled ? SCRAMBLED_WIH : TRAINED_WIH;
  const wHO = scrambled ? SCRAMBLED_WHO : TRAINED_WHO;

  // Forward pass: 5 story clues -> 5 hidden neurons -> 4 candidate next words
  const hidden = wIH.map((row, hIdx) => {
    const sum = row.reduce((acc, w, i) => acc + w * inputs[i], 0) + (scrambled ? -0.3 : TRAINED_BH[hIdx]);
    return sigmoid(sum * 1.4);
  });

  const outLogits = wHO.map((row) => row.reduce((acc, w, h) => acc + w * hidden[h], 0));
  const maxL = Math.max(...outLogits);
  const exps = outLogits.map((l) => Math.exp((l - maxL) * 0.42));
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
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-cyan-500/30 shadow-2xl px-6 md:px-10 py-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold">
            שלב 4 מתוך 4 (חלק א׳) • בהינתן 3 השלבים הקודמים ← מחשבים ציונים!
          </span>
          <h2 className="text-xl md:text-3xl font-black text-white mt-1">
            חדר השופטים: איך רשת נוירונים משקללת את הרמזים מהסיפור?
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך עובד נוירון בודד ומה זה משקולות (Weights)?"
          subtitle="מהשופט הבודד ועד למיליארדי חיבורים שפועלים במקביל"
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
                    ברשת שעל המסך יש <strong>5 רמזים שנאספו מהמשפט, 5 נוירונים באמצע ו-4 מילים מועמדות</strong> (45 משקולות). ב-ChatGPT וב-Gemini זה בדיוק אותו רעיון — רק שבמקום 4 מילים מועמדות, הרשת מחשבת ציון לכל <strong>100,000+ החתיכות במילון</strong> בבת אחת!
                  </p>
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 font-mono text-center text-cyan-300" dir="ltr">
                    Scores = W_out · Activation( W_in · Clues + b )
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* 4 Story Scenarios + Scramble Untrained Weights Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((sc, idx) => (
            <button
              key={sc.label}
              onClick={() => {
                soundEngine.playPop();
                setScenarioIdx(idx);
                setInputs(sc.values);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                scenarioIdx === idx && JSON.stringify(inputs) === JSON.stringify(sc.values)
                  ? 'bg-cyan-500/25 border-cyan-300 text-white shadow'
                  : 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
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
          {scrambled ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> : <Shuffle className="w-3.5 h-3.5" />}
          <span>{scrambled ? 'החזר רשת מאומנת' : 'בלבל משקולות (לפני אימון!)'}</span>
        </button>
      </div>

      {/* Main Split: 5 Story Clues (Right) + Live 5->5->4 Neural Net -> 4 Candidate Words (Left) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch flex-1">
        {/* 5 Interactive Clue Switches */}
        <div className="lg:col-span-4 rounded-3xl bg-slate-950/85 border border-slate-800 p-4 space-y-2 flex flex-col justify-center">
          <div className="text-xs font-extrabold text-cyan-300 mb-0.5">
            רמזים שהגיעו משלבים 2 ו-3 (נסו להדליק ולכבות!):
          </div>
          {INPUT_META.map((m, idx) => {
            const active = inputs[idx] > 0.5;
            return (
              <button
                key={m.label}
                type="button"
                onClick={() => toggleInput(idx)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-right transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-white shadow'
                    : 'bg-slate-900/75 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-xs md:text-sm font-bold">{m.label}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-black ${
                    active ? 'bg-emerald-500/30 text-emerald-200' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {active && <Check className="w-3 h-3" />}
                  <span>{active ? 'פעיל' : 'כבוי'}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Animated 5 -> 5 -> 4 SVG Network */}
        <div className="lg:col-span-8 rounded-3xl bg-slate-950/85 border border-slate-800 p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-3">
            <span>הרמזים מהסיפור</span>
            <span>נוירונים משקללים באמצע</span>
            <span>ציונים למילה הבאה!</span>
          </div>

          <svg viewBox="0 0 640 266" className="w-full h-56 md:h-60">
            {/* Input (x=535) -> Hidden (x=335) */}
            {inY.map((y1, i) =>
              hidY.map((y2, h) => {
                const w = wIH[h][i];
                const strength = inputs[i] * Math.abs(w);
                if (strength < 0.25) return null;
                return (
                  <g key={`ih-${i}-${h}`}>
                    <line
                      x1={535}
                      y1={y1}
                      x2={335}
                      y2={y2}
                      stroke={w >= 0 ? '#34d399' : '#fb7185'}
                      strokeWidth={Math.min(4.2, 0.9 + strength * 1.3)}
                      opacity={Math.min(0.85, 0.15 + strength * 0.3)}
                    />
                    {strength > 1.5 && w > 0 && (
                      <circle r="3" fill="#6ee7b7">
                        <animateMotion
                          dur={`${1.1 + ((i + h) % 3) * 0.35}s`}
                          repeatCount="indefinite"
                          path={`M 535 ${y1} L 335 ${y2}`}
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
                          dur="1.15s"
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
                  cx={535}
                  cy={y}
                  r={17}
                  fill={`rgba(34, 211, 238, ${0.15 + inputs[i] * 0.75})`}
                  stroke="#22d3ee"
                  strokeWidth={inputs[i] > 0.5 ? 2.5 : 1.5}
                />
                <text x={535} y={y + 4} textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">
                  {inputs[i] > 0.5 ? 'ON' : 'OFF'}
                </text>
                <text x={596} y={y + 4} textAnchor="middle" fill={inputs[i] > 0.5 ? '#ffffff' : '#64748b'} fontSize="10.5" fontWeight="800">
                  {INPUT_META[i].short}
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

            {/* 4 Candidate Word Nodes (Left) */}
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
                    fillOpacity={0.18 + (probs[idx] / 100) * 0.8}
                    stroke={o.color}
                    strokeWidth={isWin ? 3 : 1.5}
                  />
                  <text x={135} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize={isWin ? '12' : '10'} fontWeight="900">
                    {probs[idx]}%
                  </text>
                  <text
                    x={62}
                    y={y + 5}
                    textAnchor="middle"
                    fill={isWin ? '#ffffff' : '#94a3b8'}
                    fontSize={isWin ? '15' : '12'}
                    fontWeight={isWin ? '900' : '700'}
                  >
                    {o.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Dynamic Winner Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm">
            <div className="flex items-center gap-2 font-black text-white">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                {scrambled ? 'לפני אימון (טעות!): ' : 'המילה המנצחת בשלב 4: '}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-700" style={{ color: winner.color }}>
                <OutputIcon id={winner.id} />
                <span>
                  {winner.label} ({probs[winnerIdx]}%)
                </span>
              </span>
            </div>
            <span className="text-xs text-slate-400 hidden sm:flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-violet-400" />
              <span>קו ירוק = מחזק | קו אדום = פוסל</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
