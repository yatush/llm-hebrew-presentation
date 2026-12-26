import React from 'react';
import { Sparkles, Compass, Layers, Wand2, ChevronLeft } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

export const Slide01Intro: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-indigo-500/35 shadow-2xl px-6 md:px-10 py-5 gap-4">
      {/* Top Badge + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs md:text-sm font-bold">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>מסע אינטראקטיבי מאחורי הקלעים של בינה מלאכותית</span>
        </div>

        <DeepDiveDrawer
          title="מאחורי הקלעים: ההיסטוריה של מודלי שפה (LLMs)"
          subtitle="איך הגענו מחוקים כתובים ביד לטרנספורמרים עם מאות מיליארדי פרמטרים?"
          tabs={[
            {
              id: 'timeline',
              label: 'ציר הזמן של AI לשפה',
              content: (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      {
                        year: '1950–1990',
                        title: 'מערכות חוקים ו-N-grams',
                        desc: 'מתכנתים ניסו לכתוב חוקי דקדוק ביד, ואחר כך לספור איזו מילה הופיעה אחרי איזו מילה בטקסטים. בעיה: אין הבנה של הקשר ארוך.',
                      },
                      {
                        year: '2013–2016',
                        title: 'Word2Vec ורשתות RNN / LSTM',
                        desc: 'לראשונה מילים הפכו לוקטורים (Embeddings), ורשתות קראו משפט מילה אחרי מילה. בעיה: איטי מאוד ושוכח את תחילת המשפט.',
                      },
                      {
                        year: '2017',
                        title: 'מהפכת ה-Transformer ("Attention Is All You Need")',
                        desc: 'חוקרי Google הציגו ארכיטקטורה שקוראת את כל המשפט במקביל ומחשבת קשב (Self-Attention) בין כל זוג מילים. זו הפריצה שיצרה את ChatGPT ו-Gemini!',
                      },
                      {
                        year: '2022–2026',
                        title: 'מודלי שפה ענקיים (LLMs)',
                        desc: 'אותה ארכיטקטורת Transformer — רק ענקית: מאות מיליארדי פרמטרים, טריליוני טוקנים של טקסט, ויכולת הסקה (Reasoning) ומולטי-מודאליות.',
                      },
                    ].map((item) => (
                      <div key={item.year} className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/70">
                        <span className="text-xs font-mono font-bold text-cyan-300">{item.year}</span>
                        <h4 className="text-base font-bold text-white mt-1">{item.title}</h4>
                        <p className="text-sm text-slate-300 mt-1.5">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            },
            {
              id: 'scale',
              label: 'מה אומרת המילה "Large" ב-LLM?',
              content: (
                <div className="space-y-4">
                  <p className="text-slate-200">
                    <strong>LLM = Large Language Model</strong> (מודל שפה גדול). שלושה דברים הופכים אותו ל"גדול":
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-violet-950/50 border border-violet-500/30">
                      <div className="text-2xl font-black font-mono text-violet-300">10B – 1T+</div>
                      <div className="font-bold text-white mt-1">פרמטרים (משקולות)</div>
                      <p className="text-xs text-slate-300 mt-1">מיליארדי מספרים עשרוניים שמתכווננים בזמן האימון — זה ה"זיכרון" של המודל.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-cyan-950/50 border border-cyan-500/30">
                      <div className="text-2xl font-black font-mono text-cyan-300">15T+</div>
                      <div className="font-bold text-white mt-1">טוקנים של אימון</div>
                      <p className="text-xs text-slate-300 mt-1">שווה ערך לעשרות מיליוני ספרים — יותר ממה שאדם יכול לקרוא ב-10,000 שנות חיים.</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-500/30">
                      <div className="text-2xl font-black font-mono text-amber-300">10,000+ GPUs</div>
                      <div className="font-bold text-white mt-1">כוח חישוב</div>
                      <p className="text-xs text-slate-300 mt-1">חוות שרתים עם אלפי מעבדים גרפיים שעובדים במקביל במשך שבועות וחודשים.</p>
                    </div>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Main Hero */}
      <div className="text-center space-y-3 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-gradient-to-l from-violet-300 via-white to-cyan-300 bg-clip-text text-transparent leading-tight">
          איך בינה מלאכותית לומדת לדבר?
        </h1>
        <p className="text-lg md:text-2xl text-slate-300 font-medium">
          יש לנו מכונה שיודעת להשלים משפטים ולדבר עברית — היום נגלה <strong>איך היא עובדת</strong>, <strong>איך בונים אותה</strong>, ובסוף <strong>נאמן אחת בעצמנו!</strong>
        </p>
      </div>

      {/* 3-Act Story Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto w-full">
        <div className="p-5 rounded-3xl bg-cyan-950/35 border-2 border-cyan-400/45 space-y-2 text-right">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-200 text-xs font-extrabold">
            <Compass className="w-4 h-4" />
            <span>חלק 1 • איך המכונה עובדת?</span>
          </div>
          <h3 className="text-lg font-black text-white">ממילים למספרים ← למילה הבאה</h3>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            נתחיל כאילו כבר יש לנו מכונה מוכנה: נראה איך היא הופכת מילים למספרים במרחב, עוברת קומות של הבנה ומנחשת את המילה הבאה.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-amber-950/35 border-2 border-amber-400/45 space-y-2 text-right">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-extrabold">
            <Layers className="w-4 h-4" />
            <span>חלק 2 • איך בונים אותה? (אימון)</span>
          </div>
          <h3 className="text-lg font-black text-white">איך המכונה לומדת מאפס?</h3>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            מאיפה היא יודעת את כל המספרים והמטריצות? נראה איך לומדים מטעויות, מה זו רשת נוירונים ולמה צריך NVIDIA.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-emerald-950/35 border-2 border-emerald-400/45 space-y-2 text-right">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-extrabold">
            <Wand2 className="w-4 h-4" />
            <span>חלק 3 • בונים ומאמנים ביחד!</span>
          </div>
          <h3 className="text-lg font-black text-white">ניסוי חי על עולם הארי פוטר</h3>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            בסוף נבנה ונאמן מכונות אמיתיות ממש כאן על המסך על הארי פוטר — נשחק במתמטיקה של מילים ונציץ לתוך 3 קומות!
          </p>
        </div>
      </div>

      {/* Start CTA */}
      <div className="flex justify-center pt-1">
        <button
          onClick={() => {
            soundEngine.playPop();
            window.dispatchEvent(new CustomEvent('llm-next-slide'));
          }}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-l from-cyan-400 via-indigo-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 text-slate-950 font-black text-base md:text-lg shadow-xl transition hover:scale-105 cursor-pointer"
        >
          <span>בואו נצא לדרך!</span>
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
