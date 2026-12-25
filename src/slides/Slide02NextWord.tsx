import React, { useState } from 'react';
import { Dices, Flame, RefreshCw, RotateCcw, Sliders, Snowflake, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface ChainStep {
  word: string;
  prob: number;
  tag: string;
  next?: ChainStep[];
}

const BALL_TREE: ChainStep[] = [
  {
    word: 'בחצר',
    prob: 64,
    tag: 'הכי הגיוני למשחק בכדור!',
    next: [
      {
        word: 'הירוקה',
        prob: 58,
        tag: 'תיאור החצר',
        next: [
          { word: 'ורץ', prob: 64, tag: 'המשך פעולה' },
          { word: 'בשמחה', prob: 36, tag: 'אווירה' },
        ],
      },
      {
        word: 'והביא',
        prob: 42,
        tag: 'פעולה של כלב',
        next: [
          { word: 'אותו', prob: 72, tag: 'מתחבר לכדור!' },
          { word: 'לבעלים', prob: 28, tag: 'סיום חמוד' },
        ],
      },
    ],
  },
  {
    word: 'בפה',
    prob: 26,
    tag: 'איך כלב תופס כדור',
    next: [
      {
        word: 'שלו',
        prob: 66,
        tag: 'שייכות לכלב',
        next: [
          { word: 'ורץ', prob: 60, tag: 'תנועה' },
          { word: 'בשמחה', prob: 40, tag: 'רגש' },
        ],
      },
      {
        word: 'והתגאה',
        prob: 34,
        tag: 'המשך סיפור',
        next: [{ word: 'מאוד', prob: 100, tag: 'סיום' }],
      },
    ],
  },
  {
    word: 'בפארק',
    prob: 9,
    tag: 'מקום משחק נוסף',
    next: [
      {
        word: 'הגדול',
        prob: 65,
        tag: 'תיאור',
        next: [{ word: 'ליד', prob: 100, tag: 'מיקום' }],
      },
      {
        word: 'בשמש',
        prob: 35,
        tag: 'אווירה',
        next: [{ word: 'החמימה', prob: 100, tag: 'תיאור' }],
      },
    ],
  },
  {
    word: 'בחללית',
    prob: 1,
    tag: 'הפתעה פרועה (1%)!',
    next: [
      {
        word: 'כסופה',
        prob: 65,
        tag: 'המודל זורם עם ההפתעה!',
        next: [{ word: 'שממריאה', prob: 100, tag: 'הרפתקה!' }],
      },
      {
        word: 'סודית',
        prob: 35,
        tag: 'מדע בדיוני',
        next: [{ word: 'למאדים', prob: 100, tag: 'המשך מפתיע' }],
      },
    ],
  },
];

const CAT_TREE: ChainStep[] = [
  {
    word: 'העץ',
    prob: 68,
    tag: 'המקום של החתולה',
    next: [
      {
        word: 'הגבוה',
        prob: 56,
        tag: 'מתאר את העץ',
        next: [
          { word: 'ונרדמה', prob: 61, tag: 'סיום רגוע' },
          { word: 'שבחצר', prob: 27, tag: 'מיקום' },
          { word: 'בשמש', prob: 12, tag: 'אווירה' },
        ],
      },
      {
        word: 'שבחצר',
        prob: 32,
        tag: 'מיקום',
        next: [
          { word: 'והסתכלה', prob: 58, tag: 'המשך פעולה' },
          { word: 'בשקט', prob: 42, tag: 'תיאור' },
        ],
      },
      {
        word: 'והתמתחה',
        prob: 12,
        tag: 'פעולה של חתולה',
        next: [
          { word: 'בהנאה', prob: 67, tag: 'רגש' },
          { word: 'מולו', prob: 33, tag: 'הקשר לכלב' },
        ],
      },
    ],
  },
  {
    word: 'הגג',
    prob: 24,
    tag: 'מקום גבוה נוסף',
    next: [
      {
        word: 'האדום',
        prob: 59,
        tag: 'תיאור הגג',
        next: [
          { word: 'והשקיפה', prob: 64, tag: 'תצפית' },
          { word: 'בשמש', prob: 36, tag: 'אווירה' },
        ],
      },
      {
        word: 'של',
        prob: 41,
        tag: 'מילת שייכות',
        next: [
          { word: 'הבית', prob: 76, tag: 'השלמה טבעית' },
          { word: 'השכנים', prob: 24, tag: 'אפשרות שנייה' },
        ],
      },
    ],
  },
  {
    word: 'המלונה',
    prob: 7,
    tag: 'נדיר לחתולה!',
    next: [
      {
        word: 'הריקה',
        prob: 65,
        tag: 'הסבר מפתיע!',
        next: [
          { word: 'בהפתעה', prob: 70, tag: 'סיום משעשע' },
          { word: 'ובדקה', prob: 30, tag: 'סקרנות' },
        ],
      },
      {
        word: 'של',
        prob: 35,
        tag: 'מילת שייכות',
        next: [{ word: 'הכלב', prob: 100, tag: 'סגירת מעגל' }],
      },
    ],
  },
  {
    word: 'חללית',
    prob: 1,
    tag: 'הפתעה פרועה (1%)!',
    next: [
      {
        word: 'כסופה',
        prob: 62,
        tag: 'המודל זורם עם הסיפור!',
        next: [
          { word: 'והמריאה', prob: 75, tag: 'המשך מדע בדיוני' },
          { word: 'שנחתה', prob: 25, tag: 'הסבר' },
        ],
      },
      {
        word: 'סודית',
        prob: 38,
        tag: 'הרפתקה',
        next: [{ word: 'בחצר', prob: 100, tag: 'חיבור לחצר' }],
      },
    ],
  },
];

const DOG_TREE: ChainStep[] = [
  {
    word: 'המלונה',
    prob: 69,
    tag: 'הבית של הכלב',
    next: [
      {
        word: 'שלו',
        prob: 58,
        tag: 'מתאים לזכר ("הוא")',
        next: [
          { word: 'ונרדם', prob: 63, tag: 'סיום רגוע' },
          { word: 'בשמחה', prob: 37, tag: 'רגש' },
        ],
      },
      {
        word: 'החמימה',
        prob: 28,
        tag: 'תיאור המלונה',
        next: [
          { word: 'ונח', prob: 68, tag: 'מנוחה' },
          { word: 'בחצר', prob: 32, tag: 'מיקום' },
        ],
      },
      {
        word: 'ונבח',
        prob: 14,
        tag: 'פעולה של כלב',
        next: [
          { word: 'בקול', prob: 71, tag: 'תיאור' },
          { word: 'עליה', prob: 29, tag: 'הקשר לחתולה!' },
        ],
      },
    ],
  },
  {
    word: 'החצר',
    prob: 23,
    tag: 'אזור קרוב לכלב',
    next: [
      {
        word: 'הירוקה',
        prob: 57,
        tag: 'תיאור',
        next: [
          { word: 'שלו', prob: 64, tag: 'שייכות' },
          { word: 'ושתה', prob: 36, tag: 'המשך פעולה' },
        ],
      },
      {
        word: 'האחורית',
        prob: 43,
        tag: 'מיקום',
        next: [{ word: 'בשקט', prob: 100, tag: 'סיום' }],
      },
    ],
  },
  {
    word: 'העץ',
    prob: 7,
    tag: 'נדיר לכלב!',
    next: [
      {
        word: 'ונבח',
        prob: 74,
        tag: 'כלב לא מטפס — הוא נובח למטה!',
        next: [{ word: 'למעלה', prob: 100, tag: 'אל החתולה!' }],
      },
      {
        word: 'המוצל',
        prob: 26,
        tag: 'מנוחה בצל',
        next: [{ word: 'לנוח', prob: 100, tag: 'הגיוני לכלב!' }],
      },
    ],
  },
  {
    word: 'דרקון',
    prob: 1,
    tag: 'הפתעה פרועה (1%)!',
    next: [
      {
        word: 'מעופף',
        prob: 68,
        tag: 'המודל זורם עם ההפתעה!',
        next: [{ word: 'וביקש', prob: 100, tag: 'הרפתקה!' }],
      },
      {
        word: 'ירוק',
        prob: 32,
        tag: 'צבע',
        next: [{ word: 'וצחק', prob: 100, tag: 'סיום מצחיק' }],
      },
    ],
  },
];

const TEMP_CANDIDATES = [
  { word: 'העץ', logit: 4.1 },
  { word: 'הגג', logit: 3.1 },
  { word: 'המלונה', logit: 1.9 },
  { word: 'חללית', logit: 0.1 },
];

function computeSoftmax(logits: number[], temperature: number): number[] {
  const scaled = logits.map((z) => z / temperature);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

const TemperatureBridgeLab: React.FC = () => {
  const [temp, setTemp] = useState(1.0);
  const probs = computeSoftmax(
    TEMP_CANDIDATES.map((c) => c.logit),
    temp
  );

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-indigo-950/50 border border-indigo-400/30 space-y-1.5">
        <div className="text-xs font-extrabold text-indigo-300">למה ChatGPT עונה קצת אחרת בכל פעם?</div>
        <p className="text-xs md:text-sm text-slate-200">
          כי הוא לא חייב לבחור תמיד את מקום #1! הוא <strong>מגריל מילה לפי האחוזים</strong> — ויש לו חוגת יצירתיות שנקראת <strong>טמפרטורה (Temperature)</strong>:
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-300" />
            <span>סובבו את החוגה וראו מה קורה לסיכוי של "חללית":</span>
          </span>
          <span className="font-mono font-black text-lg text-amber-300">T = {temp.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.25}
          max={2.4}
          step={0.05}
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="w-full accent-cyan-400 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
            <span>זהיר ומדויק (כמעט תמיד "העץ")</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span>פרוע ויצירתי (גם "חללית" במשחק!)</span>
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {TEMP_CANDIDATES.map((c, idx) => {
          const pct = Math.round(probs[idx] * 1000) / 10;
          return (
            <div key={c.word} className="flex items-center gap-3">
              <div className="w-24 text-sm font-bold text-white">{c.word}</div>
              <div className="flex-1 h-7 rounded-xl bg-slate-900 overflow-hidden p-0.5 border border-slate-800">
                <div
                  className={`h-full rounded-lg transition-all duration-200 ${
                    idx === 3
                      ? 'bg-gradient-to-l from-rose-500 to-orange-400'
                      : 'bg-gradient-to-l from-emerald-400 to-cyan-400'
                  }`}
                  style={{ width: `${Math.max(2, pct)}%` }}
                />
              </div>
              <span className="w-14 text-left font-mono font-bold text-sm text-cyan-300">{pct.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>הנוסחה שהופכת ציונים לאחוזים נקראת <strong className="text-cyan-300">Softmax</strong>:</span>
        <code className="text-amber-300 font-mono" dir="ltr">P(i) = exp(score_i / T) / Σ exp(score_j / T)</code>
      </div>
    </div>
  );
};

export const Slide02NextWord: React.FC = () => {
  const [storyMode, setStoryMode] = useState<'ball' | 'cat' | 'dog'>('ball');
  const [chosenPath, setChosenPath] = useState<ChainStep[]>([]);

  const rootTree = storyMode === 'ball' ? BALL_TREE : storyMode === 'cat' ? CAT_TREE : DOG_TREE;
  const currentOptions: ChainStep[] =
    chosenPath.length === 0 ? rootTree : chosenPath[chosenPath.length - 1].next ?? [];

  const handlePick = (opt: ChainStep) => {
    soundEngine.playPop();
    setChosenPath((prev) => [...prev, opt]);
  };

  const rollWeightedRandom = () => {
    if (currentOptions.length === 0) return;
    const total = currentOptions.reduce((s, o) => s + o.prob, 0);
    let r = Math.random() * total;
    for (const opt of currentOptions) {
      r -= opt.prob;
      if (r <= 0) {
        handlePick(opt);
        return;
      }
    }
    handlePick(currentOptions[0]);
  };

  const reset = () => {
    soundEngine.playPop();
    setChosenPath([]);
  };

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-cyan-500/30 shadow-2xl px-6 md:px-10 py-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold">
            חלק ב׳ (שימוש / Inference) • שלב 4 — מהמילה האחרונה (שמבינה הכול) ← בוחרים מילה!
          </span>
          <h2 className="text-2xl md:text-4xl font-black text-white mt-1.5">
            בוחרים את המילה הבאה, מדביקים למשפט — וחוזרים שוב!
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך מגרילים מילה? (טמפרטורה, Softmax ולולאת Autoregression)"
          subtitle="למה המילים ב-ChatGPT מופיעות על המסך אחת אחרי השנייה?"
          tabs={[
            {
              id: 'temp',
              label: 'מעבדת חוגת היצירתיות (Temperature)',
              content: <TemperatureBridgeLab />,
            },
            {
              id: 'loop',
              label: 'לולאת המילה-אחרי-מילה (Autoregression)',
              content: (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30">
                    <p className="text-sm text-white font-semibold">
                      המכונה לעולם לא כותבת פסקה שלמה במכה אחת! בכל סיבוב היא עוברת את <strong>שלבים 1 ← 2 ← 3 ← 4</strong> כדי לבחור <strong>מילה אחת בלבד</strong>, מדביקה אותה לסוף המשפט — ומתחילה סיבוב חדש על המשפט הארוך יותר!
                    </p>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    לשיטה הזו קוראים <strong>Autoregression</strong>. בגלל זה גם אם בחרתם מילה נדירה של 1% (כמו "חללית"), בסיבוב הבא שלב 2 ושלב 3 כבר רואים את "חללית" בתוך המשפט — וממשיכים את הסיפור בהתאם!
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Live Growing Story Sentence */}
      <div className="p-5 rounded-3xl bg-slate-950/90 border border-slate-800 text-center space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-400">
            סיבוב #{chosenPath.length + 1} של המכונה (אחרי שלבים 1 ← 2 ← 3 ← 4):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-bold ml-1">בחרו משפט:</span>
            {[
              { id: 'ball' as const, label: '1. הכלב והכדור' },
              { id: 'cat' as const, label: '2. החתולה ("והיא חזרה")' },
              { id: 'dog' as const, label: '3. הכלב ("והוא חזר")' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  soundEngine.playPop();
                  setStoryMode(item.id);
                  setChosenPath([]);
                }}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                  storyMode === item.id
                    ? 'bg-amber-400 border-amber-200 text-slate-950 shadow'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-2xl md:text-4xl font-black text-white flex flex-wrap items-center justify-center gap-2.5 py-1">
          {storyMode === 'ball' ? (
            <>
              <span>הכלב המהיר תפס כדור</span>
              <span className="text-amber-300 underline decoration-amber-400/60 underline-offset-8">אדום</span>
            </>
          ) : (
            <>
              <span>החתולה רדפה אחרי הכלב</span>
              <span className="text-amber-300">{storyMode === 'cat' ? 'והיא חזרה' : 'והוא חזר'}</span>
              <span>אל</span>
            </>
          )}
          {chosenPath.map((step, i) => (
            <span
              key={i}
              className="inline-flex items-center px-3.5 py-1 rounded-2xl bg-gradient-to-l from-emerald-500/30 to-cyan-500/30 border-2 border-emerald-400 text-emerald-200 animate-slide-up"
            >
              {step.word}
            </span>
          ))}
          {currentOptions.length > 0 && (
            <span className="inline-block px-4 py-1 rounded-2xl border-2 border-dashed border-amber-400/80 text-amber-300 animate-pulse">
              ?
            </span>
          )}
        </div>
      </div>

      {/* Interactive Next-Word Picker / Weighted Lottery */}
      {currentOptions.length > 0 ? (
        <div className="flex-1 flex flex-col justify-center space-y-3.5 animate-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-bold flex items-center gap-1.5 text-cyan-300">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>
                {chosenPath.length === 0
                  ? 'בחרו מילה (או נסו את הפתעת ה-1%!) כדי להדביק למשפט ולהפעיל סיבוב נוסף:'
                  : 'המילה הודבקה! המכונה הריצה שוב את שלבים 1–4 — מה המילה הבאה?'}
              </span>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={rollWeightedRandom}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-l from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs shadow cursor-pointer transition hover:scale-105"
              >
                <Dices className="w-4 h-4" />
                <span>הגרל מילה לפי האחוזים!</span>
              </button>
              {chosenPath.length > 0 && (
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>מהתחלה</span>
                </button>
              )}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              currentOptions.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-3`}
          >
            {currentOptions.map((opt, idx) => (
              <button
                key={opt.word}
                onClick={() => handlePick(opt)}
                className="group p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 transition-all hover:scale-[1.02] text-right space-y-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-300">
                    {opt.tag}
                  </span>
                  <span
                    className={`font-mono font-black text-lg ${
                      idx === 0 ? 'text-emerald-400' : opt.prob <= 5 ? 'text-rose-400' : 'text-cyan-300'
                    }`}
                  >
                    {opt.prob}%
                  </span>
                </div>
                <div className="text-2xl font-black text-white">{opt.word}</div>
                <div className="h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? 'bg-emerald-400' : opt.prob <= 5 ? 'bg-rose-500' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${Math.max(8, opt.prob)}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-4 text-center space-y-4 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-sm font-extrabold">
            <RefreshCw className="w-4 h-4" />
            <span>3 סיבובים של שלבים 1–4 הושלמו!</span>
          </div>
          <div className="text-xl md:text-2xl font-black text-white">
            ככה בדיוק נכתבת כל תשובה ב-ChatGPT וב-Gemini — רק מילה אחת בכל סיבוב!
          </div>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer transition hover:scale-105"
          >
            <RotateCcw className="w-4 h-4" />
            <span>נסו מסלול אחר במשפט!</span>
          </button>
        </div>
      )}
    </div>
  );
};
