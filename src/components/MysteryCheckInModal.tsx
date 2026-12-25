import React, { useEffect, useState } from 'react';
import { Eye, Send, Sparkles, X, HelpCircle, History, RefreshCw } from 'lucide-react';
import { useTraining } from '../context/TrainingContext';
import type { QAResult } from '../ml/charTransformer';
import { soundEngine } from '../audio/soundEngine';

interface MysteryCheckInModalProps {
  open: boolean;
  onClose: () => void;
  slideIndex: number;
}

const MYSTERY_QUESTIONS = [
  'בבוקר אני ',
  'עם החברים שלי אני אוהב ',
  'כשיש לי בעיה קשה אני ',
  'בחופש הכי כיף לצאת ',
  'הדבר הכי חשוב בעבודה שלי הוא ',
];

/**
 * Smooth word-by-word typing reveal so answers feel genuinely alive!
 */
function useWordStream(fullText: string | null, triggerKey: number) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (!fullText) {
      setDisplayed('');
      return;
    }
    const words = fullText.split(' ');
    let idx = 0;
    setDisplayed('');
    const timer = window.setInterval(() => {
      idx++;
      setDisplayed(words.slice(0, idx).join(' '));
      if (idx >= words.length) {
        clearInterval(timer);
      }
    }, 38);
    return () => clearInterval(timer);
  }, [fullText, triggerKey]);

  return displayed;
}

export const MysteryCheckInModal: React.FC<MysteryCheckInModalProps> = ({
  open,
  onClose,
  slideIndex,
}) => {
  const { ready, statsA, statsB, askBoth, checkInHistory } = useTraining();
  const [question, setQuestion] = useState(MYSTERY_QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [resultA, setResultA] = useState<QAResult | null>(null);
  const [resultB, setResultB] = useState<QAResult | null>(null);
  const [askNonce, setAskNonce] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  // Clear stale answers whenever we move to a different slide!
  useEffect(() => {
    setResultA(null);
    setResultB(null);
  }, [slideIndex]);

  const streamedA = useWordStream(resultA?.answer ?? null, askNonce);
  const streamedB = useWordStream(resultB?.answer ?? null, askNonce);

  if (!open) return null;

  const avgProgress = Math.round((((statsA?.progress ?? 0) + (statsB?.progress ?? 0)) / 2) * 100);

  const runAsk = async (q: string) => {
    if (!ready || !q.trim()) return;
    soundEngine.playCheckIn();
    setQuestion(q);
    setLoading(true);
    try {
      const { A, B } = await askBoth(q, 0.42, slideIndex);
      setResultA(A);
      setResultB(B);
      setAskNonce((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  const getSpeechLabel = (pct: number) => {
    if (pct < 8) return 'עדיין לא יודעים לדבר בכלל...';
    if (pct < 24) return 'מתחילים למלמל מילים בעברית משותפת...';
    if (pct < 55) return 'מתחילים לפלוט רמזים ראשונים על המקצוע!';
    if (pct < 85) return 'מדברים כמעט שוטף — במה כל אחד עובד?!';
    return 'רמזים ברורים לגמרי! כבר ניחשתם?';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900/95 border border-indigo-500/45 shadow-2xl shadow-indigo-950/80 overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-l from-violet-950/90 via-slate-900 to-cyan-950/80 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-400/35 text-indigo-300">
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  חקירת התעלומה — שקופית {slideIndex + 1}
                </span>
                <span className="text-xs text-slate-300">{getSpeechLabel(avgProgress)}</span>
              </div>
              <h3 className="text-xl md:text-2xl font-extrabold text-white mt-0.5">
                בואו נשאל את שני האורחים המסתוריים — במה כל אחד מהם עובד?
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {checkInHistory.length > 0 && (
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600/60 cursor-pointer"
              >
                <History className="w-4 h-4 text-cyan-300" />
                <span>היסטוריה ({checkInHistory.length})</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Quick mystery questions */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {MYSTERY_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => runAsk(q)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    question === q && resultA
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-md'
                      : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAsk(question);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="שאלו את שני האורחים כל שאלה יומיומית בעברית..."
                className="flex-1 px-4 py-3 rounded-2xl bg-slate-950/90 border border-slate-700 focus:border-indigo-400 focus:outline-none text-white text-base"
              />
              <button
                type="submit"
                disabled={!ready || loading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-l from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 disabled:opacity-50 text-white font-bold shadow-lg cursor-pointer"
              >
                {resultA ? <RefreshCw className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                <span>{loading ? 'שואל...' : resultA ? 'שאל שוב (תשובה חדשה)' : 'שאל את שניהם!'}</span>
              </button>
            </form>
          </div>

          {/* Mystery speech clarity bar */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-xs font-semibold text-slate-300 shrink-0">רמת השליטה בעברית כרגע:</span>
            <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-700"
                style={{ width: `${Math.max(4, avgProgress)}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-cyan-300 w-10 text-left">{avgProgress}%</span>
          </div>

          {/* Side-by-Side Anonymous Guests */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Guest A */}
            <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-950/60 to-slate-900 border border-violet-500/40 flex flex-col justify-between min-h-[195px]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 border border-violet-300 flex items-center justify-center text-base font-black text-white shadow">
                    א׳
                  </div>
                  <div>
                    <h4 className="font-extrabold text-lg text-violet-200">אורח א׳ (מסתורי)</h4>
                    <span className="text-xs text-violet-300/75">מקצוע לא ידוע #1</span>
                  </div>
                </div>
                <HelpCircle className="w-5 h-5 text-violet-400/60" />
              </div>

              <div className="flex-1 flex items-center">
                {resultA ? (
                  <p className="text-lg md:text-xl font-medium text-white leading-relaxed">
                    "<span className="text-violet-300/80">{question}</span>{streamedA}"
                  </p>
                ) : (
                  <p className="text-slate-400 text-sm">
                    לחצו על אחת השאלות למעלה (או הקלידו שאלה משלכם) כדי לשמוע איך אורח א׳ עונה כרגע...
                  </p>
                )}
              </div>
            </div>

            {/* Guest B */}
            <div className="rounded-2xl p-5 bg-gradient-to-br from-cyan-950/60 to-slate-900 border border-cyan-500/40 flex flex-col justify-between min-h-[195px]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border border-cyan-300 flex items-center justify-center text-base font-black text-white shadow">
                    ב׳
                  </div>
                  <div>
                    <h4 className="font-extrabold text-lg text-cyan-200">אורח ב׳ (מסתורי)</h4>
                    <span className="text-xs text-cyan-300/75">מקצוע לא ידוע #2</span>
                  </div>
                </div>
                <HelpCircle className="w-5 h-5 text-cyan-400/60" />
              </div>

              <div className="flex-1 flex items-center">
                {resultB ? (
                  <p className="text-lg md:text-xl font-medium text-white leading-relaxed">
                    "<span className="text-cyan-300/80">{question}</span>{streamedB}"
                  </p>
                ) : (
                  <p className="text-slate-400 text-sm">
                    לחצו על אחת השאלות למעלה (או הקלידו שאלה משלכם) כדי לשמוע איך אורח ב׳ עונה כרגע...
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Optional History comparison */}
          {showHistory && checkInHistory.length > 0 && (
            <div className="rounded-2xl p-4 bg-slate-950/80 border border-slate-800 space-y-3">
              <h5 className="text-sm font-bold text-slate-300">יומן חקירה — איך התשובות השתנו לאורך המצגת:</h5>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {checkInHistory.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>שקופית {item.slideIndex + 1} • "{item.question}"</span>
                      <span className="font-mono text-cyan-300">{item.progressPercent}%</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                      <div className="text-violet-200">א׳: {item.answerA.answer}</div>
                      <div className="text-cyan-200">ב׳: {item.answerB.answer}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
