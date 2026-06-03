import React, { useState, useEffect } from "react";
import { 
  BookOpen, Brain, Sparkles, Award, Code, Cpu, ChevronRight, Play, 
  CheckCircle2, Flame, Trophy, LogIn, Search, LogOut, Clock, Layers, HelpCircle, 
  GraduationCap, Calendar, UserPlus, Star, LayoutDashboard
} from "lucide-react";
import LandingPage from "./components/LandingPage";
import SmartChat from "./components/SmartChat";
import QuizGenerator from "./components/QuizGenerator";
import NotesGenerator from "./components/NotesGenerator";
import StudyPlanner from "./components/StudyPlanner";
import DoubtSolver from "./components/DoubtSolver";
import AdminPanel from "./components/AdminPanel";
import { request } from "./api";
import { User, Subject, LeaderboardEntry, UserProgressOverview, Achievement } from "./types";

type SidebarTab = "dashboard" | "chat" | "quizzes" | "solver" | "planner" | "notes" | "leaderboard" | "admin";

export default function App() {
  const [currentPage, setCurrentPage] = useState<"landing" | "auth" | "dashboard">("landing");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [activeTab, setActiveTab] = useState<SidebarTab>("dashboard");
  
  // Auth details
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [emailField, setEmailField] = useState("");
  const [passwordField, setPasswordField] = useState("");
  const [nameField, setNameField] = useState("");
  const [gradeLevel, setGradeLevel] = useState("10th Grade");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["Mathematics", "Computer Science"]);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Subjects lists
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgressOverview | null>(null);
  
  // General active search
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChatSubjectId, setActiveChatSubjectId] = useState<string | undefined>(undefined);

  // Interest checkbox collections
  const availableInterests = [
    "Mathematics", "Physics", "Chemistry", "Biology", 
    "Computer Science", "Artificial Intelligence", "English",
    "History", "Geography"
  ];

  const toggleInterestOption = (item: string) => {
    if (selectedInterests.includes(item)) {
      setSelectedInterests(selectedInterests.filter(i => i !== item));
    } else {
      setSelectedInterests([...selectedInterests, item]);
    }
  };

  // Automated core data hydration
  useEffect(() => {
    const isTokenSaved = localStorage.getItem("ai_tutor_token");
    if (isTokenSaved) {
      loadSessionUser();
    }
    loadGlobalSubjects();
  }, []);

  const loadSessionUser = async () => {
    try {
      const u = await request("/api/auth/me");
      setUserInfo(u);
      setCurrentPage("dashboard");
      triggerFullProgressHydration();
    } catch (err) {
      console.error("Session resumption failed", err);
      // clear invalid logs
      localStorage.removeItem("ai_tutor_token");
    }
  };

  const loadGlobalSubjects = async () => {
    try {
      const data = await request("/api/subjects");
      setSubjects(data);
    } catch (err) {
      console.error("Could not fetch core academic subjects list", err);
    }
  };

  const loadLeaderboardData = async () => {
    try {
      const data = await request("/api/leaderboard");
      setLeaderboard(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadAchievementsData = async () => {
    try {
      const data = await request("/api/achievements");
      setAchievements(data);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerFullProgressHydration = async () => {
    try {
      const pr = await request("/api/progress");
      setUserProgress(pr);
      loadLeaderboardData();
      loadAchievementsData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!emailField || !passwordField) {
      setAuthError("Please fill out all credentials fields.");
      return;
    }

    try {
      if (authMode === "login") {
        const res = await request("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: emailField, password: passwordField })
        });
        localStorage.setItem("ai_tutor_token", res.token);
        setUserInfo(res.user);
        setAuthSuccess("Logged in successfully! Redirecting...");
        setTimeout(() => {
          setCurrentPage("dashboard");
          triggerFullProgressHydration();
        }, 1000);
      } else {
        if (!nameField) {
          setAuthError("Student Name is required for registration.");
          return;
        }
        const res = await request("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: nameField,
            email: emailField,
            password: passwordField,
            grade: gradeLevel,
            interests: selectedInterests
          })
        });
        localStorage.setItem("ai_tutor_token", res.token);
        setUserInfo(res.user);
        setAuthSuccess("Registration completed! Unlocking custom path...");
        setTimeout(() => {
          setCurrentPage("dashboard");
          triggerFullProgressHydration();
        }, 1000);
      }
    } catch (err: any) {
      setAuthError(err.message || "Authentication unsuccessful.");
    }
  };

  const handleConfigureGuestDemo = () => {
    // Fill pre-configured details representing a student profile to test drive
    setEmailField("alex@student.ai");
    setPasswordField("studentpassword");
    setAuthMode("login");
    setCurrentPage("auth");
  };

  const handleUserLogout = () => {
    localStorage.removeItem("ai_tutor_token");
    setUserInfo(null);
    setUserProgress(null);
    setEmailField("");
    setPasswordField("");
    setNameField("");
    setCurrentPage("landing");
    setActiveTab("dashboard");
  };

  // Action callback updates student's global cumulative XP score
  const handleModifyXPState = (addedXP: number) => {
    if (userInfo) {
      const updatedUser = { ...userInfo, xp: userInfo.xp + addedXP };
      setUserInfo(updatedUser);
      triggerFullProgressHydration();
    }
  };

  const handleStartCourseRecommend = (subId: string) => {
    setActiveChatSubjectId(subId);
    setActiveTab("chat");
  };

  const filteredRecommendedSubjects = subjects.filter(sub => {
    const term = searchQuery.toLowerCase();
    return sub.name.toLowerCase().includes(term) || sub.description.toLowerCase().includes(term);
  });

  return (
    <div id="application-container" className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      
      {/* 1. Unauthenticated landing viewport */}
      {currentPage === "landing" && (
        <LandingPage
          onStartLearning={(guest) => {
            if (guest) {
              handleConfigureGuestDemo();
            } else {
              setAuthMode("register");
              setCurrentPage("auth");
            }
          }}
          onNavigateToAuth={(selectedAuthMode) => {
            setAuthMode(selectedAuthMode);
            setCurrentPage("auth");
          }}
        />
      )}

      {/* 2. Login & Sign-Up Auth Portal view */}
      {currentPage === "auth" && (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 relative">
          <div className="absolute top-6 left-6 flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage("landing")}
              className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
            >
              &larr; Back to Landing Page
            </button>
          </div>

          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-2xl p-8 text-left space-y-6">
            <div className="text-center">
              <div className="inline-flex p-3 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-600 mb-3">
                <GraduationCap className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {authMode === "login" ? "Welcome back to school" : "Create My Student Seat"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {authMode === "login" ? "Enter your academic credentials to proceed" : "Fill details below to build customized AI learning paths"}
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-750 font-bold flex items-center space-x-1">
                <span>⚠️ {authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="p-3 bg-green-50 border border-green-250 rounded-xl text-xs text-green-750 font-bold flex items-center space-x-1">
                <span>🎉 {authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "register" && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">Student Name</label>
                  <input
                    type="text"
                    required
                    value={nameField}
                    onChange={(e) => setNameField(e.target.value)}
                    placeholder="e.g. Alex Johnson"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">Email Address</label>
                <input
                  type="email"
                  required
                  value={emailField}
                  onChange={(e) => setEmailField(e.target.value)}
                  placeholder="name@student.ai (Demo: alex@student.ai)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">Secure Access Password</label>
                <input
                  type="password"
                  required
                  value={passwordField}
                  onChange={(e) => setPasswordField(e.target.value)}
                  placeholder="Enter Password (Demo: studentpassword)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {authMode === "register" && (
                <div className="grid grid-cols-1 gap-4 pt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 font-mono">Grade Level</label>
                    <select
                      value={gradeLevel}
                      onChange={(e) => setGradeLevel(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="9th Grade">9th Grade (Elementary School)</option>
                      <option value="10th Grade">10th Grade (Sophomore)</option>
                      <option value="11th Grade">11th Grade (Junior)</option>
                      <option value="12th Grade">12th Grade (Senior High)</option>
                      <option value="College Undergraduate">College / University</option>
                      <option value="Professional Scholar">Professional Industry</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">Topics of Interest Settings</label>
                    <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto border p-2 bg-slate-50 rounded-lg">
                      {availableInterests.map((item) => {
                        const active = selectedInterests.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleInterestOption(item)}
                            className={`px-2 py-1.5 rounded-lg text-[10px] font-bold text-left border transition-all ${
                              active
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-white text-slate-600 border-slate-250 hover:bg-slate-100"
                            }`}
                          >
                            <span>{active ? "✓ " : "+ "}</span>
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs shadow-lg transition-transform active:scale-95 flex items-center justify-center space-x-1.5 pt-3.5"
              >
                {authMode === "login" ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In and Open Workspace</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Profile & Start Tutor</span>
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-100 space-y-2">
              <button
                onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
              >
                {authMode === "login" ? "New scholar? Create an account" : "Already registered? Login to seat"}
              </button>
              
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 block font-mono">FOR INSTANT TEST RUN WITHOUT REGISTRATION:</span>
                <button
                  type="button"
                  onClick={() => {
                    // prefill demo userAlex Rivers
                    setEmailField("alex@student.ai");
                    setPasswordField("studentpassword");
                    setAuthMode("login");
                    setTimeout(() => {
                      const button = document.querySelector('form button[type="submit"]') as HTMLButtonElement | null;
                      button?.click();
                    }, 100);
                  }}
                  className="mt-1 px-4 py-2 hover:bg-indigo-50 border-2 border-indigo-100 text-indigo-700 font-bold rounded-xl text-[10px]"
                >
                  ⚡ Direct Alex Guest Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // prefill admin
                    setEmailField("admin@tutor.ai");
                    setPasswordField("adminpassword");
                    setAuthMode("login");
                    setTimeout(() => {
                      const button = document.querySelector('form button[type="submit"]') as HTMLButtonElement | null;
                      button?.click();
                    }, 100);
                  }}
                  className="mt-1 ml-2 px-4 py-2 hover:bg-rose-50 border-2 border-rose-100 text-rose-700 font-bold rounded-xl text-[10px]"
                >
                  🔑 Direct Admin Login
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Persistent Classroom Application Layout - Fully authenticated */}
      {currentPage === "dashboard" && userInfo && (
        <div className="flex flex-col h-screen w-full overflow-hidden">
          
          {/* Header Navigation (from design theme layout) */}
          <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 relative z-10">
            <div className="flex items-center space-x-3 select-none">
              <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow shadow-indigo-600/20">
                AI
              </div>
              <div>
                <span className="text-base font-extrabold tracking-tight text-slate-800">Ai <span className="text-blue-600">tutor</span></span>
                <span className="ml-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-extrabold rounded-full font-mono">V3.5</span>
              </div>
            </div>

            {/* Top Search bar */}
            <div className="flex-1 max-w-sm mx-12 hidden sm:block relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subjects (e.g. chemistry)..."
                className="w-full bg-slate-100 border-none rounded-full py-1.5 px-4 pl-10 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <div className="absolute left-3 top-2.5 text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Profile items */}
            <div className="flex items-center space-x-4">
              {/* Streak info */}
              <div className="flex items-center space-x-1.5 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full text-amber-700 select-none">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
                <span className="text-xs font-extrabold font-mono">{userInfo.streak || 1} Days Active</span>
              </div>

              {/* XP Counter */}
              <div className="flex items-center space-x-2 bg-blue-50 px-3.5 py-1 rounded-full text-blue-700 select-none border border-blue-105">
                <span className="text-xs font-extrabold font-mono">{userInfo.xp} XP</span>
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></div>
              </div>

              {/* Profile card dropdown */}
              <div className="flex items-center space-x-2.5 pl-1.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-b from-indigo-200 to-indigo-300 border-2 border-white flex items-center justify-center font-bold text-xs text-indigo-800">
                  {userInfo.name.charAt(0)}
                </div>
                <div className="text-left shrink-0 max-w-[120px]">
                  <p className="text-xs font-extrabold text-slate-800 truncate">{userInfo.name}</p>
                  <p className="text-[10px] text-slate-400 capitalize">{userInfo.grade}</p>
                </div>

                <button
                  onClick={handleUserLogout}
                  title="Sign out session"
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-indigo-650 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </nav>

          <div className="flex flex-1 overflow-hidden">
            
            {/* Sidebar Navigation (Matches Professional Polish sidebar) */}
            <aside className="w-60 bg-white border-r border-slate-200 flex flex-col p-4 space-y-2 shrink-0">
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2 mb-2 font-mono">Learning Modules</div>
              
              <button
                onClick={() => { setActiveTab("dashboard"); setActiveChatSubjectId(undefined); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "dashboard"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Scholar Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab("chat")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "chat"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <Brain className="w-4 h-4" />
                <span>AI Chat Tutor</span>
              </button>

              <button
                onClick={() => setActiveTab("quizzes")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "quizzes"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Personalized Quizzes</span>
              </button>

              <button
                onClick={() => setActiveTab("solver")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "solver"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>AI Doubt Solver</span>
              </button>

              <button
                onClick={() => setActiveTab("planner")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "planner"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Study Planner</span>
              </button>

              <button
                onClick={() => setActiveTab("notes")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "notes"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Notes & Mind-Maps</span>
              </button>

              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  activeTab === "leaderboard"
                    ? "bg-blue-50 text-blue-700 font-extrabold"
                    : "text-slate-650 hover:bg-slate-50"
                }`}
              >
                <Trophy className="w-4 h-4" />
                <span>Leaderboard Ranks</span>
              </button>

              {userInfo.role === "admin" && (
                <button
                  onClick={() => setActiveTab("admin")}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all mt-4 border border-rose-100 ${
                    activeTab === "admin"
                      ? "bg-rose-50 text-rose-700 font-extrabold border-rose-200"
                      : "text-rose-650 hover:bg-rose-50/50"
                  }`}
                >
                  <Cpu className="w-4 h-4 text-rose-500" />
                  <span>Administrative Control</span>
                </button>
              )}

              {/* Subject status tracker list widget in sidebar */}
              <div className="pt-6">
                <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2 mb-2 font-mono">Academic Levels</div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {subjects.slice(0, 4).map((sub, idx) => (
                    <div key={sub.id} className="flex items-center justify-between px-2 py-1 text-xs font-semibold">
                      <span className="text-slate-650 truncate max-w-[120px]">{sub.name}</span>
                      <span className="text-[10px] bg-green-50 text-green-700 font-bold px-1.5 py-0.5 rounded-md font-mono">
                        Lvl {idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personalized callout badge */}
              <div id="sidebar-promo" className="mt-auto p-4 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl text-white text-left select-none relative overflow-hidden shadow-md">
                <div className="absolute -right-3 -bottom-3 w-12 h-12 bg-white/10 rounded-full"></div>
                <p className="text-[10px] font-mono uppercase font-bold text-amber-200 tracking-wider">AI Coach Active</p>
                <p className="text-sm font-extrabold leading-tight mt-1 mb-2">Ready to master difficult concepts?</p>
                <button
                  onClick={() => handleStartCourseRecommend("aiml")}
                  className="w-full bg-white text-indigo-600 hover:bg-indigo-50 py-2 rounded-xl font-extrabold text-xs shadow transition-all duration-250 active:scale-95"
                >
                  Solve My Doubts
                </button>
              </div>
            </aside>

            {/* Main Interactive Window */}
            <main className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col relative z-0">
              
              {/* Render Tab Workspace */}
              {activeTab === "dashboard" && (
                <>
                  {/* Dashboard stats row matching design theme mockup specs */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 shrink-0 text-left">
                    {/* Stat 1 */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center space-x-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center text-amber-500">
                        <Flame className="w-6 h-6 fill-amber-500 animate-pulse" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500">Study Streak</p>
                        <p className="text-xl font-extrabold text-slate-800 font-mono tracking-tight">{userInfo.streak || 1} Days streak</p>
                      </div>
                    </div>

                    {/* Stat 2 */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center space-x-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 bg-blue-50 border border-blue-105 rounded-xl flex items-center justify-center text-blue-600">
                        <Clock className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500">Accumulated Hours</p>
                        <p className="text-xl font-extrabold text-slate-800 font-mono tracking-tight">
                          {userProgress ? userProgress.totalHoursSpent : 0.8} Hours
                        </p>
                      </div>
                    </div>

                    {/* Stat 3 */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center space-x-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500">Completed Quizzes</p>
                        <p className="text-xl font-extrabold text-slate-800 font-mono tracking-tight">
                          {userProgress ? userProgress.completedQuizzesCount : 0} Exams
                        </p>
                      </div>
                    </div>

                    {/* Stat 4 */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center space-x-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 bg-purple-50 border border-purple-105 rounded-xl flex items-center justify-center text-purple-600">
                        <Star className="w-6 h-6 text-purple-500 fill-purple-100" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500">Personal Scholar Ranking</p>
                        <p className="text-xl font-extrabold text-slate-800 font-mono tracking-tight">
                          #{leaderboard.find(l => l.userId === userInfo.id)?.rank || 1} Global
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Splits central contents and right sidebar lists */}
                  <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
                    
                    {/* Recommended Subjects & recent guides lists */}
                    <div className="lg:col-span-8 flex flex-col space-y-6 text-left">
                      
                      {/* Diagnostic greeting card */}
                      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm bg-gradient-to-r from-white to-blue-50/20">
                        <div>
                          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight font-sans">
                            Welcome to class, {userInfo.name}!
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            Your personal AI Tutor is ready. What milestone are we tackling for your <strong>{userInfo.grade}</strong> coursework?
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <button
                            onClick={() => setActiveTab("chat")}
                            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 active:scale-95 transition-all"
                          >
                            Discuss concepts &rarr;
                          </button>
                        </div>
                      </div>

                      {/* Course recommends Grid */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <h4 className="text-xs font-extrabold font-mono uppercase tracking-wider text-slate-400">Recommended Scholar Subjects</h4>
                          <span className="text-[10px] text-slate-500 bg-slate-250 font-bold px-2 py-0.5 rounded font-mono">
                            {filteredRecommendedSubjects.length} subjects found
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {filteredRecommendedSubjects.map((sub, sIdx) => {
                            const icons = [BookOpen, Cpu, Code, Brain];
                            const ActiveIcon = icons[sIdx % icons.length];
                            
                            return (
                              <div
                                key={sub.id}
                                className="bg-white border text-left border-slate-200 rounded-2xl p-5 hover:border-indigo-500 hover:shadow-md transition-all duration-300 relative group flex flex-col justify-between"
                              >
                                <div>
                                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs mb-3.5 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                    <ActiveIcon className="w-5 h-5" />
                                  </div>

                                  <h5 className="font-extrabold text-slate-900 text-sm">{sub.name}</h5>
                                  <p className="text-xs text-slate-500 mt-1 lines-clamp-2 leading-normal">
                                    {sub.description}
                                  </p>
                                </div>

                                <button
                                  onClick={() => handleStartCourseRecommend(sub.id)}
                                  className="mt-4 text-xs font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                                >
                                  <span>Start Lesson</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Recent Generated list */}
                      {userProgress && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          
                          {/* Recent Notes */}
                          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <span className="text-[10px] font-extrabold font-mono uppercase tracking-wider text-slate-400 block pb-1 border-b">
                              Recent Textbook Notes
                            </span>
                            {userProgress.recentNotes && userProgress.recentNotes.length > 0 ? (
                              <div className="divide-y divide-slate-100 space-y-2">
                                {userProgress.recentNotes.map((note: any) => (
                                  <div
                                    key={note.id}
                                    onClick={() => setActiveTab("notes")}
                                    className="pt-2 flex items-center justify-between cursor-pointer group shrink-0"
                                  >
                                    <div>
                                      <p className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors truncate max-w-[170px]">
                                        {note.topic}
                                      </p>
                                      <p className="text-[10px] text-slate-400 mt-0.5">{note.chapter}</p>
                                    </div>
                                    <span className="text-[9px] text-slate-400 font-mono">
                                      {new Date(note.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-8 text-center text-slate-400">
                                <span className="text-[11px] font-mono leading-relaxed block">No notes compiled yet.</span>
                                <button
                                  onClick={() => setActiveTab("notes")}
                                  className="text-[11px] font-bold text-indigo-600 mt-1"
                                >
                                  Create Chapters &rarr;
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Recent Quiz results */}
                          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                            <span className="text-[10px] font-extrabold font-mono uppercase tracking-wider text-slate-400 block pb-1 border-b">
                              Recent Testing Scores
                            </span>
                            {userProgress.recentQuizzes && userProgress.recentQuizzes.length > 0 ? (
                              <div className="divide-y divide-slate-100 space-y-2">
                                {userProgress.recentQuizzes.map((q: any) => (
                                  <div
                                    key={q.id}
                                    onClick={() => setActiveTab("quizzes")}
                                    className="pt-2 flex items-center justify-between cursor-pointer group shrink-0"
                                  >
                                    <div>
                                      <p className="text-xs font-semibold text-slate-800 group-hover:text-purple-600 transition-colors truncate max-w-[170px]">
                                        {q.topic}
                                      </p>
                                      <p className="text-[10px] text-slate-400 mt-0.5">Scored {q.score}/{q.totalQuestions}</p>
                                    </div>
                                    {/* score rating label */}
                                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                      (q.score / q.totalQuestions) >= 0.75 
                                        ? "bg-green-150 text-green-700" 
                                        : "bg-amber-100 text-amber-700"
                                    }`}>
                                      {Math.round((q.score / q.totalQuestions) * 100)}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-8 text-center text-slate-400">
                                <span className="text-[11px] font-mono leading-relaxed block">No exams taken yet.</span>
                                <button
                                  onClick={() => setActiveTab("quizzes")}
                                  className="text-[11px] font-bold text-purple-600 mt-1"
                                >
                                  Take Quiz &rarr;
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right side gamifications info: Achievements, streak calendar, badges */}
                    <div className="lg:col-span-4 space-y-6 text-left">
                      {/* Badge Milestones unlocked */}
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                        <div className="flex items-center justify-between border-b pb-1">
                          <h4 className="text-xs font-bold text-slate-900 font-sans flex items-center space-x-1">
                            <Trophy className="w-4 h-4 text-amber-500" />
                            <span>Scholar Achievement Badges</span>
                          </h4>
                          <span className="text-[9px] text-slate-400 font-mono font-bold">GAMIFIED XP</span>
                        </div>

                        <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
                          {achievements.map((ach) => (
                            <div
                              key={ach.id}
                              className={`p-3 rounded-xl border transition-all flex items-start space-x-3 ${
                                ach.unlockedAt
                                  ? "bg-slate-50 border-slate-200"
                                  : "bg-slate-50/40 border-slate-100 opacity-60"
                              }`}
                            >
                              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold ${
                                ach.unlockedAt 
                                  ? "bg-amber-100 text-amber-700 scale-100 border border-amber-200" 
                                  : "bg-slate-200 text-slate-400 scale-95"
                              }`}>
                                <Star className={`w-4 h-4 ${ach.unlockedAt ? "fill-amber-500" : ""}`} />
                              </div>

                              <div className="text-left space-y-0.5">
                                <div className="flex items-center justify-between gap-1">
                                  <p className="text-xs font-bold text-slate-800">{ach.name}</p>
                                  {ach.unlockedAt && (
                                    <span className="text-[8px] bg-green-150 text-green-700 font-mono tracking-wider px-1.5 rounded-full uppercase font-bold">Unveiled</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 leading-tight leading-normal">{ach.description}</p>
                                <p className="text-[9px] font-mono font-bold text-indigo-600">+{ach.xpAwarded} Study Points</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Continuous calendar milestone */}
                      <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-2xl p-5 text-white space-y-3">
                        <h4 className="text-xs font-bold font-sans tracking-wide">Continuous Study Streak Goal</h4>
                        <p className="text-[11px] text-indigo-200 leading-normal">
                          Maintain logging streaks by checking checklists and generating note chapters once every 24 hours. Keep fire burning!
                        </p>
                        <div className="grid grid-cols-7 gap-1 bg-black/10 p-2 rounded-xl text-center text-[10px] font-bold font-mono">
                          {["M", "T", "W", "T", "F", "S", "S"].map((d, index) => {
                            const isSelected = index < (userInfo.streak % 7 || 1);
                            return (
                              <div key={index} className="space-y-1 py-1">
                                <span className={isSelected ? "text-amber-300" : "text-indigo-400"}>{d}</span>
                                <div className={`w-5.5 h-5.5 mx-auto rounded-full flex items-center justify-center font-bold ${
                                  isSelected ? "bg-amber-400 text-slate-900 shadow" : "bg-white/10 text-white/40"
                                }`}>
                                  {isSelected ? "🔥" : "✓"}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Smart AI coaching interface workspace */}
              {activeTab === "chat" && (
                <div className="flex-1 min-h-0">
                  <SmartChat
                    subjects={subjects}
                    initialSubjectId={activeChatSubjectId}
                    userXPCallback={handleModifyXPState}
                  />
                </div>
              )}

              {/* Personalized custom testing quizzes */}
              {activeTab === "quizzes" && (
                <div className="flex-1 min-h-0">
                  <QuizGenerator
                    subjects={subjects}
                    onQuizSubmitSuccess={(score, total, xp) => {
                      handleModifyXPState(xp);
                    }}
                  />
                </div>
              )}

              {/* 24/7 Question solver homework doubtful */}
              {activeTab === "solver" && (
                <div className="flex-1 min-h-0">
                  <DoubtSolver />
                </div>
              )}

              {/* Study scheduling calendar checklists */}
              {activeTab === "planner" && (
                <div className="flex-1 min-h-0">
                  <StudyPlanner
                    onPlanCreated={(plan) => {
                      triggerFullProgressHydration();
                    }}
                    onTaskCompleted={(xp) => {
                      handleModifyXPState(xp);
                    }}
                  />
                </div>
              )}

              {/* Textbook note guides chapter flowchart makers */}
              {activeTab === "notes" && (
                <div className="flex-1 min-h-0">
                  <NotesGenerator
                    onNoteCreated={(note) => {
                      triggerFullProgressHydration();
                    }}
                  />
                </div>
              )}

              {/* Global leaderboards rank list */}
              {activeTab === "leaderboard" && (
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm text-left flex-1">
                  <div className="flex items-center space-x-3 mb-6 border-b pb-4">
                    <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center border">
                      <Trophy className="w-6 h-6 fill-amber-300" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">Global Scholar Standings Standby</h3>
                      <p className="text-xs text-slate-500 font-medium">Rankings refresh systematically based on student revision XP</p>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs bg-white text-slate-700">
                        <thead className="bg-slate-50 border-b border-slate-200 uppercase font-mono text-[9px] font-extrabold text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Academic Rank</th>
                            <th className="px-4 py-3">Scholar Name</th>
                            <th className="px-4 py-3">Class/Grade</th>
                            <th className="px-4 py-3">Study Streak</th>
                            <th className="px-4 py-3 text-right">XP Point score</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {leaderboard.map((student) => {
                            const isMe = student.userId === userInfo.id;
                            return (
                              <tr key={student.userId} className={isMe ? "bg-blue-50/50" : ""}>
                                <td className="px-4 py-4 font-mono font-bold">
                                  {student.rank === 1 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-700 font-mono text-xs font-bold border border-amber-200">🥇 1</span>
                                  ) : student.rank === 2 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-mono text-xs font-bold border border-slate-300">🥈 2</span>
                                  ) : student.rank === 3 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-mono text-xs font-bold border border-orange-200">🥉 3</span>
                                  ) : (
                                    <span className="pl-2 font-bold">{student.rank}</span>
                                  )}
                                </td>
                                <td className="px-4 py-4">
                                  <span className={`text-slate-900 font-extrabold ${isMe ? "text-indigo-650" : ""}`}>
                                    {student.name} {isMe && <span className="text-[9px] bg-indigo-100 text-indigo-700 font-mono font-bold px-1.5 py-0.5 rounded-full uppercase">YOU</span>}
                                  </span>
                                </td>
                                <td className="px-4 py-4">
                                  <span className="bg-slate-100 text-slate-650 font-bold px-2 py-0.5 rounded-lg text-[10px]">
                                    {student.grade}
                                  </span>
                                </td>
                                <td className="px-4 py-4 font-mono font-bold text-amber-600">🔥 {student.streak} days</td>
                                <td className="px-4 py-4 text-right font-mono font-extrabold text-slate-900 text-sm">{student.xp} XP</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Admin Dashboard */}
              {activeTab === "admin" && userInfo.role === 'admin' && (
                <div className="flex-1 min-h-0">
                  <AdminPanel />
                </div>
              )}

            </main>
          </div>
        </div>
      )}
    </div>
  );
}
