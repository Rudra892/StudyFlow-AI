"use client";

import React, { useState, useEffect } from "react";
import { useStudyContext } from "@/context/StudyContext";
import { Play, RotateCcw, AlertTriangle, BookOpen, Brain, Video, Zap, Shield, HelpCircle, Activity, ChevronRight } from "lucide-react";

export default function Dashboard() {
  const { activeTopic, fatigueScore, minutesStudied, activeView } = useStudyContext();
  
  // ── Resources State ──
  const [loading, setLoading] = useState(false);
  const [resourcePlan, setResourcePlan] = useState<any>(null);

  // ── Confusion State ──
  const [conceptInput, setConceptInput] = useState("");
  const [confusionState, setConfusionState] = useState<any>(null);
  const [chaosLoading, setChaosLoading] = useState(false);

  // ── Quiz State ──
  const [quizData, setQuizData] = useState<any>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  // ── Break State ──
  const [breakIdea, setBreakIdea] = useState<any>(null);
  const [breakLoading, setBreakLoading] = useState(false);

  // ── AI Source Tracking ──
  const [aiSource, setAiSource] = useState<Record<string, "live" | "mock">>({});

  useEffect(() => {
    if (activeTopic) {
      generateResourcePlan(activeTopic);
    }
  }, [activeTopic]);

  // ━━━━ API Calls ━━━━

  const generateResourcePlan = async (topic: string) => {
    setLoading(true);
    setResourcePlan(null);
    try {
      const res = await fetch("/api/resource-gen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, goal: "Deep Understanding", level: "Intermediate" }),
      });
      const data = await res.json();
      if (data._source) setAiSource((s) => ({ ...s, resources: data._source }));
      setResourcePlan(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const solveConfusion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptInput) return;
    setChaosLoading(true);
    setConfusionState(null);
    try {
      const res = await fetch("/api/solve-confusion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concept: conceptInput }),
      });
      const data = await res.json();
      if (data._source) setAiSource((s) => ({ ...s, explain: data._source }));
      setConfusionState(data);
    } catch (err) {
      console.error(err);
    } finally {
      setChaosLoading(false);
    }
  };

  const triggerBreak = async () => {
    setBreakLoading(true);
    setBreakIdea(null);
    try {
      const res = await fetch("/api/curate-break", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          subject: activeTopic, 
          minutes: minutesStudied, 
          fatigue: fatigueScore 
        }),
      });
      const data = await res.json();
      if (data._source) setAiSource((s) => ({ ...s, break: data._source }));
      setBreakIdea(data);
    } catch (err) {
      console.error(err);
    } finally {
      setBreakLoading(false);
    }
  };

  const generateQuiz = async () => {
    setQuizLoading(true);
    setQuizData(null);
    setSelectedAnswers({});
    setShowResults(false);
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: activeTopic }),
      });
      const data = await res.json();
      if (data._source) setAiSource((s) => ({ ...s, quiz: data._source }));
      setQuizData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setQuizLoading(false);
    }
  };

  // ── UI Helpers ──
  const sources = Object.values(aiSource);
  const hasAnyMock = sources.includes("mock");
  const isAllLive = sources.length > 0 && !hasAnyMock;

  // ━━━━ EMPTY STATE ━━━━
  if (!activeTopic) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-neutral-500 font-mono tracking-widest text-sm text-center px-4">
        <Brain className="w-16 h-16 mb-6 opacity-20" />
        <p>AWAITING INPUT PARAMETERS...</p>
        <p className="mt-2 text-xs opacity-50">INITIALIZE A TOPIC IN THE TOP BAR TO COMMENCE SESSION.</p>
      </div>
    );
  }

  // ━━━━ MAIN RENDER ━━━━
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* ──── Global Header ──── */}
      <div className="flex flex-wrap justify-between items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tighter mb-2">{activeTopic}</h1>
          <p className="text-neutral-400 font-mono text-sm tracking-wider">
            STATUS: ACTIVE <span className="opacity-50 mx-2">|</span> PROTOCOL: DEEP LEARNING
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Dynamic AI Mode Badge */}
          {sources.length > 0 && (
            <div className={`flex items-center gap-2 px-4 py-2 text-[10px] font-mono tracking-widest uppercase border ${
              isAllLive 
                ? "border-green-500/40 bg-green-500/10 text-green-400" 
                : "border-yellow-500/40 bg-yellow-500/10 text-yellow-400"
            }`}>
              {isAllLive ? <Zap className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
              {isAllLive ? "Live AI Mode" : "Demo Mode Active"}
            </div>
          )}
          {fatigueScore > 50 && (
            <button 
              onClick={triggerBreak}
              disabled={breakLoading}
              className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 px-5 py-2 transition-colors font-mono tracking-widest text-xs uppercase"
            >
              {breakLoading ? <RotateCcw className="w-4 h-4 animate-spin" /> : <AlertTriangle className="w-4 h-4" />}
              {breakLoading ? "CURATING..." : "BREAK PROTOCOL"}
            </button>
          )}
        </div>
      </div>

      {/* ──── Break Intervention Banner ──── */}
      {breakIdea && breakIdea.advice && (
        <div className="bg-white/5 border border-red-500/50 p-6 glass-panel relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
             <AlertTriangle className="w-32 h-32 text-red-500" />
          </div>
          <h3 className="text-red-500 font-mono text-xs tracking-widest mb-4">CRITICAL INTERVENTION DIRECTIVE</h3>
          <p className="text-xl leading-relaxed mb-6 max-w-3xl">{breakIdea.advice}</p>
          {breakIdea.youtubeQuery && (
            <a 
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(breakIdea.youtubeQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 bg-white text-black px-6 py-3 font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors"
            >
              <Video className="w-5 h-5" />
              EXECUTE: {breakIdea.youtubeQuery}
            </a>
          )}
        </div>
      )}

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
           VIEW: DEEP DIVE (Learning Pathway)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {activeView === "deep-dive" && (
        <section className="space-y-6">
          <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-400 flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Recommended Lexicon & Pathway
          </h2>
          
          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-white/5 w-3/4"></div>
              <div className="h-32 bg-white/5 w-full"></div>
              <div className="h-32 bg-white/5 w-full"></div>
              <div className="h-32 bg-white/5 w-full"></div>
            </div>
          ) : resourcePlan && resourcePlan.summary ? (
            <div className="space-y-6">
              <p className="text-lg leading-relaxed text-neutral-200 bg-white/5 p-6 border border-white/10">
                {resourcePlan.summary}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {resourcePlan.steps?.map((step: any, idx: number) => (
                  <div key={idx} className="bg-black/40 border-l-[3px] border-l-white/60 p-6 hover:bg-white/5 transition-colors">
                    <h4 className="text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                      <span className="text-neutral-500">0{idx + 1}</span> {step.title}
                    </h4>
                    <p className="text-neutral-400 text-sm mb-4 leading-relaxed">{step.rationale}</p>
                    {step.search && (
                      <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(step.search)}`} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:text-blue-300 hover:underline inline-flex items-center gap-1">
                        <Play className="w-3 h-3" /> {step.search}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : resourcePlan && resourcePlan.error ? (
            <div className="text-red-400 font-mono text-xs p-4 border border-red-500/20 bg-red-500/5">
              System Error: {resourcePlan.error}
            </div>
          ) : null}
        </section>
      )}

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
           VIEW: CONFUSION SOLVER
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {activeView === "confusion" && (
        <section className="space-y-8 max-w-3xl">
          <div>
            <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-400 flex items-center gap-2 mb-2">
              <HelpCircle className="w-4 h-4" /> Isolate & Deconstruct Confusion
            </h2>
            <p className="text-neutral-500 text-sm font-mono">
              Enter a sub-concept you&apos;re struggling with. The AI will break it down across 3 cognitive tiers.
            </p>
          </div>

          <form onSubmit={solveConfusion} className="flex gap-3">
            <input
              type="text"
              value={conceptInput}
              onChange={(e) => setConceptInput(e.target.value)}
              placeholder="e.g. Virtual Memory, Backpropagation, Pointers..."
              className="flex-1 bg-black/40 border border-white/10 text-white placeholder-neutral-500 px-5 py-4 text-sm focus:outline-none focus:border-white/30 font-mono tracking-wide"
            />
            <button 
              type="submit"
              disabled={chaosLoading}
              className="bg-white text-black px-8 py-4 text-xs font-bold tracking-widest uppercase hover:bg-neutral-200 transition-colors flex items-center gap-2 shrink-0"
            >
              {chaosLoading ? <RotateCcw className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
              {chaosLoading ? "ANALYZING..." : "DECONSTRUCT"}
            </button>
          </form>

          {confusionState && confusionState.simple && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* Tier 1: Analogical */}
              <div className="bg-white/5 border border-white/10 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-green-500/20 text-green-400 px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase">L1</span>
                  <span className="text-neutral-400 text-[10px] tracking-widest uppercase">Analogical Intuition</span>
                </div>
                <p className="text-neutral-200 leading-relaxed">{confusionState.simple}</p>
              </div>

              {/* Tier 2: Logical */}
              <div className="bg-white/5 border border-white/10 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase">L2</span>
                  <span className="text-neutral-400 text-[10px] tracking-widest uppercase">Technical Mapping</span>
                </div>
                <p className="text-neutral-300 leading-relaxed">{confusionState.intermediate}</p>
              </div>

              {/* Tier 3: Advanced */}
              <div className="bg-white/5 border border-white/10 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-purple-500/20 text-purple-400 px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase">L3</span>
                  <span className="text-neutral-400 text-[10px] tracking-widest uppercase">Advanced Edge Cases</span>
                </div>
                <p className="text-neutral-400 leading-relaxed">{confusionState.advanced}</p>
              </div>

              {/* Takeaway */}
              <div className="bg-white text-black p-6">
                <span className="block text-[10px] opacity-60 mb-2 uppercase tracking-widest font-mono">Core Takeaway</span>
                <p className="text-lg font-bold leading-relaxed">{confusionState.takeaway}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
           VIEW: RETENTION QUIZZES
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {activeView === "quizzes" && (
        <section className="space-y-8 max-w-3xl">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-neutral-400 flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4" /> Diagnostic Retention Assessment
              </h2>
              <p className="text-neutral-500 text-sm font-mono">
                AI-generated quiz to validate your understanding of {activeTopic}.
              </p>
            </div>
            <button 
              onClick={generateQuiz}
              disabled={quizLoading}
              className="bg-white text-black px-6 py-3 text-xs font-bold tracking-widest uppercase hover:bg-neutral-200 transition-colors flex items-center gap-2 shrink-0"
            >
              {quizLoading ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              {quizLoading ? "GENERATING..." : quizData ? "REGENERATE" : "GENERATE QUIZ"}
            </button>
          </div>

          {quizLoading && (
            <div className="animate-pulse space-y-4">
              <div className="h-24 bg-white/5 w-full"></div>
              <div className="h-24 bg-white/5 w-full"></div>
              <div className="h-24 bg-white/5 w-full"></div>
            </div>
          )}

          {quizData && quizData.questions && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {quizData.questions.map((q: any, i: number) => {
                const isAnswered = selectedAnswers[i] !== undefined;
                const selectedIdx = selectedAnswers[i];
                
                return (
                  <div key={i} className="bg-white/5 border border-white/10 p-6 space-y-4">
                    <p className="text-base font-medium leading-relaxed">
                      <span className="text-neutral-500 mr-2 font-mono">Q{i+1}.</span>{q.text}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options?.map((opt: string, idx: number) => {
                        let optionStyle = "bg-black/30 border border-white/5 hover:border-white/20 hover:bg-white/10 cursor-pointer";
                        
                        if (isAnswered && showResults) {
                          const isCorrect = opt === q.answer;
                          const isSelected = idx === selectedIdx;
                          if (isCorrect) {
                            optionStyle = "bg-green-500/15 border border-green-500/40 text-green-300";
                          } else if (isSelected && !isCorrect) {
                            optionStyle = "bg-red-500/15 border border-red-500/40 text-red-300";
                          } else {
                            optionStyle = "bg-black/30 border border-white/5 opacity-50";
                          }
                        } else if (isAnswered && idx === selectedIdx) {
                          optionStyle = "bg-white/15 border border-white/30 text-white";
                        }

                        return (
                          <button 
                            key={idx} 
                            onClick={() => {
                              if (!showResults) {
                                setSelectedAnswers((prev) => ({ ...prev, [i]: idx }));
                              }
                            }}
                            className={`w-full text-left px-4 py-3 text-sm transition-all ${optionStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {/* Show rationale after results revealed */}
                    {showResults && (
                      <div className="bg-neutral-900 border border-neutral-700 p-4 text-xs animate-in fade-in duration-300">
                        <p className="font-bold text-green-400 mb-1">Correct: {q.answer}</p>
                        <p className="text-neutral-400">{q.rationale}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Submit / Reveal button */}
              {!showResults && (
                <button 
                  onClick={() => setShowResults(true)}
                  disabled={Object.keys(selectedAnswers).length < (quizData.questions?.length || 0)}
                  className="w-full bg-white text-black px-6 py-4 text-xs font-bold tracking-widest uppercase hover:bg-neutral-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  REVEAL ANSWERS ({Object.keys(selectedAnswers).length}/{quizData.questions?.length || 0} ANSWERED)
                </button>
              )}

              {showResults && (
                <div className="bg-white/5 border border-white/10 p-6 text-center">
                  <p className="text-2xl font-bold mb-2">
                    {quizData.questions.filter((q: any, i: number) => q.options?.[selectedAnswers[i]] === q.answer).length}/{quizData.questions.length} Correct
                  </p>
                  <p className="text-neutral-400 text-sm font-mono">
                    {quizData.questions.filter((q: any, i: number) => q.options?.[selectedAnswers[i]] === q.answer).length === quizData.questions.length
                      ? "Perfect score. Exceptional retention."
                      : "Review the explanations above to strengthen weak areas."}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
