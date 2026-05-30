import React, { useState, useEffect } from 'react';
import { 
  Brain, Trophy, User, Moon, Sun, Volume2, VolumeX, Flame, 
  MapPin, CheckCircle2, XCircle, ChevronRight, Award, RefreshCw, 
  BookOpen, HelpCircle, ArrowRight, Sparkles, Send, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, UserStats, LeaderboardResponse } from './types';

const regions = ["Toshkent", "Samarqand", "Buxoro", "Andijon", "Farg'ona", "Namangan", "Xorazm", "Navoiy", "Jizzax", "Qashqadaryo", "Surxondaryo", "Qoraqalpog'iston"];

export default function App() {
  // UI & Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('idrokium_theme') !== 'light';
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('idrokium_sound') !== 'false';
  });
  const [activeTab, setActiveTab] = useState<'home' | 'leaderboard' | 'about'>('home');

  // Auth state
  const [user, setUser] = useState<UserStats | null>(() => {
    const cached = localStorage.getItem('idrokium_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Toshkent');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Quiz active state
  const [quizMode, setQuizMode] = useState<'none' | 'daily' | 'practice'>('none');
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizPointsAdded, setQuizPointsAdded] = useState(0);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<{questionId: string, isCorrect: boolean, scoreGained: number}[]>([]);

  // Leaderboard data state
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  // Dynamic advice section state
  const [practiceCategory, setPracticeCategory] = useState<string | null>(null);

  // Save config values to localStorage on change
  useEffect(() => {
    localStorage.setItem('idrokium_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('idrokium_sound', soundEnabled ? 'true' : 'false');
  }, [soundEnabled]);

  // Handle caching of user profile
  useEffect(() => {
    if (user) {
      localStorage.setItem('idrokium_user', JSON.stringify(user));
      // Populate leaderboard once logged in
      fetchLeaderboard();
    } else {
      localStorage.removeItem('idrokium_user');
    }
  }, [user?.username]);

  // Synthesizer Web Audio API sound effects
  const playSound = (type: 'success' | 'incorrect' | 'victory' | 'click' | 'transition') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === 'click') {
        osc.frequency.setValueAtTime(350, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start();
        osc.stop(now + 0.08);
      } else if (type === 'transition') {
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.15);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start();
        osc.stop(now + 0.15);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.12); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.24); // G5
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.setValueAtTime(0.06, now + 0.24);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start();
        osc.stop(now + 0.4);
      } else if (type === 'incorrect') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.setValueAtTime(110, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start();
        osc.stop(now + 0.45);
      } else if (type === 'victory') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now); // A4
        osc.frequency.setValueAtTime(554.37, now + 0.1); // C#5
        osc.frequency.setValueAtTime(659.25, now + 0.2); // E5
        osc.frequency.setValueAtTime(880, now + 0.3); // A5
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.setValueAtTime(0.07, now + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start();
        osc.stop(now + 0.6);
      }
    } catch (e) {
      console.warn("Dovushni ijro etishda xatolik:", e);
    }
  };

  // Fetch leaderboard data from node server
  const fetchLeaderboard = async () => {
    if (!user) return;
    setLeaderboardLoading(true);
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username })
      });
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {
      console.error("Leaderboard yuklashda muammo:", err);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  // Handle Login and auto-registration
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput) {
      setAuthError("Iltimos, foydalanuvchi nomi va parolni kiriting!");
      playSound('incorrect');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput,
          password: passwordInput,
          region: selectedRegion
        })
      });
      const data = await res.json();
      if (res.status === 200 || res.status === 201 || data.success) {
        setUser(data.user);
        playSound('victory');
      } else {
        setAuthError(data.message || "Xatolik ro'y berdi.");
        playSound('incorrect');
      }
    } catch (e) {
      setAuthError("Server bilan bog'lanishda xato. Qaytadan urinib ko'ring.");
      playSound('incorrect');
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    playSound('click');
    setUser(null);
    setQuizMode('none');
    setQuizQuestions([]);
  };

  // Generate exercises dynamically (Calls the Express backend proxying Gemini API)
  const generateQuiz = async (mode: 'daily' | 'practice', category: string | null = null) => {
    playSound('click');
    setQuizLoading(true);
    setQuizMode(mode);
    setPracticeCategory(category);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setQuizScore(0);
    setQuizPointsAdded(0);
    setQuizAnswers([]);

    try {
      const endpoint = mode === 'daily' ? '/api/quiz/daily' : '/api/quiz/generate';
      const body = mode === 'practice' ? JSON.stringify({ iq: user?.iq || 100, category }) : undefined;
      
      const res = await fetch(endpoint, {
        method: mode === 'daily' ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      const data = await res.json();
      if (data.success && data.questions && data.questions.length > 0) {
        setQuizQuestions(data.questions);
      } else {
        // Fallback local questions
        const fallbackRes = await fetch('/api/quiz/daily');
        const fallbackData = await fallbackRes.json();
        setQuizQuestions(fallbackData.questions || []);
      }
    } catch (e) {
      console.error("Quiz yaratishda xato:", e);
      // Fail-proof local generator call if something is down
      setAuthError("Mantiqiy savollar yuklanishida muammo bo'ldi. Offline bankdan yuklandi.");
    } finally {
      setQuizLoading(false);
    }
  };

  // Handle Question Answer Submit
  const handleSelectOption = (idx: number) => {
    if (isAnswered) return; // Answer locked
    playSound('click');
    setSelectedOption(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    
    setIsAnswered(true);
    const question = quizQuestions[currentQuestionIndex];
    const isCorrect = selectedOption === question.correctAnswerIndex;
    
    // Adaptive points reward based on user current iq vs question difficulty
    // Correct gives points, incorrect has a mild logic penalty or no penalty
    let scoreGained = 0;
    if (isCorrect) {
      scoreGained = question.points;
      setQuizScore(prev => prev + 1);
      setQuizPointsAdded(prev => prev + scoreGained);
      playSound('success');
    } else {
      playSound('incorrect');
    }

    setQuizAnswers(prev => [...prev, {
      questionId: question.id,
      isCorrect,
      scoreGained
    }]);
  };

  // Go to next question or complete quiz
  const handleNextQuestion = async () => {
    playSound('click');
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Quiz evaluation and saving to DB
      await completeQuiz();
    }
  };

  // Post quiz scores and save progress
  const completeQuiz = async () => {
    if (!user) return;
    
    // Calculate final IQ adjustment delta:
    // Every correct answer boosts or adapts IQ. 5 questions jami.
    // Daily challenge gives premium boost: +12 IQ if perfect. Otherwise proportional.
    // Practice gives adaptive points (+1 IQ to +2 IQ per question based on difficulty)
    let totalIQDelta = 0;
    const correctCount = quizAnswers.filter(a => a.isCorrect).length;
    
    if (quizMode === 'daily') {
      // Scale daily challenge (+12 maximum for perfect score of 5/5)
      totalIQDelta = Math.round((correctCount / 5) * 12);
    } else {
      // Practice yields slightly lower adaptive boosts to keep the scale balanced
      totalIQDelta = Math.round(quizAnswers.reduce((acc, current) => {
        if (current.isCorrect) {
          // Hard questions give more IQ delta (+2), easy gives (+1)
          const qObj = quizQuestions.find(q => q.id === current.questionId);
          return acc + (qObj?.difficulty === 'hard' ? 2 : 1);
        }
        return acc;
      }, 0) / 2); // Divide practice points by 2 to keep scaling highly competitive!
    }

    const todayDate = new Date().toISOString().split('T')[0];

    try {
      const res = await fetch('/api/user/update-iq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          iqDelta: totalIQDelta,
          solvedCountDelta: correctCount,
          dailyCompletedDate: quizMode === 'daily' ? todayDate : undefined
        })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        // Refresh leaderboard with new score
        fetchLeaderboard();
      }
    } catch (e) {
      console.error("IQ yangilashda xato:", e);
    }
    
    playSound('victory');
    setQuizMode('none');
    // Open leaderboard tab so they see if their rank boosted!
    setActiveTab('leaderboard');
  };

  // Determine user intelligence rank/status tag in Uzbek
  const getIQStatus = (iq: number) => {
    if (iq < 90) return { label: "BOSHLOVCHI", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" };
    if (iq < 110) return { label: "O'RTANCHA", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
    if (iq < 125) return { label: "A'LO SALOHIYAT", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
    if (iq < 140) return { label: "O'TA YUQORI", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" };
    return { label: "MUTLAQ DAHO", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
  };

  const getCategoryTheme = (category: string) => {
    switch(category) {
      case 'mathematics': return { label: "Matematika", icon: "🧮", color: "from-blue-600/20 to-blue-500/20 text-blue-400 border-blue-500/30" };
      case 'memory': return { label: "Xotira", icon: "🧠", color: "from-purple-600/20 to-purple-500/20 text-purple-400 border-purple-500/30" };
      case 'attention': return { label: "Diqqat", icon: "👁️", color: "from-amber-600/20 to-amber-500/20 text-amber-400 border-amber-500/30" };
      case 'visual': return { label: "Vizual", icon: "📐", color: "from-teal-600/20 to-teal-500/20 text-teal-400 border-teal-500/30" };
      case 'verbal': return { label: "Til boyligi", icon: "✍️", color: "from-rose-600/20 to-rose-500/20 text-rose-400 border-rose-500/30" };
      default: return { label: "Mantiq", icon: "🧩", color: "from-emerald-600/20 to-emerald-500/20 text-emerald-400 border-emerald-500/30" };
    }
  };

  const currentChallengeDate = new Date().toISOString().split('T')[0];
  const isDailyCompletedToday = user?.completedChallenges.includes(currentChallengeDate);

  return (
    <div className={`min-h-screen transition-colors duration-300 flex flex-col items-center justify-start ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Target Container representing perfect mobile framework / Telegram Mini App */}
      <div className={`w-full max-w-md min-h-screen flex flex-col justify-between shadow-2xl relative overflow-hidden border-x ${
        darkMode ? 'bg-[#0F172A] border-slate-800' : 'bg-white border-slate-200'
      }`}>
        
        {/* TOP STATUS HEADER BAR */}
        <header className={`px-4 py-3 border-b flex justify-between items-center ${
          darkMode ? 'border-slate-800/80 bg-slate-900/60' : 'border-slate-100 bg-slate-50/80'
        } backdrop-blur-md sticky top-0 z-40`}>
          <div className="flex items-center gap-2" id="header-brand">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Brain className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                IDROKIUM
              </h1>
              <span className={`text-[9px] uppercase tracking-wider block leading-none font-bold ${
                darkMode ? 'text-slate-500' : 'text-slate-400'
              }`}>
                O'zbekiston IQ Markazi
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button 
              onClick={() => { playSound('click'); setSoundEnabled(!soundEnabled); }}
              className={`p-2 rounded-lg transition-colors ${
                darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
              }`}
              id="btn-sound"
              title={soundEnabled ? "Tovushlarni o'chirish" : "Tovushlarni yoqish"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
            <button 
              onClick={() => { playSound('click'); setDarkMode(!darkMode); }}
              className={`p-2 rounded-lg transition-colors ${
                darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
              }`}
              id="btn-theme-toggle"
              title="Mavzuni o'zgartirish"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* MAIN BODY SCENE */}
        <main className="flex-1 overflow-y-auto px-4 py-4 pb-20 scroll-smooth">
          
          {/* USER IS NOT LOGGED IN */}
          {!user ? (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="py-6 flex flex-col justify-center h-full"
            >
              <div className="text-center mb-6">
                <div className="inline-block p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 mb-4 animate-pulse">
                  <Brain className="w-12 h-12 text-emerald-400 mx-auto" />
                </div>
                <h2 className={`text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-950'}`}>
                  Mantiqiy Intellektni Baholang
                </h2>
                <p className={`text-xs mt-2 px-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  IDROKIUM - bu o'zbek mantiqiy salohiyat darajasini va IQ darajasini hisoblovchi, o'zlashtiruvchi va baholovchi milliydagi ilk intellektual turnir.
                </p>
              </div>

              {/* AUTHENTICATION FORM */}
              <form onSubmit={handleLogin} className={`p-5 rounded-3xl border ${
                darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-100/50 border-slate-200'
              } space-y-4`}>
                <h3 className="text-sm font-black tracking-widest text-emerald-500 uppercase text-center">
                  Tizimga Kirish / Ro'yxatdan O'tish
                </h3>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center flex items-center justify-center gap-2">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${
                    darkMode ? 'text-slate-400' : 'text-slate-600'
                  }`}>Foydalanuvchi nomi (@username)</label>
                  <input 
                    type="text" 
                    placeholder="Masalan: uzbek_genius" 
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all ${
                      darkMode 
                        ? 'bg-slate-950 border-slate-800 text-slate-150 focus:border-emerald-500' 
                        : 'bg-white border-slate-300 text-slate-850 focus:border-emerald-500'
                    }`}
                  />
                </div>

                <div>
                  <label className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${
                    darkMode ? 'text-slate-400' : 'text-slate-600'
                  }`}>Parol kiriting</label>
                  <input 
                    type="password" 
                    placeholder="Kamida 3 ta belgi" 
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all ${
                      darkMode 
                        ? 'bg-slate-950 border-slate-800 text-slate-150 focus:border-emerald-500' 
                        : 'bg-white border-slate-300 text-slate-850 focus:border-emerald-500'
                    }`}
                  />
                </div>

                <div>
                  <label className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${
                    darkMode ? 'text-slate-400' : 'text-slate-600'
                  }`}>Viloyat / Hudud (Tizimga yangilar uchun)</label>
                  <select 
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-semibold outline-none border transition-all appearance-none ${
                      darkMode 
                        ? 'bg-slate-950 border-slate-800 text-slate-150 focus:border-emerald-500' 
                        : 'bg-white border-slate-300 text-slate-850 focus:border-emerald-500'
                    }`}
                  >
                    {regions.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-md shadow-emerald-950/20 tracking-wider text-xs flex justify-center items-center gap-2"
                  >
                    {authLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Yuklanmoqda...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        KIRISH / BOSHLASH
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* DESIGNER LINK CRUCIAL (BY VAELUX) */}
              <div className="mt-8 flex flex-col items-center">
                <a 
                  href="https://t.me/vaelux" 
                  target="_blank" 
                  referrerPolicy="no-referrer"
                  onClick={() => playSound('click')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-sky-600/15 hover:bg-sky-600/25 border border-sky-500/30 text-sky-400 rounded-2xl text-xs font-bold tracking-widest transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  BY VAELUX
                </a>
                <span className={`text-[9px] mt-2 ${darkMode ? 'text-slate-600' : 'text-slate-400'}`}>Telegram Web App hamkorligi</span>
              </div>
            </motion.div>
          ) : (
            
            /* USER IS LOGGED IN */
            <AnimatePresence mode="wait">
              {quizMode !== 'none' ? (
                
                /* PASSING ACTIVE ESTIMATION QUIZ SCREEN */
                <motion.div 
                  key="active-quiz"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4 py-2"
                >
                  {quizLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center space-y-4">
                      <div className="w-12 h-12 rounded-full border-4 border-dashed border-emerald-500 animate-spin"></div>
                      <p className={`text-sm font-semibold tracking-wide text-center animate-pulse ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                        Mantiqiy savollar va masalalar tuzilmoqda...
                      </p>
                      <p className={`text-[10px] text-center max-w-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Gemini sizning IQ ko'rsatkichingizga qarab mantiqan moslashgan {quizMode === 'daily' ? 'kunlik' : 'yangi'} assessment generatsiya qilmoqda...
                      </p>
                    </div>
                  ) : quizQuestions.length === 0 ? (
                    <div className="py-20 text-center space-y-4">
                      <p className="text-sm font-bold text-rose-400">Harbiy mantiqiy savollarni yuklashda muammo bo'ldi.</p>
                      <button 
                        onClick={() => setQuizMode('none')}
                        className="px-4 py-2 bg-slate-800 rounded-xl font-bold text-xs"
                      >
                        ORTGA QAYTISH
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* QUIZ HEADER */}
                      <div className="flex justify-between items-center bg-slate-800/10 p-3 rounded-2xl border border-slate-700/20">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">
                            {getCategoryTheme(quizQuestions[currentQuestionIndex].type).icon}
                          </span>
                          <div>
                            <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-450 block">
                              Mavzu: {getCategoryTheme(quizQuestions[currentQuestionIndex].type).label}
                            </span>
                            <span className="text-xs font-mono text-emerald-400 font-bold block">
                              Qiymati: +{quizQuestions[currentQuestionIndex].points} IQ ball
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            quizQuestions[currentQuestionIndex].difficulty === 'hard' 
                              ? 'bg-red-550/15 text-red-400 border border-red-500/20' 
                              : quizQuestions[currentQuestionIndex].difficulty === 'medium'
                              ? 'bg-amber-550/15 text-amber-400 border border-amber-500/20'
                              : 'bg-emerald-555/15 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {quizQuestions[currentQuestionIndex].difficulty.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* PROGRESS INDICATOR */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-bold tracking-wider text-slate-505">
                          <span>SAVOL {currentQuestionIndex + 1} / {quizQuestions.length}</span>
                          <span className="font-mono text-emerald-400">Yig'ilgan IQ: +{quizPointsAdded} ball</span>
                        </div>
                        <div className={`h-2 w-full rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
                            style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 105}%` }}
                          />
                        </div>
                      </div>

                      {/* QUESTION BOX */}
                      <div className={`p-6 rounded-3xl border shadow-md relative overflow-hidden ${
                        darkMode ? 'bg-slate-900/65 border-slate-850' : 'bg-white border-slate-150'
                      }`}>
                        <div className="absolute right-3 top-3 opacity-5 pointer-events-none">
                          <Brain className="w-20 h-20" />
                        </div>
                        <p className={`text-base font-bold leading-relaxed relative z-10 ${
                          darkMode ? 'text-slate-100' : 'text-slate-850'
                        }`}>
                          {quizQuestions[currentQuestionIndex].questionText}
                        </p>
                      </div>

                      {/* OPTIONS SELECTOR LIST */}
                      <div className="space-y-2">
                        {quizQuestions[currentQuestionIndex].options.map((opt, idx) => {
                          let optionStyle = darkMode ? 'bg-slate-900/40 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300';
                          let badgeCharStyle = darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600';
                          
                          if (selectedOption === idx) {
                            optionStyle = "border-emerald-500 bg-emerald-500/5 shadow-sm shadow-emerald-500/10";
                            badgeCharStyle = "bg-emerald-500 text-white";
                          }

                          // If answered, reveal truth
                          if (isAnswered) {
                            if (idx === quizQuestions[currentQuestionIndex].correctAnswerIndex) {
                              optionStyle = "border-emerald-500 bg-emerald-500/15";
                              badgeCharStyle = "bg-emerald-500 text-white";
                            } else if (selectedOption === idx) {
                              optionStyle = "border-rose-500 bg-rose-500/15";
                              badgeCharStyle = "bg-rose-500 text-white";
                            } else {
                              optionStyle = "opacity-50 border-slate-705";
                            }
                          }

                          const optionLetters = ['A', 'B', 'C', 'D'];

                          return (
                            <button
                              key={idx}
                              disabled={isAnswered}
                              onClick={() => handleSelectOption(idx)}
                              className={`w-full p-4 rounded-2xl border text-left flex items-center gap-3 transition-all duration-150 active:scale-[0.99] cursor-pointer font-semibold text-sm ${optionStyle}`}
                            >
                              <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${badgeCharStyle}`}>
                                {optionLetters[idx]}
                              </span>
                              <span className="flex-1 leading-normal">{opt}</span>
                              
                              {isAnswered && idx === quizQuestions[currentQuestionIndex].correctAnswerIndex && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                              )}
                              {isAnswered && selectedOption === idx && idx !== quizQuestions[currentQuestionIndex].correctAnswerIndex && (
                                <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* ACTION CONFIRMER & NAVIGATOR */}
                      <div className="pt-2 flex flex-col space-y-3">
                        {!isAnswered ? (
                          <button
                            disabled={selectedOption === null}
                            onClick={handleConfirmAnswer}
                            className={`w-full py-3.5 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-2 ${
                              selectedOption === null 
                                ? 'bg-slate-800/40 text-slate-500 cursor-not-allowed' 
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-lg shadow-emerald-900/10'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            JAVOBNI TEKSHIRISH
                          </button>
                        ) : (
                          <div className="space-y-4">
                            {/* EXPLANATION / IZOH CONTAINER */}
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                                darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 font-bold mb-1.5 text-emerald-400 text-[10px] uppercase tracking-wider">
                                <BookOpen className="w-3.5 h-3.5 animate-bounce" />
                                <span>Yechim Izohi:</span>
                              </div>
                              <p>{quizQuestions[currentQuestionIndex].explanation}</p>
                            </motion.div>

                            <button
                              onClick={handleNextQuestion}
                              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-xs tracking-wider"
                            >
                              <span>
                                {currentQuestionIndex < quizQuestions.length - 1 ? "KEYINGI SAVOL" : "TESTNI YAKUNLASH"}
                              </span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              ) : (
                
                /* TAB PANELS */
                <motion.div 
                  key="tab-panels"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4 py-1"
                >
                  
                  {/* TAB 1: HOME PANEL */}
                  {activeTab === 'home' && (
                    <div className="space-y-4">
                      
                      {/* USER MINIMALIST PROGRESS PROFILE */}
                      <section className={`p-4 rounded-3xl border flex items-center justify-between ${
                        darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-100/60 border-slate-200'
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-slate-850 flex items-center justify-center border border-emerald-500/30 text-emerald-400 font-bold overflow-hidden shadow-inner">
                            {user.username.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-sm tracking-tight">@{user.username}</span>
                              <div className="flex items-center justify-center w-3.5 h-3.5 bg-emerald-500 rounded-full">
                                <span className="text-[7px] text-white font-bold">✓</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                                {user.region}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className={`text-[9px] px-2 py-0.5 border rounded-full font-bold inline-block mb-1 tracking-wider ${
                            getIQStatus(user.iq).color
                          }`}>
                            {getIQStatus(user.iq).label}
                          </span>
                          <div className="flex items-baseline justify-end gap-0.5">
                            <span className="text-xl font-mono font-black text-emerald-400 tracking-tighter leading-none">
                              {user.iq}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">IQ</span>
                          </div>
                        </div>
                      </section>

                      {/* DAILY CHALLENGE GRADIENT HERO (KUNLIK CHALLENGE) */}
                      <section className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-cyan-600 rounded-3xl blur-md opacity-20 group-hover:opacity-30 transition-opacity"></div>
                        <div className={`relative border p-6 rounded-3xl flex flex-col justify-between overflow-hidden shadow-lg ${
                          darkMode ? 'bg-slate-900/60 border-slate-800/80' : 'bg-white border-slate-200'
                        }`}>
                          
                          <div className="flex justify-between items-start mb-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-black tracking-widest rounded-full border border-emerald-500/20 uppercase">
                              <Flame className="w-3 h-3 text-amber-500 animate-pulse" />
                              Kunlik Challenge
                            </span>
                            {isDailyCompletedToday && (
                              <span className="text-[9px] px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 rounded-lg font-black uppercase tracking-wider">
                                BAJARILDI ✓
                              </span>
                            )}
                          </div>
                          
                          <div className="max-w-xs">
                            <h3 className={`text-lg font-black tracking-tight leading-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                              Mantiqiy Labirint #{new Date().getUTCDate() * 3}
                            </h3>
                            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                              Bugungi yagona ommaviy sinov. 5 ta tanlangan topshiriq. Eng daho ishtirokchilar reytingiga kirish imkoni!
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-4">
                            <div className="text-left font-mono">
                              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-extrabold block">Mukofot:</span>
                              <span className="text-sm font-black text-emerald-400 tracking-wider">IQ +12 ball</span>
                            </div>

                            <button
                              onClick={() => generateQuiz('daily')}
                              disabled={isDailyCompletedToday}
                              className={`px-5 py-2.5 font-bold rounded-xl text-xs transition-all tracking-wider ${
                                isDailyCompletedToday
                                  ? 'bg-slate-800/40 text-slate-550 border border-slate-700/30 cursor-not-allowed opacity-60'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white hover:scale-105 active:scale-[0.98] cursor-pointer shadow-md shadow-emerald-900/10'
                              }`}
                            >
                              SINOVNI BOSHLASH
                            </button>
                          </div>
                        </div>
                      </section>

                      {/* 5 PRACTICE EXERCISES CATEGORIES */}
                      <section className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[10px] uppercase font-black text-slate-450 tracking-wider">
                            Intellektual Mashqlar (Mantiq tarmoqlari)
                          </h4>
                          <span className="text-[10px] text-emerald-400 font-bold border-b border-emerald-400/20">
                            Moslashuvchan reyting
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          
                          {/* EXERCISE 1 */}
                          <div 
                            onClick={() => generateQuiz('practice', 'mathematics')}
                            className={`p-4 rounded-2xl border flex flex-col justify-between hover:border-emerald-500 transition-all cursor-pointer group hover:scale-[1.01] ${
                              darkMode ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-100/40 border-slate-200'
                            }`}
                          >
                            <span className="text-xl group-hover:scale-110 transition-transform block mb-3">🧮</span>
                            <div>
                              <p className="font-bold text-xs">Matematika</p>
                              <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5">Adaptiv ball</p>
                            </div>
                          </div>

                          {/* EXERCISE 2 */}
                          <div 
                            onClick={() => generateQuiz('practice', 'memory')}
                            className={`p-4 rounded-2xl border flex flex-col justify-between hover:border-emerald-500 transition-all cursor-pointer group hover:scale-[1.01] ${
                              darkMode ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-100/40 border-slate-200'
                            }`}
                          >
                            <span className="text-xl group-hover:scale-110 transition-transform block mb-3">🧠</span>
                            <div>
                              <p className="font-bold text-xs">Xotira testi</p>
                              <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5">Yodlash sinovi</p>
                            </div>
                          </div>

                          {/* EXERCISE 3 */}
                          <div 
                            onClick={() => generateQuiz('practice', 'attention')}
                            className={`p-4 rounded-2xl border flex flex-col justify-between hover:border-emerald-500 transition-all cursor-pointer group hover:scale-[1.01] ${
                              darkMode ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-100/40 border-slate-200'
                            }`}
                          >
                            <span className="text-xl group-hover:scale-110 transition-transform block mb-3">👁️</span>
                            <div>
                              <p className="font-bold text-xs">Diqqat & Mantiq</p>
                              <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5">Tuzoq savollar</p>
                            </div>
                          </div>

                          {/* EXERCISE 4 */}
                          <div 
                            onClick={() => generateQuiz('practice', 'visual')}
                            className={`p-4 rounded-2xl border flex flex-col justify-between hover:border-emerald-500 transition-all cursor-pointer group hover:scale-[1.01] ${
                              darkMode ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-100/40 border-slate-200'
                            }`}
                          >
                            <span className="text-xl group-hover:scale-110 transition-transform block mb-3">📐</span>
                            <div>
                              <p className="font-bold text-xs">Vizual / Shakllar</p>
                              <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5">Geometriya</p>
                            </div>
                          </div>

                        </div>

                        {/* EXERCISE 5 IN FULL WIDTH */}
                        <div 
                          onClick={() => generateQuiz('practice', 'verbal')}
                          className={`p-4 rounded-2xl border flex items-center justify-between hover:border-emerald-500 transition-all cursor-pointer group hover:scale-[1.01] ${
                            darkMode ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-100/40 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl group-hover:scale-110 transition-transform">✍️</span>
                            <div>
                              <p className="font-bold text-xs">Til boyligi va So'z o'yinlari</p>
                              <p className="text-[9.5px] uppercase tracking-wider text-slate-400 font-bold">O'zbek mantiqiy anagrammalari</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </section>

                      {/* CALL TO ACTION GENERATOR TO DO 5 MORE EXERCISES ENDLESSLY */}
                      <button 
                        onClick={() => generateQuiz('practice')}
                        className={`w-full py-4 border-2 border-dashed rounded-2xl text-xs font-black tracking-wider hover:border-emerald-500 hover:text-emerald-400 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          darkMode ? 'border-slate-800 text-slate-500' : 'border-slate-300 text-slate-600'
                        }`}
                      >
                        <RefreshCw className="w-4 h-4" />
                        YANA 5 TA SAVOL ARALASH GENERATSIYA QILISH
                      </button>

                    </div>
                  )}

                  {/* TAB 2: LEADERBOARD PANEL */}
                  {activeTab === 'leaderboard' && (
                    <div className="space-y-4">
                      
                      <div className="flex justify-between items-center bg-slate-800/5 p-3 rounded-2xl border border-slate-700/10">
                        <div>
                          <h3 className="text-xs font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
                            Peshqadam daho yoshlar
                          </h3>
                          <p className="text-[10px] text-slate-400 mt-0.5">Mamlakat bo'yicha eng yuqori 3 ta ko'rsatkich</p>
                        </div>
                        <button 
                          onClick={fetchLeaderboard}
                          disabled={leaderboardLoading}
                          className="p-2 bg-slate-800/15 hover:bg-slate-800/30 text-slate-400 rounded-lg"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${leaderboardLoading ? 'animate-spin' : ''}`} />
                        </button>
                      </div>

                      {leaderboardLoading && !leaderboard ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-1.5">
                          <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
                          <p className="text-[10px] text-slate-400 font-bold">Peshqadamlik ro'yxati yangilanmoqda...</p>
                        </div>
                      ) : (
                        <div className="space-y-5">
                          {leaderboard?.top3.map((champion, i) => {
                            const ranks = [
                              { pill: "TOP 1", color: "border-yellow-500/40 bg-yellow-500/5 text-yellow-500", badgeColor: "bg-yellow-500" },
                              { pill: "TOP 2", color: "border-slate-400/40 bg-slate-400/5 text-slate-300", badgeColor: "bg-slate-400" },
                              { pill: "TOP 3", color: "border-amber-700/40 bg-amber-700/5 text-amber-600", badgeColor: "bg-amber-700" }
                            ];

                            const isUserMe = champion.username === user.username;

                            return (
                              <div 
                                key={champion.username}
                                className={`relative p-4 rounded-3xl border transition-all ${
                                  isUserMe ? 'ring-2 ring-emerald-500/25' : ''
                                } ${ranks[i].color}`}
                              >
                                <span className={`absolute -top-2.5 left-4 text-[8.5px] font-black px-2 py-0.5 rounded-md ${ranks[i].badgeColor} text-slate-950`}>
                                  {ranks[i].pill}
                                </span>
                                <div className="flex justify-between items-center mt-1">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-slate-800 border flex items-center justify-center font-bold text-xs text-white">
                                      {champion.username.substring(0,2).toUpperCase()}
                                    </div>
                                    <div>
                                      <p className="text-xs font-black flex items-center gap-1 text-white">
                                        @{champion.username}
                                        {isUserMe && <span className="text-[9px] text-emerald-400 font-normal">(Siz)</span>}
                                      </p>
                                      <span className="text-[9px] uppercase tracking-widest text-slate-450 font-bold block">
                                        {champion.region}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-base font-mono font-black text-white">{champion.iq}</p>
                                    <p className="text-[8px] uppercase tracking-wider text-slate-400 font-extrabold block">IQ darajasi</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {/* USER POSITION STATUS BOX */}
                          <div className={`p-4 rounded-2xl border text-center ${
                            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
                          }`}>
                            <p className="text-[9px] font-extrabold uppercase tracking-widest text-slate-450 mb-1">FPSH / HUDUDIY O'RNINGIZ</p>
                            <div className="flex items-baseline justify-center gap-1">
                              <span className="text-2xl font-black text-emerald-400">
                                #{leaderboard?.userRank && leaderboard.userRank > 0 ? leaderboard.userRank : '?'}
                              </span>
                              <span className={`text-[10px] font-bold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                - o'rin (Jami {leaderboard?.totalUsers || 1} ishtirokchi)
                              </span>
                            </div>
                            <p className={`text-[9px] mt-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                              Har safar ko'proq mashq bajarsangiz, IQ balingiz oshadi va reyting ko'tariladi!
                            </p>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                  {/* TAB 3: ABOUT / CREDITS PANEL */}
                  {activeTab === 'about' && (
                    <div className="space-y-4">
                      
                      <div className={`p-5 rounded-3xl border ${
                        darkMode ? 'bg-slate-900/40 border-slate-805 text-slate-300' : 'bg-slate-100/50 border-slate-200 text-slate-700'
                      } space-y-3`}>
                        <div className="text-center pb-2 border-b border-slate-700/20">
                          <h3 className="text-sm font-black uppercase tracking-wider text-emerald-400">IDROKIUM Loyihasi Haqida</h3>
                          <p className="text-[10px] mt-0.5">O'zbek yoshlarining mantiqiy darajasini yuksaltirish missiyasi</p>
                        </div>
                        
                        <p className="text-xs leading-relaxed">
                          Ushbu platforma yoshlarning mantiqiy fikrlash, tahliliy o'ylash va tezkor qaror qabul qilish bilimlarini sinash hamda mustahkamlash uchun milliy o'zbek mantiqiy loyihasi sifatida barpo etildi.
                        </p>

                        <div className="space-y-2 pt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-400 text-sm">✓</span>
                            <span className="text-xs font-semibold">Gemini 3.5 AI orqali har safar moslashuvchan, yangicha mantiqiy savollar generatsiyasi.</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-400 text-sm">✓</span>
                            <span className="text-xs font-semibold">5 ta asosiy bo'lim: Matematika, Xotira, Diqqat, Vizual tahlil va So'z mantiqi.</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-400 text-sm">✓</span>
                            <span className="text-xs font-semibold">Barcha ishtirokchilar o'rtasida shaffof Top-3 doimiy do'stona peshqadamlar kuraishi.</span>
                          </div>
                        </div>
                      </div>

                      {/* AUTHENTICATION LOGOUT SECTION & BY VAELUX FOR MOBILE CO-PARTNER */}
                      <div className="pt-2 space-y-3">
                        <a 
                          href="https://t.me/vaelux"
                          target="_blank"
                          referrerPolicy="no-referrer"
                          onClick={() => playSound('click')}
                          className="w-full py-4 bg-sky-600 hover:bg-sky-505 text-white text-center rounded-2xl font-bold text-xs tracking-widest transition-all shadow-md shadow-sky-950/20 flex justify-center items-center gap-2"
                        >
                          <Send className="w-4 h-4 shrink-0" />
                          BY VAELUX TELEGRAM RAQAMI
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>

                        <button
                          onClick={handleLogout}
                          className="w-full py-3 border border-rose-500/20 hover:border-rose-500 bg-rose-500/5 text-rose-450 hover:text-rose-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <User className="w-4 h-4" />
                          TIZIMDAN CHIQISH (@{user.username})
                        </button>
                      </div>

                    </div>
                  )}

                </motion.div>
              )}
            </AnimatePresence>
          )}

        </main>

        {/* PERSISTENT MOBILE STICKY BOTTOM BUTTONS / BOTTOM NAVBAR */}
        {user && quizMode === 'none' && (
          <nav className={`absolute bottom-0 left-0 right-0 h-16 border-t flex justify-around items-center px-2 z-40 backdrop-blur-lg ${
            darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'
          }`}>
            <button
              onClick={() => { playSound('transition'); setActiveTab('home'); }}
              className={`flex flex-col items-center justify-center w-20 h-full transition-all cursor-pointer ${
                activeTab === 'home' 
                  ? 'text-emerald-400 scale-105 font-bold' 
                  : 'text-slate-400 hover:text-slate-200 text-xs'
              }`}
            >
              <span className="text-lg">🏠</span>
              <span className="text-[9px] mt-0.5 tracking-wider uppercase">Asosiy</span>
            </button>

            <button
              onClick={() => { playSound('transition'); setActiveTab('leaderboard'); }}
              className={`flex flex-col items-center justify-center w-20 h-full transition-all cursor-pointer ${
                activeTab === 'leaderboard' 
                  ? 'text-emerald-400 scale-105 font-bold' 
                  : 'text-slate-400 hover:text-slate-200 text-xs'
              }`}
            >
              <span className="text-lg">🏆</span>
              <span className="text-[9px] mt-0.5 tracking-wider uppercase">Reyting</span>
            </button>

            <button
              onClick={() => { playSound('transition'); setActiveTab('about'); }}
              className={`flex flex-col items-center justify-center w-20 h-full transition-all cursor-pointer ${
                activeTab === 'about' 
                  ? 'text-emerald-400 scale-105 font-bold' 
                  : 'text-slate-400 hover:text-slate-200 text-xs'
              }`}
            >
              <span className="text-lg">ℹ️</span>
              <span className="text-[9px] mt-0.5 tracking-wider uppercase">Haqida</span>
            </button>
          </nav>
        )}

      </div>
    </div>
  );
}
