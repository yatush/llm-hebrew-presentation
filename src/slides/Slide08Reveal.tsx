import React from 'react';
import { Cpu, FlaskConical, Palette, RotateCcw, Sparkles, TrendingDown, Upload } from 'lucide-react';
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

  const maxLoss = Math.max(3.9, ...lossHistory.map((p) => Math.max(p.lossA, p.lossB)));
  const minLoss = Math.max(0, Math.min(0.25, ...lossHistory.map((p) => Math.min(p.lossA, p.lossB))) - 0.1);

  const toX = (prog: number) => 40 + prog * 540;
  const toY = (loss: number) => 160 - ((loss - minLoss) / Math.max(0.5, maxLoss - minLoss)) * 135;

  const pathA = lossHistory
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.progress).toFixed(1)} ${toY(p.lossA).toFixed(1)}`)
    .join(' ');
  const pathB = lossHistory
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.progress).toFixed(1)} ${toY(p.lossB).toFixed(1)}`)
    .join(' ');

  const pctA = Math.round((statsA?.progress ?? 0) * 100);
  const pctB = Math.round((statsB?.progress ?? 0) * 100);

  return (
    <div className="w-full rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-amber-500/35 shadow-2xl px-6 md:px-10 py-3.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-extrabold">
            רגע האמת • החשיפה הכפולה!
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
            {isRevealed ? 'התעלומה נפתרה: מדען מול אמן — שהתאמנו כאן בזמן אמת!' : 'במה עובדים שני האורחים — ומי הם באמת?'}
          </h2>
        </div>

        <DeepDiveDrawer
          title="מתחת למכסה המנוע: מה באמת התאמן בדפדפן שלכם?"
          subtitle="שקיפות הנדסית מלאה — שני הטרנספורמרים שרצו אצלכם בדפדפן מול ChatGPT ו-Gemini"
          buttonLabel="מתחת למכסה המנוע"
          tabs={[
            {
              id: 'arch',
              label: 'הנתונים החיים של המודלים שלנו',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    אורח א׳ ואורח ב׳ הם <strong>שני טרנספורמרים אמיתיים מלאים (2 קומות, 4 ראשי קשב, Pre-RMSNorm, כביש עוקף Residual ואופטימייזר Adam)</strong> שרצו בשני Web Workers במקביל! בשקפים 1–5 שניהם עברו <strong>אימון בסיס משותף בעברית</strong> (אות-אחרי-אות מאפס!), ומשקף 6 כל אחד עבר <strong>התמחות (Fine-Tuning)</strong> על עולם אחר!
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">משקולות בכל מודל</div>
                      <div className="text-xl font-black font-mono text-violet-300 mt-1">
                        {(statsA?.paramCount ?? 35896).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">ממד מפה / נוירונים</div>
                      <div className="text-xl font-black font-mono text-cyan-300 mt-1">
                        {statsA?.embedDim ?? 44} / {statsA?.hiddenDim ?? 88}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">טעות נוכחית (Loss)</div>
                      <div className="text-xl font-black font-mono text-amber-300 mt-1">
                        {statsA?.loss.toFixed(2) ?? '—'} / {statsB?.loss.toFixed(2) ?? '—'}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs text-slate-400">צעדי אימון שבוצעו</div>
                      <div className="text-xl font-black font-mono text-emerald-300 mt-1">
                        {statsA?.step ?? 1350} / 1,350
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
                        <th className="p-3 text-cyan-300">הטרנספורמר החי שלנו (בדפדפן)</th>
                        <th className="p-3 text-violet-300">מודל ענק (Gemini / ChatGPT)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      <tr>
                        <td className="p-3 font-bold">מספר משקולות</td>
                        <td className="p-3 font-mono">35,896</td>
                        <td className="p-3 font-mono">100,000,000,000+ (מאות מיליארדים)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold">קומות טרנספורמר</td>
                        <td className="p-3">2 קומות × 4 ראשי קשב</td>
                        <td className="p-3">32 עד 120 קומות × עשרות ראשי קשב</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold">זמן וחומרת אימון</td>
                        <td className="p-3">~15 שניות על הדפדפן שלכם!</td>
                        <td className="p-3">חודשים על אלפי שבבי GPU / TPU</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold">4 השלבים במכונה</td>
                        <td className="p-3 text-emerald-300 font-bold" colSpan={2}>
                          בדיוק אותם 4 שלבים שלמדנו: 1. מספרים ← 2. אזורי רעיונות ← 3. חיבור חצים לסיפור ← 4. רשת נוירונים וסיכויים!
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
        <div className="flex-1 flex flex-col items-center justify-center rounded-3xl bg-slate-950/85 border border-amber-500/35 p-8 text-center space-y-7">
          <div className="flex items-center justify-center gap-8 md:gap-16">
            <div className="space-y-2 animate-float">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 border-2 border-violet-300 flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-violet-900/50">
                א׳
              </div>
              <div className="text-xl font-black text-violet-200">אורח א׳</div>
              <div className="text-xs text-slate-400">מה הניחוש של הכיתה?</div>
            </div>

            <div className="px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-2xl font-black text-amber-300">
              VS
            </div>

            <div className="space-y-2 animate-float" style={{ animationDelay: '0.7s' }}>
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border-2 border-cyan-300 flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-cyan-900/50">
                ב׳
              </div>
              <div className="text-xl font-black text-cyan-200">אורח ב׳</div>
              <div className="text-xs text-slate-400">מה הניחוש של הכיתה?</div>
            </div>
          </div>

          <p className="text-lg md:text-2xl text-slate-200 max-w-2xl mx-auto font-semibold">
            תנו לכיתה 10 שניות לצעוק במה עובד כל אחד משני האורחים — ואז לחצו לחשיפה הכפולה!
          </p>

          <button
            onClick={handleReveal}
            className="inline-flex items-center gap-3 px-10 py-4 rounded-3xl bg-gradient-to-l from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-black text-xl md:text-2xl shadow-2xl shadow-amber-900/50 transition-all hover:scale-105 cursor-pointer animate-pulse-glow"
          >
            <Sparkles className="w-7 h-7" />
            <span>חשוף את האורחים ואת הסוד הגדול!</span>
          </button>
        </div>
      ) : (
        /* Unmasked Double Reveal! */
        <div className="flex-1 flex flex-col justify-between space-y-3 animate-slide-up">
          {/* Plot Twist Banner */}
          <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-l from-violet-950/90 via-indigo-950/90 to-cyan-950/90 border border-cyan-400/40 flex items-center gap-3">
            <Cpu className="w-6 h-6 text-cyan-300 shrink-0" />
            <p className="text-xs md:text-sm text-white font-semibold">
              <strong className="text-amber-300">הטוויסט הגדול:</strong> אורח א׳ ואורח ב׳ לא הוקלטו מראש! הם <strong>שני טרנספורמרים אמיתיים שהתחילו מאותיות אקראיות בשקף 1 והתאמנו בזמן אמת בדפדפן שלכם</strong> לאורך המצגת!
            </p>
          </div>

          {/* Two Unmasked Model Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Model A: Scientist */}
            <div className="rounded-2xl p-3.5 bg-gradient-to-br from-amber-950/55 via-slate-900 to-slate-950 border border-amber-400/50 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center">
                    <FlaskConical className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-[11px] text-amber-300 font-bold">אורח א׳ נחשף!</div>
                    <h3 className="text-lg font-black text-white">{datasetA?.realName ?? 'מדען (עולם המדע והמחקר)'}</h3>
                  </div>
                </div>
                <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-xl bg-amber-500/20 text-amber-300">
                  {pctA}% מאומן
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="py-1.5 px-2 rounded-xl bg-slate-950/75">
                  <div className="text-slate-400">משקולות</div>
                  <div className="font-mono font-bold text-white">{(statsA?.paramCount ?? 35896).toLocaleString()}</div>
                </div>
                <div className="py-1.5 px-2 rounded-xl bg-slate-950/75">
                  <div className="text-slate-400">טעות (Loss)</div>
                  <div className="font-mono font-bold text-amber-300">{statsA?.loss.toFixed(2)}</div>
                </div>
                <div className="py-1.5 px-2 rounded-xl bg-slate-950/75">
                  <div className="text-slate-400">צעדי אימון</div>
                  <div className="font-mono font-bold text-emerald-300">{statsA?.step.toLocaleString()}</div>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-amber-200/80 hover:text-amber-200 cursor-pointer">
                <Upload className="w-3 h-3" />
                <span>החלף בטקסט משלך (.txt) ואמן מחדש!</span>
                <input type="file" accept=".txt" onChange={handleFileUpload('A')} className="hidden" />
              </label>
            </div>

            {/* Model B: Artist */}
            <div className="rounded-2xl p-3.5 bg-gradient-to-br from-rose-950/55 via-slate-900 to-slate-950 border border-rose-400/50 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400 flex items-center justify-center">
                    <Palette className="w-5 h-5 text-rose-300" />
                  </div>
                  <div>
                    <div className="text-[11px] text-rose-300 font-bold">אורח ב׳ נחשף!</div>
                    <h3 className="text-lg font-black text-white">{datasetB?.realName ?? 'אמן (עולם האמנות והיצירה)'}</h3>
                  </div>
                </div>
                <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-xl bg-rose-500/20 text-rose-300">
                  {pctB}% מאומן
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="py-1.5 px-2 rounded-xl bg-slate-950/75">
                  <div className="text-slate-400">משקולות</div>
                  <div className="font-mono font-bold text-white">{(statsB?.paramCount ?? 35896).toLocaleString()}</div>
                </div>
                <div className="py-1.5 px-2 rounded-xl bg-slate-950/75">
                  <div className="text-slate-400">טעות (Loss)</div>
                  <div className="font-mono font-bold text-rose-300">{statsB?.loss.toFixed(2)}</div>
                </div>
                <div className="py-1.5 px-2 rounded-xl bg-slate-950/75">
                  <div className="text-slate-400">צעדי אימון</div>
                  <div className="font-mono font-bold text-emerald-300">{statsB?.step.toLocaleString()}</div>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-rose-200/80 hover:text-rose-200 cursor-pointer">
                <Upload className="w-3 h-3" />
                <span>החלף בטקסט משלך (.txt) ואמן מחדש!</span>
                <input type="file" accept=".txt" onChange={handleFileUpload('B')} className="hidden" />
              </label>
            </div>
          </div>

          {/* Live Loss Curve */}
          <div className="rounded-2xl bg-slate-950/85 border border-slate-800 px-4 py-2.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <TrendingDown className="w-4 h-4 text-emerald-400" />
                <span>גרף הטעות החי (Loss) שירד מ-3.7 ל-0.1 בזמן שהתקדמנו בשקפים:</span>
                {(isTrainingA || isTrainingB) && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 animate-pulse">
                    מאמן עכשיו...
                  </span>
                )}
              </div>

              <button
                onClick={() => {
                  soundEngine.playPop();
                  retrainFromScratch();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>אמן מחדש מאפס מול הכיתה!</span>
              </button>
            </div>

            <svg viewBox="0 0 600 178" className="w-full h-24">
              {[0, 0.25, 0.5, 0.75, 1].map((g) => (
                <line
                  key={g}
                  x1={40}
                  y1={25 + g * 135}
                  x2={580}
                  y2={25 + g * 135}
                  stroke="rgba(148,163,184,0.12)"
                  strokeWidth="1"
                />
              ))}
              <text x="12" y="32" fill="#94a3b8" fontSize="10">{maxLoss.toFixed(1)}</text>
              <text x="12" y="162" fill="#94a3b8" fontSize="10">{minLoss.toFixed(1)}</text>
              <text x="40" y="175" fill="#94a3b8" fontSize="10">שקף 1 (0% — רעש)</text>
              <text x="515" y="175" fill="#94a3b8" fontSize="10">100% מאומן</text>

              <line
                x1={toX(0.19)}
                y1={18}
                x2={toX(0.19)}
                y2={160}
                stroke="#22d3ee"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.8"
              />
              <text x={320} y="28" textAnchor="middle" fill="#22d3ee" fontSize="10.5" fontWeight="800">
                ← משקף 6: פיצול מעברית משותפת להתמחות (מדען מול אמן!)
              </text>

              {pathA && <path d={pathA} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />}
              {pathB && <path d={pathB} fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <span className="w-3 h-1 rounded bg-amber-400 inline-block" /> מודל א׳: מדען
                </span>
                <span className="flex items-center gap-1.5 text-rose-300 font-bold">
                  <span className="w-3 h-1 rounded bg-rose-400 inline-block" /> מודל ב׳: אמן
                </span>
              </div>
              <span>שלב א׳: עברית יומיומית משותפת ← שלב ב׳: התמחות בעולם המדע מול עולם האמנות</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
