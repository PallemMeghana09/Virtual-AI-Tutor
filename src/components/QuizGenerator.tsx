import React, { useState } from "react";
import { Sparkles, HelpCircle, Loader2, Play, ChevronRight, CheckCircle2, XCircle, Award, ListFilter, AlertCircle, RefreshCw } from "lucide-react";
import { request } from "../api";
import { Subject, Quiz, QuizResult } from "../types";

interface QuizGeneratorProps {
  subjects: Subject[];
  onQuizSubmitSuccess: (score: number, total: number, xpEarned: number) => void;
}

export default function QuizGenerator({ subjects, onQuizSubmitSuccess }: QuizGeneratorProps) {
  const [selectedSubject, setSelectedSubject] = useState("math");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  
  const [loading, setLoading] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [answers, setAnswers] = useState<{ [qId: string]: string }>({});
  
  const [submitting, setSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<{
    result: QuizResult;
    xpEarned: number;
    percent: number;
  } | null>(null);

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) {
      alert("Please provide a topic descriptor first!");
      return;
    }
    setLoading(true);
    setQuizResult(null);
    setAnswers({});
    setActiveStep(0);
    
    try {
      const quiz = await request("/api/tutor/quiz", {
        method: "POST",
        body: JSON.stringify({
          subjectId: selectedSubject,
          topic: topic.trim(),
          difficulty
        })
      });
      setActiveQuiz(quiz);
    } catch (err: any) {
      console.error(err);
      alert(`Unable to construct quiz: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (qId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: value
    }));
  };

  const handleSubmitQuizAnswers = async () => {
    if (!activeQuiz) return;
    setSubmitting(true);
    
    try {
      const response = await request("/api/tutor/quiz/submit", {
        method: "POST",
        body: JSON.stringify({
          quizId: activeQuiz.id,
          answers
        })
      });
      
      setQuizResult(response);
      onQuizSubmitSuccess(response.result.score, response.result.totalQuestions, response.xpEarned);
    } catch (err: any) {
      console.error(err);
      alert(`Submission error: ${err.message}. Please verify you are logged in.`);
    } finally {
      setSubmitting(false);
    }
  };

  const resetQuizBoard = () => {
    setActiveQuiz(null);
    setQuizResult(null);
    setTopic("");
    setAnswers({});
  };

  return (
    <div id="quiz-generator-workspace" className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm text-left">
      <div className="flex items-center space-x-3 mb-6 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center border border-purple-150">
          <Award className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Custom Classroom Testing Node</h2>
          <p className="text-xs text-slate-500">Pick concepts to auto-generate personalized exams</p>
        </div>
      </div>

      {!activeQuiz && !quizResult && (
        <div className="max-w-xl mx-auto py-4 space-y-6">
          {/* Quiz Options Form */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                Academic Area
              </label>
              <select
                id="quiz-subject-select"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-purple-500"
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                Target Difficulty
              </label>
              <div className="flex bg-slate-100 p-1 rounded-xl">
                {(["Easy", "Medium", "Hard"] as const).map(diff => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      difficulty === diff
                        ? "bg-purple-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
              Course Chapter or Topic Keyword
            </label>
            <input
              type="text"
              id="quiz-topic-input"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Photosynthesis, General Relativity, Binary Trees, SQL Outer Joins..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            id="quiz-generate-btn"
            onClick={handleGenerateQuiz}
            disabled={loading || !topic.trim()}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl font-bold tracking-wide transition-all shadow-md active:scale-95 disabled:bg-slate-350 disabled:scale-100 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>AI is compiling test layout...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 fill-current" />
                <span>Auto-Generate Personal Quiz</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Interactive Active Quiz taking panel */}
      {activeQuiz && !quizResult && (
        <div className="max-w-2xl mx-auto bg-slate-50 border border-slate-150 rounded-2xl p-6">
          <div className="flex items-center justify-between pl-1 pb-4 border-b border-slate-200/60 mb-6">
            <div>
              <h3 className="font-extrabold text-slate-950 font-sans">{activeQuiz.topic} Pop Exam</h3>
              <p className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Difficulty Level: {activeQuiz.difficulty}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-slate-500">
                Question {activeStep + 1} of {activeQuiz.questions.length}
              </span>
              <div className="w-32 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1 gap-0.5 flex">
                {activeQuiz.questions.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-full flex-1 transition-colors ${idx <= activeStep ? "bg-purple-600" : "bg-slate-300"}`}
                  ></div>
                ))}
              </div>
            </div>
          </div>

          {/* Question card window */}
          <div className="bg-white border rounded-xl p-5 mb-6 shadow-sm">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 bg-purple-100 text-purple-700 rounded-md">
              {activeQuiz.questions[activeStep].type}
            </span>
            <p className="font-semibold text-slate-900 text-sm mt-3 leading-relaxed">
              {activeQuiz.questions[activeStep].question}
            </p>

            {/* Answer Options Selector depending on question structure */}
            <div className="mt-6">
              {activeQuiz.questions[activeStep].type === "MCQ" && (
                <div className="grid grid-cols-1 gap-3">
                  {activeQuiz.questions[activeStep].options?.map((opt, oIdx) => {
                    const isSelected = answers[activeQuiz.questions[activeStep].id] === opt;
                    return (
                      <button
                        key={oIdx}
                        onClick={() => handleAnswerChange(activeQuiz.questions[activeStep].id, opt)}
                        className={`w-full py-3.5 px-4 text-xs font-semibold text-left rounded-xl border transition-all ${
                          isSelected
                            ? "border-purple-600 bg-purple-50 text-purple-900 shadow-sm"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <span className="inline-block w-6 h-6 rounded-lg bg-white border font-bold text-center leading-6 mr-3 text-slate-500">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeQuiz.questions[activeStep].type === "True/False" && (
                <div className="flex gap-4">
                  {["True", "False"].map((opt) => {
                    const isSelected = answers[activeQuiz.questions[activeStep].id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleAnswerChange(activeQuiz.questions[activeStep].id, opt)}
                        className={`flex-1 py-4 text-xs font-bold rounded-xl border transition-all ${
                          isSelected
                            ? "border-purple-600 bg-purple-50 text-purple-950"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {(activeQuiz.questions[activeStep].type === "Fill in the Blank" ||
                activeQuiz.questions[activeStep].type === "Short Answer") && (
                <textarea
                  value={answers[activeQuiz.questions[activeStep].id] || ""}
                  onChange={(e) => handleAnswerChange(activeQuiz.questions[activeStep].id, e.target.value)}
                  placeholder="Type your response answer here..."
                  className="w-full min-h-[100px] border border-slate-200 rounded-xl p-3.5 text-xs font-medium focus:ring-2 focus:ring-purple-505 bg-slate-50"
                ></textarea>
              )}
            </div>
          </div>

          {/* Stepper buttons bar */}
          <div className="flex justify-between items-center">
            <button
              onClick={() => setActiveStep(p => Math.max(0, p - 1))}
              disabled={activeStep === 0}
              className="text-xs font-bold px-4 py-2 text-slate-500 disabled:opacity-40"
            >
              Back
            </button>

            {activeStep < activeQuiz.questions.length - 1 ? (
              <button
                onClick={() => setActiveStep(p => p + 1)}
                className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 active:scale-95 transition-all shadow-sm"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitQuizAnswers}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold text-xs flex items-center space-x-2 active:scale-95 transition-all shadow-md"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Grading test papers...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finish and Submit Answers</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quiz Report Score card and feedback metrics */}
      {quizResult && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-6 text-white text-center shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-1/3 -translate-y-1/3 w-32 h-32 rounded-full bg-white/5"></div>
            
            <Award className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h3 className="text-xl font-extrabold tracking-tight font-sans">pop test grade sheet</h3>
            <p className="text-xs text-indigo-200 mt-1 uppercase tracking-wide font-mono">Topic Name: {quizResult.result.topic}</p>
            
            <div className="my-6">
              <span className="text-5xl font-mono font-extrabold text-white">
                {quizResult.result.score} <span className="text-lg text-indigo-300">/ {quizResult.result.totalQuestions}</span>
              </span>
              <p className="text-xs font-semibold text-green-400 mt-2">✨ Completed! Earned +{quizResult.xpEarned} study XP points</p>
            </div>

            {/* Qualitative Feedback from Gemini Tutor */}
            <div className="bg-white/10 rounded-xl p-4 text-left border border-white/5">
              <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-amber-300">
                AI Diagnostics Feedback
              </span>
              <p className="text-xs leading-relaxed text-indigo-100 mt-1.5 italic">
                "{quizResult.result.feedback}"
              </p>
            </div>
          </div>

          {/* Area of Improvements advice */}
          {quizResult.result.suggestions.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-slate-800">
              <span className="text-xs font-bold text-amber-800 tracking-wider uppercase font-mono flex items-center space-x-1 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>AI Recommended Study Steps</span>
              </span>
              <ul className="list-disc list-inside text-xs space-y-2 font-medium text-slate-700 pl-1">
                {quizResult.result.suggestions.map((sug, sId) => (
                  <li key={sId} className="leading-relaxed">{sug}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Individual Question breakdown */}
          <div className="space-y-4">
            <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-wide font-sans pl-1">Question evaluation sheets</h4>
            
            {activeQuiz?.questions.map((q, qIndex) => {
              const uAns = quizResult.result.answers[q.id] || "No response";
              const isCorrect = uAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
              return (
                <div key={q.id} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase bg-slate-100 rounded px-1.5 py-0.5 text-slate-500">
                        Question {qIndex + 1}
                      </span>
                      <p className="font-semibold text-slate-850 text-xs mt-1.5 text-left">{q.question}</p>
                    </div>
                    {isCorrect ? (
                      <span className="text-green-600 flex items-center space-x-1 bg-green-50 px-2 py-0.5 rounded text-[10px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="text-red-650 flex items-center space-x-1 bg-red-50 px-2 py-0.5 rounded text-[10px] font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Wrong</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 py-2 mt-2">
                    <div>
                      <span className="text-slate-400 font-mono text-[10px]">YOUR ANSWER</span>
                      <p className="font-bold text-slate-700 mt-0.5">{uAns || "Empty"}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-mono text-[10px]">CORRECT KEY ANSWER</span>
                      <p className="font-bold text-slate-700 mt-0.5">{q.correctAnswer}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg text-xs leading-relaxed text-slate-650">
                    <span className="font-bold text-slate-800 block text-[10px] uppercase font-mono mb-1 text-purple-650">Solution Logic</span>
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reset Block */}
          <div className="text-center pt-2">
            <button
              onClick={resetQuizBoard}
              className="px-6 py-3 border border-slate-200 text-slate-700 font-bold text-xs bg-white hover:bg-slate-50 rounded-xl transition-all shadow-sm active:scale-95 inline-flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry / Generate Another test</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
