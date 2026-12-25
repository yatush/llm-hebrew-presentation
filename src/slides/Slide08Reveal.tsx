import React from 'react';
import { Sparkles, RotateCcw, Upload, TrendingDown, Cpu } from 'lucide-react';
import { useTraining } from '../context/TrainingContext';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

export const Slide08Reveal: React.FC = () => {
  const {
    datasetA,
    datasetB,
    statsA,
    statsB,
    isTrainingA,
    isTrainingB,
    isRevealed,
    setIsRevealed,
    lossHistory,
    trainToFull,
    retrainFromScratch,
    uploadCustomDataset,
  } = useTraining();

  const handleReveal = () => {
    soundEngine.playRevealFanfare();
    setIsRevealed(true);
    trainToFull();
  };

  const handleFileUpload = (slot: 'A' | 'B') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      uploadCustomDataset(slot, file.name.replace(/\.txt$/i, ''), text);
    };
    reader.readAsText(file, 'utf-8');
  };

  // Build SVG Loss Curve paths from real live Transformer training history (~3.8 -> ~0.3)
  const maxLoss = Math.max(
    3.9,
    ...lossHistory.map((p) => Math.max(p.lossA, p.lossB))
  );
  const minLoss = Math.max(
    0,
    Math.min(0.25, ...lossHistory.map((p) => Math.min(p.lossA, p.lossB))) - 0.1
  );

  const toX = (prog: number) => 40 + prog * 540;
  const toY = (loss: number) => 165 - ((loss - minLoss) / Math.max(0.5, maxLoss - minLoss)) * 140;

  const pathA = lossHistory
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.progress).toFixed(1)} ${toY(p.lossA).toFixed(1)}`)
    .join(' ');
  const pathB = lossHistory
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.progress).toFixed(1)} ${toY(p.lossB).toFixed(1)}`)
    .join(' ');

  const pctA = Math.round((statsA?.progress ?? 0) * 100);
  const pctB = Math.round((statsB?.progress ?? 0) * 100);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            🎭 רגע האמת — החשיפה הכפולה!
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            {isRevealed ? 'התעלומה נפתרה! 🔬 מדען vs 🎨 אמן' : 'במה עובדים שני האורחים — ומי הם באמת?'}
          </h2>
        </div>

        <DeepDiveDrawer
          title="מתחת למכסה המנוע: מה באמת התאמן בדפדפן שלכם?"
          subtitle="שקיפות מדעית מלאה — הארכיטקטורה של המודל שלנו מול LLM אמיתי"
          buttonLabel="מתחת למכסה המנוע 🔬"
          tabs={[
            {
              id: 'arch',
              label: 'הנתונים החיים של המודל שלנו',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    שני המודלים שפעלו ברקע הם <strong>טרנספורמרים אמיתיים מלאים (2 שכבות, 4 ראשי קשב, Pre-RMSNorm, Residual, Adam)</strong> שרצו בשני Web Workers במקביל! בשקופיות 1–4 שניהם עברו <strong>Pre-Training משותף בעברית</strong> (אות-אחרי-אות מרעש מוחלט!), ובשקופית 5 כל אחד עבר <strong>Fine-Tuning</strong> לעולם אחר!
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">פרמטרים (משקולות)</div>
                      <div className="text-xl font-black font-mono text-violet-300 mt-1">
                        {(statsA?.paramCount ?? 0).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">ממד Embedding / Hidden</div>
                      <div className="text-xl font-black font-mono text-cyan-300 mt-1">
                        {statsA?.embedDim ?? 24} / {statsA?.hiddenDim ?? 32}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">Cross-Entropy Loss</div>
                      <div className="text-xl font-black font-mono text-amber-300 mt-1">
                        {statsA?.loss.toFixed(2) ?? '—'} / {statsB?.loss.toFixed(2) ?? '—'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">Perplexity (e^Loss)</div>
                      <div className="text-xl font-black font-mono text-emerald-300 mt-1">
                        {statsA?.perplexity ?? '—'} / {statsB?.perplexity ?? '—'}
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'compare',
              label: 'השוואה ל-ChatGPT / Gemini',
              content: (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-right border-collapse">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400">
                        <th className="p-3">מאפיין</th>
                        <th className="p-3 text-cyan-300">המודל החי שלנו (בדפדפן)</th>
                        <th className="p-3 text-violet-300">LLM מודרני (Gemini / GPT)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      <tr>
                        <td className="p-3 font-bold">מספר פרמטרים</td>
                        <td className="p-3 font-mono">~70,000</td>
                        <td className="p-3 font-mono">100,000,000,000+ (מאות מיליארדים)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold">כמות טקסט באימון</td>
                        <td className="p-3">~20,000–40,000 מילים (ויקיפדיה)</td>
                        <td className="p-3">~15,000,000,000,000 טוקנים</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold">זמן וחומרת אימון</td>
                        <td className="p-3">~15 שניות על CPU של לפטופ</td>
                        <td className="p-3">חודשים על אלפי GPUs / TPUs</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold">העיקרון המתמטי</td>
                        <td className="p-3 text-emerald-300 font-bold" colSpan={2}>
                          ✨ בדיוק אותו עיקרון: Embeddings ← שכבות נוירונים ← Softmax ← Cross-Entropy Loss ← Gradient Descent!
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ),
            },
          ]}
        />
      </div>

      {!isRevealed ? (
        /* Pre-Reveal Suspense Stage */
        <div className="glass-card-bright rounded-3xl p-8 md:p-12 text-center space-y-8 border-amber-500/40 shadow-2xl">
          <div className="flex items-center justify-center gap-8 md:gap-16">
            <div className="space-y-2 animate-float">
              <div className="w-24 h-24 md:w-28 md:h-28 mx-auto rounded-full bg-violet-600/30 border-2 border-violet-400 flex items-center justify-center text-5xl shadow-xl shadow-violet-900/50">
                🟣
              </div>
              <div className="text-xl font-black text-violet-200">אורח א׳</div>
              <div className="text-xs text-slate-400">מה הניחוש של הכיתה?</div>
            </div>

            <div className="text-4xl font-black text-amber-400">🎭</div>

            <div className="space-y-2 animate-float" style={{ animationDelay: '0.7s' }}>
              <div className="w-24 h-24 md:w-28 md:h-28 mx-auto rounded-full bg-cyan-600/30 border-2 border-cyan-400 flex items-center justify-center text-5xl shadow-xl shadow-cyan-900/50">
                🔵
              </div>
              <div className="text-xl font-black text-cyan-200">אורח ב׳</div>
              <div className="text-xs text-slate-400">מה הניחוש של הכיתה?</div>
            </div>
          </div>

          <p className="text-lg md:text-2xl text-slate-200 max-w-2xl mx-auto">
            תנו לכיתה 10 שניות לנחש במה עובד כל אחד מהאורחים — ואז לחצו לחשיפה הכפולה!
          </p>

          <button
            onClick={handleReveal}
            className="inline-flex items-center gap-3 px-10 py-5 rounded-3xl bg-gradient-to-l from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-black text-xl md:text-2xl shadow-2xl shadow-amber-900/50 transition-all hover:scale-105 cursor-pointer animate-pulse-glow"
          >
            <Sparkles className="w-7 h-7" />
            <span>חשוף את האורחים ואת הסוד הגדול! 🎭</span>
          </button>
        </div>
      ) : (
        /* Unmasked Double Reveal! */
        <div className="space-y-4 animate-slide-up">
          {/* Plot Twist Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-l from-violet-950/90 via-indigo-950/90 to-cyan-950/90 border border-cyan-400/40 flex items-center gap-3">
            <Cpu className="w-7 h-7 text-cyan-300 shrink-0" />
            <p className="text-sm md:text-base text-white font-semibold">
              <strong className="text-amber-300">הטוויסט המטורף:</strong> אורח א׳ ואורח ב׳ לא הוקלטו מראש!
              הם היו <strong>שני מודלים אמיתיים של בינה מלאכותית שהתאמנו בזמן אמת בתוך הדפדפן שלכם</strong> בזמן שדיברנו — כל אחד על עולם טקסטים אחר!
            </p>
          </div>

          {/* Two Unmasked Model Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Model A: Harry Potter */}
            <div className="rounded-3xl p-5 bg-gradient-to-br from-amber-950/60 via-slate-900 to-rose-950/40 border border-amber-400/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/25 border border-cyan-400 flex items-center justify-center text-3xl">
                    {datasetA?.emoji ?? '🔬'}
                  </div>
                  <div>
                    <div className="text-xs text-cyan-300 font-bold">אורח א׳ נחשף!</div>
                    <h3 className="text-2xl font-black text-white">{datasetA?.realName ?? 'מדען (עולם המדע והמחקר)'}</h3>
                  </div>
                </div>
                <span className="font-mono text-sm font-black px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300">
                  {pctA}%
                </span>
              </div>
              <p className="text-xs text-slate-300">{datasetA?.subtitle}</p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">מילים באימון</div>
                  <div className="font-mono font-bold text-white">{datasetA?.wordCount.toLocaleString()}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">Loss נוכחי</div>
                  <div className="font-mono font-bold text-amber-300">{statsA?.loss.toFixed(2)}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">צעדי אימון</div>
                  <div className="font-mono font-bold text-emerald-300">{statsA?.step.toLocaleString()}</div>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-amber-200/80 hover:text-amber-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>החלף בטקסט משלך (.txt)</span>
                <input type="file" accept=".txt" onChange={handleFileUpload('A')} className="hidden" />
              </label>
            </div>

            {/* Model B: Pokémon */}
            <div className="rounded-3xl p-5 bg-gradient-to-br from-rose-950/60 via-slate-900 to-sky-950/40 border border-rose-400/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/25 border border-pink-400 flex items-center justify-center text-3xl">
                    {datasetB?.emoji ?? '🎨'}
                  </div>
                  <div>
                    <div className="text-xs text-pink-300 font-bold">אורח ב׳ נחשף!</div>
                    <h3 className="text-2xl font-black text-white">{datasetB?.realName ?? 'אמן (עולם האמנות והיצירה)'}</h3>
                  </div>
                </div>
                <span className="font-mono text-sm font-black px-3 py-1 rounded-xl bg-rose-500/20 text-rose-300">
                  {pctB}%
                </span>
              </div>
              <p className="text-xs text-slate-300">{datasetB?.subtitle}</p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">מילים באימון</div>
                  <div className="font-mono font-bold text-white">{datasetB?.wordCount.toLocaleString()}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">Loss נוכחי</div>
                  <div className="font-mono font-bold text-rose-300">{statsB?.loss.toFixed(2)}</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70">
                  <div className="text-slate-400">צעדי אימון</div>
                  <div className="font-mono font-bold text-emerald-300">{statsB?.step.toLocaleString()}</div>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-rose-200/80 hover:text-rose-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>החלף בטקסט משלך (.txt)</span>
                <input type="file" accept=".txt" onChange={handleFileUpload('B')} className="hidden" />
              </label>
            </div>
          </div>

          {/* Real Live Loss Curve Recorded Across the Presentation */}
          <div className="glass-card-bright rounded-3xl p-5 border-slate-700/80 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <TrendingDown className="w-4 h-4 text-emerald-400" />
                <span>ההוכחה החיה: גרף הטעות (Loss) שירד בזמן אמת לאורך המצגת!</span>
                {(isTrainingA || isTrainingB) && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 animate-pulse">
                    מאמן עכשיו...
                  </span>
                )}
              </div>

              <button
                onClick={() => {
                  soundEngine.playPop();
                  retrainFromScratch();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>אמן מחדש מהתחלה (~15 שנ׳)</span>
              </button>
            </div>

            <svg viewBox="0 0 600 185" className="w-full h-32">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((g) => (
                <line
                  key={g}
                  x1={40}
                  y1={25 + g * 140}
                  x2={580}
                  y2={25 + g * 140}
                  stroke="rgba(148,163,184,0.12)"
                  strokeWidth="1"
                />
              ))}
              {/* Axes labels */}
              <text x="12" y="32" fill="#94a3b8" fontSize="10">{maxLoss.toFixed(1)}</text>
              <text x="12" y="168" fill="#94a3b8" fontSize="10">{minLoss.toFixed(1)}</text>
              <text x="40" y="182" fill="#94a3b8" fontSize="10">שקופית 1 (0%)</text>
              <text x="530" y="182" fill="#94a3b8" fontSize="10">100% מאומן</text>

              {/* Vertical dashed marker where Shared Pre-Training ends & Fine-Tuning begins (19%) */}
              <line
                x1={toX(0.19)}
                y1={18}
                x2={toX(0.19)}
                y2={165}
                stroke="#22d3ee"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <text x={toX(0.19) + 6} y="28" fill="#22d3ee" fontSize="9.5" fontWeight="700">
                ⚡ תחילת Fine-Tuning (שקופית 5)
              </text>

              {pathA && <path d={pathA} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />}
              {pathB && <path d={pathB} fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />}
            </svg>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <span className="w-3 h-1 rounded bg-amber-400 inline-block" /> 🔬 מודל המדען
                </span>
                <span className="flex items-center gap-1.5 text-rose-300 font-bold">
                  <span className="w-3 h-1 rounded bg-rose-400 inline-block" /> 🎨 מודל האמן
                </span>
              </div>
              <span>מקור הדאטה: ויקיפדיה העברית (CC BY-SA 4.0)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
