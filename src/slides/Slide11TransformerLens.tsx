import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  HP_DEMO_SENTENCES,
  LiveHPWordTransformer,
} from '../ml/hpWordTransformer';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const FEATURED_SENTENCES = HP_DEMO_SENTENCES.slice(0, 6);

export const Slide11TransformerLens: React.FC = () => {
  const modelRef = useRef<LiveHPWordTransformer | null>(null);
  if (!modelRef.current) {
    modelRef.current = new LiveHPWordTransformer();
  }

  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(modelRef.current.loss);
  const [runNum, setRunNum] = useState(modelRef.current.runNumber);
  const [isTraining, setIsTraining] = useState(false);
  const [sentIdx, setSentIdx] = useState(1); // Default: "וולדמורט מול הארי" — dramatic L0->L1->L2->L3 shift!
  const [selectedLayer, setSelectedLayer] = useState(3);

  const curSentence = FEATURED_SENTENCES[sentIdx];

  // Live animated training loop (real 3-layer Transformer backprop + Adam!)
  useEffect(() => {
    if (!isTraining) return;
    let rafId = 0;
    let lastTick = performance.now();

    const step = (now: number) => {
      const m = modelRef.current!;
      if (m.epoch >= m.maxEpochs) {
        setIsTraining(false);
        return;
      }
      if (now - lastTick >= 55) {
        lastTick = now;
        const inc = Math.min(2, m.maxEpochs - m.epoch);
        m.trainEpochs(inc);
        setEpoch(m.epoch);
        setLoss(m.loss);
        if (m.epoch >= m.maxEpochs) {
          soundEngine.playPop();
          setIsTraining(false);
          return;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isTraining]);

  const handleToggleTrain = () => {
    soundEngine.playPop();
    const m = modelRef.current!;
    if (m.epoch >= m.maxEpochs) {
      m.reset();
      setEpoch(0);
      setLoss(m.loss);
      setRunNum(m.runNumber);
      setIsTraining(true);
    } else {
      setIsTraining((v) => !v);
    }
  };

  const handleResetAndTrain = () => {
    soundEngine.playPop();
    const m = modelRef.current!;
    m.reset();
    setEpoch(0);
    setLoss(m.loss);
    setRunNum(m.runNumber);
    setIsTraining(true);
  };

  // Live Logit Lens across Layers 0, 1, 2, 3!
  const snapshots = useMemo(() => {
    void epoch;
    void runNum;
    return modelRef.current!.inspectPrompt(curSentence.promptWords);
  }, [epoch, runNum, curSentence]);

  const activeSnap = snapshots[selectedLayer] ?? snapshots[snapshots.length - 1];
  const pctTrained = Math.round((epoch / modelRef.current.maxEpochs) * 100);
  const finalTop = snapshots[3]?.topPreds[0];
  const lastWordText = curSentence.promptWords[curSentence.promptWords.length - 1];

  const valToColor = (v: number) => {
    const clamped = Math.max(-1, Math.min(1, v * 2.2));
    if (clamped >= 0) {
      return `rgba(52, 211, 153, ${(0.15 + clamped * 0.85).toFixed(2)})`;
    }
    return `rgba(251, 113, 133, ${(0.15 + Math.abs(clamped) * 0.85).toFixed(2)})`;
  };

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-cyan-500/35 shadow-2xl px-6 md:px-8 py-3 gap-2 relative">
      {/* Top Bar: Title + Live 3-Layer Training Controls + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-xs font-extrabold">
            <Layers className="w-3.5 h-3.5 text-cyan-300" />
            <span>דוגמה אמיתית #2 • טרנספורמר אמיתי (3 קומות • {modelRef.current.paramCount.toLocaleString()} משקולות)</span>
          </span>
          <h2 className="text-lg md:text-xl font-black text-white">
            עדשת הצצה לשכבות (Logit Lens): מה כל קומה מבינה?
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleToggleTrain}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black shadow-lg transition hover:scale-105 cursor-pointer ${
              isTraining
                ? 'bg-amber-400 text-slate-950'
                : 'bg-gradient-to-l from-emerald-400 to-cyan-400 text-slate-950'
            }`}
          >
            {isTraining ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>
              {isTraining
                ? 'מאמן 3 קומות...'
                : epoch >= modelRef.current.maxEpochs
                ? 'אמן ריצה חדשה!'
                : 'הפעל אימון חי!'}
            </span>
          </button>

          <button
            onClick={handleResetAndTrain}
            title="ריצה חדשה לגמרי באנימציה"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isTraining ? 'animate-spin text-emerald-300' : ''}`} />
          </button>

          <div className="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-slate-700 text-[11px] font-mono flex items-center gap-2">
            <span className="text-violet-300 font-bold">ריצה #{runNum}</span>
            <span className="text-slate-600">|</span>
            <span className={epoch === 0 ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
              {pctTrained}%
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-300">טעות: {loss.toFixed(2)}</span>
          </div>

          <DeepDiveDrawer
            title="מה זה Logit Lens? הצצה לתוך קומות של טרנספורמר אמיתי!"
            subtitle={`טרנספורמר סיבתי אמיתי (3 קומות, ${modelRef.current.paramCount.toLocaleString()} פרמטרים, אופטימייזר Adam) שרץ על המחשב שלך`}
            tabs={[
              {
                id: 'lens',
                label: 'איך מציצים לתוך כל קומה?',
                content: (
                  <div className="space-y-3 text-xs md:text-sm text-slate-200 leading-relaxed">
                    <p>
                      בטרנספורמר אמיתי, כל קומה (קומה 1, 2, 3...) מעדכנת את אותו זרם מספרים (<strong>Residual Stream</strong>). לכן חוקרים המציאו את <strong>Logit Lens</strong>: במקום לחכות לסוף קומה 3, לוקחים את המצב של המילה האחרונה כבר אחרי <strong>קומה 0, קומה 1 וקומה 2</strong> ושואלים את שכבת הפלט: <em>"מה היית מנחש אם היינו עוצרים כאן?"</em>
                    </p>
                    <div className="p-3 rounded-2xl bg-slate-950 border border-cyan-500/40 font-mono text-xs text-cyan-300 text-center" dir="ltr">
                      Layer 0 (Embeddings) → Layer 1 (Attn+MLP) → Layer 2 (Attn+MLP) → Layer 3 (Attn+MLP) → Output
                    </div>
                    <p className="text-slate-300">
                      נסו ללחוץ על <strong>"וולדמורט מול הארי"</strong> מול <strong>"הארי מול וולדמורט"</strong>: בשניהם המילה האחרונה היא <strong>"וצעק"</strong>, ולכן <strong>קומה 0</strong> לא יודעת מה לענות! רק כשהקומות 1–3 מסתכלות אחורה עם מנגנון הקשב (Attention) הן מבינות מי תוקף את מי — ובוחרות <strong>"אבדה"</strong> מול <strong>"אקספליארמוס"</strong>!
                    </p>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Sentence Selector Strip */}
      <div className="flex flex-wrap items-center gap-1.5 z-10">
        <span className="text-xs font-bold text-slate-400 ml-1">בחרו משפט (שימו לב לסוף הזהה!):</span>
        {FEATURED_SENTENCES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => {
              soundEngine.playPop();
              setSentIdx(idx);
            }}
            className={`px-3 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer ${
              sentIdx === idx
                ? 'bg-cyan-400 border-cyan-300 text-slate-950 shadow'
                : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Sentence Live Meaning-Flow Strip (Attention Rollout into Last Word!) */}
      <div className="rounded-3xl bg-slate-950/90 border border-violet-500/40 px-4 py-2.5 space-y-2 z-10">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-violet-200">
            <Eye className="w-4 h-4 text-amber-300" />
            <span>
              ממי המילה האחרונה (<strong className="text-cyan-300">"{lastWordText}"</strong>) קיבלה משמעות עד{' '}
              <strong className="text-amber-300">{activeSnap?.title}</strong>?
            </span>
          </span>
          <span className="text-[11px] font-bold text-slate-400">
            נמדד ישירות: כמה כל מילה השפיעה בפועל על הוקטור (כולל כל השרשראות וה-MLP)!
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {curSentence.promptWords.map((word, idx) => {
            const share = activeSnap?.meaningSources[idx] ?? 0;
            const sharePct = Math.round(share * 100);
            const isLast = idx === curSentence.promptWords.length - 1;
            const isHot = !isLast && sharePct >= 14;
            return (
              <div
                key={`${word}-${idx}`}
                className={`px-3.5 py-1.5 rounded-2xl border-2 text-center transition-all duration-300 ${
                  isHot
                    ? 'bg-amber-500/25 border-amber-400 shadow-lg shadow-amber-950/50 scale-105'
                    : isLast
                    ? 'bg-cyan-500/15 border-cyan-400/70'
                    : 'bg-slate-900/80 border-slate-700/80 opacity-75'
                }`}
              >
                <div className="font-black text-base md:text-lg text-white">{word}</div>
                <div
                  className={`text-[10px] font-mono font-black ${
                    isHot ? 'text-amber-300' : isLast ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  {isLast ? `מעצמה ${sharePct}%` : `תרמה ${sharePct}%`}
                </div>
              </div>
            );
          })}

          <span className="text-xl font-black text-slate-500 px-1">←</span>

          <div
            className={`px-4 py-1.5 rounded-2xl border-2 text-center ${
              epoch === 0
                ? 'bg-rose-950/40 border-rose-400/50'
                : finalTop?.word === curSentence.targetWord
                ? 'bg-emerald-500/20 border-emerald-400'
                : 'bg-amber-500/15 border-amber-400/60'
            }`}
          >
            <div className="font-black text-base md:text-lg text-white">
              {activeSnap?.topPreds[0]?.word ?? '?'}
            </div>
            <div className="text-[10px] font-mono font-bold text-emerald-300">
              יעד: {curSentence.targetWord}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Clickable Floor Cards: Live Logit Lens (Layer 0 -> Layer 1 -> Layer 2 -> Layer 3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-1 items-stretch z-10">
        {snapshots.map((sn) => {
          const isSel = sn.layer === selectedLayer;
          const top1 = sn.topPreds[0];
          const isCorrect = top1?.word === curSentence.targetWord;

          // Top 2 earlier source words contributing meaning to the last word up to this floor
          const earlierSources = curSentence.promptWords
            .slice(0, -1)
            .map((w, idx) => ({ word: w, pct: Math.round((sn.meaningSources[idx] ?? 0) * 100) }))
            .filter((x) => x.pct >= 8)
            .sort((a, b) => b.pct - a.pct)
            .slice(0, 2);

          return (
            <button
              key={sn.layer}
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setSelectedLayer(sn.layer);
              }}
              className={`rounded-3xl p-3 border-2 text-right flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                isSel
                  ? 'bg-slate-900/95 border-amber-400 ring-2 ring-amber-400/30 shadow-xl scale-[1.01]'
                  : 'bg-slate-950/85 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="space-y-1.5 w-full">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                      sn.layer === 0
                        ? 'bg-slate-800 text-slate-300'
                        : sn.layer === 3
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    }`}
                  >
                    {sn.layer === 0 ? 'קומה 0 (כניסה)' : `אחרי קומה ${sn.layer}`}
                  </span>
                  {epoch > 0 && isCorrect && (
                    <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
                  )}
                </div>

                {/* Live 20-number vector of the last word at THIS floor! */}
                <div className="space-y-0.5">
                  <div className="text-[10px] font-bold text-slate-400">
                    הוקטור של "{lastWordText}" בקומה {sn.layer}:
                  </div>
                  <div
                    className="w-full grid gap-0.5 h-3.5"
                    style={{ gridTemplateColumns: `repeat(${sn.lastWordVec.length}, minmax(0, 1fr))` }}
                    dir="ltr"
                  >
                    {sn.lastWordVec.map((v, d) => (
                      <div
                        key={d}
                        className="rounded-[2px] border border-white/10 transition-colors duration-200"
                        style={{ backgroundColor: valToColor(v) }}
                      />
                    ))}
                  </div>
                </div>

                {/* Cumulative Meaning Sources into the Last Word */}
                <div className="text-[10.5px] font-bold text-amber-200/90 truncate">
                  {sn.layer === 0
                    ? `רק "${lastWordText}" (עוד לא קיבלה משמעות)`
                    : earlierSources.length > 0
                    ? `קיבלה מ: ${earlierSources.map((s) => `${s.word} (${s.pct}%)`).join(' + ')}`
                    : 'עדיין מתפזרת על כל המשפט'}
                </div>
              </div>

              {/* Top 3 Logit Lens Predictions for this Floor */}
              <div className="space-y-1.5 w-full">
                {sn.topPreds.map((pred, pIdx) => {
                  const pct = Math.round(pred.prob * 100);
                  const hit = pred.word === curSentence.targetWord;
                  return (
                    <div key={pred.word} className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className={hit ? 'text-emerald-300 font-black' : pIdx === 0 ? 'text-white' : 'text-slate-400'}>
                          {pred.word}
                        </span>
                        <span className="font-mono text-[11px] text-slate-300">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: hit ? '#34d399' : pIdx === 0 ? '#38bdf8' : '#64748b',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Insight Strip */}
      <div className="px-4 py-2 rounded-2xl bg-cyan-950/40 border border-cyan-400/35 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-cyan-100 z-10">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>
            {epoch === 0
              ? 'לפני אימון: כל 9,570 המשקולות אקראיות! לחצו למעלה על "הפעל אימון חי!" וראו איך קומות 1–3 לומדות לחבר את המשפט!'
              : curSentence.hint}
          </span>
        </div>
      </div>
    </div>
  );
};
