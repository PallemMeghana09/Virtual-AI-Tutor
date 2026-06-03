import React, { useState, useRef } from "react";
import { HelpCircle, Loader2, Sparkles, AlertCircle, RefreshCw, Upload, Image as ImageIcon, Eye } from "lucide-react";
import { request } from "../api";

interface DoubtAnswer {
  analysis: string;
  solutionSteps: string[];
  similarQuestion: {
    formulation: string;
    steps: string[];
  };
}

export default function DoubtSolver() {
  const [questionText, setQuestionText] = useState("");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<DoubtAnswer | null>(null);
  const [seeCompanionAnswer, setSeeCompanionAnswer] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default simulated academic sample screenshots for testing
  const sampleScreenshots = [
    {
      name: "Calculus Formula Diagram",
      url: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400",
      text: "Evaluate the integral of (3x^2 + 5x - 2) dx from x=1 to x=3."
    },
    {
      name: "Organic Chemistry Structures",
      url: "https://images.unsplash.com/photo-1617155093730-a8bf47be792d?auto=format&fit=crop&q=80&w=400",
      text: "Show the mechanism for the hydration of propene with acid catalyst."
    },
    {
      name: "Python Binary Search Debugging",
      url: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=400",
      text: "Analyse why this binary search loop fails to terminate: mid = (low + high) // 2"
    }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectSampleScreenshot = (imgUrl: string, topicText: string) => {
    setUploadedImage(imgUrl);
    setQuestionText(topicText);
  };

  const handleSolveDoubt = async () => {
    if (!questionText.trim() && !uploadedImage) {
      alert("Please enter a question prompt or select an image sheet first!");
      return;
    }
    setLoading(true);
    setSolution(null);
    setSeeCompanionAnswer(false);

    try {
      // Send text + image base64 if it has it
      const payload = {
        questionText: questionText.trim(),
        imageData: uploadedImage && uploadedImage.startsWith("data:") ? uploadedImage : undefined
      };

      const result = await request("/api/tutor/doubt-solver", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setSolution(result);
    } catch (err: any) {
      console.error(err);
      alert(`Solving failed: ${err.message}. Please verify you are logged in.`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setQuestionText("");
    setUploadedImage(null);
    setSolution(null);
    setSeeCompanionAnswer(false);
  };

  return (
    <div id="doubt-solver-workspace" className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm text-left">
      <div className="flex items-center space-x-3 mb-6 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center border border-amber-150">
          <HelpCircle className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">24/7 AI Homework Doubt Solver</h2>
          <p className="text-xs text-slate-500 font-medium">Solve complex textbooks equations, program syntax, or upload diagrams</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Homework input panels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <label className="block text-xs font-bold text-slate-500 uppercase font-mono tracking-wider">
              Paste homework text, code, or math formula
            </label>
            <textarea
              id="doubt-text-input"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Paste the problem statement here..."
              className="w-full min-h-[140px] bg-white border border-slate-200 rounded-xl p-3.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
            ></textarea>
          </div>

          {/* Screenshot visualizer */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <label className="block text-xs font-bold text-slate-500 uppercase font-mono tracking-wider">
              Attach Diagram Image
            </label>

            {uploadedImage ? (
              <div className="relative rounded-xl overflow-hidden border bg-white group">
                <img
                  src={uploadedImage}
                  alt="Homework Screenshot"
                  className="w-full max-h-48 object-contain backdrop-blur p-2"
                />
                <button
                  onClick={() => setUploadedImage(null)}
                  className="absolute top-2 right-2 bg-red-650 hover:bg-red-700 text-white text-[10px] font-bold px-2 py-1 rounded-md transition-colors"
                >
                  Clear Screen
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-36 border-2 border-dashed border-slate-350 rounded-xl bg-white hover:bg-slate-100 flex flex-col items-center justify-center text-slate-400 group transition-colors"
              >
                <Upload className="w-8 h-8 text-slate-300 group-hover:text-amber-500 transition-colors" />
                <span className="text-xs font-bold mt-2 text-slate-650">Upload Problem Sheet</span>
                <span className="text-[10px] text-slate-400 mt-1">Accepts PNG, JPG, JPEG</span>
              </button>
            )}

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Simulated preset buttons */}
            <div className="pt-2 border-t border-slate-200/60">
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-2">Preset Study Screenshots</span>
              <div className="grid grid-cols-1 gap-2">
                {sampleScreenshots.map((samp, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => selectSampleScreenshot(samp.url, samp.text)}
                    className="p-2 bg-white border border-slate-150 text-left hover:border-amber-400 rounded-xl text-[10px] font-semibold text-slate-700 flex items-center space-x-2 transition-all active:scale-95 shrink-0"
                  >
                    <ImageIcon className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{samp.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            {solution && (
              <button
                onClick={handleReset}
                className="px-4 py-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all text-xs font-bold text-slate-700 flex items-center space-x-1"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            )}
            <button
              onClick={handleSolveDoubt}
              disabled={loading || (!questionText.trim() && !uploadedImage)}
              className="flex-1 bg-amber-500 hover:bg-amber-600 font-bold text-white py-3.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 shadow-md hover:shadow-lg disabled:bg-slate-300"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI Solving Homework...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-current" />
                  <span>Explain and Solve Doubt</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Master Solution steps Display panel */}
        <div className="lg:col-span-7">
          {!solution ? (
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
              <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-3 opacity-30 text-amber-500" />
              <p className="text-sm font-bold">Waiting for your academic questions.</p>
              <p className="text-xs text-slate-400 mt-1">Upload an image or paste equations text code. The AI tutor will provide step-by-step logic derivations.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Comprehensive Diagnostic */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left space-y-2">
                <span className="text-[10px] font-extrabold font-mono uppercase tracking-wider text-amber-700 block border-b pb-1 mb-2">
                  Doubt Diagnostic Analysis
                </span>
                <p className="text-xs leading-relaxed text-slate-700 font-sans">
                  {solution.analysis}
                </p>
              </div>

              {/* Step derivation blocks */}
              <div className="space-y-4">
                <h4 className="font-extrabold text-xs text-slate-500 uppercase font-mono tracking-wider pl-1">Step-by-Step Solver Process</h4>
                {solution.solutionSteps.map((step, idx) => (
                  <div key={idx} className="bg-white border rounded-xl p-4 shadow-sm text-left flex gap-3">
                    <span className="w-6 h-6 rounded-lg bg-amber-50 border text-amber-700 font-bold font-mono text-center leading-6 shrink-0 text-xs mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                      {step}
                    </p>
                  </div>
                ))}
              </div>

              {/* Similarity Practice module */}
              <div className="border-2 border-dashed border-indigo-200 rounded-2xl p-5 bg-indigo-50/40 text-left">
                <div className="flex items-center space-x-2 mb-3 border-b border-indigo-100 pb-2">
                  <Sparkles className="w-5 h-5 text-indigo-600 fill-indigo-100" />
                  <span className="text-xs font-extrabold uppercase font-mono tracking-wider text-indigo-700">
                    AI-Formulated Parallel Practice Question
                  </span>
                </div>
                <p className="text-xs text-slate-800 font-medium leading-relaxed leading-normal bg-white p-3 border rounded-xl shadow-sm mb-4">
                  {solution.similarQuestion.formulation}
                </p>

                {seeCompanionAnswer ? (
                  <div className="space-y-2 bg-white/70 border rounded-xl p-4">
                    <span className="text-[10px] text-purple-650 font-bold uppercase font-mono block">Practice Solver steps</span>
                    {solution.similarQuestion.steps.map((st, sId) => (
                      <p key={sId} className="text-xs text-slate-700 leading-normal pl-1 border-l-2 border-indigo-400">
                        &bull; {st}
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className="text-center">
                    <button
                      onClick={() => setSeeCompanionAnswer(true)}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg transition-all shadow-md active:scale-95 inline-flex items-center space-x-2"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Check Reinforcement Answer Key</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
