import React, { useState } from 'react';
import { Eye, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface SentenceDemo {
  label: string;
  words: string[];
  // attention[fromIdx][toIdx] = weight 0..1
  weights: number[][];
  explanations: Record<number, string>;
}

const SENTENCES: SentenceDemo[] = [
  {
    label: 'משפט #1 — למי שייכת המילה "הוא"?',
    words: ['הילד', 'זרק', 'את', 'הכדור', 'כי', 'הוא', 'שמח'],
    weights: [
      [0.65, 0.2, 0.03, 0.05, 0.02, 0.03, 0.02],
      [0.45, 0.25, 0.05, 0.2, 0.02, 0.02, 0.01],
      [0.05, 0.25, 0.15, 0.5, 0.02, 0.02, 0.01],
      [0.12, 0.38, 0.15, 0.28, 0.02, 0.03, 0.02],
      [0.15, 0.25, 0.05, 0.15, 0.2, 0.1, 0.1],
      [0.72, 0.06, 0.02, 0.05, 0.04, 0.05, 0.06], // "הוא" strongly attends to "הילד"!
      [0.42, 0.08, 0.02, 0.04, 0.06, 0.32, 0.06],
    ],
    explanations: {
      5: 'שימו לב! המילה "הוא" מסתכלת בחזרה בעוצמה (72%) על "הילד" — כי כדור לא יכול להיות שמח!',
      3: '"הכדור" מקשיב בעיקר לפועל "זרק" כדי להבין מה עשו איתו.',
      6: '"שמח" מתחבר גם ל"הוא" וגם ל"הילד" כדי להבין מי מרגיש ככה.',
    },
  },
  {
    label: 'משפט #2 — אותה מילה, משמעות שונה!',
    words: ['המלך', 'הניח', 'את', 'הכתר', 'על', 'הראש'],
    weights: [
      [0.55, 0.15, 0.05, 0.18, 0.02, 0.05],
      [0.35, 0.2, 0.08, 0.28, 0.04, 0.05],
      [0.05, 0.2, 0.15, 0.55, 0.03, 0.02],
      [0.48, 0.14, 0.05, 0.2, 0.03, 0.1],
      [0.05, 0.2, 0.05, 0.25, 0.15, 0.3],
      [0.38, 0.12, 0.02, 0.34, 0.06, 0.08],
    ],
    explanations: {
      3: '"הכתר" מקשיב חזק ל"המלך" (48%) — ככה המודל מבין שזה כתר מלכות ולא כתר של שן!',
      5: '"הראש" מתחבר ל"המלך" ול"הכתר" ומבין שזה ראש של אדם, לא ראש ממשלה או ראש השנה.',
    },
  },
];

const HEATMAP_WORDS = ['הילד', 'זרק', 'כדור', 'כי', 'הוא', 'שמח'];
const HEAD_MATRICES: Record<'grammar' | 'meaning', number[][]> = {
  grammar: [
    [0.7, 0.15, 0.05, 0.02, 0.05, 0.03],
    [0.5, 0.25, 0.2, 0.02, 0.02, 0.01],
    [0.1, 0.55, 0.25, 0.03, 0.04, 0.03],
    [0.1, 0.2, 0.1, 0.35, 0.15, 0.1],
    [0.78, 0.05, 0.04, 0.05, 0.05, 0.03],
    [0.35, 0.05, 0.02, 0.08, 0.42, 0.08],
  ],
  meaning: [
    [0.45, 0.15, 0.15, 0.02, 0.08, 0.15],
    [0.25, 0.2, 0.45, 0.02, 0.04, 0.04],
    [0.2, 0.45, 0.25, 0.02, 0.03, 0.05],
    [0.15, 0.15, 0.1, 0.15, 0.15, 0.3],
    [0.45, 0.08, 0.05, 0.05, 0.1, 0.27],
    [0.52, 0.12, 0.08, 0.04, 0.14, 0.1],
  ],
};

const AttentionHeatmapDeepDive: React.FC = () => {
  const [head, setHead] = useState<'grammar' | 'meaning'>('grammar');
  const mat = HEAD_MATRICES[head];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        בטרנספורמר אמיתי אין רק "ראש קשב" אחד — יש <strong>Multi-Head Attention</strong> (למשל 32 או 96 ראשים במקביל!).
        כל ראש לומד להתמקד בסוג קשר אחר: ראש אחד עוקב אחרי <strong>כינויי גוף ודקדוק</strong>, וראש אחר עוקב אחרי <strong>משמעות ורגש</strong>!
      </p>

      <div className="flex gap-2">
        <button
          onClick={() => setHead('grammar')}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            head === 'grammar' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          ראש #1: דקדוק וכינויים ("הוא ← הילד")
        </button>
        <button
          onClick={() => setHead('meaning')}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            head === 'meaning' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          ראש #2: משמעות ופעולה ("זרק ↔ כדור")
        </button>
      </div>

      <div className="overflow-x-auto p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr>
              <th className="p-2 text-xs text-slate-400">Query ↓ / Key →</th>
              {HEATMAP_WORDS.map((w) => (
                <th key={w} className="p-2 text-xs font-bold text-cyan-300">{w}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HEATMAP_WORDS.map((rowWord, r) => (
              <tr key={rowWord}>
                <td className="p-2 text-xs font-bold text-violet-300 text-right">{rowWord}</td>
                {mat[r].map((val, c) => (
                  <td key={c} className="p-1">
                    <div
                      className="rounded-lg py-2 font-mono text-xs font-bold transition-all"
                      style={{
                        backgroundColor:
                          head === 'grammar'
                            ? `rgba(139, 92, 246, ${0.1 + val * 0.9})`
                            : `rgba(6, 182, 212, ${0.1 + val * 0.9})`,
                        color: val > 0.35 ? '#ffffff' : '#cbd5e1',
                      }}
                    >
                      {Math.round(val * 100)}%
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const Slide05Attention: React.FC = () => {
  const [sentIdx, setSentIdx] = useState(0);
  const [activeIdx, setActiveIdx] = useState(5);

  const sent = SENTENCES[sentIdx];
  const weights = sent.weights[activeIdx] ?? sent.weights[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">שלב 3 — הקסם האמיתי!</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            קשב (Self-Attention): למי כל מילה מקשיבה? 👀
          </h2>
        </div>

        <DeepDiveDrawer
          title="Q, K, V — הנוסחה ששינתה את העולם (Self-Attention)"
          subtitle="איך כל מילה שואלת את שאר המילים במשפט: 'מי רלוונטי אליי?'"
          tabs={[
            {
              id: 'qkv',
              label: 'מה זה Q, K, V והנוסחה?',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    לכל מילה במשפט המודל מייצר 3 וקטורים שונים (באמצעות הכפלה במטריצות משקולות שנלמדו באימון):
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-violet-950/50 border border-violet-500/35">
                      <div className="font-mono font-black text-violet-300 text-lg">Q — Query (שאילתה)</div>
                      <p className="text-xs text-slate-300 mt-1.5">"מה אני מחפשת?" — למשל המילה "הוא" מחפשת שם עצם בזכר יחיד שיכול להרגיש שמח.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-cyan-950/50 border border-cyan-500/35">
                      <div className="font-mono font-black text-cyan-300 text-lg">K — Key (מפתח / תגית)</div>
                      <p className="text-xs text-slate-300 mt-1.5">"מה אני מציעה?" — המילה "הילד" מכריזה: "אני דמות אנושית, זכר, יחיד!"</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-500/35">
                      <div className="font-mono font-black text-amber-300 text-lg">V — Value (ערך / תוכן)</div>
                      <p className="text-xs text-slate-300 mt-1.5">"המידע שאני מעבירה" — כש-Q ו-K מתאימים (מכפלה סקלרית גבוהה), מעבירים משקל גבוה מה-V של "הילד" אל "הוא"!</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-amber-500/35 text-center space-y-2">
                    <div className="font-mono text-base md:text-lg font-bold text-amber-300" dir="ltr">
                      Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V
                    </div>
                    <p className="text-xs text-slate-400">
                      למה מחלקים ב-<strong>√d_k</strong>? כי כשממדי הוקטור גדולים (למשל d_k = 64 או 128), המכפלה הסקלרית גדלה מדי ו-Softmax הופכת לחדה מדי (0 או 1) והגרדיאנטים נעלמים!
                    </p>
                  </div>
                </div>
              ),
            },
            {
              id: 'heatmap',
              label: 'מטריצת קשב ו-Multi-Head',
              content: <AttentionHeatmapDeepDive />,
            },
          ]}
        />
      </div>

      <p className="text-lg text-slate-300 max-w-4xl">
        מילים משנות משמעות לפי ההקשר! מנגנון ה-<strong className="text-amber-300">Attention</strong> מאפשר לכל מילה "להסתכל" על שאר המילים במשפט ולחבר את החוטים.
        <strong> לחצו על כל מילה</strong> כדי לראות למי היא מקשיבה!
      </p>

      {/* Interactive Attention Arcs */}
      <div className="glass-card-bright rounded-3xl p-6 space-y-5 border-amber-500/30">
        <div className="flex flex-wrap gap-2">
          {SENTENCES.map((s, idx) => (
            <button
              key={s.label}
              onClick={() => {
                soundEngine.playPop();
                setSentIdx(idx);
                setActiveIdx(idx === 0 ? 5 : 3);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                sentIdx === idx ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* SVG Arc Visualizer */}
        <div className="w-full overflow-x-auto">
          <svg viewBox="0 0 700 185" className="w-full min-w-[540px] h-44">
            {sent.words.map((_, toIdx) => {
              const w = weights[toIdx] ?? 0;
              if (toIdx === activeIdx || w < 0.04) return null;
              // RTL positioning matching flex-1 buttons evenly across 700px width
              const n = sent.words.length;
              const x1 = 700 - ((activeIdx + 0.5) * 700) / n;
              const x2 = 700 - ((toIdx + 0.5) * 700) / n;
              const midX = (x1 + x2) / 2;
              const arcHeight = Math.min(145, 42 + Math.abs(x1 - x2) * 0.28);
              const yBase = 165;
              return (
                <path
                  key={toIdx}
                  d={`M ${x1} ${yBase} Q ${midX} ${yBase - arcHeight} ${x2} ${yBase}`}
                  fill="none"
                  stroke={w > 0.35 ? '#fbbf24' : '#38bdf8'}
                  strokeWidth={Math.max(1.5, w * 9)}
                  opacity={Math.max(0.22, w)}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Word Buttons aligned with SVG */}
          <div className="flex items-center justify-between gap-2 px-4 -mt-6">
            {sent.words.map((word, idx) => {
              const isAct = idx === activeIdx;
              const w = weights[idx] ?? 0;
              return (
                <button
                  key={`${word}-${idx}`}
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveIdx(idx);
                  }}
                  className={`flex-1 py-3 px-2 rounded-2xl font-extrabold text-base md:text-xl border transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    isAct
                      ? 'bg-amber-500 text-slate-950 border-amber-300 scale-105 shadow-lg shadow-amber-900/50'
                      : w > 0.3
                      ? 'bg-cyan-500/25 text-white border-cyan-400/60'
                      : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <span>{word}</span>
                  <span className={`text-[11px] font-mono ${isAct ? 'text-slate-900' : 'text-cyan-300'}`}>
                    {isAct ? 'נבחרה' : `${Math.round(w * 100)}%`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Insight */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center gap-3 text-sm md:text-base text-amber-100">
          <Eye className="w-5 h-5 text-amber-400 shrink-0" />
          <span>
            {sent.explanations[activeIdx] ??
              `המילה "${sent.words[activeIdx]}" שואבת הקשר מכל שאר המילים לפי עוצמת הקווים (האחוזים).`}
          </span>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>לחצו על "רוצים להעמיק? 🔬" למעלה כדי לראות את הנוסחה האמיתית של Q, K, V ואת מטריצת הקשב!</span>
        </div>
      </div>
    </div>
  );
};
