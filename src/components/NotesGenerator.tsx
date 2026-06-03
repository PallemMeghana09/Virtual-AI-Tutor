import React, { useState } from "react";
import { Cpu, Loader2, Sparkles, Copy, Download, Link, Layers, FileText, Check } from "lucide-react";
import { request } from "../api";
import { GeneratedNote } from "../types";

interface NotesGeneratorProps {
  onNoteCreated: (note: GeneratedNote) => void;
}

export default function NotesGenerator({ onNoteCreated }: NotesGeneratorProps) {
  const [topic, setTopic] = useState("");
  const [chapter, setChapter] = useState("");
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<GeneratedNote | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerateNotes = async () => {
    if (!topic.trim() || !chapter.trim()) {
      alert("Please specify both the Topic keyword and Chapter Title first!");
      return;
    }
    setLoading(true);
    setCopied(false);
    
    try {
      const response = await request("/api/tutor/notes", {
        method: "POST",
        body: JSON.stringify({
          topic: topic.trim(),
          chapter: chapter.trim()
        })
      });
      setNote(response);
      onNoteCreated(response);
    } catch (err: any) {
      console.error(err);
      alert(`Could not compile notes: ${err.message}. Please verify you are logged in.`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!note) return;
    const notesText = `
CHAPTER: ${note.chapter}
TOPIC: ${note.topic}
DATE: ${new Date(note.date).toLocaleDateString()}

--- DETAILED NOTES ---
${note.content}

--- KEY POINTS ---
${note.keyPoints.map((kp, idx) => `${idx + 1}. ${kp}`).join("\n")}

--- CORE FORMULAS / AXIO POSTULATES ---
${note.formulas.map((form, idx) => `- [${idx + 1}] ${form}`).join("\n")}

--- CORE STRUCTURAL DEFINITIONS ---
${note.definitions.map(d => `${d.term}: ${d.definition}`).join("\n")}

--- CONCEPTUAL MIND MAP SCHEMATIC ---
${note.mindMap}
    `;

    navigator.clipboard.writeText(notesText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    if (!note) return;
    const documentBody = `
=========================================
      ACADEMIC REVISION COCHING STUDY FILE
=========================================
Chapter Name:   ${note.chapter}
Topic Subject:  ${note.topic}
Compiled Date:  ${new Date(note.date).toLocaleDateString()}
AI Source:      Virtual AI Tutor Engine

-----------------------------------------
1. DETAILED EXPLANATION GUIDELINE
-----------------------------------------
${note.content}

-----------------------------------------
2. HIGH PRIORITY REVISION KEY POINTS
-----------------------------------------
${note.keyPoints.map((kp, idx) => `[${idx + 1}] ${kp}`).join("\n")}

-----------------------------------------
3. FORMULAS & STRUCTURAL POSTULATES
-----------------------------------------
${note.formulas.map((form, idx) => `• F(${idx + 1}): ${form}`).join("\n")}

-----------------------------------------
4. DEFINITIONS GLOSSARY
-----------------------------------------
${note.definitions.map(d => `• "${d.term}" - ${d.definition}`).join("\n")}

-----------------------------------------
5. VISUAL GRAPHICAL FLOWCHART (MIND MAP)
-----------------------------------------
${note.mindMap}

=========================================
Generated via Virtual AI Tutor. Keep learning!
    `;

    const blob = new Blob([documentBody], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${note.topic.replace(/\s+/g, "_")}_StudyNotes.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="notes-generator-workspace" className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm text-left">
      <div className="flex items-center space-x-3 mb-6 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-150 animate-pulse">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Personalized Textbook Notes Builder</h2>
          <p className="text-xs text-slate-500 font-medium">Generate detailed guidelines, key formulas charts, and ASCII diagrams on any chapter</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Input Parameters panel */}
        <div className="lg:col-span-4 bg-slate-50 p-5 rounded-2xl border border-slate-150 space-y-4">
          <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-500 mb-2">Configure Notes</h3>
          
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5 font-mono">Chapter Title</label>
            <input
              type="text"
              id="chapter-input-name"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="e.g. Chapter 4: Genetics"
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5 font-mono">Topic Name / Paragraph keyword</label>
            <input
              type="text"
              id="topic-input-keyword"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. DNA Replication Mechanisms"
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <button
            onClick={handleGenerateNotes}
            disabled={loading || !topic.trim() || !chapter.trim()}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition-all active:scale-95 disabled:bg-slate-300 disabled:scale-100 shadow shadow-emerald-600/10"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating handbook...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-current" />
                <span>Build Handbook Chapter</span>
              </>
            )}
          </button>
        </div>

        {/* Note Output displays Panel */}
        <div className="lg:col-span-8">
          {!note ? (
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-500" />
              <p className="text-sm font-bold">No textbook note generated yet.</p>
              <p className="text-xs text-slate-400 mt-1">Configure your parameters on the left pane and see the AI build a formatted guide.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Document actions controls */}
              <div className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Note Ready</span>
                  <h4 className="text-slate-800 font-bold text-xs mt-1">{note.chapter} &bull; {note.topic}</h4>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyToClipboard}
                    className="p-2 bg-white text-slate-700 hover:text-indigo-600 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-600" />
                        <span className="text-green-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleDownloadFile}
                    className="p-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download TXT</span>
                  </button>
                </div>
              </div>

              {/* Renders Note Details */}
              <div className="space-y-6">
                {/* 1. Extended handbook draft */}
                <div className="bg-slate-50 border rounded-2xl p-6 text-left">
                  <h4 className="text-xs font-extrabold font-mono uppercase tracking-wider text-emerald-700 mb-3 block border-b pb-1">
                    1. Chapter Content Guide
                  </h4>
                  <div className="prose prose-slate text-xs leading-relaxed text-slate-700 font-sans whitespace-pre-line max-w-none">
                    {note.content}
                  </div>
                </div>

                {/* Grid stats formulas / definitions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Summary key points */}
                  <div className="border border-slate-200 rounded-2xl p-5 bg-white text-left">
                    <h5 className="text-[10px] font-extrabold font-mono uppercase tracking-wider text-slate-400 mb-3">
                      2. Revision Key Summary Highlights
                    </h5>
                    <ul className="space-y-3">
                      {note.keyPoints.map((kp, idx) => (
                        <li key={idx} className="flex items-start space-x-2.5 text-xs text-slate-700">
                          <span className="w-5 h-5 rounded bg-emerald-50 text-emerald-700 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="leading-tight font-medium">{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Core Equations formulas */}
                  <div className="border border-slate-200 rounded-2xl p-5 bg-white text-left">
                    <h5 className="text-[10px] font-extrabold font-mono uppercase tracking-wider text-slate-400 mb-3">
                      3. Critical Formulas & Core Postulates
                    </h5>
                    <ul className="space-y-3">
                      {note.formulas.map((form, idx) => (
                        <li key={idx} className="p-2 bg-indigo-50/65 border border-indigo-100 rounded-lg text-xs font-mono font-bold text-slate-800">
                          {form}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Definitions Cards table */}
                <div className="border border-slate-200 rounded-2xl p-5 bg-white text-left">
                  <h5 className="text-[10px] font-extrabold font-mono uppercase tracking-wider text-slate-400 mb-3">
                    4. Chapter Definitions Lookup Glossary
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {note.definitions.map((def, dId) => (
                      <div key={dId} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <span className="text-xs font-bold text-slate-900">{def.term}</span>
                        <p className="text-xs text-slate-600 leading-normal">{def.definition}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ASCII schema Flowchart */}
                <div className="border border-slate-200 rounded-2xl p-5 bg-slate-950 text-white font-mono text-[11px] text-left">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-emerald-400 mb-3 block">
                    5. Conceptual Connected Minds-Map (ASCII Schematic Flowchart)
                  </span>
                  <pre className="p-3 bg-black/45 rounded-lg overflow-x-auto select-all leading-tight whitespace-pre text-emerald-100">
                    {note.mindMap}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
