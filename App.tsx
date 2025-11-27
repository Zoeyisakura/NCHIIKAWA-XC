import React, { useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { MODULES, TOTAL_LEVELS, INITIAL_PROGRESS, QUESTIONS_PER_LEVEL, PASSING_SCORE } from './constants';
import { AppState, CharacterId, Question, UserProgress } from './types';
import { generateQuestions } from './services/geminiService';
import { StarIcon, LockIcon, ChevronRightIcon, HomeIcon, RefreshIcon } from './components/Icon';

// --- Helper Component for Robust Images ---
const ImageWithFallback = ({ src, alt, className, fallbackText }: { src: string, alt: string, className?: string, fallbackText: string }) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-white/50 rounded-full border-2 border-slate-200 ${className}`}>
        <span className="text-xs font-bold text-slate-500">{fallbackText}</span>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={className}
      onError={() => setError(true)}
    />
  );
};

const App = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [activeModuleId, setActiveModuleId] = useState<CharacterId | null>(null);
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('chiikawa_xingce_progress');
    return saved ? JSON.parse(saved) : { unlockedLevels: INITIAL_PROGRESS, scores: {} };
  });

  // Quiz State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('chiikawa_xingce_progress', JSON.stringify(progress));
  }, [progress]);

  const handleModuleSelect = (id: CharacterId) => {
    setActiveModuleId(id);
    setAppState(AppState.LEVEL_SELECT);
  };

  const handleLevelSelect = async (level: number) => {
    if (!activeModuleId) return;
    setActiveLevel(level);
    setLoading(true);
    setError(null);
    setAppState(AppState.PLAYING);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    
    try {
      const moduleConfig = MODULES.find(m => m.id === activeModuleId)!;
      const qs = await generateQuestions(moduleConfig.category, level);
      setQuestions(qs);
    } catch (err) {
      console.error(err);
      setError("生成题目失败，请重试 T_T");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishLevel();
    }
  };

  const finishLevel = () => {
    if (!activeModuleId) return;

    // Calculate score
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) correctCount++;
    });
    const score = Math.round((correctCount / questions.length) * 100);

    // Update progress
    const levelKey = `${activeModuleId}-${activeLevel}`;
    const newScores = { ...progress.scores };
    // Keep best score
    if (!newScores[levelKey] || score > newScores[levelKey]) {
      newScores[levelKey] = score;
    }

    const newUnlocked = { ...progress.unlockedLevels };
    if (score >= PASSING_SCORE && activeLevel < TOTAL_LEVELS) {
      const currentMax = newUnlocked[activeModuleId];
      if (activeLevel >= currentMax) {
        newUnlocked[activeModuleId] = activeLevel + 1;
      }
    }

    setProgress({
      scores: newScores,
      unlockedLevels: newUnlocked
    });
    setAppState(AppState.RESULT);
  };

  const goHome = () => {
    setAppState(AppState.HOME);
    setActiveModuleId(null);
  };

  const goBackToLevels = () => {
    setAppState(AppState.LEVEL_SELECT);
    setUserAnswers([]);
    setQuestions([]);
  };

  const activeModuleConfig = MODULES.find(m => m.id === activeModuleId);

  // --- RENDER HELPERS ---

  const renderHome = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-50 to-pink-50">
      <div className="text-center mb-10 animate-bounce-slow">
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 mb-2 tracking-tighter">
          Chiikawa陪你学行测
        </h1>
        <p className="text-slate-400 text-sm font-medium">Chiikawa Xingce Challenge</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
        {MODULES.map((mod) => (
          <button
            key={mod.id}
            onClick={() => handleModuleSelect(mod.id)}
            className={`group relative overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 bg-white border border-slate-100 text-left`}
          >
            {/* Background Shape */}
            <div className={`absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br ${mod.bgGradient} opacity-50 rounded-full blur-2xl group-hover:opacity-80 transition-all`} />
            
            <div className="flex items-start gap-4">
               <div className="relative">
                 <ImageWithFallback 
                   src={mod.imageUrl} 
                   alt={mod.name} 
                   fallbackText={mod.name}
                   className="w-20 h-20 object-contain drop-shadow-sm group-hover:scale-110 transition-transform duration-300"
                 />
               </div>
               <div className="flex-1 z-10">
                 <h3 className={`text-2xl font-bold mb-1 ${mod.color}`}>{mod.category}</h3>
                 <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">{mod.description}</p>
               </div>
            </div>
            
            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center space-x-2">
                 <div className="h-2 w-16 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${mod.buttonColor}`} 
                      style={{ width: `${(progress.unlockedLevels[mod.id] / TOTAL_LEVELS) * 100}%`}}
                    />
                 </div>
                 <span className="text-xs font-semibold text-slate-400">
                    {progress.unlockedLevels[mod.id]}/{TOTAL_LEVELS}
                 </span>
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md ${mod.buttonColor} group-hover:scale-110 transition-transform`}>
                <ChevronRightIcon className="w-5 h-5" />
              </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-12 text-slate-400 text-sm font-medium">
        Created By Zoey
      </div>
    </div>
  );

  const renderLevelSelect = () => {
    if (!activeModuleConfig) return null;
    const maxUnlocked = progress.unlockedLevels[activeModuleConfig.id];

    return (
      <div className={`min-h-screen bg-gradient-to-b ${activeModuleConfig.bgGradient}`}>
        <header className="p-6 flex items-center justify-between max-w-4xl mx-auto">
          <button onClick={goHome} className="p-2 bg-white/60 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm">
             <HomeIcon className="w-6 h-6 text-slate-600" />
          </button>
          
          <div className="flex items-center gap-4">
             <ImageWithFallback 
                src={activeModuleConfig.imageUrl} 
                alt={activeModuleConfig.name} 
                fallbackText={activeModuleConfig.name}
                className="w-16 h-16 drop-shadow-md object-contain"
             />
             <h2 className={`text-2xl font-bold ${activeModuleConfig.textColor}`}>{activeModuleConfig.category} 挑战</h2>
          </div>
          
          <div className="w-10"></div> {/* Spacer for alignment */}
        </header>

        <div className="max-w-4xl mx-auto p-6 pt-2">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {Array.from({ length: TOTAL_LEVELS }).map((_, idx) => {
              const level = idx + 1;
              const isLocked = level > maxUnlocked;
              const score = progress.scores[`${activeModuleConfig.id}-${level}`];
              
              return (
                <button
                  key={level}
                  disabled={isLocked}
                  onClick={() => handleLevelSelect(level)}
                  className={`
                    relative aspect-square rounded-3xl flex flex-col items-center justify-center p-4 transition-all
                    ${isLocked 
                      ? 'bg-white/40 cursor-not-allowed opacity-70 border-2 border-transparent' 
                      : `bg-white shadow-xl hover:-translate-y-1 cursor-pointer border-2 border-white hover:border-${activeModuleConfig.color.split('-')[1].replace('600', '300')}`
                    }
                  `}
                >
                  {isLocked ? (
                    <LockIcon className="w-12 h-12 text-slate-300 mb-2" />
                  ) : (
                    <>
                      <div className={`text-4xl font-black mb-2 ${activeModuleConfig.color}`}>{level}</div>
                      <div className="text-sm font-medium text-slate-500">第 {level} 关</div>
                      {score !== undefined && (
                        <div className="mt-2 flex items-center space-x-1 text-yellow-500 bg-yellow-50 px-2 py-0.5 rounded-full">
                          <StarIcon className="w-3 h-3" />
                          <span className="text-xs font-bold">{score}%</span>
                        </div>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderQuiz = () => {
    if (loading) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
          <div className="w-20 h-20 relative flex items-center justify-center">
             <div className={`absolute inset-0 rounded-full border-4 border-t-transparent animate-spin ${activeModuleConfig ? activeModuleConfig.color.replace('text', 'border') : 'border-slate-300'}`}></div>
             {activeModuleConfig && (
                <ImageWithFallback src={activeModuleConfig.imageUrl} alt="" fallbackText="" className="w-12 h-12 object-contain animate-pulse" />
             )}
          </div>
          <p className="text-slate-500 font-medium animate-pulse mt-4">题目生成中...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <button onClick={() => handleLevelSelect(activeLevel)} className="px-6 py-2 bg-slate-800 text-white rounded-lg flex items-center space-x-2">
            <RefreshIcon className="w-5 h-5" />
            <span>重试</span>
          </button>
          <button onClick={goBackToLevels} className="mt-4 text-slate-400 underline">返回关卡选择</button>
        </div>
      );
    }

    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return null;

    const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
    const isAnswered = userAnswers[currentQuestionIndex] !== undefined;

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white shadow-sm p-4 sticky top-0 z-10">
          <div className="max-w-3xl mx-auto flex items-center justify-between mb-3">
             <button onClick={goBackToLevels} className="text-slate-400 text-sm hover:text-slate-600 flex items-center gap-1">
               <HomeIcon className="w-4 h-4" /> 退出
             </button>
             <div className="flex items-center gap-2">
                <span className={`font-bold ${activeModuleConfig?.textColor}`}>第 {activeLevel} 关</span>
             </div>
             <div className="flex items-center gap-2">
               <span className="text-slate-400 text-sm font-mono">{currentQuestionIndex + 1} / {questions.length}</span>
               {activeModuleConfig && (
                 <ImageWithFallback src={activeModuleConfig.imageUrl} className="w-8 h-8 object-contain" alt="" fallbackText="" />
               )}
             </div>
          </div>
          <div className="max-w-3xl mx-auto h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${activeModuleConfig?.buttonColor.split(' ')[0]}`} 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Area */}
        <div className="flex-1 max-w-3xl mx-auto w-full p-6 pb-24 overflow-y-auto">
          {currentQ.material && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 mb-6 text-sm leading-7 text-slate-600 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1 h-full bg-slate-200"></div>
               <span className="font-bold block mb-2 text-slate-400 text-xs uppercase tracking-wider">资料材料</span>
               {currentQ.material}
            </div>
          )}

          <h3 className="text-xl font-bold text-slate-800 mb-6 leading-relaxed">
            <span className="mr-2 text-slate-300">#{currentQuestionIndex + 1}.</span>
            {currentQ.question}
          </h3>

          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const selected = userAnswers[currentQuestionIndex] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className={`
                    w-full text-left p-4 rounded-xl border-2 transition-all flex items-start group
                    ${selected 
                      ? `border-${activeModuleConfig?.id === 'guben' ? 'red' : activeModuleConfig?.color.split('-')[1].replace('600','500')} bg-white shadow-md ring-2 ring-offset-1 ring-${activeModuleConfig?.color.split('-')[1].replace('600','200')}` 
                      : 'border-transparent bg-white shadow-sm hover:bg-slate-50'
                    }
                  `}
                >
                  <span className={`
                    w-7 h-7 flex-shrink-0 rounded-full border flex items-center justify-center mr-4 text-sm font-bold transition-colors
                    ${selected 
                      ? `bg-${activeModuleConfig?.color.split('-')[1].replace('600','500')} text-white border-transparent` 
                      : 'border-slate-200 text-slate-400 group-hover:border-slate-300 group-hover:text-slate-500'
                    }
                  `}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className={`text-base leading-snug ${selected ? 'text-slate-900 font-semibold' : 'text-slate-600'}`}>
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="bg-white/90 backdrop-blur-md border-t p-4 fixed bottom-0 left-0 right-0">
          <div className="max-w-3xl mx-auto flex justify-between gap-4">
            <button 
              onClick={() => setCurrentQuestionIndex(p => Math.max(0, p - 1))}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-3 rounded-xl text-slate-500 disabled:opacity-30 hover:bg-slate-100 font-medium transition-colors"
            >
              上一题
            </button>
            <button
              onClick={handleNextQuestion}
              disabled={!isAnswered}
              className={`
                flex-1 px-8 py-3 rounded-xl font-bold text-white shadow-lg transform active:scale-95 transition-all
                ${!isAnswered ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : activeModuleConfig?.buttonColor}
              `}
            >
              {currentQuestionIndex === questions.length - 1 ? '提交试卷' : '下一题'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderResult = () => {
    if (!activeModuleConfig) return null;
    
    // Calculate stats
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) correctCount++;
    });
    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= PASSING_SCORE;

    return (
      <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center">
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden mt-4">
          <div className={`relative p-8 text-center text-white bg-gradient-to-br ${activeModuleConfig.bgGradient.replace('50','500').replace('100','600')}`}>
             <ImageWithFallback 
               src={activeModuleConfig.imageUrl} 
               className="w-32 h-32 mx-auto mb-4 object-contain drop-shadow-xl animate-bounce-slow"
               alt={activeModuleConfig.name}
               fallbackText={activeModuleConfig.name}
             />
             <h2 className="text-3xl font-bold mb-2">{passed ? '闯关成功！' : '还需努力哦'}</h2>
             <div className="text-6xl font-black mb-4 tracking-tight drop-shadow-md">{score}<span className="text-3xl font-bold ml-1">%</span></div>
             <p className="opacity-90 font-medium">答对 {correctCount} / {questions.length} 题</p>
          </div>
          
          <div className="p-6">
             <div className="space-y-6">
               <div className="flex items-center justify-between border-b pb-4">
                  <h3 className="font-bold text-slate-800 text-lg">答案解析</h3>
                  <span className="text-xs font-medium text-slate-400">Created by Zoey</span>
               </div>
               
               {questions.map((q, idx) => {
                 const isCorrect = userAnswers[idx] === q.correctAnswer;
                 return (
                   <div key={q.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                     <div className="flex items-start gap-3 mb-3">
                       <span className={`
                         flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold mt-0.5
                         ${isCorrect ? 'bg-green-500' : 'bg-red-500'}
                       `}>
                         {isCorrect ? '✓' : '✗'}
                       </span>
                       <div className="flex-1">
                         <p className="text-slate-800 font-bold text-sm mb-2 leading-relaxed">{q.question}</p>
                         <div className="flex flex-wrap gap-3 text-xs mb-3">
                           <div className={`px-2 py-1 rounded bg-white border ${isCorrect ? 'border-green-200 text-green-700' : 'border-red-200 text-red-600'}`}>
                             你的选择: <span className="font-bold">{String.fromCharCode(65 + userAnswers[idx])}</span>
                           </div>
                           {!isCorrect && (
                             <div className="px-2 py-1 rounded bg-green-50 border border-green-200 text-green-700">
                               正确答案: <span className="font-bold">{String.fromCharCode(65 + q.correctAnswer)}</span>
                             </div>
                           )}
                         </div>
                       </div>
                     </div>
                     <div className="text-sm text-slate-600 bg-white p-4 rounded-xl border border-slate-200 leading-relaxed shadow-sm">
                       <span className="font-bold text-slate-400 block mb-1 text-xs uppercase">解析</span>
                       {q.explanation}
                     </div>
                   </div>
                 )
               })}
             </div>

             <div className="mt-8 flex flex-col sm:flex-row gap-4">
               <button 
                 onClick={goBackToLevels}
                 className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
               >
                 返回列表
               </button>
               {passed && activeLevel < TOTAL_LEVELS && (
                 <button 
                   onClick={() => handleLevelSelect(activeLevel + 1)}
                   className={`flex-1 py-3 text-white rounded-xl font-bold shadow-lg transition-transform hover:-translate-y-1 ${activeModuleConfig.buttonColor}`}
                 >
                   挑战下一关
                 </button>
               )}
               {(!passed || activeLevel === TOTAL_LEVELS) && (
                  <button 
                  onClick={() => handleLevelSelect(activeLevel)}
                  className={`flex-1 py-3 text-white rounded-xl font-bold shadow-lg transition-transform hover:-translate-y-1 ${activeModuleConfig.buttonColor}`}
                >
                  再试一次
                </button>
               )}
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="font-sans">
      {appState === AppState.HOME && renderHome()}
      {appState === AppState.MODULE_SELECT && renderHome()} {/* Re-use home as module select */}
      {appState === AppState.LEVEL_SELECT && renderLevelSelect()}
      {appState === AppState.PLAYING && renderQuiz()}
      {appState === AppState.RESULT && renderResult()}
    </div>
  );
};

export default App;