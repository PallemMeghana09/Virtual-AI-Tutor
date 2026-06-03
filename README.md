# Remix: Virtual AI Tutor

An intelligent, fully responsive, and gamified personal AI teacher designed to explain academic concepts, answer student questions, automatically structure study plans, generate step-by-step textbook notes with mind maps, evaluate custom quizzes, and solve complex doubts via text or image uploads.

---

## 🌟 Core Modules & Features

The Virtual AI Tutor contains a suite of professional academic tools that help students learn faster and measure their progress:

### 1. 📂 Scholar Dashboard
* **Dynamic Gamification**: Live study indicators tracking daily login streaks, cumulative XP study points, global scholar leaderboard ranks, and unlocked achievement badges.
* **Progress Analytics**: Dashboard metrics representing total hours spent, completed lessons, and average exam scores categorized by subject.
* **Recent Activity Reels**: Instant links to retrieve previously generated study materials, test results, and notes.

### 2. 💬 AI Chat Tutor
* **Custom Learning Speeds**: Select from **Beginner** (simplifies concepts with analogies), **Intermediate** (balanced logical explanations), or **Advanced** (rigorous academic theories and competitive problem formats) levels.
* **Contextual Explanations**: Uses Markdown tables, blockquotes, and formatting to separate explanations into readable paragraphs.

### 3. 📝 Personalized Quizzes
* **Structured Evaluations**: Auto-generates unique 4-question quizzes (MCQ, True/False, Fill in the Blank, Short Answer) matching selected subjects and topic difficulties.
* **AI Diagnostic Feedback**: After answering, Gemini reviews individual answers to provide qualitative scores, suggestions, and step-by-step reasoning.

### 4. 🔍 AI Doubt & Homework Solver
* **Multimodal Inputs**: Students can either write out their homework problem text or upload screenshots/diagrams (parsed via base64 data integration).
* **Step-by-Step Calculations**: Breaks down answers into numbered logical derivations alongside high-level analyses.
* **Reinforcement Learning**: Automatically drafts a companion practice question with parallel rules to ensure concept mastery.

### 5. 📅 Study Planner & Scheduler
* **Custom Schedules**: Takes a topic, exam date, daily available study hours, and weak areas/struggles to output a chronological 5-day step-by-step revision timetable.
* **Interactive Checklists**: Checking off scheduled tasks rewards students with bonus XP.

### 6. 📖 Notes & Mind-Maps Generator
* **Comprehensive Write-ups**: Creates standard textbook notes (approx. 500 words) packed with major takeaways, bullet points, and definitions.
* **ASCII Flowchart Mind-Maps**: Embeds structured visual diagrams detailing category connections using tidy text shapes.

### 7. 🔊 AI Voice Synthesizer
* **Text-To-Speech Playback**: Translates and reads generated content, lectures, or summaries out loud. This feature uses the high-quality Korean speech engine via Gemini's audio model capabilities.

### 8. 🛡️ Administrative Portal
* **Student Roster Management**: Administrators can browse the complete student roster, track registrations, monitor XP values, suspend violating accounts, or cleanly delete records.

---

## 🛠️ Technology Stack

* **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, and Motion.
* **Backend**: Node.js, Express server, and the `@google/genai` TypeScript SDK.
* **Database**: Lightweight JSON file persistence (`db.json`) maintaining users, scores, study plans, notes, and progress logs across sessions.
* **AI Core**: Powered by **Gemini-3.5-flash** with automatic high-availability fallback transitions to **Gemini-3.1-flash-lite** under congested conditions. Audio generation is offloaded to the **gemini-3.1-flash-tts-preview** engine.

---

## 🔑 Installation & Environment Variables

Create a `.env` file in the project's root folder using the structure below:

```env
# Required for making Gemini AI requests
GEMINI_API_KEY="your-gemini-api-key-here"

# The hosted URL where the applet can query self-referencing API endpoints
APP_URL="http://localhost:3000"
```

---

## 🚀 How to Run the Project

Ensure you have Node.js and npm installed, then proceed with the command lines below:

### 1. Start the Development Server
```bash
npm run dev
```

### 2. Build for Production
```bash
npm run build
```

This compiles the frontend SPA client inside the `dist/` folder and bundles the Express backend into `dist/server.cjs` using `esbuild`.

### 3. Run the Production Build
```bash
npm run start
```
