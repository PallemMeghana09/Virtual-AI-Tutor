import React, { useState } from "react";
import { BookOpen, Calendar, Loader2, Sparkles, CheckSquare, Square, Trash, Star, Circle, AlertCircle, Plus } from "lucide-react";
import { request } from "../api";
import { StudyPlan } from "../types";

interface StudyPlannerProps {
  onPlanCreated: (plan: StudyPlan) => void;
  onTaskCompleted: (addedXP: number) => void;
}

export default function StudyPlanner({ onPlanCreated, onTaskCompleted }: StudyPlannerProps) {
  const [topic, setTopic] = useState("");
  const [examDate, setExamDate] = useState("");
  const [availableHours, setAvailableHours] = useState("2");
  const [weakAreaInput, setWeakAreaInput] = useState("");
  const [weakAreas, setWeakAreas] = useState<string[]>([
    "Complex derivations",
    "Time-bound exams pressure"
  ]);

  const [loading, setLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);

  const handleAddWeakArea = () => {
    if (weakAreaInput.trim() && !weakAreas.includes(weakAreaInput.trim())) {
      setWeakAreas([...weakAreas, weakAreaInput.trim()]);
      setWeakAreaInput("");
    }
  };

  const handleRemoveWeakArea = (area: string) => {
    setWeakAreas(weakAreas.filter(w => w !== area));
  };

  const handleGenerateStudyPlan = async () => {
    if (!topic.trim() || !examDate) {
      alert("Please enter the Topic keyword and Target Exam Date first!");
      return;
    }
    setLoading(true);
    
    try {
      const plan = await request("/api/tutor/study-plan", {
        method: "POST",
        body: JSON.stringify({
          topic: topic.trim(),
          examDate,
          availableHours: Number(availableHours),
          weakAreas
        })
      });

      setActivePlan(plan);
      onPlanCreated(plan);
    } catch (err: any) {
      console.error(err);
      alert(`Could not schedule plan: ${err.message}. Please verify you are logged in.`);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: boolean) => {
    if (!activePlan) return;
    try {
      const result = await request("/api/tutor/study-plan/task", {
        method: "POST",
        body: JSON.stringify({
          planId: activePlan.id,
          taskId,
          completed: !currentStatus
        })
      });

      // Update local state
      const updatedPlan = { ...activePlan };
      const task = updatedPlan.schedule.find(t => t.id === taskId);
      if (task) {
        task.completed = !currentStatus;
        if (!currentStatus) {
          // Task completed generates +15 XP!
          onTaskCompleted(15);
        }
      }
      setActivePlan(updatedPlan);
    } catch (err: any) {
      console.error(err);
      alert("Failed to update task completion.");
    }
  };

  return (
    <div id="study-planner-workspace" className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm text-left">
      <div className="flex items-center space-x-3 mb-6 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-150">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Personal AI Study Planner</h2>
          <p className="text-xs text-slate-500 font-medium">Create tailored daily study targets based on available hours and exam deadlines</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Planner input settings pane */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-500 mb-2">Configure Parameters</h3>
          
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5 font-mono">Exam Topic</label>
            <input
              type="text"
              id="plan-topic-input"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Computer Organization, Analytical Chem"
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5 font-mono">Exam Date</label>
              <input
                type="date"
                id="plan-date-picker"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5 font-mono">Study Hours / Day</label>
              <select
                value={availableHours}
                onChange={(e) => setAvailableHours(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="1">1 Hour</option>
                <option value="2">2 Hours</option>
                <option value="3">3 Hours</option>
                <option value="4">4+ Hours (Elite)</option>
              </select>
            </div>
          </div>

          {/* Weak areas list */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5 font-mono">Academic Weak Zones</label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={weakAreaInput}
                onChange={(e) => setWeakAreaInput(e.target.value)}
                placeholder="e.g. Quadratic equations, syntax errors"
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none"
                onKeyDown={(e) => e.key === "Enter" && handleAddWeakArea()}
              />
              <button
                onClick={handleAddWeakArea}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 rounded-xl block font-bold"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {weakAreas.map((area, index) => (
                <span
                  key={index}
                  className="inline-flex items-center bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-1 rounded-lg"
                >
                  <span>{area}</span>
                  <button
                    onClick={() => handleRemoveWeakArea(area)}
                    className="ml-1.5 text-indigo-400 hover:text-indigo-800"
                  >
                    &bull;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerateStudyPlan}
            disabled={loading || !topic.trim() || !examDate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all active:scale-95 disabled:bg-slate-300"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Assembling Planner timeline...</span>
              </>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Build Intelligent Study Plan</span>
              </>
            )}
          </button>
        </div>

        {/* Tasks display lists */}
        <div className="lg:col-span-7">
          {!activePlan ? (
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30 text-blue-500" />
              <p className="text-sm font-bold">No registered schedule active.</p>
              <p className="text-xs text-slate-400 mt-1">Configure parameters on the left board to build a step-by-step chronic checklist.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header metrics card */}
              <div className="bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-2xl p-5 text-white shadow-md">
                <span className="text-[10px] font-mono uppercase bg-white/20 px-2 py-0.5 rounded font-bold tracking-wide">Plan Engaged</span>
                <h4 className="text-lg font-extrabold tracking-tight mt-2 font-sans">{activePlan.topic} Revision Roadmap</h4>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-indigo-200 font-mono text-[9px] uppercase">Exam Countdown Date</span>
                    <p className="font-extrabold mt-0.5">{new Date(activePlan.examDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-indigo-200 font-mono text-[9px] uppercase">Revision Speed</span>
                    <p className="font-extrabold mt-0.5">{activePlan.availableHours} Hours per day</p>
                  </div>
                </div>
              </div>

              {/* Steps timeline checklist */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono pl-1">DAILY MILESTONES (EXAMS CHRONOLOGY)</span>
                
                {activePlan.schedule.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTask(task.id, task.completed)}
                    className={`border rounded-2xl p-4 flex items-start gap-4 transition-all cursor-pointer ${
                      task.completed
                        ? "border-green-100 bg-green-50/40 opacity-80"
                        : "border-slate-250 bg-white hover:border-blue-400 hover:shadow-sm"
                    }`}
                  >
                    <button
                      type="button"
                      className="mt-0.5 shrink-0"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-5 h-5 text-green-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300" />
                      )}
                    </button>

                    <div className="flex-1 text-left space-y-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          task.completed ? "bg-green-100 text-green-700" : "bg-blue-50 text-blue-700"
                        }`}>
                          {task.day} • {task.subject}
                        </span>
                        
                        <span className="text-[10px] text-slate-400 font-mono font-bold">
                          ⏱ {task.durationMinutes} mins
                        </span>
                      </div>

                      <p className={`text-xs font-bold leading-relaxed ${
                        task.completed ? "line-through text-slate-400" : "text-slate-800"
                      }`}>
                        {task.task}
                      </p>

                      {task.completed && (
                        <p className="text-[10px] text-green-600 font-bold font-mono">✨ Checked! +15 study XP generated</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-650 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>Checking milestones synchronizes achievements in real-time. Power your streak!</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
