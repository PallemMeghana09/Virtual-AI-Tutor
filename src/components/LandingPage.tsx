import React, { useState } from "react";
import { BookOpen, Sparkles, Award, Brain, Code, Cpu, ChevronRight, Play, CheckCircle2 } from "lucide-react";

interface LandingPageProps {
  onStartLearning: (guestMode: boolean) => void;
  onNavigateToAuth: (mode: "login" | "register") => void;
}

export default function LandingPage({ onStartLearning, onNavigateToAuth }: LandingPageProps) {
  const [selectedTopic, setSelectedTopic] = useState("aiml");
  const [selectedGrade, setSelectedGrade] = useState("10th Grade");

  const topics = [
    { id: "math", name: "Mathematics", icon: Sparkles, color: "text-blue-500 bg-blue-50" },
    { id: "phys", name: "Physics", icon: Brain, color: "text-indigo-500 bg-indigo-50" },
    { id: "cs", name: "Computer CS", icon: Code, color: "text-purple-500 bg-purple-50" },
    { id: "aiml", name: "Artificial Intelligence", icon: Cpu, color: "text-pink-500 bg-pink-50" }
  ];

  return (
    <div id="landing-container" className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header Navigation */}
      <header id="landing-header" className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-slate-100 px-6 py-4 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-indigo-600 rounded-xl text-white">
            <GraduationCapIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Virtual AI Tutor</h1>
            <p className="text-[10px] text-indigo-600 font-mono tracking-wider uppercase font-semibold">Duolingo + Khan Academy + ChatGPT</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
          <a href="#sandbox" className="hover:text-indigo-600 transition-colors">AI Sandbox</a>
          <a href="#pricing" className="hover:text-indigo-600 transition-colors">Plans</a>
        </nav>

        <div className="flex items-center space-x-3">
          <button
            id="btn-nav-login"
            onClick={() => onNavigateToAuth("login")}
            className="text-sm font-medium px-4 py-2 text-slate-700 hover:text-indigo-600 transition-colors"
          >
            Sign In
          </button>
          <button
            id="btn-nav-register"
            onClick={() => onNavigateToAuth("register")}
            className="text-sm font-medium bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-md active:scale-95"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="hero" className="max-w-7xl mx-auto px-6 pt-12 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 text-left">
          <div className="inline-flex items-center space-x-2 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-indigo-700 font-mono tracking-wide">Next-Gen Personalized Education</span>
          </div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold font-sans tracking-tight text-slate-950 leading-tight">
            Learn any subject with <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">your own personal AI Tutor</span>
          </h2>

          <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
            A brilliant, engaging, and personal AI teacher that explains difficult textbook concepts step-by-step, builds customized study schedules, tests you with automatic quizzes, and adapts material to your grade level.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button
              id="hero-btn-start"
              onClick={() => onNavigateToAuth("register")}
              className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg active:scale-95 flex items-center justify-center space-x-2"
            >
              <span>Build My Learning Path</span>
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              id="hero-btn-guest"
              onClick={() => onStartLearning(true)}
              className="bg-white border text-slate-700 hover:bg-slate-50 px-8 py-4 rounded-xl font-semibold transition-all active:scale-95 flex items-center justify-center space-x-2"
            >
              <Play className="w-4 h-4 text-indigo-600 fill-current" />
              <span>Test Drive AI Tutor</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-100">
            <div>
              <p className="text-3xl font-extrabold text-slate-900">24/7</p>
              <p className="text-xs text-slate-500 font-mono uppercase mt-1">AI Smart Coach</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900">9+</p>
              <p className="text-xs text-slate-500 font-mono uppercase mt-1">Subjects Covered</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-slate-900">100%</p>
              <p className="text-xs text-slate-500 font-mono uppercase mt-1">Personalized Paths</p>
            </div>
          </div>
        </div>

        {/* Visual Interactive Dashboard Preview */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative bg-white border border-slate-200/80 rounded-2xl shadow-2xl p-6 w-full max-w-md transform hover:rotate-1 transition-transform duration-300">
            {/* Window Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div className="flex space-x-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-400"></span>
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <span className="w-3 h-3 rounded-full bg-green-400"></span>
              </div>
              <span className="text-xs font-mono text-slate-400">ai-tutor.lesson.preview</span>
            </div>

            {/* Simulated Live Chat interaction */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">S</div>
                <div className="bg-slate-100 rounded-2xl rounded-tl-none p-3 max-w-[80%]">
                  <p className="text-xs font-medium text-slate-800">Can you explain quantum physics simply?</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 justify-end">
                <div className="bg-indigo-650 text-white rounded-2xl rounded-tr-none p-4 max-w-[85%] text-left">
                  <div className="flex items-center space-x-1 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    <span className="text-[10px] font-bold tracking-wider uppercase text-amber-200">AI Tutor Coach</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    Think of tiny packets of energy as a bucket of marbles! Quantum elements behave sometimes like waves of milk, and sometimes like solid marbles depending on if you are observing them. Let's take it in 3 steps:
                  </p>
                  <ol className="text-[11px] list-decimal list-inside space-y-1 mt-2 text-indigo-100 leading-tight">
                    <li>Wave-Particle Duality</li>
                    <li>The Measurement effect</li>
                    <li>Superposition</li>
                  </ol>
                </div>
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">AI</div>
              </div>
            </div>

            {/* Mini Selector Card */}
            <div id="sandbox" className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
              <p className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                <Brain className="w-3.5 h-3.5 text-indigo-600" />
                <span>Quick Test: Adjust Lesson Difficulty</span>
              </p>
              <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
                {["Beginner", "Intermediate", "Advanced"].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onStartLearning(true)}
                    className={`py-1.5 px-2 rounded-lg border text-center transition-all ${
                      mode === "Beginner"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features bento-style list */}
      <section id="features" className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
            <h3 className="text-sm font-semibold text-indigo-600 font-mono uppercase tracking-wider">Comprehensive Virtual ecosystem</h3>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">Packed with Intelligent Modules</h2>
            <p className="text-slate-600 leading-relaxed">
              We combined everything you need to succeed academically into a single, cohesive, gamified AI application.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Bento 1: Smart chat */}
            <div className="border border-slate-200 rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all hover:border-indigo-200 group">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl w-fit text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Brain className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Adaptive Smart Chat</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Choose between Beginner (simple), Intermediate (practical), or Advanced settings. The AI walks you through math derivations and text analysis step-by-step.
              </p>
            </div>

            {/* Bento 2: AI Quiz Generator */}
            <div className="border border-slate-200 rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all hover:border-indigo-200 group">
              <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl w-fit text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Custom Testing Engine</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Auto-generates MCQs, True/False, Blanks, and conceptual questions on any keyword. Submit answers & get dynamic diagnostic scoring with corrective advice.
              </p>
            </div>

            {/* Bento 3: Doubt solver */}
            <div className="border border-slate-200 rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all hover:border-indigo-200 group">
              <div className="p-3 bg-pink-50 border border-pink-100 rounded-xl w-fit text-pink-600 group-hover:bg-pink-600 group-hover:text-white transition-all">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">24/7 Doubt Solver</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Paste difficult homework logs, mathematical formulas, or upload images. The AI breaks down the analytical logic and structures a parallel practice companion.
              </p>
            </div>

            {/* Bento 4: Study Planner */}
            <div className="border border-slate-200 rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all hover:border-indigo-200 group">
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl w-fit text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <BookOpen className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Personalized Planner</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Provide an exam date and available hours. The AI maps a custom chronological study plan with specific milestones. Earn XP for every checked activity!
              </p>
            </div>

            {/* Bento 5: Notes & Formulas */}
            <div className="border border-slate-200 rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all hover:border-indigo-200 group">
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl w-fit text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                <Cpu className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Notes & ASCII Mind-Maps</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Generates text files containing definitions tables, critical formulas, structured topic guidelines, and visual mind-maps for quick exam preparation.
              </p>
            </div>

            {/* Bento 6: Gamification streaks */}
            <div className="border border-slate-200 rounded-2xl p-6 text-left space-y-4 hover:shadow-lg transition-all hover:border-indigo-200 group">
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl w-fit text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-all">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Streaks, Badges & Rank</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Acquire XP with lessons, sustain daily streaks, unlock achievement badges, and complete leaderboards with high ranking. Motivation built in physically!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing comparison tables */}
      <section id="pricing" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
            <h3 className="text-sm font-semibold text-indigo-600 font-mono uppercase tracking-wider">Perfect academic sizing</h3>
            <h2 className="text-4xl font-bold tracking-tight text-slate-950">Simple, Affordable Learning</h2>
            <p className="text-slate-600">
               Test drive for absolutely free, or unlock elite institutional capabilities for classrooms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
            {/* Tier 1: Free Trial */}
            <div className="bg-white border rounded-2xl p-8 flex flex-col justify-between text-left hover:shadow-lg transition-all">
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-bold text-slate-700">Guest Trial</h4>
                  <p className="text-xs text-slate-400 mt-1">Perfect to test-drive features</p>
                </div>
                <div className="flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-950">$0</span>
                  <span className="text-slate-400 text-sm ml-1">/ forever</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Basic AI Coach Chats</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>3 automatic student quizzes</span>
                  </li>
                  <li className="flex items-center space-x-2 text-slate-400">
                    <span>No database persistence</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onStartLearning(true)}
                className="mt-8 w-full border text-slate-700 bg-slate-50 hover:bg-slate-100 py-3 rounded-xl font-bold transition-all text-sm"
              >
                Start Free Trial
              </button>
            </div>

            {/* Tier 2: Premium (Most popular) */}
            <div className="bg-white border-2 border-indigo-600 rounded-2xl p-8 flex flex-col justify-between text-left relative hover:shadow-xl transition-all shadow-md">
              <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-indigo-600 text-white text-[10px] uppercase font-mono tracking-wider font-extrabold px-3 py-1 rounded-full">
                Most Popular
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-bold text-indigo-600">Student Premium</h4>
                  <p className="text-xs text-slate-500 mt-1">Intelligent persistent education platform</p>
                </div>
                <div className="flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-950">$9</span>
                  <span className="text-slate-400 text-sm ml-1">/ month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Unlimited AI step-by-step answers</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Full Quizzes & feedback storage</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>High fidelity ASCII Mind maps</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Doubt Solver with image upload</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Leaderboards & gamified XP badges</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onNavigateToAuth("register")}
                className="mt-8 w-full bg-indigo-600 text-white hover:bg-indigo-700 py-3 rounded-xl font-bold shadow-md transition-all text-sm"
              >
                Sign Up for Premium
              </button>
            </div>

            {/* Tier 3: Institution */}
            <div className="bg-white border rounded-2xl p-8 flex flex-col justify-between text-left hover:shadow-lg transition-all">
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-bold text-slate-700">Classroom Master</h4>
                  <p className="text-xs text-slate-400 mt-1">For schools and educators</p>
                </div>
                <div className="flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-950">$45</span>
                  <span className="text-slate-400 text-sm ml-1">/ month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Up to 40 student accounts</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Full administrative oversight panel</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Student suspending & safety controls</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>Customizable school curriculum injection</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onNavigateToAuth("register")}
                className="mt-8 w-full border text-indigo-650 bg-indigo-50 hover:bg-slate-100 py-3 rounded-xl font-bold transition-all text-sm"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer information */}
      <footer className="border-t border-slate-200 py-12 bg-white text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <p>© 2026 Virtual AI Tutor. Empowering personalized education globally.</p>
          <div className="flex items-center space-x-4">
            <span>Powered by Gemini 3.5 & Google Cloud</span>
            <span>Made with Care</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function GraduationCapIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.263 8.535a2.25 2.25 0 000 3.43l.564.422c.13.098.31.065.4-.075a8.963 8.963 0 001.625-5.029l-.545-.31a2.25 2.25 0 00-2.044 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 7.5l-9-5.25L3 7.5l9 5.25L21 7.5z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7.5v9a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 16.5v-9"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 12.75l-4.5-2.25v6a4.5 4.5 0 109 0v-6L12 12.75z"
      />
    </svg>
  );
}
