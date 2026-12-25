import React, { useState } from 'react';
import { Compass, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface WordPoint {
  word: string;
  x: number;
  y: number;
  cluster: 'animals' | 'food' | 'royal' | 'space';
  emoji: string;
  vec: [number, number, number]; // simplified 3D slice for display
}

const WORD_POINTS: WordPoint[] = [
  // Animals
  { word: 'כלב', x: 18, y: 24, cluster: 'animals', emoji: '🐶', vec: [0.89, 0.21, -0.42] },
  { word: 'חתול', x: 26, y: 31, cluster: 'animals', emoji: '🐱', vec: [0.85, 0.28, -0.39] },
  { word: 'אריה', x: 14, y: 40, cluster: 'animals', emoji: '🦁', vec: [0.78, 0.14, -0.51] },
  // Food
  { word: 'פיצה', x: 76, y: 22, cluster: 'food', emoji: '🍕', vec: [-0.62, 0.88, 0.15] },
  { word: 'גלידה', x: 84, y: 34, cluster: 'food', emoji: '🍦', vec: [-0.58, 0.84, 0.24] },
  { word: 'אבטיח', x: 70, y: 36, cluster: 'food', emoji: '🍉', vec: [-0.66, 0.79, 0.18] },
  // Royal
  { word: 'מלך', x: 24, y: 74, cluster: 'royal', emoji: '👑', vec: [0.12, -0.78, 0.91] },
  { word: 'מלכה', x: 35, y: 79, cluster: 'royal', emoji: '👸', vec: [0.15, -0.74, 0.89] },
  { word: 'טירה', x: 18, y: 86, cluster: 'royal', emoji: '🏰', vec: [0.08, -0.82, 0.77] },
  // Space
  { word: 'כוכב', x: 74, y: 74, cluster: 'space', emoji: '⭐', vec: [-0.21, -0.44, -0.92] },
  { word: 'חללית', x: 85, y: 80, cluster: 'space', emoji: '🚀', vec: [-0.18, -0.51, -0.88] },
  { word: 'ירח', x: 68, y: 86, cluster: 'space', emoji: '🌙', vec: [-0.26, -0.41, -0.94] },
];

const CLUSTER_COLORS: Record<WordPoint['cluster'], { dot: string; label: string; name: string }> = {
  animals: { dot: '#34d399', label: 'text-emerald-300', name: 'בעלי חיים' },
  food: { dot: '#fbbf24', label: 'text-amber-300', name: 'אוכל' },
  royal: { dot: '#c084fc', label: 'text-violet-300', name: 'ממלכה' },
  space: { dot: '#38bdf8', label: 'text-sky-300', name: 'חלל' },
};

function dist(a: WordPoint, b: WordPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const PositionalEncodingVisual: React.FC = () => {
  const [pos, setPos] = useState(2);
  const words = ['הילד', 'ליטף', 'את', 'הכלב', 'החמוד'];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        בניגוד לבני אדם שקוראים מילה אחרי מילה, <strong>טרנספורמר קורא את כל המילים במשפט בבת אחת!</strong>
        אם לא נוסיף לכל מילה "טביעת אצבע של מיקום" (<strong>Positional Encoding</strong>), המודל לא יידע להבדיל בין{' '}
        <span className="text-emerald-300">"הכלב רדף אחרי החתול"</span> לבין{' '}
        <span className="text-rose-300">"החתול רדף אחרי הכלב"</span>!
      </p>

      <div className="flex flex-wrap gap-2">
        {words.map((w, idx) => (
          <button
            key={idx}
            onClick={() => {
              soundEngine.playPop();
              setPos(idx);
            }}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
              pos === idx
                ? 'bg-cyan-600 border-cyan-300 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span className="font-mono text-xs opacity-75 ml-1.5">pos={idx}</span>
            {w}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 space-y-2">
        <div className="text-xs text-slate-400">
          גלי סינוס וקוסינוס בתדרים שונים יוצרים חתימה ייחודית לכל מיקום (pos={pos}):
        </div>
        <div className="grid grid-cols-8 gap-1.5" dir="ltr">
          {Array.from({ length: 8 }).map((_, d) => {
            const val = d % 2 === 0 ? Math.sin(pos / Math.pow(10, d / 4)) : Math.cos(pos / Math.pow(10, d / 4));
            const norm = (val + 1) / 2;
            return (
              <div key={d} className="text-center">
                <div
                  className="h-10 rounded-lg border border-white/15 flex items-center justify-center font-mono text-[11px] font-bold text-white"
                  style={{
                    backgroundColor: `rgba(34, 211, 238, ${0.15 + norm * 0.7})`,
                  }}
                >
                  {val.toFixed(2)}
                </div>
                <div className="text-[10px] font-mono text-slate-500 mt-1">d{d}</div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-cyan-300 pt-1">
          במודלים החדשים ביותר (Llama 3, Gemini) משתמשים ב-<strong>RoPE (Rotary Positional Embeddings)</strong> שמסובב את הוקטורים במרחב כך שהמודל מבין גם מרחק יחסי בין מילים!
        </div>
      </div>
    </div>
  );
};

export const Slide04Embeddings: React.FC = () => {
  const [selected, setSelected] = useState<WordPoint>(WORD_POINTS[0]);

  const neighbors = WORD_POINTS.filter((w) => w.word !== selected.word)
    .map((w) => ({ ...w, similarity: Math.max(5, Math.round(100 - dist(selected, w) * 1.15)) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">שלב 3 — להבין משמעות</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            קשרים בין רעיונות: דברים דומים גרים קרוב! 🗺️
          </h2>
        </div>

        <DeepDiveDrawer
          title="וקטורי Embeddings, דמיון קוסינוס ו-Positional Encoding"
          subtitle="איך משמעות של מילה נשמרת כנקודה במרחב בעל אלפי ממדים?"
          tabs={[
            {
              id: 'arithmetic',
              label: 'חשבון וקטורים ו-Cosine Similarity',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    במפה על המסך ראינו 2 ממדים (X, Y), אבל ב-LLM אמיתי כל טוקן הופך ל<strong>וקטור של 4,096 עד 12,288 מספרים</strong>!
                    כל ממד לוכד תכונה מופשטת (מגדר, זמן, רגש, האם זה חי או דומם, מדע מול אגדה).
                  </p>
                  <div className="p-4 rounded-2xl bg-gradient-to-l from-violet-950/70 to-indigo-950/70 border border-violet-500/35 text-center space-y-2">
                    <div className="text-xs font-bold text-violet-300">קסם החשבון במרחב הווקטורים:</div>
                    <div className="text-xl md:text-2xl font-black text-white">
                      👑 מלך <span className="text-rose-400">−</span> 👨 גבר <span className="text-emerald-400">+</span> 👩 אישה <span className="text-cyan-300">≈</span> 👸 מלכה
                    </div>
                    <div className="text-xs text-slate-300">
                      החיסור "מלך − גבר" מבודד את הכיוון של "מלוכה", והחיבור ל"אישה" נוחת בדיוק על הווקטור של "מלכה"!
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-700 font-mono text-center text-cyan-300 text-sm" dir="ltr">
                    CosineSimilarity(A, B) = (A · B) / (‖A‖ × ‖B‖) ∈ [-1, +1]
                  </div>
                </div>
              ),
            },
            {
              id: 'pos',
              label: 'קידוד מיקום (Positional Encoding)',
              content: <PositionalEncodingVisual />,
            },
          ]}
        />
      </div>

      <p className="text-lg text-slate-300 max-w-4xl">
        אחרי שהטוקנים (מילים או חלקי מילים) הפכו למספרים, המודל ממקם כל טוקן על{' '}
        <strong className="text-emerald-300">מפת משמעות (Embeddings)</strong>.
        לחצו על כל טוקן במפה כדי לראות מי ה"שכנים" הכי קרובים שלו!
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Interactive 2D Word Galaxy */}
        <div className="lg:col-span-2 glass-card-bright rounded-3xl p-4 border-emerald-500/30 relative">
          <svg viewBox="0 0 100 100" className="w-full h-[320px] md:h-[360px]">
            {/* Subtle cluster halos */}
            <circle cx="20" cy="31" r="16" fill="rgba(52,211,153,0.07)" />
            <circle cx="77" cy="30" r="16" fill="rgba(251,191,36,0.07)" />
            <circle cx="26" cy="80" r="16" fill="rgba(192,132,252,0.07)" />
            <circle cx="76" cy="80" r="16" fill="rgba(56,189,248,0.07)" />

            {/* Lines from selected word to its 3 nearest neighbors */}
            {neighbors.map((n) => (
              <line
                key={n.word}
                x1={selected.x}
                y1={selected.y}
                x2={n.x}
                y2={n.y}
                stroke={CLUSTER_COLORS[selected.cluster].dot}
                strokeWidth="0.65"
                strokeDasharray="1.8 1.2"
                opacity={0.75}
              />
            ))}

            {/* Word Nodes */}
            {WORD_POINTS.map((wp) => {
              const isSel = wp.word === selected.word;
              const color = CLUSTER_COLORS[wp.cluster].dot;
              return (
                <g
                  key={wp.word}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelected(wp);
                  }}
                  className="cursor-pointer"
                >
                  {isSel && (
                    <circle cx={wp.x} cy={wp.y} r="6.2" fill={color} opacity={0.25} />
                  )}
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={isSel ? 3.5 : 2.3}
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="0.6"
                  />
                  <text
                    x={wp.x}
                    y={wp.y - 4.2}
                    textAnchor="middle"
                    fill={isSel ? '#ffffff' : '#cbd5e1'}
                    fontSize={isSel ? '4.2' : '3.4'}
                    fontWeight={isSel ? '800' : '600'}
                  >
                    {wp.emoji} {wp.word}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Word Inspector */}
        <div className="glass-card-bright rounded-3xl p-5 flex flex-col justify-between space-y-4 border-slate-700/80">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-emerald-300" />
                <span>טוקן נבחר</span>
              </span>
              <span className={`text-xs font-bold ${CLUSTER_COLORS[selected.cluster].label}`}>
                שכונת {CLUSTER_COLORS[selected.cluster].name}
              </span>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
              <span className="text-4xl">{selected.emoji}</span>
              <div>
                <div className="text-2xl font-black text-white">{selected.word}</div>
                <div className="text-xs font-mono text-cyan-300 mt-0.5" dir="ltr">
                  [{selected.vec.join(', ')}, ...]
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-bold text-slate-300">הטוקנים הכי קרובים במפה:</div>
              {neighbors.map((n) => (
                <button
                  key={n.word}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelected(n);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 transition cursor-pointer"
                >
                  <span className="font-bold text-white flex items-center gap-2">
                    <span>{n.emoji}</span>
                    <span>{n.word}</span>
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-300">
                    דמיון {n.similarity}%
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/25 text-xs text-emerald-200 flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
            <span>ככה המודל "מבין" שחתול קרוב לכלב, וגלידה קרובה לפיצה — בלי שאף אחד הסביר לו במילון!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
