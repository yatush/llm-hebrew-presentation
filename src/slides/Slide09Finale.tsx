import React, { useState } from 'react';
import { Send, Sliders, Sparkles, MessageSquare, Wand2, ChevronDown, ChevronUp } from 'lucide-react';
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

const GEN_PRESETS = [
  'בבוקר אני ',
  'עם החברים שלי אני אוהב ',
  'כשיש לי בעיה קשה אני ',
  'בחופש הכי כיף לצאת ',
];

export const Slide09Finale: React.FC = () => {
  const { ready, datasetA, datasetB, statsA, statsB, askBoth, generateBoth } = useTraining();
  const [mode, setMode] = useState<'qa' | 'gen'>('qa');
  const [prompt, setPrompt] = useState(QA_PRESETS[0]);
  const [temperature, setTemperature] = useState(0.75);
  const [loading, setLoading] = useState(false);

  const [qaA, setQaA] = useState<QAResult | null>(null);
  const [qaB, setQaB] = useState<QAResult | null>(null);
  const [genA, setGenA] = useState<GenerationResult | null>(null);
  const [genB, setGenB] = useState<GenerationResult | null>(null);
  const [selectedStepA, setSelectedStepA] = useState<number>(0);
  const [selectedStepB, setSelectedStepB] = useState<number>(0);
  const [showWhy, setShowWhy] = useState(false);

  const runPrompt = async (text: string, targetMode = mode) => {
    if (!ready || !text.trim()) return;
    soundEngine.playPop();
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

  const switchMode = (newMode: 'qa' | 'gen') => {
    soundEngine.playPop();
    setMode(newMode);
    const defaultP = newMode === 'qa' ? QA_PRESETS[0] : GEN_PRESETS[0];
    setPrompt(defaultP);
  };

  const pct = Math.round((((statsA?.progress ?? 0) + (statsB?.progress ?? 0)) / 2) * 100);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            🏆 הגמר הגדול — שני מוחות, אותה שאלה!
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-white mt-0.5">
            שאלו את שני המודלים וראו איך הדאטה משנה הכול!
          </h2>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-700">
          <button
            onClick={() => switchMode('qa')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === 'qa' ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>שאלה ותשובה (Q&A)</span>
          </button>
          <button
            onClick={() => switchMode('gen')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === 'gen' ? 'bg-cyan-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>השלמת משפט + אחוזים חיים</span>
          </button>
        </div>
      </div>

      {/* Prompt Bar + Presets + Temperature */}
      <div className="glass-card-bright rounded-3xl p-4 md:p-5 space-y-3 border-indigo-500/35">
        <div className="text-xs text-slate-300 font-semibold">
          בחרו התחלת משפט (או הקלידו משלכם) — שני המודלים ישלימו אותה בזמן אמת מתוך מה שלמדו!
        </div>
        <div className="flex flex-wrap gap-2">
          {(mode === 'qa' ? QA_PRESETS : GEN_PRESETS).map((p) => (
            <button
              key={p}
              onClick={() => runPrompt(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                prompt === p
                  ? 'bg-amber-500 border-amber-300 text-slate-950'
                  : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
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
            placeholder={mode === 'qa' ? 'שאלו שאלה כללית בעברית...' : 'כתבו התחלה של משפט...'}
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-950/90 border border-slate-700 focus:border-amber-400 focus:outline-none text-white text-base font-semibold"
          />
          <button
            type="submit"
            disabled={!ready || loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-l from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 disabled:opacity-50 text-slate-950 font-black text-sm shadow-lg cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'חושבים...' : 'שלח לשני המודלים!'}</span>
          </button>
        </form>

        {/* Temperature Slider */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <Sliders className="w-4 h-4 text-cyan-300 shrink-0" />
            <span className="font-bold text-slate-300">טמפרטורה (יצירתיות):</span>
            <span className="text-slate-400">🧊 מדויק</span>
            <input
              type="range"
              min={0.3}
              max={1.6}
              step={0.05}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="flex-1 max-w-xs accent-amber-400 cursor-pointer"
            />
            <span className="text-slate-400">🔥 יצירתי</span>
            <span className="font-mono font-bold text-amber-300">T={temperature.toFixed(2)}</span>
          </div>

          <span className="font-mono text-emerald-300">סטטוס אימון: {pct}%</span>
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Model A Card — Harry Potter */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-amber-950/55 via-slate-900 to-slate-950 border border-amber-400/45 flex flex-col justify-between space-y-4 min-h-[250px]">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl">{datasetA?.emoji ?? '🔬'}</span>
              <div>
                <h3 className="text-xl font-black text-amber-200">{datasetA?.realName ?? 'מדען (עולם המדע והמחקר)'}</h3>
                <span className="text-xs text-amber-300/70">מודל א׳ — אומן על מדע, ניסויים ומחקר</span>
              </div>
            </div>
          </div>

          {mode === 'qa' ? (
            <div className="flex-1 space-y-3">
              {qaA ? (
                <>
                  <p className="text-lg font-medium text-white leading-relaxed">
                    "<span className="text-amber-300/80">{qaA.question}</span>{qaA.answer}"
                  </p>
                  {qaA.activatedConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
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
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  לחצו על אחת השאלות למעלה כדי לראות את התשובה של מודל המדען!
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 space-y-3">
              {genA ? (
                <>
                  <div className="text-base leading-loose">
                    <span className="text-slate-400">{genA.prompt} </span>
                    {genA.steps.map((st, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedStepA(idx)}
                        className={`inline-block mx-0.5 px-1.5 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                          selectedStepA === idx
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-amber-500/15 text-amber-100 hover:bg-amber-500/30'
                        }`}
                      >
                        {st.token}
                      </button>
                    ))}
                  </div>
                  {/* Top-5 Softmax Inspector for selected generated token */}
                  {genA.steps[selectedStepA] && (
                    <div className="p-3 rounded-2xl bg-slate-950/85 border border-amber-500/25 space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>5 המועמדות המובילות למילה "{genA.steps[selectedStepA].token}":</span>
                        <span className="font-mono text-amber-300">
                          Entropy: {genA.steps[selectedStepA].entropy} bits
                        </span>
                      </div>
                      {genA.steps[selectedStepA].top5.map((cand) => (
                        <div key={cand.token} className="flex items-center gap-2 text-xs">
                          <span className="w-20 truncate font-bold text-white">{cand.token}</span>
                          <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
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
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  לחצו על התחלת משפט למעלה וראו את המודל מנחש מילה-אחרי-מילה!
                </div>
              )}
            </div>
          )}
        </div>

        {/* Model B Card — Pokémon */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-rose-950/55 via-slate-900 to-slate-950 border border-rose-400/45 flex flex-col justify-between space-y-4 min-h-[250px]">
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl">{datasetB?.emoji ?? '🎨'}</span>
              <div>
                <h3 className="text-xl font-black text-rose-200">{datasetB?.realName ?? 'אמן (עולם האמנות והיצירה)'}</h3>
                <span className="text-xs text-rose-300/70">מודל ב׳ — אומן על אמנות, מוזיקה ויצירה</span>
              </div>
            </div>
          </div>

          {mode === 'qa' ? (
            <div className="flex-1 space-y-3">
              {qaB ? (
                <>
                  <p className="text-lg font-medium text-white leading-relaxed">
                    "<span className="text-rose-300/80">{qaB.question}</span>{qaB.answer}"
                  </p>
                  {qaB.activatedConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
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
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  לחצו על אחת השאלות למעלה כדי לראות את התשובה של מודל האמן!
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 space-y-3">
              {genB ? (
                <>
                  <div className="text-base leading-loose">
                    <span className="text-slate-400">{genB.prompt} </span>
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
                        {st.token}
                      </button>
                    ))}
                  </div>
                  {genB.steps[selectedStepB] && (
                    <div className="p-3 rounded-2xl bg-slate-950/85 border border-rose-500/25 space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>5 המועמדות המובילות למילה "{genB.steps[selectedStepB].token}":</span>
                        <span className="font-mono text-rose-300">
                          Entropy: {genB.steps[selectedStepB].entropy} bits
                        </span>
                      </div>
                      {genB.steps[selectedStepB].top5.map((cand) => (
                        <div key={cand.token} className="flex items-center gap-2 text-xs">
                          <span className="w-20 truncate font-bold text-white">{cand.token}</span>
                          <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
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
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  לחצו על התחלת משפט למעלה וראו את המודל מנחש מילה-אחרי-מילה!
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable "Why did they answer like that?" + Grand Takeaway */}
      {mode === 'qa' && qaA && qaB && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 px-4 py-2.5">
          <button
            onClick={() => setShowWhy((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-bold text-cyan-300 cursor-pointer"
          >
            <span>🔬 למה כל מודל ענה דווקא ככה? (הצצה למשפטים שהופעלו באימון)</span>
            {showWhy ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showWhy && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-amber-500/20">
                <strong className="text-amber-300">🔬 מקור אימון שהופעל (מדען):</strong> {qaA.evidenceSentence}
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-rose-500/20">
                <strong className="text-rose-300">🎨 מקור אימון שהופעל (אמן):</strong> {qaB.evidenceSentence}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-4 rounded-2xl bg-gradient-to-l from-violet-600/20 via-indigo-600/20 to-cyan-600/20 border border-indigo-400/35 text-center flex items-center justify-center gap-2 text-sm md:text-base font-extrabold text-white">
        <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
        <span>אותה ארכיטקטורה, אותו אלגוריתם, אותו מחשב — עולמות שונים לגמרי. הדאטה מעצב את הבינה המלאכותית!</span>
      </div>
    </div>
  );
};
