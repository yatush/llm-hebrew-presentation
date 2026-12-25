import React, { useState } from 'react';
import { Brain, Shuffle, Sparkles, Sliders } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z));
}

function relu(z: number) {
  return Math.max(0, z);
}

const SingleNeuronDeepDive: React.FC = () => {
  const [x1, setX1] = useState(0.8);
  const [w1, setW1] = useState(1.5);
  const [x2, setX2] = useState(0.4);
  const [w2, setW2] = useState(-0.8);
  const [bias, setBias] = useState(-0.2);
  const [actFn, setActFn] = useState<'relu' | 'sigmoid'>('relu');

  const z = x1 * w1 + x2 * w2 + bias;
  const out = actFn === 'relu' ? relu(z) : sigmoid(z);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        כל נוירון ברשת הוא נוסחה מתמטית פשוטה להפליא: הוא מכפיל כל קלט (<strong>x</strong>) ב<strong>משקולת (w)</strong> שלו, מחבר <strong>הטיה (Bias b)</strong>, ומעביר דרך <strong>פונקציית אקטיבציה</strong> לא-לינארית!
      </p>

      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-violet-500/35 font-mono text-center text-cyan-300 text-sm md:text-base" dir="ltr">
        z = (x₁·w₁ + x₂·w₂) + b = {z.toFixed(2)} &nbsp;→&nbsp; y = {actFn}(z) = <span className="text-emerald-300 font-black">{out.toFixed(2)}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-24">קלט x₁ = {x1.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x1} onChange={(e) => setX1(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300 w-24">משקולת w₁ = {w1.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w1} onChange={(e) => setW1(parseFloat(e.target.value))} className="flex-1 accent-amber-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 w-24">קלט x₂ = {x2.toFixed(1)}</span>
            <input type="range" min={0} max={1} step={0.1} value={x2} onChange={(e) => setX2(parseFloat(e.target.value))} className="flex-1 accent-cyan-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300 w-24">משקולת w₂ = {w2.toFixed(1)}</span>
            <input type="range" min={-2} max={2} step={0.1} value={w2} onChange={(e) => setW2(parseFloat(e.target.value))} className="flex-1 accent-amber-400" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-violet-300 w-24">Bias b = {bias.toFixed(1)}</span>
            <input type="range" min={-1.5} max={1.5} step={0.1} value={bias} onChange={(e) => setBias(parseFloat(e.target.value))} className="flex-1 accent-violet-400" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActFn('relu')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                actFn === 'relu' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              ReLU: max(0, z)
            </button>
            <button
              onClick={() => setActFn('sigmoid')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                actFn === 'sigmoid' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Sigmoid: 1/(1+e⁻ᶻ)
            </button>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
            <div className="font-bold text-white">למה חייבים פונקציית אקטיבציה לא-לינארית?</div>
            <p>
              בלי אקטיבציה (כמו <strong>ReLU / GELU / SwiGLU</strong>), הכפלה של 100 שכבות נוירונים היא מתמטית בדיוק כמו שכבה אחת!
              האקטיבציה היא זו שמאפשרת לרשת ללמוד דפוסים מורכבים כמו שפה, תמונות והיגיון.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Slide06NeuralNet: React.FC = () => {
  // 3 playful inputs: Sunny, Warm, Friends free
  const [inputs, setInputs] = useState<[number, number, number]>([0.9, 0.8, 0.9]);
  const [weightVariant, setWeightVariant] = useState(0);

  // Two weight presets: 0 = "Smart trained weights", 1 = "Untrained / goofy weights"
  const W_IH: number[][][] = [
    // Trained: likes sunny+warm+friends for beach; dislikes cold/rainy
    [
      [1.4, 1.2, 0.5],
      [0.9, 0.4, 1.5],
      [-1.3, -1.1, -0.3],
      [-0.5, 0.8, 1.1],
    ],
    // Shuffled/untrained weights
    [
      [-1.1, 0.4, -0.9],
      [0.3, -1.2, 0.6],
      [1.2, 0.9, -0.4],
      [0.7, -0.8, 1.0],
    ],
  ];

  const W_HO: number[][][] = [
    // [Beach, Home] from 4 hidden neurons
    [
      [1.6, 1.4, -1.7, 0.8],
      [-1.4, -1.1, 1.8, -0.6],
    ],
    [
      [-0.8, 1.1, 0.9, -1.2],
      [1.2, -0.7, -0.8, 1.3],
    ],
  ];

  const wIH = W_IH[weightVariant];
  const wHO = W_HO[weightVariant];

  // Forward pass!
  const hidden = wIH.map((row) => {
    const sum = row[0] * inputs[0] + row[1] * inputs[1] + row[2] * inputs[2] - 0.5;
    return sigmoid(sum * 1.4);
  });

  const outRaw = wHO.map((row) =>
    row.reduce((acc, w, idx) => acc + w * hidden[idx], 0)
  );
  const exp0 = Math.exp(outRaw[0]);
  const exp1 = Math.exp(outRaw[1]);
  const beachProb = Math.round((exp0 / (exp0 + exp1)) * 100);
  const homeProb = 100 - beachProb;

  const inputMeta = [
    { label: 'שמשי בחוץ', emoji: '☀️' },
    { label: 'חם ונעים', emoji: '🌡️' },
    { label: 'חברים פנויים', emoji: '👫' },
  ];

  const inY = [55, 130, 205];
  const hidY = [35, 98, 162, 225];
  const outY = [85, 175];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
            איך המוח הדיגיטלי עובד?
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            רשת נוירונים: שכבות של "חוגות" שנדלקות! 🧠
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך רשת נוירונים עובדת מתמטית (Weights, Bias, Matrices)"
          subtitle="איך מיליארדי חיבורים פשוטים הופכים לאינטליגנציה?"
          tabs={[
            {
              id: 'neuron',
              label: 'מעבדת נוירון בודד (w·x + b)',
              content: <SingleNeuronDeepDive />,
            },
            {
              id: 'matrices',
              label: 'מכפלת מטריצות ו-GPUs',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    במקום לחשב נוירון אחד בכל פעם, מחשבים את כל השכבה בבת אחת באמצעות <strong>מכפלת מטריצות</strong>:
                  </p>
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/35 font-mono text-center text-cyan-300 text-base" dir="ltr">
                    Y = Activation( X · W + b )
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                    <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-1.5">
                      <div className="font-bold text-amber-300">למה צריך כרטיסי מסך (GPUs)?</div>
                      <p>מעבד רגיל (CPU) מחשב 8–16 פעולות במקביל. כרטיס מסך (GPU) נבנה למשחקי תלת-ממד ולכן יש לו <strong>אלפי ליבות</strong> שמכפילות מטריצות ענקיות באלפית השנייה!</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-1.5">
                      <div className="font-bold text-violet-300">איפה זה נמצא ב-LLM?</div>
                      <p>בתוך כל בלוק של טרנספורמר (השקופית הבאה!) יש רשת נוירונים צפופה (MLP / FFN) עם מיליוני משקולות שמחליטה אילו מושגים וזיכרונות "להדליק"!</p>
                    </div>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      <p className="text-base md:text-lg text-slate-300 max-w-4xl">
        רשת נוירונים בנויה משכבות של "נוירונים" מחוברים בקווים עם <strong className="text-amber-300">משקולות (Weights)</strong>.
        שנו את הקלטים מימין וראו את האותות זורמים ברשת בזמן אמת — ירוק מחזק, אדום בולם!
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Controls (Right side in RTL) */}
        <div className="lg:col-span-4 glass-card-bright rounded-3xl p-5 flex flex-col justify-between space-y-4 border-cyan-500/30">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-300" />
                <span>קלטים לרשת (Inputs)</span>
              </span>
            </div>

            {inputMeta.map((m, idx) => (
              <div key={m.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-100">
                    {m.emoji} {m.label}
                  </span>
                  <span className="font-mono font-bold text-cyan-300">{Math.round(inputs[idx] * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={inputs[idx]}
                  onChange={(e) => {
                    const next: [number, number, number] = [...inputs] as [number, number, number];
                    next[idx] = parseFloat(e.target.value);
                    setInputs(next);
                  }}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              soundEngine.playPop();
              setWeightVariant((v) => (v === 0 ? 1 : 0));
            }}
            className={`w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold border flex items-center justify-center gap-2 transition cursor-pointer ${
              weightVariant === 0
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-300'
                : 'bg-rose-500/20 hover:bg-rose-500/30 border-rose-400/50 text-rose-200'
            }`}
          >
            <Shuffle className="w-4 h-4" />
            <span>
              {weightVariant === 0 ? 'בלבל משקולות (כמו לפני אימון!)' : 'החזר משקולות מאומנות ✅'}
            </span>
          </button>
        </div>

        {/* Interactive Glowing SVG Neural Network */}
        <div className="lg:col-span-8 glass-card-bright rounded-3xl p-4 md:p-5 border-violet-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 px-2">
            <span>שכבת קלט (3 נוירונים)</span>
            <span>שכבה נסתרת (4 נוירונים)</span>
            <span>החלטה (2 פלטים)</span>
          </div>

          <svg viewBox="0 0 600 260" className="w-full h-56 md:h-64">
            {/* Connections: Input (x=500) -> Hidden (x=300) */}
            {inY.map((y1, i) =>
              hidY.map((y2, h) => {
                const w = wIH[h][i];
                const signal = inputs[i] * Math.abs(w);
                return (
                  <line
                    key={`ih-${i}-${h}`}
                    x1={500}
                    y1={y1}
                    x2={300}
                    y2={y2}
                    stroke={w >= 0 ? '#34d399' : '#fb7185'}
                    strokeWidth={Math.max(1.2, signal * 3.8)}
                    opacity={Math.max(0.18, Math.min(0.92, signal * 0.75))}
                  />
                );
              })
            )}

            {/* Connections: Hidden (x=300) -> Output (x=100) */}
            {hidY.map((y1, h) =>
              outY.map((y2, o) => {
                const w = wHO[o][h];
                const signal = hidden[h] * Math.abs(w);
                return (
                  <line
                    key={`ho-${h}-${o}`}
                    x1={300}
                    y1={y1}
                    x2={100}
                    y2={y2}
                    stroke={w >= 0 ? '#38bdf8' : '#fb7185'}
                    strokeWidth={Math.max(1.2, signal * 3.8)}
                    opacity={Math.max(0.18, Math.min(0.95, signal * 0.75))}
                  />
                );
              })
            )}

            {/* Input Neurons (Right side for RTL flow!) */}
            {inY.map((y, i) => (
              <g key={`in-${i}`}>
                <circle
                  cx={500}
                  cy={y}
                  r={22}
                  fill={`rgba(34, 211, 238, ${0.18 + inputs[i] * 0.72})`}
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />
                <text x={500} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
                  {Math.round(inputs[i] * 100)}%
                </text>
                <text x={555} y={y + 4} textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">
                  {inputMeta[i].label}
                </text>
              </g>
            ))}

            {/* Hidden Neurons */}
            {hidY.map((y, h) => (
              <g key={`hid-${h}`}>
                <circle
                  cx={300}
                  cy={y}
                  r={20}
                  fill={`rgba(139, 92, 246, ${0.15 + hidden[h] * 0.8})`}
                  stroke="#a78bfa"
                  strokeWidth="2.5"
                />
                <text x={300} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
                  {hidden[h].toFixed(2)}
                </text>
              </g>
            ))}

            {/* Output Neurons (Left side for RTL flow!) */}
            {[
              { y: outY[0], label: 'לצאת לים!', prob: beachProb, color: '#34d399' },
              { y: outY[1], label: 'להישאר בבית', prob: homeProb, color: '#fbbf24' },
            ].map((o, idx) => (
              <g key={idx}>
                <circle
                  cx={100}
                  cy={o.y}
                  r={26}
                  fill={o.color}
                  fillOpacity={0.15 + (o.prob / 100) * 0.75}
                  stroke={o.color}
                  strokeWidth="3"
                />
                <text x={100} y={o.y + 5} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
                  {o.prob}%
                </text>
                <text x={42} y={o.y + 4} textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="800">
                  {o.label}
                </text>
              </g>
            ))}
          </svg>

          <div className="flex items-center justify-between text-xs text-slate-300 bg-slate-950/75 border border-slate-800 rounded-xl px-4 py-2">
            <span className="flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-violet-300" />
              <span>
                {weightVariant === 0
                  ? 'משקולות מאומנות: הרשת למדה ששמש + חום + חברים = לים!'
                  : 'משקולות מבולבלות: אותה רשת בדיוק — אבל בלי אימון היא מקבלת החלטות הפוכות!'}
              </span>
            </span>
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
};
