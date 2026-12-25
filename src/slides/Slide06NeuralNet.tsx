import React, { useState } from 'react';
import {
  Cpu,
  Grid3X3,
  Layers,
  Shuffle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

function relu(z: number) {
  return Math.max(0, z);
}

const INPUT_FEATURES = [
  { id: 'animal', label: 'חיה', color: '#38bdf8' },
  { id: 'male', label: 'זכר', color: '#a78bfa' },
  { id: 'outdoors', label: 'בחוץ', color: '#34d399' },
];

const OUTPUT_FEATURES = [
  { id: 'tree', label: 'העץ', color: '#34d399' },
  { id: 'kennel', label: 'המלונה', color: '#fbbf24' },
  { id: 'sofa', label: 'הספה', color: '#c084fc' },
];

const WORD_INPUTS = [
  {
    id: 'cat-out',
    word: 'החתולה בחוץ',
    values: [0.9, 0.1, 0.8] as [number, number, number],
  },
  {
    id: 'dog-out',
    word: 'הכלב בחוץ',
    values: [0.9, 0.9, 0.8] as [number, number, number],
  },
  {
    id: 'cat-in',
    word: 'החתולה בבית',
    values: [0.9, 0.1, 0.1] as [number, number, number],
  },
];

// Real 3x3 Matrix W (rows = next-word candidates, cols = input features: חיה, זכר, בחוץ)
const TRAINED_MATRIX: number[][] = [
  [0.3, -0.9, 0.8],  // Row 0 -> העץ (Cat out: 0.82, Dog out: 0.10, Cat in: 0.26)
  [0.1, 0.8, 0.2],   // Row 1 -> המלונה (Cat out: 0.33, Dog out: 0.97, Cat in: 0.19)
  [0.9, 0.1, -0.9],  // Row 2 -> הספה (Cat out: 0.10, Dog out: 0.18, Cat in: 0.73)
];

const RANDOM_MATRIX: number[][] = [
  [0.8, 0.4, -0.9],  // Cat in wrongly picks העץ (0.67) instead of הספה!
  [0.2, -0.8, 0.7],  // Cat out wrongly picks המלונה (0.66) instead of העץ!
  [-0.2, 0.7, 0.3],  // Dog out wrongly picks הספה (0.69) instead of המלונה!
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
          כל עיגול לוקח את המספרים שנכנסים אליו, כופל כל אחד במשקולת שלו (<code className="text-amber-300">w</code>), מחבר הכול ומעביר דרך פונקציית הפעלה (כמו ReLU או Sigmoid).
        </p>
      </div>

      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-violet-500/35 font-mono text-center text-cyan-300 text-sm" dir="ltr">
        score = (x₁·w₁ + x₂·w₂) + b = {z.toFixed(2)} &nbsp;→&nbsp; output = {actFn}(score) ={' '}
        <span className="text-emerald-300 font-black">{out.toFixed(2)}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-32">קלט "חיה" x₁ = {x1.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x1} onChange={(e) => setX1(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-emerald-300 w-32">משקולת w₁ = {w1.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(parseFloat(e.target.value))} className="flex-1 accent-emerald-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-32">קלט "זכר" x₂ = {x2.toFixed(1)}</span>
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
            במודל ענק (כמו Gemini או GPT), במקום טבלה של <code className="text-amber-300">3×3</code> יש מטריצות של <code className="text-cyan-300">12,288 × 12,288</code> — יותר מ-150 מיליון משקולות בשכבה אחת!
          </p>
        </div>
      </div>
    </div>
  );
};

export const Slide06NeuralNet: React.FC = () => {
  const [wordIdx, setWordIdx] = useState(0);
  const [trained, setTrained] = useState(true);
  const [selectedOut, setSelectedOut] = useState(0);

  const curWord = WORD_INPUTS[wordIdx];
  const matrix = trained ? TRAINED_MATRIX : RANDOM_MATRIX;

  // Real matrix-vector multiplication: out[r] = sum_c(matrix[r][c] * x[c])
  const outputs = matrix.map((row) =>
    row.reduce((sum, w, c) => sum + w * curWord.values[c], 0)
  );

  // SVG coordinates (RTL visual flow: Inputs on Right, Outputs on Left)
  const inX = 365;
  const outX = 115;
  const nodeYs = [52, 122, 192];

  const activeRow = matrix[selectedOut];
  const activeResult = outputs[selectedOut];

  const fmtSign = (n: number) => (n >= 0 ? `+${n.toFixed(1)}` : n.toFixed(1));

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-violet-500/30 shadow-2xl px-6 md:px-8 py-3.5 relative overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 text-xs font-extrabold">
            <Layers className="w-3.5 h-3.5" />
            <span>מה יש בתוך קומה סמנטית אחת?</span>
          </span>
          <h2 className="text-lg md:text-2xl font-black text-white">
            רשת נוירונים = טבלת מספרים (מטריצה)!
          </h2>
        </div>

        <DeepDiveDrawer
          title="בתוך נוירון אחד וגודל המטריצות ב-LLM אמיתי"
          subtitle="איך עובד נוירון בודד עם ReLU/Sigmoid וכמה משקולות יש במודל אמיתי"
          tabs={[
            {
              id: 'neuron',
              label: 'מעבדת נוירון בודד',
              content: <SingleNeuronBridgeLab />,
            },
          ]}
        />
      </div>

      {/* Controls Bar: Choose Input Word + Train / Randomize Matrix */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400">הסיפור שנכנס (3 מספרים):</span>
          {WORD_INPUTS.map((w, idx) => (
            <button
              key={w.id}
              onClick={() => {
                soundEngine.playPop();
                setWordIdx(idx);
                setSelectedOut(idx);
              }}
              className={`px-3.5 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                wordIdx === idx
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-sm'
                  : 'bg-slate-800/75 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              "{w.word}" [{w.values.join(', ')}]
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            soundEngine.playPop();
            setTrained((t) => !t);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black border transition cursor-pointer ${
            trained
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30'
              : 'bg-gradient-to-l from-emerald-400 to-cyan-400 border-emerald-300 text-slate-950 shadow-lg hover:scale-105'
          }`}
        >
          {trained ? <Shuffle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
          <span>{trained ? 'החלף למטריצה לפני אימון (אקראי)' : 'אמן את המטריצה! (לפני ← אחרי)'}</span>
        </button>
      </div>

      {/* MAIN DUAL VIEW: Iconic Neural Network <-> Exact Same 3x3 Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch flex-1 py-1.5 z-10">
        {/* Right Panel (RTL): The Iconic Neural Network Diagram */}
        <div className="lg:col-span-6 rounded-3xl bg-slate-950/90 border border-slate-800 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-extrabold text-cyan-300">
              1. הציור המפורסם: רשת נוירונים (קומה אחת)
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              לחצו על פלט בצד שמאל להדגשה
            </span>
          </div>

          <svg viewBox="0 0 480 236" style={{ direction: 'ltr' }} className="w-full h-[210px] select-none overflow-visible">
            {/* Column Headers */}
            <text x={inX} y="16" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="800">
              קלט (3 מספרים)
            </text>
            <text x={(inX + outX) / 2} y="16" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="700">
              כל פלט משלב את כל 3
            </text>
            <text x={outX} y="16" textAnchor="middle" fill="#34d399" fontSize="11.5" fontWeight="800">
              פלט: המילה הבאה
            </text>

            {/* Weighted Edges (9 clean arrows: 3 inputs -> 3 outputs) */}
            {matrix.map((row, r) =>
              row.map((w, c) => {
                const isSelected = r === selectedOut;
                const isPos = w >= 0;
                const strokeColor = isPos ? '#34d399' : '#fb7185';
                const strokeWidth = isSelected ? Math.max(2.2, Math.abs(w) * 4.2) : 1.1;
                const opacity = isSelected ? 0.95 : 0.2;
                const midX = outX + (inX - outX) * (c === 0 ? 0.32 : c === 1 ? 0.5 : 0.68);
                const midY = nodeYs[r] + (nodeYs[c] - nodeYs[r]) * (c === 0 ? 0.32 : c === 1 ? 0.5 : 0.68);

                return (
                  <g key={`e-${r}-${c}`}>
                    <line
                      x1={inX - 24}
                      y1={nodeYs[c]}
                      x2={outX + 26}
                      y2={nodeYs[r]}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      opacity={opacity}
                      style={{ transition: 'all 0.35s ease' }}
                    />
                    {isSelected && (
                      <g>
                        <rect
                          x={midX - 20}
                          y={midY - 9}
                          width="40"
                          height="17"
                          rx="6"
                          fill="#0f172a"
                          stroke={strokeColor}
                          strokeWidth="1.2"
                        />
                        <text
                          x={midX}
                          y={midY + 3.5}
                          textAnchor="middle"
                          direction="ltr"
                          fill={isPos ? '#6ee7b7' : '#fda4af'}
                          fontSize="10.5"
                          fontWeight="900"
                          fontFamily="monospace"
                        >
                          {fmtSign(w)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })
            )}

            {/* Input Nodes (Right side in RTL) */}
            {INPUT_FEATURES.map((feat, c) => (
              <g key={feat.id}>
                <circle
                  cx={inX}
                  cy={nodeYs[c]}
                  r="22"
                  fill="#0f172a"
                  stroke={feat.color}
                  strokeWidth="2.5"
                />
                <text
                  x={inX}
                  y={nodeYs[c] + 4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="13"
                  fontWeight="900"
                  fontFamily="monospace"
                >
                  {curWord.values[c].toFixed(1)}
                </text>
                <text
                  x={inX + 34}
                  y={nodeYs[c] + 4}
                  textAnchor="start"
                  fill="#e2e8f0"
                  fontSize="12.5"
                  fontWeight="800"
                >
                  {feat.label}
                </text>
              </g>
            ))}

            {/* Output Nodes (Left side in RTL — clickable!) */}
            {OUTPUT_FEATURES.map((feat, r) => {
              const val = outputs[r];
              const isSelected = r === selectedOut;
              const isStrong = val >= 0.6;
              return (
                <g
                  key={feat.id}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedOut(r);
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle cx={outX} cy={nodeYs[r]} r="30" fill={feat.color} opacity="0.2" />
                  )}
                  <circle
                    cx={outX}
                    cy={nodeYs[r]}
                    r="23"
                    fill={isStrong ? `${feat.color}28` : '#0f172a'}
                    stroke={isSelected ? '#ffffff' : isStrong ? feat.color : '#475569'}
                    strokeWidth={isSelected ? 3 : 2}
                    style={{ transition: 'all 0.35s ease' }}
                  />
                  <text
                    x={outX}
                    y={nodeYs[r] + 4}
                    textAnchor="middle"
                    fill={isStrong ? '#ffffff' : '#cbd5e1'}
                    fontSize="12.5"
                    fontWeight="900"
                    fontFamily="monospace"
                  >
                    {val.toFixed(2)}
                  </text>
                  <text
                    x={outX - 34}
                    y={nodeYs[r] + 4}
                    textAnchor="end"
                    fill={isSelected ? '#ffffff' : '#cbd5e1'}
                    fontSize="12"
                    fontWeight={isSelected ? '900' : '700'}
                  >
                    {feat.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-1">
            <span>קו ירוק = מחזק (+) | קו אדום = מחליש (-)</span>
            <span className={trained ? 'text-emerald-300' : 'text-rose-300'}>
              {trained ? 'מאומן! (המילה הנכונה מקבלת את הציון הגבוה)' : 'לפני אימון (ציונים אקראיים!)'}
            </span>
          </div>
        </div>

        {/* Left Panel (RTL): The Exact Same Layer as a 3x3 Matrix + Live Multiplication */}
        <div className="lg:col-span-6 rounded-3xl bg-slate-950/90 border border-violet-500/40 p-3.5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-violet-200">
              <Grid3X3 className="w-4 h-4 text-violet-300" />
              <span>2. אותו דבר בדיוק — כטבלת מספרים (מטריצה 3×3)!</span>
            </span>
            <span className="text-[11px] font-bold text-slate-400">כל תא = חץ אחד ברשת</span>
          </div>

          {/* 3x3 Matrix Table */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-2.5">
            <div className="grid grid-cols-4 gap-1.5 text-center items-center">
              <div className="text-[10px] font-bold text-slate-500">פלט \ קלט</div>
              {INPUT_FEATURES.map((f, c) => (
                <div key={f.id} className="text-[11px] font-extrabold text-cyan-300">
                  {f.label} ({curWord.values[c].toFixed(1)})
                </div>
              ))}

              {matrix.map((row, r) => {
                const isSelected = r === selectedOut;
                return (
                  <React.Fragment key={OUTPUT_FEATURES[r].id}>
                    <button
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedOut(r);
                      }}
                      className={`text-right px-2 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                        isSelected
                          ? 'bg-violet-500/30 text-white border border-violet-400/70'
                          : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {OUTPUT_FEATURES[r].label}
                    </button>
                    {row.map((w, c) => {
                      const isPos = w >= 0;
                      return (
                        <button
                          key={`${r}-${c}`}
                          dir="ltr"
                          onClick={() => {
                            soundEngine.playPop();
                            setSelectedOut(r);
                          }}
                          className={`py-1.5 rounded-xl font-mono text-xs md:text-sm font-black border transition cursor-pointer ${
                            isSelected
                              ? isPos
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 scale-[1.03]'
                                : 'bg-rose-500/25 border-rose-400 text-rose-200 scale-[1.03]'
                              : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          {fmtSign(w)}
                        </button>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Live Matrix Multiplication Equation for Selected Output */}
          <div className="rounded-2xl bg-violet-950/45 border border-violet-400/45 px-3.5 py-2.5 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-extrabold">
              <span className="text-violet-200">
                כפל שורה בקלט עבור <strong className="text-white">"{OUTPUT_FEATURES[selectedOut].label}"</strong>:
              </span>
              <span className="text-amber-300">זהו כפל מטריצות!</span>
            </div>
            <div
              className="font-mono text-xs md:text-sm font-black text-center text-white bg-slate-950/80 rounded-xl py-1.5 px-2 border border-slate-800"
              dir="ltr"
            >
              ({curWord.values[0].toFixed(1)} × {fmtSign(activeRow[0])}) + ({curWord.values[1].toFixed(1)} × {fmtSign(activeRow[1])}) + ({curWord.values[2].toFixed(1)} × {fmtSign(activeRow[2])}) ={' '}
              <span className={activeResult >= 0.6 ? 'text-emerald-300' : 'text-amber-300'}>
                {activeResult.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Punchline: NVIDIA & Matrix Multiplication + Next Slide */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 z-10">
        <div className="flex-1 min-w-[280px] px-4 py-2 rounded-2xl bg-emerald-950/45 border border-emerald-400/40 flex items-center gap-2.5 text-xs md:text-sm font-bold text-emerald-100">
          <Cpu className="w-5 h-5 text-emerald-300 shrink-0" />
          <span>
            <strong className="text-emerald-300">למה כולם מדברים על NVIDIA?</strong> כי כל קומה היא כפל ענק של מטריצות (אלפים × אלפים) — וכרטיסי מסך (GPU) יודעים להכפיל מיליארדי מספרים כאלה במקביל!
          </span>
        </div>

        <button
          onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>המשך לשקף הבא (המכונה השלמה!) ←</span>
        </button>
      </div>
    </div>
  );
};
