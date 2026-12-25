import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Maximize2,
  Minimize2,
  Music,
  Sparkles,
  VolumeX,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { useTraining } from '../context/TrainingContext';
import { soundEngine } from '../audio/soundEngine';
import { MysteryCheckInModal } from './MysteryCheckInModal';
import { NeuralBackdrop } from './NeuralBackdrop';

export interface SlideMeta {
  id: string;
  title: string;
  shortTitle: string;
  mood: 'mystery' | 'discovery' | 'finale';
  presenterNote: string;
  showMysteryCheckIn: boolean;
  /** Optional 1-line bridge showing how this slide connects to the Big Picture */
  bigPictureBridge?: string;
  /** Optional index (0..6) in the 7-station Big Picture Map for the persistent top strip */
  mapStage?: number;
  component: React.ReactNode;
}

const BIG_MAP_GROUPS = [
  {
    groupLabel: 'א׳. מילים ← מספרים:',
    labelColor: 'text-violet-300',
    items: [
      { label: '1. מספרים', slideIdx: 2, stageId: 0 },
      { label: '2. אזורי רעיונות', slideIdx: 3, stageId: 1 },
    ],
  },
  {
    groupLabel: 'ב׳. שימוש (Inference):',
    labelColor: 'text-amber-300',
    items: [
      { label: '3. קומות הבנה', slideIdx: 4, stageId: 2 },
      { label: '4. המילה הבאה', slideIdx: 5, stageId: 3 },
    ],
  },
  {
    groupLabel: 'ג׳. אימון (Training) + סיכום:',
    labelColor: 'text-emerald-300',
    items: [
      { label: 'איך לומדים?', slideIdx: 6, stageId: 4 },
      { label: 'בתוך הקומה (משקולות)', slideIdx: 7, stageId: 5 },
      { label: 'המכונה השלמה', slideIdx: 8, stageId: 6 },
      { label: 'החשיפה!', slideIdx: 9, stageId: 7 },
    ],
  },
];

interface SlideDeckProps {
  slides: SlideMeta[];
}

export const SlideDeck: React.FC<SlideDeckProps> = ({ slides }) => {
  const [current, setCurrent] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [mysteryOpen, setMysteryOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { trainToSlideMilestone, resetAllToZero, isTrainingA, isTrainingB, statsA, statsB } = useTraining();

  const slide = slides[current];
  const isTrainingNow = isTrainingA || isTrainingB;
  const avgPct = Math.round((((statsA?.progress ?? 0) + (statsB?.progress ?? 0)) / 2) * 100);

  // Trigger background training milestone + audio mood whenever slide changes
  useEffect(() => {
    trainToSlideMilestone(current);
    soundEngine.setMood(slides[current].mood);
  }, [current, slides, trainToSlideMilestone]);

  const goNext = () => {
    if (current < slides.length - 1) {
      soundEngine.playTransition();
      setCurrent((c) => c + 1);
    }
  };

  const goPrev = () => {
    if (current > 0) {
      soundEngine.playTransition();
      setCurrent((c) => c - 1);
    }
  };

  // RTL Keyboard Navigation (ArrowLeft advances forward in RTL Hebrew!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' || e.key === 'PageDown') {
        e.preventDefault();
        setCurrent((c) => {
          if (c < slides.length - 1) {
            soundEngine.playTransition();
            return c + 1;
          }
          return c;
        });
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrent((c) => {
          if (c > 0) {
            soundEngine.playTransition();
            return c - 1;
          }
          return c;
        });
      } else if (e.key === 'm' || e.key === 'M') {
        if (slides[current].showMysteryCheckIn) {
          setMysteryOpen((v) => !v);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const onNextSlide = () => {
      setCurrent((c) => {
        if (c < slides.length - 1) {
          soundEngine.playTransition();
          return c + 1;
        }
        return c;
      });
    };
    window.addEventListener('llm-next-slide', onNextSlide);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('llm-next-slide', onNextSlide);
    };
  }, [current, slides]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleToggleMusic = () => {
    const enabled = soundEngine.toggleMusic();
    setMusicOn(enabled);
  };

  return (
    <div className="relative w-screen h-screen flex flex-col bg-slate-950 bg-grid-pattern text-slate-100 overflow-hidden select-none">
      {/* Living animated neural particle world */}
      <NeuralBackdrop mood={slide.mood} />

      {/* Ambient background radial glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -right-32 w-[540px] h-[540px] rounded-full bg-violet-600/18 blur-[130px] transition-colors duration-1000" />
        <div className="absolute -bottom-32 -left-32 w-[540px] h-[540px] rounded-full bg-cyan-500/18 blur-[130px] transition-colors duration-1000" />
      </div>

      {/* Top Slim Bar */}
      <header className="relative z-20 flex items-center justify-between px-5 py-2.5 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-lg bg-violet-500/20 border border-violet-400/30 text-violet-200 text-xs font-extrabold font-mono">
            {current + 1} / {slides.length}
          </span>
          <span className="text-sm font-bold text-slate-200 hidden sm:inline">{slide.title}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Restart Presentation from 0% */}
          <button
            onClick={() => {
              soundEngine.playPop();
              resetAllToZero();
              setCurrent(0);
            }}
            title="התחל את המצגת והתעלומה מחדש מ-0%"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">התחל מחדש</span>
          </button>

          {/* Music Toggle */}
          <button
            onClick={handleToggleMusic}
            title="מוזיקת רקע אווירתית"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              musicOn
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {musicOn ? <Music className="w-3.5 h-3.5 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{musicOn ? 'מוזיקה פועלת' : 'מוזיקת רקע'}</span>
          </button>

          {/* Presenter Notes Toggle */}
          <button
            onClick={() => setShowNotes((v) => !v)}
            title="הערות למנחה"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              showNotes
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">הערות למנחה</span>
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            title="מסך מלא"
            className="p-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 hover:bg-slate-700 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Persistent 3-Part Big-Picture Journey Strip (Goal | Inside the Machine | Learning) */}
      {typeof slide.mapStage === 'number' && (
        <div className="relative z-20 px-5 py-2 border-b border-slate-800/70 bg-slate-900/70 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto">
              {BIG_MAP_GROUPS.map((grp, gIdx) => (
                <div key={grp.groupLabel} className="flex items-center gap-1 shrink-0">
                  {gIdx > 0 && <span className="text-slate-700 mx-0.5">|</span>}
                  <span className={`text-[10px] font-extrabold hidden sm:inline ${grp.labelColor}`}>
                    {grp.groupLabel}
                  </span>
                  {grp.items.map((st) => {
                    const isHere = st.stageId === slide.mapStage;
                    const isDone = st.stageId < (slide.mapStage ?? -1);
                    return (
                      <button
                        key={st.label}
                        onClick={() => {
                          soundEngine.playTransition();
                          setCurrent(st.slideIdx);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                          isHere
                            ? 'bg-gradient-to-l from-violet-600 to-cyan-600 text-white shadow ring-1 ring-white/30'
                            : isDone
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/25'
                            : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {isDone && <Check className="w-3 h-3 text-emerald-300" />}
                        {isHere && <Sparkles className="w-3 h-3 text-amber-200" />}
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            {slide.bigPictureBridge && (
              <div className="text-xs font-semibold text-cyan-200/90 hidden 2xl:flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{slide.bigPictureBridge}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Slide Viewport */}
      <main className="relative z-10 flex-1 overflow-y-auto px-5 md:px-10 py-2.5 flex flex-col">
        <div key={slide.id} className="w-full max-w-7xl mx-auto flex-1 flex flex-col justify-center animate-slide-up">
          {slide.component}
        </div>
      </main>

      {/* Collapsible Presenter Notes */}
      {showNotes && (
        <div className="relative z-20 mx-5 mb-2 px-4 py-2.5 rounded-2xl bg-amber-950/85 border border-amber-500/40 text-amber-100 text-xs md:text-sm leading-relaxed">
          <strong className="text-amber-300 ml-2">טיפ למנחה:</strong>
          {slide.presenterNote}
        </div>
      )}

      {/* Bottom Navigation & Mystery Check-In Dock */}
      <footer className="relative z-20 flex items-center justify-between px-5 py-3 border-t border-slate-800/80 bg-slate-950/85 backdrop-blur-md gap-3">
        {/* Prev / Next (RTL: Right = Prev, Left = Next) */}
        <div className="flex items-center gap-2">
          <button
            onClick={goPrev}
            disabled={current === 0}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-100 text-sm font-semibold border border-slate-700 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span className="hidden sm:inline">הקודם</span>
          </button>
          <button
            onClick={goNext}
            disabled={current === slides.length - 1}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-35 text-white text-sm font-bold shadow-md shadow-indigo-950/60 transition cursor-pointer"
          >
            <span>הבא</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Dots */}
        <div className="hidden lg:flex items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => {
                soundEngine.playTransition();
                setCurrent(idx);
              }}
              title={`${idx + 1}. ${s.shortTitle}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === current
                  ? 'w-9 bg-gradient-to-l from-violet-500 to-cyan-400'
                  : idx < current
                  ? 'w-2.5 bg-indigo-500/70 hover:bg-indigo-400'
                  : 'w-2.5 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        {/* Persistent Mystery Check-In Trigger (Slides 1–7) */}
        {slide.showMysteryCheckIn ? (
          <button
            onClick={() => {
              soundEngine.playCheckIn();
              setMysteryOpen(true);
            }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-l from-violet-600/90 via-indigo-600/90 to-cyan-600/90 hover:from-violet-500 hover:to-cyan-500 text-white text-sm font-bold shadow-lg shadow-indigo-950/70 border border-white/20 transition hover:scale-[1.03] cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isTrainingNow ? 'animate-ping bg-amber-300' : 'bg-emerald-300'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  isTrainingNow ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
            </span>
            <Eye className="w-4 h-4" />
            <span>בדוק את האורחים המסתוריים</span>
            <span className="text-xs font-mono px-1.5 py-0.5 rounded-md bg-slate-950/40 text-cyan-200">
              {avgPct}%
            </span>
          </button>
        ) : slide.id === 'reveal' || slide.id === 'finale' ? (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300/90 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>הסוד נחשף!</span>
          </div>
        ) : (
          <div className="w-28" />
        )}
      </footer>

      {/* Mystery Check-In Modal */}
      <MysteryCheckInModal
        open={mysteryOpen}
        onClose={() => setMysteryOpen(false)}
        slideIndex={current}
      />
    </div>
  );
};
