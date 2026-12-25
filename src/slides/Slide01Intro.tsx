import React from 'react';
import { Sparkles, HelpCircle, Compass, Cpu } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';

export const Slide01Intro: React.FC = () => {
  return (
    <div className="space-y-7 py-2">
      {/* Top Badge + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-sm font-bold">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>מסע אינטראקטיבי + תעלומה חיה בכיתה</span>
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
      <div className="text-center space-y-4 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-gradient-to-l from-violet-300 via-white to-cyan-300 bg-clip-text text-transparent leading-tight">
          איך בינה מלאכותית לומדת לדבר?
        </h1>
        <p className="text-lg md:text-2xl text-slate-300 font-medium">
          מה קורה באמת בתוך ה"מוח" של ChatGPT ו-Gemini — ואיך הם מבינים עברית?
        </p>
      </div>

      {/* The Mystery Hook Card */}
      <div className="glass-card-bright rounded-3xl p-6 md:p-7 border-indigo-500/35 shadow-2xl shadow-indigo-950/50">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/35 text-amber-200 text-xs font-extrabold">
              <Compass className="w-4 h-4" />
              <span>המשימה הסודית של השיעור!</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">
              הכירו את שני האורחים המסתוריים שלנו 🕵️‍♂️
            </h2>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed">
              <strong>אורח א׳</strong> ו<strong>אורח ב׳</strong> עובדים ב
              <span className="text-amber-300 font-bold">שני מקצועות שונים לגמרי</span> — אבל יש בעיה אחת:
              כרגע הם בקושי יודעים לדבר עברית!
            </p>
            <p className="text-cyan-200 text-sm md:text-base font-semibold">
              👈 בסוף כל שקופית נלחץ למטה על <strong>"בדוק את האורחים המסתוריים 👀"</strong>, נשאל את שניהם שאלות יומיומיות רגילות — וננסה לפצח <strong>במה כל אחד מהם עובד!</strong>
            </p>
          </div>

          {/* Two Mysterious Avatars */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="w-36 md:w-40 p-4 rounded-2xl bg-gradient-to-b from-violet-900/60 to-slate-900 border border-violet-400/40 text-center space-y-2 animate-float">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 border-2 border-violet-300 flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-violet-900/50">
                א׳
              </div>
              <div className="font-extrabold text-violet-200 text-lg">אורח א׳</div>
              <div className="inline-flex items-center gap-1 text-xs text-violet-300/80 bg-violet-950/70 px-2.5 py-0.5 rounded-full">
                <HelpCircle className="w-3 h-3" />
                <span>מקצוע ???</span>
              </div>
            </div>

            <div className="text-2xl font-black text-slate-500">VS</div>

            <div
              className="w-36 md:w-40 p-4 rounded-2xl bg-gradient-to-b from-cyan-900/60 to-slate-900 border border-cyan-400/40 text-center space-y-2 animate-float"
              style={{ animationDelay: '0.8s' }}
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border-2 border-cyan-300 flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-cyan-900/50">
                ב׳
              </div>
              <div className="font-extrabold text-cyan-200 text-lg">אורח ב׳</div>
              <div className="inline-flex items-center gap-1 text-xs text-cyan-300/80 bg-cyan-950/70 px-2.5 py-0.5 rounded-full">
                <HelpCircle className="w-3 h-3" />
                <span>מקצוע ???</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Roadmap — zero scary jargon, 100% kid-friendly human questions! */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { num: '1', label: 'איך מוצאים את המילה הבאה?', icon: '💬' },
          { num: '2', label: 'איך מחשב קורא ומבין רעיונות?', icon: '🗺️' },
          { num: '3', label: 'איך מוח דיגיטלי מחליט ולומד?', icon: '🧠' },
          { num: '4', label: 'פיצוח התעלומה!', icon: '🎭' },
        ].map((step) => (
          <div
            key={step.num}
            className="glass-card rounded-2xl p-3.5 flex items-center gap-3 border-slate-800"
          >
            <span className="text-2xl">{step.icon}</span>
            <div>
              <div className="text-[11px] font-mono text-slate-400">שלב {step.num}</div>
              <div className="font-bold text-sm text-slate-100">{step.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-2">
        <Cpu className="w-3.5 h-3.5 text-cyan-400" />
        <span>טיפ: אפשר ללחוץ על "בדוק את האורחים המסתוריים 👀" כבר עכשיו כדי לשמוע איך הם מדברים בהתחלה!</span>
      </div>
    </div>
  );
};
