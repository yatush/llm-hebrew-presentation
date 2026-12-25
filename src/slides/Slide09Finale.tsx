import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  FlaskConical,
  MessageSquare,
  Palette,
  Send,
  Sliders,
  Snowflake,
  Sparkles,
  Trophy,
  Wand2,
} from 'lucide-react';
import { useTraining } from '../context/TrainingContext';
import type { GenerationResult, QAResult } from '../ml/charTransformer';
import { soundEngine } from '../audio/soundEngine';

const QA_PRESETS = [
  'בבוקר אני ',
  'עם החברים שלי אני אוהב ',
  'כשיש לי בעיה קשה אני ',
  'בחופש הכי כיף לצאת ',
  'הדבר הכי חשוב בעבודה שלי הוא ',
];

export const Slide09Finale: React.FC = () => {
  const { ready, datasetA, datasetB, statsA, statsB, isTrainingA, isTrainingB, trainToFull, askBoth, generateBoth } = useTraining();
  const [mode, setMode] = useState<'qa' | 'gen'>('qa');
  const [prompt, setPrompt] = useState(QA_PRESETS[0]);
  const [temperature, setTemperature] = useState(0.42);
  const [loading, setLoading] = useState(false);

  const [qaA, setQaA] = useState<QAResult | null>(null);
  const [qaB, setQaB] = useState<QAResult | null>(null);
  const [genA, setGenA] = useState<GenerationResult | null>(null);
  const [genB, setGenB] = useState<GenerationResult | null>(null);
  const [selectedStepA, setSelectedStepA] = useState<number>(0);
  const [selectedStepB, setSelectedStepB] = useState<number>(0);
  const [showWhy, setShowWhy] = useState(false);
  const autoRanRef = useRef(false);

  const runPrompt = async (text: string, targetMode = mode, silent = false) => {
    if (!ready || !text.trim()) return;
    if (!silent) soundEngine.playPop();
    setPrompt(text);
    setLoading(true);
    try {
      if (targetMode === 'qa') {
        const { A, B } = await askBoth(text, temperature);
        setQaA(A);
        setQaB(B);
      } else {
        const { A, B } = await generateBoth(text, 16, temperature);
        setGenA(A);
        setGenB(B);
        setSelectedStepA(0);
        setSelectedStepB(0);
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshedAt100Ref = useRef(false);

  // Ensure models finish training to 100% if user jumped straight to Slide 11, and auto-run prompt!
  useEffect(() => {
    if (!ready) return;
    trainToFull();
    if (!autoRanRef.current) {
      autoRanRef.current = true;
      runPrompt(QA_PRESETS[0], 'qa', true);
    }
  }, [ready, trainToFull]);

  // Refresh completion automatically once 100% training finishes so stale mid-training text never lingers!
  const pct = Math.round((((statsA?.progress ?? 0) + (statsB?.progress ?? 0)) / 2) * 100);
  useEffect(() => {
    if (ready && pct >= 99 && !isTrainingA && !isTrainingB && !refreshedAt100Ref.current) {
      refreshedAt100Ref.current = true;
      runPrompt(prompt, mode, true);
    }
  }, [ready, pct, isTrainingA, isTrainingB]);

  const switchMode = (newMode: 'qa' | 'gen') => {
    soundEngine.playPop();
    setMode(newMode);
    runPrompt(prompt, newMode, true);
  };

  return (
    <div className="w-full rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-indigo-500/35 shadow-2xl px-6 md:px-10 py-3.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-extrabold">
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>הגמר הגדול • שני מוחות עם אותם 4 שלבים, אבל עולמות שונים!</span>
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
            שאלו את שני המודלים וראו איך מה שקראו מעצב כל מילה!
          </h2>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-700">
          <button
            onClick={() => switchMode('qa')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === 'qa' ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>השלמת משפט חיה</span>
          </button>
          <button
            onClick={() => switchMode('gen')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === 'gen' ? 'bg-cyan-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>חקירת האחוזים בשלב 4</span>
          </button>
        </div>
      </div>

      {/* Prompt Bar + Presets + Temperature */}
      <div className="rounded-3xl bg-slate-950/85 border border-slate-800 p-3.5 space-y-2">
        <div className="flex flex-wrap gap-2">
          {QA_PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => runPrompt(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                prompt === p
                  ? 'bg-amber-400 border-amber-300 text-slate-950 shadow'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runPrompt(prompt);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="כתבו התחלה של משפט בעברית..."
            className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-white text-base font-bold"
          />
          <button
            type="submit"
            disabled={!ready || loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 disabled:opacity-50 text-slate-950 font-black text-sm shadow-lg cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'מריצים 4 שלבים...' : 'שלח לשני המודלים!'}</span>
          </button>
        </form>

        {/* Temperature Slider */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5 text-xs">
          <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
            <Sliders className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            <span className="font-bold text-slate-300">חוגת יצירתיות (טמפרטורה):</span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Snowflake className="w-3 h-3 text-cyan-300" />
              <span>מדויק</span>
            </span>
            <input
              type="range"
              min={0.25}
              max={1.35}
              step={0.05}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="flex-1 max-w-xs accent-amber-400 cursor-pointer"
            />
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Flame className="w-3 h-3 text-orange-400" />
              <span>הרפתקני</span>
            </span>
            <span className="font-mono font-bold text-amber-300">T={temperature.toFixed(2)}</span>
          </div>

          <span className="font-mono text-emerald-300 font-bold">אימון המודלים: {pct}%</span>
        </div>
      </div>

      {/* Side-by-Side Model Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Model A Card — Scientist */}
        <div className="rounded-3xl p-4 md:p-5 bg-gradient-to-br from-amber-950/55 via-slate-900 to-slate-950 border border-amber-400/45 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-2.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40">
                <FlaskConical className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-black text-amber-200">
                  {datasetA?.realName ?? 'מדען (עולם המדע והמחקר)'}
                </h3>
                <span className="text-xs text-amber-300/75">מודל א׳ — אומן על ניסויים, מדידות וחקר העולם</span>
              </div>
            </div>
          </div>

          {mode === 'qa' ? (
            <div className="flex-1 flex flex-col justify-center space-y-2.5">
              {qaA ? (
                <>
                  <p className="text-lg md:text-xl font-bold text-white leading-relaxed">
                    "<span className="text-amber-300">{qaA.question}</span>
                    {qaA.answer}"
                  </p>
                  {qaA.activatedConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {qaA.activatedConcepts.map((c) => (
                        <span
                          key={c}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 font-semibold"
                        >
                          #{c}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-slate-400 text-sm text-center">טוען תשובה ממודל המדען...</div>
              )}
            </div>
          ) : (
            <div className="flex-1 space-y-2.5">
              {genA ? (
                <>
                  <div className="text-sm leading-relaxed">
                    <span className="text-slate-400">{genA.prompt}</span>
                    {genA.steps.map((st, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedStepA(idx)}
                        className={`inline-block mx-0.5 px-1.5 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                          selectedStepA === idx
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-amber-500/15 text-amber-100 hover:bg-amber-500/30'
                        }`}
                      >
                        {st.token === ' ' ? '␣' : st.token}
                      </button>
                    ))}
                  </div>
                  {genA.steps[selectedStepA] && (
                    <div className="p-2.5 rounded-2xl bg-slate-950/85 border border-amber-500/25 space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>5 האפשרויות המובילות בצעד #{selectedStepA + 1}:</span>
                        <span className="font-mono text-amber-300">Entropy: {genA.steps[selectedStepA].entropy}</span>
                      </div>
                      {genA.steps[selectedStepA].top5.map((cand) => (
                        <div key={cand.token} className="flex items-center gap-2 text-xs">
                          <span className="w-12 truncate font-bold text-white">
                            {cand.token === ' ' ? 'רווח' : cand.token}
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full"
                              style={{ width: `${Math.max(4, Math.round(cand.prob * 100))}%` }}
                            />
                          </div>
                          <span className="w-11 text-left font-mono text-amber-300">
                            {(cand.prob * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-slate-400 text-sm text-center">לחצו שלח לראות את האחוזים בכל צעד!</div>
              )}
            </div>
          )}
        </div>

        {/* Model B Card — Artist */}
        <div className="rounded-3xl p-4 md:p-5 bg-gradient-to-br from-rose-950/55 via-slate-900 to-slate-950 border border-rose-400/45 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-2.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-400/40">
                <Palette className="w-5 h-5 text-rose-300" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-black text-rose-200">
                  {datasetB?.realName ?? 'אמן (עולם האמנות והיצירה)'}
                </h3>
                <span className="text-xs text-rose-300/75">מודל ב׳ — אומן על ציור, מוזיקה, צבעים ורגש</span>
              </div>
            </div>
          </div>

          {mode === 'qa' ? (
            <div className="flex-1 flex flex-col justify-center space-y-2.5">
              {qaB ? (
                <>
                  <p className="text-lg md:text-xl font-bold text-white leading-relaxed">
                    "<span className="text-rose-300">{qaB.question}</span>
                    {qaB.answer}"
                  </p>
                  {qaB.activatedConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {qaB.activatedConcepts.map((c) => (
                        <span
                          key={c}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 font-semibold"
                        >
                          #{c}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-slate-400 text-sm text-center">טוען תשובה ממודל האמן...</div>
              )}
            </div>
          ) : (
            <div className="flex-1 space-y-2.5">
              {genB ? (
                <>
                  <div className="text-sm leading-relaxed">
                    <span className="text-slate-400">{genB.prompt}</span>
                    {genB.steps.map((st, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedStepB(idx)}
                        className={`inline-block mx-0.5 px-1.5 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                          selectedStepB === idx
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-500/15 text-rose-100 hover:bg-rose-500/30'
                        }`}
                      >
                        {st.token === ' ' ? '␣' : st.token}
                      </button>
                    ))}
                  </div>
                  {genB.steps[selectedStepB] && (
                    <div className="p-2.5 rounded-2xl bg-slate-950/85 border border-rose-500/25 space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>5 האפשרויות המובילות בצעד #{selectedStepB + 1}:</span>
                        <span className="font-mono text-rose-300">Entropy: {genB.steps[selectedStepB].entropy}</span>
                      </div>
                      {genB.steps[selectedStepB].top5.map((cand) => (
                        <div key={cand.token} className="flex items-center gap-2 text-xs">
                          <span className="w-12 truncate font-bold text-white">
                            {cand.token === ' ' ? 'רווח' : cand.token}
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-rose-400 rounded-full"
                              style={{ width: `${Math.max(4, Math.round(cand.prob * 100))}%` }}
                            />
                          </div>
                          <span className="w-11 text-left font-mono text-rose-300">
                            {(cand.prob * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-slate-400 text-sm text-center">לחצו שלח לראות את האחוזים בכל צעד!</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Evidence + Grand Takeaway */}
      {mode === 'qa' && qaA && qaB && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 px-4 py-2">
          <button
            onClick={() => setShowWhy((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-bold text-cyan-300 cursor-pointer"
          >
            <span>למה כל מודל השלים דווקא ככה? (הצצה למשפטים מהעולם שעליו הוא התאמן)</span>
            {showWhy ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showWhy && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2.5 text-xs text-slate-300">
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-amber-500/20">
                <strong className="text-amber-300">מהעולם של המדען:</strong> {qaA.evidenceSentence}
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-rose-500/20">
                <strong className="text-rose-300">מהעולם של האמן:</strong> {qaB.evidenceSentence}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-3 rounded-2xl bg-gradient-to-l from-violet-600/20 via-indigo-600/20 to-cyan-600/20 border border-indigo-400/35 text-center flex items-center justify-center gap-2 text-xs md:text-base font-extrabold text-white">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span>אותם 4 שלבים בדיוק, אותה מכונה בדיוק — אבל העולם שקוראים מעצב את הבינה המלאכותית!</span>
      </div>
    </div>
  );
};
