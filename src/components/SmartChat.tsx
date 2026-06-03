import React, { useState, useRef, useEffect } from "react";
import { Brain, MessageSquare, Sparkles, Send, Volume2, Mic, Play, Square, Loader2, ArrowRightLeft, BookOpen } from "lucide-react";
import { request } from "../api";
import { ChatMessage, Subject } from "../types";

interface SmartChatProps {
  subjects: Subject[];
  initialSubjectId?: string;
  userXPCallback: (addedXP: number) => void;
}

export default function SmartChat({ subjects, initialSubjectId, userXPCallback }: SmartChatProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubjectId || "cs");
  const [learningMode, setLearningMode] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "wel-1",
      sender: "ai",
      text: "Hello! I am your personalized Smart Chat Tutor. Choose any topic or type in a problem you are struggling with, and we will conquer it together step-by-step!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speakingLoading, setSpeakingLoading] = useState<string | null>(null);
  const [audioLanguage, setAudioLanguage] = useState("English");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSuccessText, setRecordingSuccessText] = useState("");
  
  const conversationEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      subject: selectedSubject
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText("");
    setLoading(true);

    try {
      // Fetch response from server-side gemini chat
      const activeSubjectName = subjects.find(s => s.id === selectedSubject)?.name || "Academic Topics";
      const payload = {
        messages: newMessages.map(m => ({ sender: m.sender, text: m.text })),
        subject: activeSubjectName,
        mode: learningMode
      };

      const response = await request("/api/tutor/chat", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      const aiMessage: ChatMessage = {
        id: "msg-" + Math.random().toString(36).substr(2, 9),
        sender: "ai",
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMessage]);
      userXPCallback(10); // user earns 10 XP for chats
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: "err-msg",
          sender: "ai",
          text: `⚠️ Apologies! I encountered an error answering that: ${err.message}. Please check your connection or try again.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const speakText = async (messageId: string, text: string) => {
    if (speakingId === messageId) {
      // Toggle play/pause
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setSpeakingId(null);
      return;
    }

    setSpeakingLoading(messageId);
    try {
      const result = await request("/api/tutor/voice", {
        method: "POST",
        body: JSON.stringify({ text, language: audioLanguage })
      });

      if (result.audio) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audioSrc = `data:audio/mp3;base64,${result.audio}`;
        const audio = new Audio(audioSrc);
        audioRef.current = audio;
        
        audio.onended = () => {
          setSpeakingId(null);
        };
        
        audio.play();
        setSpeakingId(messageId);
      }
    } catch (err: any) {
      console.error("Audio generation failed", err);
      alert("TTS audio generation failed. Please consult network constraints.");
    } finally {
      setSpeakingLoading(null);
    }
  };

  // Simulated Voice Input
  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      // Simulate speech-to-text
      const voicePrompts = [
        "Explain backpropagation using simple calculus.",
        "Solve the derivative of x^2 * sin(x) step-by-step.",
        "What is the function of the ribosome in cell biology?",
        "Explain machine learning vs artificial intelligence simply."
      ];
      const randomPrompt = voicePrompts[Math.floor(Math.random() * voicePrompts.length)];
      setInputText(randomPrompt);
      setRecordingSuccessText(`Simulated: "${randomPrompt}"`);
      setTimeout(() => setRecordingSuccessText(""), 4000);
    } else {
      setIsRecording(true);
    }
  };

  const handleSimplifyMessage = (originalText: string) => {
    const prompt = `Simplify and re-explain this textbook point into extremely simple elementary words with a nice, short analogy:\n"${originalText}"`;
    handleSendMessage(prompt);
  };

  return (
    <div id="smart-chat-workspace" className="flex flex-col h-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Subject and Level Configuration Bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Smart AI Classroom Coach</h3>
            <p className="text-xs text-slate-500">Pick subject and learning style level</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Active Subject Selection */}
          <select
            id="chat-subject-select"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          {/* Difficulty / Learning Mode Picker */}
          <div className="flex bg-slate-200 p-1 rounded-xl">
            {(["Beginner", "Intermediate", "Advanced"] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setLearningMode(mode)}
                className={`px-3 py-1 text-xs rounded-lg font-bold transition-all ${
                  learningMode === mode
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* TTS Speech Language Indicator */}
          <select
            value={audioLanguage}
            onChange={(e) => setAudioLanguage(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none"
          >
            <option value="English">🇬🇧 English</option>
            <option value="Hindi">🇮🇳 Hindi Voice</option>
            <option value="Tamil">🇮🇳 Tamil Voice</option>
            <option value="Telugu">🇮🇳 Telugu Voice</option>
            <option value="Spanish">🇪🇸 Spanish</option>
          </select>
        </div>
      </div>

      {/* Messages Layout viewport */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((m) => {
          const isAI = m.sender === "ai";
          return (
            <div
              key={m.id}
              className={`flex items-start space-x-3 ${!isAI ? "flex-row-reverse space-x-reverse" : ""}`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm select-none ${
                  isAI
                    ? "bg-blue-100 text-blue-700 border border-blue-200"
                    : "bg-indigo-600 text-white shadow-sm"
                }`}
              >
                {isAI ? "AI" : "ME"}
              </div>

              {/* Message Capsule */}
              <div
                className={`relative rounded-2xl p-4 max-w-[80%] shadow-sm text-left ${
                  isAI
                    ? "bg-slate-50 border border-slate-100 text-slate-800"
                    : "bg-blue-600 text-white"
                }`}
              >
                {isAI && (
                  <div className="flex items-center justify-between space-x-4 mb-2 border-b border-slate-200/60 pb-1.5">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide flex items-center space-x-1">
                      <Sparkles className="w-3 h-3 text-indigo-500 fill-indigo-500" />
                      <span>{learningMode} Tutor Response</span>
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <button
                        title="Speech output (TTS)"
                        onClick={() => speakText(m.id, m.text)}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-250 transition-colors"
                      >
                        {speakingLoading === m.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                        ) : speakingId === m.id ? (
                          <div className="flex items-center space-x-0.5">
                            <span className="w-1 h-3 bg-red-400 rounded-full animate-pulse"></span>
                            <span className="w-1 h-2 bg-red-400 rounded-full animate-pulse delay-75"></span>
                            <span className="w-1 h-3.5 bg-red-400 rounded-full animate-pulse delay-150"></span>
                          </div>
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                      
                      <button
                        title="Translate / Simplify explanations"
                        onClick={() => handleSimplifyMessage(m.text)}
                        className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-slate-250 transition-colors text-[10px] font-bold flex items-center space-x-0.5 border border-slate-200"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>Simplify</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Body Text */}
                <p className="text-sm leading-relaxed whitespace-pre-wrap font-sans break-words prose max-w-none">
                  {m.text}
                </p>

                <p className={`text-[9px] mt-2 block text-right font-semibold select-none ${
                  isAI ? "text-slate-400" : "text-white/60"
                }`}>
                  {m.timestamp}
                </p>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 animate-pulse font-bold text-sm border">
              AI
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-sm max-w-[70%] text-left">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                <span className="text-xs font-semibold text-slate-500 font-mono">Tutor is analyzing curriculum...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={conversationEndRef} />
      </div>

      {/* recording success prompt bar */}
      {recordingSuccessText && (
        <div className="bg-indigo-50 border-t border-indigo-100 py-2 px-6 text-xs text-indigo-700 font-medium text-left">
          {recordingSuccessText}
        </div>
      )}

      {/* Input Message Workspace */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          {/* simulated speech microphone */}
          <button
            type="button"
            title="AI Voice Tutor - Speak your question"
            onClick={toggleRecording}
            className={`p-3.5 rounded-xl transition-all flex-shrink-0 relative ${
              isRecording 
                ? "bg-red-500 text-white animate-pulse" 
                : "bg-white text-slate-500 hover:text-slate-800 border border-slate-200 shadow-sm"
            }`}
          >
            <Mic className="w-5 h-5" />
            {isRecording && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
          </button>

          <input
            type="text"
            id="chat-input-field"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isRecording ? "Listening... Speak your academic question..." : "Ask your AI tutor anything..."}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
            disabled={loading}
          />

          <button
            type="submit"
            id="chat-submit-btn"
            disabled={loading || !inputText.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3.5 rounded-xl font-bold font-sans tracking-wide transition-all active:scale-95 disabled:bg-slate-300 disabled:scale-100 shadow-md flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <div className="flex justify-between items-center mt-2 px-1">
          <p className="text-[10px] text-slate-400 font-mono">
            💡 Select beginner layout if you want step-by-step graphical analogies.
          </p>
          <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-semibold font-mono">
            <span>Voice Speech mode: Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
