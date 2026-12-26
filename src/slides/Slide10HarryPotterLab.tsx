import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dices,
  FastForward,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  StepForward,
  Wand2,
  X,
} from 'lucide-react';
import { HP_TRAIN_META, HP_WORDS } from '../data/harryPotterCorpusData';
import {
  LiveHPWord2Vec,
  resolveHPWordIndex,
  type ExpressionTerm,
} from '../ml/hpWord2Vec';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const BEATS = [
  { id: 'train', pill: 'א. אימון חי בדפדפן' },
  { id: 'math', pill: 'ב. מתמטיקה של מילים' },
  { id: 'detective', pill: 'ג. בלש הממדים (1–24)' },
] as const;

interface Preset {
  label: string;
  terms: Array<{ op: '+' | '-'; word: string }>;
}

const PRESETS: Preset[] = [
  {
    label: 'ג׳יימס + (אמא - אבא)',
    terms: [
      { op: '+', word: 'ג׳יימס' },
      { op: '+', word: 'אמא' },
      { op: '-', word: 'אבא' },
    ],
  },
  {
    label: 'הארי + (אמא - אבא)',
    terms: [
      { op: '+', word: 'הארי' },
      { op: '+', word: 'אמא' },
      { op: '-', word: 'אבא' },
    ],
  },
  {
    label: 'רון + (בת - בן)',
    terms: [
      { op: '+', word: 'רון' },
      { op: '+', word: 'בת' },
      { op: '-', word: 'בן' },
    ],
  },
  {
    label: 'דמבלדור + (אמא - אבא)',
    terms: [
      { op: '+', word: 'דמבלדור' },
      { op: '+', word: 'אמא' },
      { op: '-', word: 'אבא' },
    ],
  },
  {
    label: 'וולדמורט + (אמא - אבא)',
    terms: [
      { op: '+', word: 'וולדמורט' },
      { op: '+', word: 'אמא' },
      { op: '-', word: 'אבא' },
    ],
  },
  {
    label: 'הארי + (סלית׳רין - גריפינדור)',
    terms: [
      { op: '+', word: 'הארי' },
      { op: '+', word: 'סלית׳רין' },
      { op: '-', word: 'גריפינדור' },
    ],
  },
  {
    label: 'הדוויג + (רון - הארי)',
    terms: [
      { op: '+', word: 'הדוויג' },
      { op: '+', word: 'רון' },
      { op: '-', word: 'הארי' },
    ],
  },
];

const SHOWCASE_WORDS = [
  { word: 'ג׳יימס', color: 'text-violet-300' },
  { word: 'לילי', color: 'text-violet-300' },
  { word: 'הארי', color: 'text-cyan-300' },
  { word: 'הרמיוני', color: 'text-cyan-300' },
  { word: 'וולדמורט', color: 'text-rose-300' },
  { word: 'הדוויג', color: 'text-emerald-300' },
];

const CATEGORY_COLORS: Record<string, string> = {
  'תלמידים': '#38bdf8',
  'הורים ומבוגרים': '#a78bfa',
  'מורים ונבלים': '#fb7185',
  'בתים': '#fbbf24',
  'חיות ויצורים': '#34d399',
  'קסם וחפצים': '#f472b6',
  'מקומות': '#22d3ee',
  'מושגים': '#94a3b8',
};

interface WordChipInputProps {
  value: string;
  onChange: (v: string) => void;
  valid: boolean;
  accentClass: string;
  removable: boolean;
  onRemove?: () => void;
}

const WordChipInput: React.FC<WordChipInputProps> = ({
  value,
  onChange,
  valid,
  accentClass,
  removable,
  onRemove,
}) => {
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = value.trim().replace(/['"`]/g, '׳');
    if (!q) return HP_WORDS.slice(0, 20);
    const qNoG = q.replace(/׳/g, '');
    const matches = HP_WORDS.filter(
      (e) =>
        e.word.includes(q) ||
        e.word.replace(/׳/g, '').includes(qNoG) ||
        e.category.includes(q)
    );
    return matches.length > 0 ? matches.slice(0, 18) : HP_WORDS.slice(0, 14);
  }, [value]);

  return (
    <div className="relative min-w-[104px] max-w-[140px] flex-1">
      <div className="relative flex items-center">
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder="מילה..."
          className={`w-full px-2.5 py-1.5 rounded-xl bg-slate-900/95 border-2 text-center font-black text-sm md:text-base text-white focus:outline-none transition ${
            valid ? accentClass : 'border-rose-500/80'
          }`}
        />
        {removable && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            title="הסר מילה"
            className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-slate-800 hover:bg-rose-600 border border-slate-600 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition"
          >
            <X className="w-3 h-3" />
          </button>
        )}
        {!valid && value.trim().length > 0 && (
          <AlertCircle className="w-3.5 h-3.5 text-rose-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
      </div>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-60 z-50 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 max-h-48 overflow-y-auto">
          <div className="px-2 py-1 text-[10px] font-bold text-slate-400 flex items-center gap-1 border-b border-slate-800 mb-1">
            <Search className="w-3 h-3" />
            <span>מילון הארי פוטר ({HP_WORDS.length} מילים):</span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {suggestions.map((item) => (
              <button
                key={item.word}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  soundEngine.playPop();
                  onChange(item.word);
                  setOpen(false);
                }}
                className="flex items-center justify-between gap-1 px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-violet-600/45 text-right text-xs font-bold text-white transition cursor-pointer"
              >
                <span className="truncate">{item.word}</span>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[item.category] ?? '#94a3b8' }}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

let termCounter = 10;

export const Slide10HarryPotterLab: React.FC = () => {
  const modelRef = useRef<LiveHPWord2Vec | null>(null);
  if (!modelRef.current) {
    modelRef.current = new LiveHPWord2Vec();
  }

  const [beat, setBeat] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(modelRef.current.loss);
  const [isTraining, setIsTraining] = useState(false);
  const [comparedRank, setComparedRank] = useState(0);
  const [selectedDim, setSelectedDim] = useState(0);
  const [showDimAnalysis, setShowDimAnalysis] = useState(false);
  const [runNum, setRunNum] = useState(modelRef.current.runNumber);
  const [probeWord, setProbeWord] = useState('הארי');

  const [terms, setTerms] = useState<ExpressionTerm[]>([
    { id: 't1', op: '+', word: 'ג׳יימס' },
    { id: 't2', op: '+', word: 'אמא' },
    { id: 't3', op: '-', word: 'אבא' },
  ]);

  // Presenter clicker / keyboard stepping through the 3 beats
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'PageDown') {
        if (beat < BEATS.length - 1) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat((b) => b + 1);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        if (beat > 0) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat((b) => b - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [beat]);

  // Real-time animated SGD training loop running right in the browser!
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
      if (now - lastTick >= 45) {
        lastTick = now;
        const stepSize = Math.min(2, m.maxEpochs - m.epoch);
        m.trainEpochs(stepSize);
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

  const handleReset = () => {
    soundEngine.playPop();
    setIsTraining(false);
    setShowDimAnalysis(false);
    modelRef.current!.reset();
    setEpoch(0);
    setLoss(modelRef.current!.loss);
    setRunNum(modelRef.current!.runNumber);
  };

  const handleResetAndTrain = () => {
    soundEngine.playPop();
    setShowDimAnalysis(false);
    modelRef.current!.reset();
    setEpoch(0);
    setLoss(modelRef.current!.loss);
    setRunNum(modelRef.current!.runNumber);
    setIsTraining(true);
  };

  const handleStep = (n: number) => {
    soundEngine.playPop();
    setIsTraining(false);
    const m = modelRef.current!;
    const remaining = Math.max(0, m.maxEpochs - m.epoch);
    if (remaining === 0) return;
    m.trainEpochs(Math.min(n, remaining));
    setEpoch(m.epoch);
    setLoss(m.loss);
  };

  const handleJumpFull = () => {
    soundEngine.playPop();
    setIsTraining(false);
    const m = modelRef.current!;
    const remaining = Math.max(0, m.maxEpochs - m.epoch);
    if (remaining > 0) {
      m.trainEpochs(remaining);
      setEpoch(m.epoch);
      setLoss(m.loss);
    }
  };

  const evalRes = useMemo(() => {
    void epoch;
    void runNum;
    return modelRef.current!.evaluateExpression(terms, 5);
  }, [epoch, runNum, terms]);

  const topMatch = evalRes.matches[0] ?? null;
  const comparedMatch = evalRes.matches[comparedRank] ?? topMatch;

  const dimExtremes = useMemo(() => {
    void epoch;
    void runNum;
    return modelRef.current!.getDimensionExtremes(selectedDim, 4);
  }, [epoch, runNum, selectedDim]);

  const dimAnalysis = useMemo(() => {
    void epoch;
    void runNum;
    return modelRef.current!.analyzeDimension(selectedDim);
  }, [epoch, runNum, selectedDim]);

  const probeIdx = resolveHPWordIndex(probeWord);
  const nearestNeighbors = useMemo(() => {
    void epoch;
    void runNum;
    return probeIdx >= 0 ? modelRef.current!.getNearestNeighbors(probeIdx, 5) : [];
  }, [epoch, runNum, probeIdx]);

  const valToColor = (v: number) => {
    const clamped = Math.max(-1, Math.min(1, v * 2.2));
    if (clamped >= 0) {
      const a = 0.15 + clamped * 0.85;
      return `rgba(52, 211, 153, ${a.toFixed(2)})`;
    }
    const a = 0.15 + Math.abs(clamped) * 0.85;
    return `rgba(251, 113, 133, ${a.toFixed(2)})`;
  };

  const isShiftPattern =
    terms.length === 3 &&
    terms[0].op === '+' &&
    terms[1].op === '+' &&
    terms[2].op === '-';

  const applyPreset = (p: Preset) => {
    soundEngine.playPop();
    setComparedRank(0);
    setTerms(
      p.terms.map((t, i) => ({ id: `p-${i}-${++termCounter}`, op: t.op, word: t.word }))
    );
  };

  const addTerm = () => {
    if (terms.length >= 6) return;
    soundEngine.playPop();
    const used = new Set(terms.map((t) => t.word));
    const candidate = HP_WORDS.find((w) => !used.has(w.word))?.word ?? 'קסם';
    setTerms((prev) => [...prev, { id: `t-${++termCounter}`, op: '+', word: candidate }]);
  };

  const randomize = () => {
    soundEngine.playPop();
    const pick = () => HP_WORDS[Math.floor(Math.random() * HP_WORDS.length)].word;
    const a = pick();
    let b = pick();
    while (b === a) b = pick();
    let c = pick();
    while (c === a || c === b) c = pick();
    setComparedRank(0);
    setTerms([
      { id: `r1-${++termCounter}`, op: '+', word: a },
      { id: `r2-${++termCounter}`, op: '+', word: b },
      { id: `r3-${++termCounter}`, op: '-', word: c },
    ]);
  };

  const pctTrained = Math.round((epoch / modelRef.current.maxEpochs) * 100);

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-amber-500/35 shadow-2xl px-6 md:px-8 py-3.5 gap-2 relative">
      {/* Top Bar: Beat Pills + Compact Status + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-extrabold">
            <Wand2 className="w-3.5 h-3.5 text-amber-300" />
            <span>מעבדת הארי פוטר ({HP_WORDS.length} מילים)</span>
          </span>
          {BEATS.map((b, idx) => {
            const active = idx === beat;
            const done = idx < beat;
            return (
              <button
                key={b.id}
                onClick={() => {
                  soundEngine.playPop();
                  setBeat(idx);
                }}
                className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-amber-400 to-emerald-400 text-slate-950 shadow-lg scale-105'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.pill}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-slate-700 text-[11px] font-mono flex items-center gap-2">
            <span className="text-violet-300 font-bold">ריצה #{runNum}</span>
            <span className="text-slate-600">|</span>
            <span className={epoch === 0 ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
              אימון: {pctTrained}%
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-300">טעות: {loss.toFixed(2)}</span>
          </div>

          <DeepDiveDrawer
            title="אימון חי בדפדפן ופענוח הממדים (Interpretability)"
            subtitle={`Weighted SGD על Shifted-PPMI • ${HP_TRAIN_META.sentences.toLocaleString()} משפטים • ${HP_TRAIN_META.vocabSize} מילים ב-${HP_TRAIN_META.embeddingDim} ממדים`}
            tabs={[
              {
                id: 'live-sgd',
                label: 'אלגוריתם האימון שרץ עכשיו על המחשב שלך',
                content: (
                  <div className="space-y-3 text-sm text-slate-200">
                    <p>
                      המחשב שלך ממש עכשיו מאמן מאפס <strong>{HP_TRAIN_META.vocabSize} וקטורים בני {HP_TRAIN_META.embeddingDim} מספרים</strong> באמצעות ירידה במדרון (SGD) על <strong>{HP_TRAIN_META.pairCount.toLocaleString()} זוגות הקשר</strong> שחולצו מ-{HP_TRAIN_META.sentences.toLocaleString()} משפטים בעברית מעולם הארי פוטר!
                    </p>
                    <div className="p-3 rounded-2xl bg-slate-950 border border-violet-500/40 font-mono text-xs text-cyan-300 text-center" dir="ltr">
                      L = Σ ( U[word] · V[context] - PPMI(word, context) )²
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      בצעד 0 כל המילים זרוקות באקראי במרחב — ולכן <code className="text-amber-300">ג׳יימס + (אמא - אבא)</code> נותן שטויות! בכל צעד אימון, מילים שמופיעות בהקשרים דומים מתקרבות זו לזו, והכיוון <code className="text-emerald-300">(אמא - אבא)</code> מסתדר לבד כחץ שהופך זכר לנקבה!
                    </p>
                  </div>
                ),
              },
              {
                id: 'superposition',
                label: 'מה אומר כל ממד? (Superposition ו-Interpretability)',
                content: (
                  <div className="space-y-3 text-xs md:text-sm text-slate-200 leading-relaxed">
                    <div className="p-3.5 rounded-2xl bg-violet-950/45 border border-violet-500/35 space-y-1">
                      <div className="font-extrabold text-violet-200">1. למה בכל ריצה הוקטורים והצבעים שונים לגמרי — אבל התשובה עדיין "לילי"?</div>
                      <p className="text-slate-300">
                        כי כל ריצה מתחילה ממספרים אקראיים חדשים! המודל חופשי לסובב את כל המרחב ב-{HP_TRAIN_META.embeddingDim} ממדים לאיזו זווית שהוא רוצה (<strong>Rotation Invariance</strong>). המספרים עצמם משתנים, אבל <strong>המרחקים והזוויות בין המילים נשמרים!</strong>
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/35 space-y-1">
                      <div className="font-extrabold text-amber-200">2. למה ממד בודד לפעמים מערבב כמה רעיונות (Superposition)?</div>
                      <p className="text-slate-300">
                        יש לנו רק {HP_TRAIN_META.embeddingDim} ממדים אבל עשרות רעיונות שונים (מגדר, בתים, טוב/רע, הורים, חיות, קסמים). לכן המודל לא שומר "ממד #1 = מגדר", אלא דוחס רעיונות <strong>בכיוונים אלכסוניים</strong> שמשלבים כמה ממדים יחד!
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/35 space-y-1">
                      <div className="font-extrabold text-emerald-200">3. איך חוקרי AI מפענחים ממדים בעולם האמיתי (Auto-Interpretability)?</div>
                      <p className="text-slate-300">
                        בדיוק כמו <strong>"בלש הממדים"</strong> שלנו! חוקרים ב-OpenAI, Google ו-Anthropic בודקים אילו מילים מדליקות הכי חזק ממד או נוירון מסוים (הכי גבוה ב-+ מול הכי נמוך ב--), ואז מנתחים אוטומטית מה המכנה המשותף שלהן!
                      </p>
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* MAIN STAGE */}
      <div className="flex-1 flex flex-col justify-center py-1 z-10">
        {/* ================= BEAT 0: LIVE TRAINING IN BROWSER ================= */}
        {beat === 0 && (
          <div key="b0" className="w-full max-w-5xl mx-auto space-y-1.5 animate-slide-up">
            <div className="text-center">
              <h2 className="text-xl md:text-2xl font-black text-white">
                שלב א׳: בואו נאמן מודל אמיתי על עולם הארי פוטר — ממש כאן!
              </h2>
              <p className="text-xs text-slate-300 font-semibold">
                לכל אחת מ-{HP_WORDS.length} המילים יש <strong>{HP_TRAIN_META.embeddingDim} מספרים</strong>. לחצו <strong>"הפעל אימון חי!"</strong> וצפו בצבעים ובשכנים מסתדרים!
              </p>
            </div>

            {/* Big Training Controls Bar */}
            <div className="rounded-2xl bg-slate-950/90 border border-emerald-500/35 px-3 py-2 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    if (epoch >= modelRef.current!.maxEpochs) {
                      handleResetAndTrain();
                    } else {
                      setIsTraining((v) => !v);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer ${
                    isTraining
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-gradient-to-l from-emerald-400 to-cyan-400 text-slate-950'
                  }`}
                >
                  {isTraining ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>
                    {isTraining
                      ? 'עצור אימון'
                      : epoch >= modelRef.current.maxEpochs
                      ? 'אמן מחדש (ריצה חדשה!)'
                      : epoch === 0
                      ? 'הפעל אימון חי!'
                      : 'המשך אימון'}
                  </span>
                </button>

                <button
                  onClick={() => handleStep(5)}
                  disabled={epoch >= modelRef.current.maxEpochs}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 border border-slate-700 text-slate-200 text-xs font-extrabold cursor-pointer"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>+5</span>
                </button>

                <button
                  onClick={handleJumpFull}
                  disabled={epoch >= modelRef.current.maxEpochs}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 border border-slate-700 text-emerald-300 text-xs font-extrabold cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>100%</span>
                </button>

                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>אפס ל-0</span>
                </button>
              </div>

              {/* Live Progress & Loss Bar */}
              <div className="flex-1 min-w-[200px] space-y-1">
                <div className="flex items-center justify-between text-xs font-mono font-bold">
                  <span className={epoch === 0 ? 'text-rose-300' : 'text-emerald-300'}>
                    {epoch === 0
                      ? 'לפני אימון (מספרים אקראיים!)'
                      : epoch >= modelRef.current.maxEpochs
                      ? `אימון הושלם! (ריצה #${runNum})`
                      : `מאמן צעד ${epoch} / ${modelRef.current.maxEpochs}...`}
                  </span>
                  <span className="text-cyan-300">טעות (Loss): {loss.toFixed(2)}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-cyan-400 transition-all duration-150"
                    style={{ width: `${pctTrained}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 2-Column Live Stage: 6 Character Vectors + Live Nearest Neighbors of ANY Word! */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
              {/* Right Column (RTL): Live 24-Number Vector Showcase (click any character to inspect neighbors!) */}
              <div
                className={`lg:col-span-7 rounded-3xl bg-slate-950/90 border p-3 flex flex-col justify-between gap-1.5 transition-colors ${
                  isTraining ? 'border-emerald-400/70 shadow-lg shadow-emerald-950/40' : 'border-violet-500/35'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-extrabold text-violet-200 pb-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className={`w-4 h-4 text-violet-300 ${isTraining ? 'animate-spin' : ''}`} />
                    <span>{HP_TRAIN_META.embeddingDim} המספרים של 6 דמויות (לחצו על דמות לבדיקת שכנים!):</span>
                  </span>
                </div>

                <div className="space-y-1">
                  {SHOWCASE_WORDS.map((sw) => {
                    const idx = resolveHPWordIndex(sw.word);
                    const vec = modelRef.current!.getWordVector(idx);
                    const isProbed = probeIdx === idx;
                    return (
                      <button
                        key={sw.word}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setProbeWord(sw.word);
                        }}
                        className={`w-full flex items-center gap-2 px-2 py-0.5 rounded-xl border transition cursor-pointer ${
                          isProbed
                            ? 'bg-cyan-500/15 border-cyan-400/60'
                            : 'bg-transparent border-transparent hover:bg-slate-900/80'
                        }`}
                      >
                        <div className="w-20 shrink-0 text-right">
                          <span className={`font-black text-sm ${sw.color}`}>{sw.word}</span>
                        </div>
                        <div
                          className="flex-1 grid gap-0.5 h-4"
                          style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }}
                          dir="ltr"
                        >
                          {vec.map((v, d) => (
                            <div
                              key={d}
                              title={`ממד #${d + 1}: ${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
                              className="rounded-[2px] border border-white/10 transition-colors duration-150"
                              style={{ backgroundColor: valToColor(v) }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 pt-0.5 px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-rose-300">-1</span>
                    <div className="w-16 h-2 rounded-full bg-gradient-to-l from-emerald-400 via-slate-800 to-rose-400" />
                    <span className="text-emerald-300">+1</span>
                  </div>
                  <span className="text-amber-200/90">
                    {epoch === 0 ? 'לחצו "הפעל אימון חי!" וראו את השכנים מסתדרים!' : 'דמויות דומות מקבלות דפוס צבעים דומה!'}
                  </span>
                </div>
              </div>

              {/* Left Column (RTL): Live Nearest Neighbors Explorer for ANY Chosen Word! */}
              <div className="lg:col-span-5 rounded-3xl bg-slate-950/90 border border-cyan-500/40 p-3 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-cyan-200 shrink-0">
                    השכנים הקרובים ל:
                  </span>
                  <div className="flex-1 max-w-[140px]">
                    <WordChipInput
                      value={probeWord}
                      onChange={setProbeWord}
                      valid={probeIdx >= 0}
                      accentClass="border-cyan-400/75 focus:border-cyan-300"
                      removable={false}
                    />
                  </div>
                </div>

                {nearestNeighbors.length > 0 ? (
                  <div className="space-y-1 flex-1 flex flex-col justify-center">
                    {nearestNeighbors.map((n, idx) => {
                      const pct = Math.max(0, Math.min(100, Math.round(n.sim * 100)));
                      const catColor = CATEGORY_COLORS[n.meta.category] ?? '#94a3b8';
                      return (
                        <button
                          key={n.meta.word}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setProbeWord(n.meta.word);
                          }}
                          title="לחצו כדי לבדוק את השכנים של מילה זו"
                          className="w-full px-2.5 py-1 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-800 flex items-center gap-2 transition cursor-pointer"
                        >
                          <span className="w-4 h-4 rounded-full bg-slate-800 text-[10px] font-black text-slate-300 flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-black text-xs md:text-sm text-white w-20 text-right truncate">
                            {n.meta.word}
                          </span>
                          <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-200"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: epoch === 0 ? '#fb7185' : catColor,
                              }}
                            />
                          </div>
                          <span
                            className={`font-mono text-[10px] font-black px-1.5 py-0.5 rounded border shrink-0 ${
                              n.dist < 0.7
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                : n.dist < 1.0
                                ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                            }`}
                          >
                            {n.dist.toFixed(2)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs font-bold text-rose-300 text-center">
                    בחרו מילה מהמילון ({HP_WORDS.length} מילים)!
                  </div>
                )}

                <div className="text-[10.5px] text-slate-400 text-center">
                  {epoch === 0
                    ? 'לפני אימון: שכנים אקראיים לגמרי! הפעילו אימון וצפו בהם משתנים!'
                    : 'הקלידו כל מילה (למשל: הוגוורטס, שרביט, סלית׳רין) או לחצו על שכן!'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= BEAT 1: DYNAMIC WORD MATH (+ / -) ================= */}
        {beat === 1 && (
          <div key="b1" className="w-full space-y-2.5 animate-slide-up">
            {/* Presets + quick train prompt if still at 0% */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-400 ml-1">תרגילים:</span>
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p)}
                    className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-800/80 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-slate-200 transition cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  onClick={randomize}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-violet-600/30 border border-violet-400/50 text-violet-200 hover:bg-violet-600/50 transition cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5" />
                  <span>אקראי!</span>
                </button>
              </div>

              {epoch < modelRef.current.maxEpochs && (
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setIsTraining((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black shadow cursor-pointer"
                >
                  {isTraining ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isTraining ? 'מאמן עכשיו...' : 'הפעל אימון חי!'}</span>
                </button>
              )}
            </div>

            {/* Dynamic N-Term Equation Bar */}
            <div className="rounded-3xl bg-slate-950/90 border-2 border-violet-500/40 px-4 py-2.5 z-20">
              <div className="flex flex-wrap items-center gap-2">
                <WordChipInput
                  value={terms[0].word}
                  onChange={(w) =>
                    setTerms((prev) => prev.map((t, i) => (i === 0 ? { ...t, word: w } : t)))
                  }
                  valid={resolveHPWordIndex(terms[0].word) >= 0}
                  accentClass="border-cyan-400/75 focus:border-cyan-300"
                  removable={false}
                />

                {isShiftPattern ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setTerms((prev) =>
                          prev.map((t, i) => (i === 1 ? { ...t, op: t.op === '+' ? '-' : '+' } : t))
                        );
                      }}
                      className="w-8 h-9 rounded-xl font-black text-lg bg-emerald-500/20 border-2 border-emerald-400 text-emerald-200 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      +
                    </button>

                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-amber-500/10 border border-amber-400/45">
                      <span className="text-lg font-black text-amber-300">(</span>
                      <WordChipInput
                        value={terms[1].word}
                        onChange={(w) =>
                          setTerms((prev) => prev.map((t, i) => (i === 1 ? { ...t, word: w } : t)))
                        }
                        valid={resolveHPWordIndex(terms[1].word) >= 0}
                        accentClass="border-emerald-400/65 focus:border-emerald-300"
                        removable={terms.length > 2}
                        onRemove={() => setTerms((prev) => prev.filter((_, i) => i !== 1))}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setTerms((prev) =>
                            prev.map((t, i) => (i === 2 ? { ...t, op: t.op === '-' ? '+' : '-' } : t))
                          );
                        }}
                        className="w-7 h-8 rounded-lg font-black text-base bg-rose-500/20 border border-rose-400 text-rose-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        -
                      </button>
                      <WordChipInput
                        value={terms[2].word}
                        onChange={(w) =>
                          setTerms((prev) => prev.map((t, i) => (i === 2 ? { ...t, word: w } : t)))
                        }
                        valid={resolveHPWordIndex(terms[2].word) >= 0}
                        accentClass="border-rose-400/65 focus:border-rose-300"
                        removable={terms.length > 2}
                        onRemove={() => setTerms((prev) => prev.filter((_, i) => i !== 2))}
                      />
                      <span className="text-lg font-black text-amber-300">)</span>
                      <span className="hidden xl:inline-block text-[10px] font-extrabold text-amber-200 bg-slate-950/85 px-2 py-0.5 rounded-full border border-amber-400/35 whitespace-nowrap">
                        הופך {terms[2].word || '?'} ← {terms[1].word || '?'}
                      </span>
                    </div>
                  </>
                ) : (
                  terms.slice(1).map((term, idx) => {
                    const realIdx = idx + 1;
                    return (
                      <React.Fragment key={term.id}>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setTerms((prev) =>
                              prev.map((t, i) =>
                                i === realIdx ? { ...t, op: t.op === '+' ? '-' : '+' } : t
                              )
                            );
                          }}
                          className={`w-8 h-9 rounded-xl font-black text-lg border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                            term.op === '+'
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-rose-500/20 border-rose-400 text-rose-200'
                          }`}
                        >
                          {term.op}
                        </button>
                        <WordChipInput
                          value={term.word}
                          onChange={(w) =>
                            setTerms((prev) =>
                              prev.map((t, i) => (i === realIdx ? { ...t, word: w } : t))
                            )
                          }
                          valid={resolveHPWordIndex(term.word) >= 0}
                          accentClass={
                            term.op === '+'
                              ? 'border-emerald-400/65 focus:border-emerald-300'
                              : 'border-rose-400/65 focus:border-rose-300'
                          }
                          removable={terms.length > 2}
                          onRemove={() => {
                            soundEngine.playPop();
                            setTerms((prev) => prev.filter((_, i) => i !== realIdx));
                          }}
                        />
                      </React.Fragment>
                    );
                  })
                )}

                {terms.length < 6 && (
                  <button
                    type="button"
                    onClick={addTerm}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-violet-600/40 border border-dashed border-slate-600 hover:border-violet-400 text-slate-300 hover:text-white text-xs font-extrabold transition cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>עוד מילה</span>
                  </button>
                )}

                <div className="text-2xl font-black text-amber-300 px-1 shrink-0">=</div>

                <div
                  className={`min-w-[140px] flex-1 h-10 px-3 rounded-2xl border-2 flex items-center justify-center gap-2 shadow-lg ${
                    epoch === 0
                      ? 'bg-rose-950/40 border-rose-400/60'
                      : 'bg-gradient-to-l from-amber-500/25 via-emerald-500/20 to-cyan-500/20 border-amber-400'
                  }`}
                >
                  {topMatch ? (
                    <>
                      <Sparkles className={`w-4 h-4 shrink-0 ${epoch === 0 ? 'text-rose-300' : 'text-amber-300'}`} />
                      <span className="font-black text-base md:text-lg text-white truncate">
                        {topMatch.meta.word}
                      </span>
                      <span className={`text-[11px] font-mono font-bold ${epoch === 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                        מרחק {topMatch.dist.toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-rose-300">בחרו מילים מהמילון</span>
                  )}
                </div>
              </div>
            </div>

            {/* Clean 2-Column Results: Top 5 Distances + Clean Vector Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
              {/* Right Column: Top 5 Closest with Distance */}
              <div className="lg:col-span-5 rounded-3xl bg-slate-950/90 border border-slate-800 p-3.5 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-amber-200">5 המילים הכי קרובות במרחב:</span>
                  <span className="text-[11px] font-bold text-slate-400">מרחק 0.00 = זהה</span>
                </div>

                {evalRes.matches.length > 0 ? (
                  <div className="space-y-1.5">
                    {evalRes.matches.map((m, idx) => {
                      const pct = Math.max(0, Math.min(100, Math.round(m.sim * 100)));
                      const catColor = CATEGORY_COLORS[m.meta.category] ?? '#94a3b8';
                      const isCompared = comparedMatch?.idx === m.idx;
                      return (
                        <button
                          key={m.meta.word}
                          onClick={() => {
                            soundEngine.playPop();
                            setComparedRank(idx);
                          }}
                          className={`w-full px-3 py-1.5 rounded-xl border text-right flex items-center gap-2 transition cursor-pointer ${
                            isCompared
                              ? epoch === 0
                                ? 'bg-rose-500/15 border-rose-400/70'
                                : 'bg-emerald-500/15 border-emerald-400/70'
                              : 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
                              idx === 0
                                ? epoch === 0
                                  ? 'bg-rose-400 text-slate-950'
                                  : 'bg-emerald-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-black text-sm text-white w-20 truncate">{m.meta.word}</span>
                          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: idx === 0 && epoch > 0 ? '#34d399' : catColor,
                              }}
                            />
                          </div>
                          <span
                            className={`font-mono text-[11px] font-black px-1.5 py-0.5 rounded-md border shrink-0 ${
                              m.dist < 0.65
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                : m.dist < 1.0
                                ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                            }`}
                          >
                            מרחק {m.dist.toFixed(2)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs font-bold text-rose-300">
                    בחרו מילים תקינות מהמילון ({HP_WORDS.length} מילים)!
                  </div>
                )}

                <div className="text-[11px] text-slate-400 text-center">
                  לחצו על כל מילה ברשימה כדי להשוות את {HP_TRAIN_META.embeddingDim} הצבעים שלה משמאל!
                </div>
              </div>

              {/* Left Column: Clean 18-Number Color Comparison */}
              <div className="lg:col-span-7 rounded-3xl bg-slate-950/90 border border-violet-500/35 p-3.5 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-violet-200">
                    השוואת הוקטורים ({HP_TRAIN_META.embeddingDim} מספרים בצבעים):
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                    <span className="text-rose-300">-1</span>
                    <div className="w-16 h-2 rounded-full bg-gradient-to-l from-emerald-400 via-slate-800 to-rose-400" />
                    <span className="text-emerald-300">+1</span>
                  </div>
                </div>

                {evalRes.allValid ? (
                  <div className="space-y-2 flex-1 flex flex-col justify-center">
                    {terms.map((t, i) => {
                      const vec = modelRef.current!.getWordVector(evalRes.resolvedIndices[i]);
                      return (
                        <div key={t.id} className="flex items-center gap-2.5">
                          <div className="w-24 shrink-0 text-xs font-black">
                            <span
                              className={
                                i === 0
                                  ? 'text-cyan-300'
                                  : t.op === '+'
                                  ? 'text-emerald-300'
                                  : 'text-rose-300'
                              }
                            >
                              {i === 0 ? '' : `${t.op} `}
                              {t.word}
                            </span>
                          </div>
                          <div className="flex-1 grid gap-0.5 h-5" style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }} dir="ltr">
                            {vec.map((v, d) => (
                              <div
                                key={d}
                                title={`ממד #${d + 1}: ${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
                                className="rounded border border-white/10 transition-colors duration-150"
                                style={{ backgroundColor: valToColor(v) }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    <div className="border-t border-dashed border-amber-400/40" />

                    <div className="flex items-center gap-2.5 p-1.5 rounded-xl bg-amber-500/10 border border-amber-400/45">
                      <div className="w-24 shrink-0 text-xs font-black text-amber-200 truncate">
                        = תוצאת התרגיל
                      </div>
                      <div className="flex-1 grid gap-0.5 h-5" style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }} dir="ltr">
                        {evalRes.targetVec.map((v, d) => (
                          <div
                            key={d}
                            title={`ממד #${d + 1}: ${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
                            className="rounded border border-amber-200/25"
                            style={{ backgroundColor: valToColor(v) }}
                          />
                        ))}
                      </div>
                    </div>

                    {comparedMatch && (
                      <div
                        className={`flex items-center gap-2.5 p-1.5 rounded-xl border ${
                          epoch === 0
                            ? 'bg-rose-500/10 border-rose-400/45'
                            : 'bg-emerald-500/12 border-emerald-400/55'
                        }`}
                      >
                        <div className="w-24 shrink-0 flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-white truncate">
                            {comparedMatch.meta.word}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-emerald-300">
                            {comparedMatch.dist.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex-1 grid gap-0.5 h-5" style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }} dir="ltr">
                          {modelRef.current!.getWordVector(comparedMatch.idx).map((v, d) => (
                            <div
                              key={d}
                              title={`ממד #${d + 1}: ${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
                              className="rounded border border-white/20"
                              style={{ backgroundColor: valToColor(v) }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-10 text-center text-xs font-bold text-slate-400">
                    בחרו מילים תקינות כדי להשוות את {HP_TRAIN_META.embeddingDim} המספרים שלהן!
                  </div>
                )}

                <div className="text-[11px] text-slate-300 text-center">
                  ככל ש-{HP_TRAIN_META.embeddingDim} הצבעים של המילה דומים יותר ל"תוצאת התרגיל" ← <strong>המרחק קטן יותר!</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= BEAT 2: DIMENSION DETECTIVE (1–18) ================= */}
        {beat === 2 && (
          <div key="b2" className="w-full max-w-5xl mx-auto space-y-2 animate-slide-up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white">
                  שלב ג׳: בלש הממדים — מה כל אחד מ-{HP_TRAIN_META.embeddingDim} המספרים אומר?
                </h2>
                <p className="text-xs text-slate-300 font-semibold">
                  בחרו ממד למטה, הסתכלו על המילים הכי גבוהות מול הכי נמוכות — ונסו לנחש מה המודל המציא בריצה #{runNum}!
                </p>
              </div>

              <button
                onClick={handleResetAndTrain}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl border text-xs font-black shadow transition cursor-pointer shrink-0 ${
                  isTraining
                    ? 'bg-emerald-400 border-emerald-300 text-slate-950 animate-pulse'
                    : 'bg-violet-600/35 hover:bg-violet-600/55 border-violet-400/60 text-violet-100'
                }`}
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isTraining ? 'animate-spin' : ''}`} />
                <span>{isTraining ? `מאמן ריצה #${runNum} (${pctTrained}%)...` : 'ריצה חדשה באנימציה! (הממדים ישתנו)'}</span>
              </button>
            </div>

            {/* Big Clickable 1..24 Dimension Grid */}
            <div className="rounded-2xl bg-slate-950/90 border border-slate-800 px-3 py-2 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400">בחרו מספר ממד לחקירה (1 עד {HP_TRAIN_META.embeddingDim}):</div>
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }} dir="ltr">
                {Array.from({ length: HP_TRAIN_META.embeddingDim }, (_, d) => {
                  const isSel = d === selectedDim;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedDim(d);
                        setShowDimAnalysis(false);
                      }}
                      className={`h-7 rounded-lg font-mono text-xs font-black transition cursor-pointer ${
                        isSel
                          ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-lg scale-110'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                      }`}
                    >
                      {d + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Spacious 2-Column Tug-of-War: Highest (+) vs Lowest (-) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Highest (+) */}
              <div className="rounded-3xl bg-emerald-950/30 border-2 border-emerald-400/45 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-emerald-300">
                    הכי גבוהים בממד #{selectedDim + 1} (+)
                  </span>
                  <span className="text-[11px] font-mono font-bold text-emerald-200/80">ירוק חזק</span>
                </div>
                <div className="space-y-1.5">
                  {dimExtremes.highest.map((h) => {
                    const vec = modelRef.current!.getWordVector(resolveHPWordIndex(h.word));
                    return (
                      <div
                        key={h.word}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-500/25"
                      >
                        <span className="font-black text-xs md:text-sm text-white w-20 truncate shrink-0">
                          {h.word}
                        </span>
                        <div
                          className="flex-1 grid gap-0.5 h-4"
                          style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }}
                          dir="ltr"
                        >
                          {vec.map((v, d) => (
                            <div
                              key={d}
                              title={`ממד #${d + 1}: ${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
                              className={`rounded-sm ${
                                d === selectedDim
                                  ? 'ring-2 ring-amber-300 scale-y-110 z-10'
                                  : 'border border-white/10 opacity-75'
                              }`}
                              style={{ backgroundColor: valToColor(v) }}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-xs font-black text-emerald-300 w-11 text-left shrink-0" dir="ltr">
                          +{h.val.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lowest (-) */}
              <div className="rounded-3xl bg-rose-950/30 border-2 border-rose-400/45 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-rose-300">
                    הכי נמוכים בממד #{selectedDim + 1} (-)
                  </span>
                  <span className="text-[11px] font-mono font-bold text-rose-200/80">אדום חזק</span>
                </div>
                <div className="space-y-1.5">
                  {dimExtremes.lowest.map((l) => {
                    const vec = modelRef.current!.getWordVector(resolveHPWordIndex(l.word));
                    return (
                      <div
                        key={l.word}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-rose-500/25"
                      >
                        <span className="font-black text-xs md:text-sm text-white w-20 truncate shrink-0">
                          {l.word}
                        </span>
                        <div
                          className="flex-1 grid gap-0.5 h-4"
                          style={{ gridTemplateColumns: `repeat(${HP_TRAIN_META.embeddingDim}, minmax(0, 1fr))` }}
                          dir="ltr"
                        >
                          {vec.map((v, d) => (
                            <div
                              key={d}
                              title={`ממד #${d + 1}: ${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
                              className={`rounded-sm ${
                                d === selectedDim
                                  ? 'ring-2 ring-amber-300 scale-y-110 z-10'
                                  : 'border border-white/10 opacity-75'
                              }`}
                              style={{ backgroundColor: valToColor(v) }}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-xs font-black text-rose-300 w-11 text-left shrink-0" dir="ltr">
                          {l.val.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Auto-Interpretability Reveal Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 rounded-2xl bg-violet-950/45 border border-violet-400/45">
              <div className="text-xs md:text-sm font-bold text-violet-100 flex-1">
                {showDimAnalysis ? (
                  <>
                    <span className="text-amber-300 font-black ml-1.5">ניתוח אוטומטי של המודל:</span>
                    <span>{dimAnalysis.summary}</span>
                  </>
                ) : (
                  <span className="text-slate-300">
                    תנו לכיתה לנחש מה המכנה המשותף בין הירוקים לאדומים — ואז חשפו את הניתוח של המודל!
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShowDimAnalysis((v) => !v);
                }}
                className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow transition cursor-pointer shrink-0"
              >
                {showDimAnalysis ? 'הסתר ניתוח' : 'חשוף ניתוח אוטומטי!'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Beat Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pt-1 z-10">
        <button
          onClick={() => {
            soundEngine.playPop();
            setBeat((b) => Math.max(0, b - 1));
          }}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-30 text-slate-200 text-sm font-bold border border-slate-700 transition cursor-pointer shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <div className="text-center text-xs md:text-sm font-bold text-slate-300">
          {beat === 0
            ? `אימנו ${HP_WORDS.length} מילים ב-${HP_TRAIN_META.embeddingDim} ממדים — בשלב הבא נבדוק אם אפשר לעשות עליהן מתמטיקה!`
            : beat === 1
            ? 'נסו כל תרגיל שתרצו — ובשלב הבא נפתח את "בלש הממדים"!'
            : 'לחצו "ריצה חדשה לגמרי!" כדי לראות שהממדים משתנים — אבל התרגילים עדיין עובדים!'}
        </div>

        {beat < BEATS.length - 1 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat((b) => b + 1);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 text-slate-950 text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <span>{beat === 0 ? 'למתמטיקה של מילים!' : 'לבלש הממדים!'}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>לדוגמה #2: 3 קומות (Logit Lens) ←</span>
          </button>
        )}
      </div>
    </div>
  );
};
