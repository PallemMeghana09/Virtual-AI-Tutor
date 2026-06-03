import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client with standard telemetry headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to call generateContent with retry and automatic model fallback to handle 503 errors under high congestion
async function generateContentWithRetry(params: { model?: string, contents: any, config?: any }, retries = 2, delay = 1000) {
  let modelParam = params.model || "gemini-3.5-flash";
  let attempt = 0;
  
  while (attempt <= retries) {
    try {
      const currentParams = { ...params, model: modelParam };
      return await ai.models.generateContent(currentParams);
    } catch (err: any) {
      attempt++;
      const errMsg = err.message || "";
      
      const isCongested = errMsg.includes("503") || 
                          errMsg.toLowerCase().includes("unavailable") || 
                          errMsg.toLowerCase().includes("high demand") || 
                          errMsg.toLowerCase().includes("overload") ||
                          errMsg.toLowerCase().includes("rate limit") ||
                          errMsg.toLowerCase().includes("resource exhausted") ||
                          err.status === 503 ||
                          err.status === 429;
      
      if (isCongested) {
        // Under high congestion / 503, immediately switch primary gemini-3.5-flash calls to gemini-3.1-flash-lite
        // to minimize latency of retry cycles and avoid browser/gateway HTTP connection timeouts
        if (modelParam === "gemini-3.5-flash") {
          console.log(`[Gemini Sync] Selected model ${modelParam} busy. Swapping to high-availability helper model...`);
          modelParam = "gemini-3.1-flash-lite";
          attempt = 0; // reset retry/backoff count for the newly chosen fallback model
          continue;
        }
        
        // If we are already on the fallback model, perform exponential backoff
        if (attempt <= retries) {
          const waitTime = delay * Math.pow(2, attempt - 1);
          console.log(`[Gemini Sync] Retrying request in ${waitTime}ms...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        } else {
          console.error(`[Gemini Sync Error] Request finished:`, err);
          throw err;
        }
      } else {
        console.error(`[Gemini Direct Error] Request finished:`, err);
        throw err;
      }
    }
  }
}

// Ensure the multi-turn chat history follows strict conversational constraints (starts with user, alternates roles, and collapses consecutive messages from the same role)
function alignChatHistory(messages: { role: string; parts: { text: string }[] }[]) {
  // 1. Ensure the conversation starts with a 'user' message as required by Gemini API
  const firstUserIndex = messages.findIndex(m => m.role === "user");
  if (firstUserIndex === -1) {
    return [];
  }
  let filtered = messages.slice(firstUserIndex);

  // 2. Consolidate consecutive messages with the same role
  const aligned: { role: string; parts: { text: string }[] }[] = [];
  for (const msg of filtered) {
    if (aligned.length === 0) {
      aligned.push(msg);
    } else {
      const last = aligned[aligned.length - 1];
      if (last.role === msg.role) {
        // Concatenate messages from the same sender to ensure strict alternation of user/model turns
        const combinedText = last.parts.map(p => p.text).join("\n") + "\n" + msg.parts.map(p => p.text).join("\n");
        last.parts = [{ text: combinedText }];
      } else {
        aligned.push(msg);
      }
    }
  }
  return aligned;
}

// JSON Database file path
const DB_PATH = path.join(process.cwd(), "db.json");

// Helper to initialize and read DB
function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initialDB = {
      users: [
        {
          id: "admin-user-id",
          name: "Admin Tutor",
          email: "admin@tutor.ai",
          password: "adminpassword",
          grade: "12th Grade",
          interests: ["Artificial Intelligence", "Machine Learning", "Mathematics"],
          xp: 1540,
          streak: 12,
          role: "admin",
          createdAt: new Date().toISOString(),
        },
        {
          id: "std-1",
          name: "Alex Johnson",
          email: "alex@student.ai",
          password: "studentpassword",
          grade: "10th Grade",
          interests: ["Physics", "Computer Science"],
          xp: 850,
          streak: 5,
          role: "student",
          createdAt: new Date().toISOString(),
        },
        {
          id: "std-2",
          name: "Sophia Chen",
          email: "sophia@student.ai",
          password: "studentpassword",
          grade: "11th Grade",
          interests: ["Biology", "Chemistry"],
          xp: 1200,
          streak: 14,
          role: "student",
          createdAt: new Date().toISOString(),
        }
      ],
      subjects: [
        { id: "math", name: "Mathematics", description: "Algebra, Calculus, Geometry, and logic", icon: "Calculator", category: "Science" },
        { id: "phys", name: "Physics", description: "Mechanics, Thermodynamics, and Quantum Physics", icon: "Atom", category: "Science" },
        { id: "chem", name: "Chemistry", description: "Atomic structure, Reactions, and Organic chemistry", icon: "FlaskConical", category: "Science" },
        { id: "bio", name: "Biology", description: "Genetics, Ecology, Physiology, and Evolution", icon: "Dna", category: "Science" },
        { id: "cs", name: "Computer Science", description: "Data structures, Algorithms, and System design", icon: "Cpu", category: "Tech" },
        { id: "aiml", name: "Artificial Intelligence", description: "Neural Networks, Deep Learning, and NLP", icon: "Brain", category: "Tech" },
        { id: "eng", name: "English", description: "Literature, Grammar, Vocabulary, and Writing", icon: "BookOpen", category: "Humanities" },
        { id: "hist", name: "History", description: "World civilizations, Modern history, and Landmarks", icon: "Compass", category: "Humanities" },
        { id: "geo", name: "Geography", description: "Earth maps, Climates, Oceans, and Ecosystems", icon: "Globe", category: "Humanities" }
      ],
      quizzes: [],
      quizResults: [],
      notes: [],
      studyPlans: [],
      progress: [],
      achievements: [
        { id: "ach-1", name: "First Steps", description: "Complete your first AI lesson or chat session", badgeCode: "Compass", xpAwarded: 50 },
        { id: "ach-2", name: "Quiz Master", description: "Get a perfect score on any personalized quiz", badgeCode: "Award", xpAwarded: 100 },
        { id: "ach-3", name: "Code Ninja", description: "Ask the AI Coding Tutor to explain or debug complex code", badgeCode: "Code", xpAwarded: 80 },
        { id: "ach-4", name: "Streak Starter", description: "Maintain a study streak of 3 consecutive days", badgeCode: "Flame", xpAwarded: 120 },
        { id: "ach-5", name: "Polymath", description: "Complete quizzes in 3 or more different academic subjects", badgeCode: "GraduationCap", xpAwarded: 150 }
      ],
      leaderboard: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDB, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDB(data: any) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Authentication middleware simulation using auth headers
function getAuthenticatedUser(req: express.Request) {
  const token = req.headers.authorization;
  if (!token) return null;
  const db = readDB();
  // We'll simulate a simple user ID token pattern
  const userId = token.replace("Bearer ", "").trim();
  const user = db.users.find((u: any) => u.id === userId);
  if (user && !user.suspended) {
    return user;
  }
  return null;
}

// Ensure database helper triggers at least once for setup
readDB();

// API Endpoints

// 1. Auth APIs
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, grade, interests } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "Missing required fields (name, email, password)" });
    return;
  }

  const db = readDB();
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    res.status(400).json({ error: "User with this email already exists" });
    return;
  }

  const newUser = {
    id: "user-" + Math.random().toString(36).substr(2, 9),
    name,
    email,
    password, // Store transparently for simple academic applet
    grade: grade || "10th Grade",
    interests: interests || [],
    xp: 100, // Initial registration welcome XP
    streak: 1,
    lastActiveDate: new Date().toISOString().split("T")[0],
    role: "student",
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDB(db);

  res.json({ message: "Registration successful!", token: newUser.id, user: newUser });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Please provide email and password" });
    return;
  }

  const db = readDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.suspended) {
    res.status(403).json({ error: "Your account is temporarily suspended. Please contact admin." });
    return;
  }

  // Update streak status
  const today = new Date().toISOString().split("T")[0];
  const lastActive = user.lastActiveDate;

  if (lastActive) {
    const lastActiveDate = new Date(lastActive);
    const todayDate = new Date(today);
    const diffTime = Math.abs(todayDate.getTime() - lastActiveDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      user.streak += 1;
    } else if (diffDays > 1) {
      user.streak = 1; // broken streak reset
    }
  } else {
    user.streak = 1;
  }
  user.lastActiveDate = today;
  writeDB(db);

  res.json({ message: "Login successful!", token: user.id, user });
});

app.get("/api/auth/me", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Unauthorized session" });
    return;
  }
  res.json(user);
});

app.post("/api/auth/update", (req, res) => {
  const authUser = getAuthenticatedUser(req);
  if (!authUser) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { grade, interests } = req.body;
  const db = readDB();
  const user = db.users.find((u: any) => u.id === authUser.id);
  if (user) {
    if (grade) user.grade = grade;
    if (interests) user.interests = interests;
    writeDB(db);
    res.json({ message: "Profile updated successfully!", user });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// 2. Subjects, Achievements & Leaderboard
app.get("/api/subjects", (req, res) => {
  const db = readDB();
  res.json(db.subjects);
});

app.get("/api/leaderboard", (req, res) => {
  const db = readDB();
  // Rank users based on XP
  const sorted = [...db.users]
    .sort((a, b) => b.xp - a.xp)
    .map((u, i) => ({
      userId: u.id,
      name: u.name,
      grade: u.grade,
      xp: u.xp,
      streak: u.streak,
      rank: i + 1,
    }));
  res.json(sorted);
});

app.get("/api/achievements", (req, res) => {
  const authUser = getAuthenticatedUser(req);
  if (!authUser) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const db = readDB();
  
  // Custom check for achievement unlocks for this user
  // Let's dynamically evaluate or read user's custom quiz count & history from JSON store
  const userResults = db.quizResults.filter((r: any) => r.userId === authUser.id);
  const userNotes = db.notes.filter((n: any) => n.userId === authUser.id);
  
  const updatedAchievements = db.achievements.map((ach: any) => {
    let unlocked = false;
    let unlockedAt = undefined;

    if (ach.id === "ach-1") {
      // First session or note created
      unlocked = userNotes.length > 0 || userResults.length > 0 || authUser.xp > 100;
    } else if (ach.id === "ach-2") {
      // Perfect score on quiz
      unlocked = userResults.some((r: any) => r.score === r.totalQuestions);
    } else if (ach.id === "ach-3") {
      // Code ninja asks for cs help (we'll count CS quiz or cs/aiml progress)
      unlocked = userResults.some((r: any) => r.topic.toLowerCase().includes("code") || r.topic.toLowerCase().includes("program") || r.topic.toLowerCase().includes("computer"));
    } else if (ach.id === "ach-4") {
      // Study streak >= 3
      unlocked = authUser.streak >= 3;
    } else if (ach.id === "ach-5") {
      // Quizzes in 3 different academic topics
      const distinctTopics = new Set(userResults.map((r: any) => r.topic.toLowerCase()));
      unlocked = distinctTopics.size >= 3;
    }

    if (unlocked) {
      unlockedAt = new Date().toISOString().split("T")[0];
    }

    return { ...ach, unlocked, unlockedAt };
  });

  res.json(updatedAchievements);
});

// 3. AI Smart Chat Tutor
app.post("/api/tutor/chat", async (req, res) => {
  const user = getAuthenticatedUser(req);
  const { messages, subject, mode } = req.body; // mode: Beginner, Intermediate, Advanced
  
  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Missing messages stream" });
    return;
  }

  const latestMessage = messages[messages.length - 1]?.text;
  if (!latestMessage) {
    res.status(400).json({ error: "Empty message" });
    return;
  }

  // Construct standard tutor instruction
  const levelPrompt = mode === "Beginner" 
    ? "Provide VERY simple explanations, use illustrative examples, break concepts down step-by-step, use real-world analogies, and keep language friendly and accessible."
    : mode === "Advanced"
    ? "Provide deep explanations, rigorous theoretical formulas, competitive problem-solving patterns, advanced computer or STEM nomenclature, and academic detail."
    : "Provide detailed concepts, practical application examples, moderate logical flows, and clear professional explanations.";

  const subjectPrompt = subject ? `The student is seeking help in the subject of: ${subject}. Format headings and key equations beautifully.` : "";

  const systemInstruction = `You are a helpful, brilliant, and highly supportive Virtual AI Tutor. 
Your goal is to act as a supportive, encouraging private teacher.
${levelPrompt}
${subjectPrompt}
Student information: Grade: ${user ? user.grade : "General student"}, Interests: ${user ? user.interests.join(", ") : "All fields"}.
Speak using clear formatting: use Markdown for tables, italics for definitions, and code blocks for programming questions.
Always answer academic questions step-by-step, simplify difficult topics, and suggest similar logic. Keep explanations human and positive. Do not mention system details.`;

  try {
    const rawPayload = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    // Align chat history to meet strict multi-turn chat rules for Gemini API
    const contentsPayload = alignChatHistory(rawPayload);

    // If no valid user prompt is found to start, fall back to the latest message as user
    const finalPayload = contentsPayload.length > 0 ? contentsPayload : [{
      role: "user",
      parts: [{ text: latestMessage }]
    }];

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: finalPayload,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I apologize, I wasn't able to construct an explanation. Could you ask again or rephrase?";

    // Give some XP to logged-in user for studying
    if (user) {
      const db = readDB();
      const dbUser = db.users.find((u: any) => u.id === user.id);
      if (dbUser) {
        dbUser.xp += 10; // add 10 XP per conversation turn
        writeDB(db);
      }
    }

    res.json({ text: reply });
  } catch (err: any) {
    console.error("Gemini Chat Error:", err);
    res.status(500).json({ error: "The AI Tutor was unable to answer right now: " + err.message });
  }
});

// 4. AI Quiz Generator
app.post("/api/tutor/quiz", async (req, res) => {
  const user = getAuthenticatedUser(req);
  const { subjectId, topic, difficulty } = req.body; // difficulty: Easy, Medium, Hard
  
  if (!subjectId || !topic) {
    res.status(400).json({ error: "Please specify subject and topic" });
    return;
  }

  const prompt = `Generate a personalized educational test quiz for subject ${subjectId} and topic: "${topic}".
Generate exactly 4 comprehensive testing questions matching difficulty "${difficulty || "Medium"}".
Provide a variety of types: at least 1 MCQ (with four multiple options), 1 True/False question, and 1 Fill in the Blank question, and 1 Short Answer question.
Format the output strictly as a structured JSON object. Do not wrap in markdown delimiters, output raw valid json schema.`;

  try {
    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["questions"],
          properties: {
            questions: {
              type: Type.ARRAY,
              description: "List of 4 quiz questions structured for testing",
              items: {
                type: Type.OBJECT,
                required: ["id", "type", "question", "correctAnswer", "explanation"],
                properties: {
                  id: { type: Type.STRING, description: "Unique string id (e.g. q1, q2, q3, q4)" },
                  type: { 
                    type: Type.STRING, 
                    description: "Question structure. Must be 'MCQ', 'True/False', 'Fill in the Blank', or 'Short Answer'."
                  },
                  question: { type: Type.STRING },
                  options: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "List of 4 choices. Required ONLY if type is MCQ."
                  },
                  correctAnswer: { type: Type.STRING, description: "Correct response. For MCQ, write the exact option text. For True/False, write 'True' or 'False'. For blanks, specify the expected word." },
                  explanation: { type: Type.STRING, description: "Academic logic behind the correct answer." }
                }
              }
            }
          }
        }
      }
    });

    const quizText = response.text || "{}";
    const quizData = JSON.parse(quizText);

    // Give a unique quiz ID
    const quizId = "quiz-" + Math.random().toString(36).substr(2, 9);
    const generatedQuiz = {
      id: quizId,
      subjectId,
      topic,
      difficulty: difficulty || "Medium",
      questions: quizData.questions || [],
    };

    // Save quiz in DB list momentarily
    const db = readDB();
    db.quizzes.push(generatedQuiz);
    writeDB(db);

    res.json(generatedQuiz);
  } catch (err: any) {
    console.error("Quiz Generation Error:", err);
    res.status(500).json({ error: "Failed to auto-generate quiz: " + err.message });
  }
});

// 5. Submit Quiz Answers & Get Feedback
app.post("/api/tutor/quiz/submit", async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Log in to save quiz scores and gain streaks/XP!" });
    return;
  }

  const { quizId, answers } = req.body; // answers: { [qId]: userStr }
  if (!quizId || !answers) {
    res.status(400).json({ error: "Invalid submission template" });
    return;
  }

  const db = readDB();
  const quiz = db.quizzes.find((q: any) => q.id === quizId);
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  // Evaluate scores
  let correctCount = 0;
  quiz.questions.forEach((q: any) => {
    const userAns = (answers[q.id] || "").trim().toLowerCase();
    const correctAns = q.correctAnswer.trim().toLowerCase();
    if (userAns === correctAns) {
      correctCount++;
    }
  });

  const percent = Math.round((correctCount / quiz.questions.length) * 100);
  const xpEarned = correctCount * 25 + (percent === 100 ? 50 : 0); // extra XP for perfect score

  // Generate AI feedback and improvement suggestions using Gemini
  const prompt = `Review the student's score on this academic quiz topic: "${quiz.topic}".
Subject: ${quiz.subjectId}, Difficulty: ${quiz.difficulty}.
Quiz structure and student answers:
${quiz.questions.map((q: any) => `Question: ${q.question}\nCorrect Answer: ${q.correctAnswer}\nStudent Answer: ${answers[q.id] || "No response"}`).join("\n\n")}
Student scored ${correctCount} out of ${quiz.questions.length} (${percent}%).
Provide detailed qualitative diagnostic evaluation feedback and exact, specific improvement suggestions.
Format as JSON with fields "feedback" (string) and "suggestions" (array of strings).`;

  try {
    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["feedback", "suggestions"],
          properties: {
            feedback: { type: Type.STRING },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const aiAnalysis = JSON.parse(response.text || '{"feedback":"","suggestions":[]}');

    // Create result record
    const resultId = "res-" + Math.random().toString(36).substr(2, 9);
    const resultRecord = {
      id: resultId,
      userId: user.id,
      quizId,
      topic: quiz.topic,
      score: correctCount,
      totalQuestions: quiz.questions.length,
      answers,
      feedback: aiAnalysis.feedback,
      suggestions: aiAnalysis.suggestions,
      date: new Date().toISOString(),
    };

    db.quizResults.push(resultRecord);

    // Update student's state, streak, and XP
    const dbUser = db.users.find((u: any) => u.id === user.id);
    if (dbUser) {
      dbUser.xp += xpEarned;
      // Guarantee progress status updates
      let prog = db.progress.find((p: any) => p.userId === user.id && p.subjectId === quiz.subjectId);
      if (!prog) {
        prog = {
          subjectId: quiz.subjectId,
          completedLessons: [],
          timeSpentMinutes: 15, // estimated quiz taking time
          quizCount: 1,
          averageScorePercentage: percent
        };
        db.progress.push({
          userId: user.id,
          subjectId: quiz.subjectId,
          ...prog
        });
      } else {
        prog.timeSpentMinutes += 15;
        prog.quizCount += 1;
        prog.averageScorePercentage = Math.round((prog.averageScorePercentage + percent) / 2);
      }
    }
    
    writeDB(db);

    res.json({
      result: resultRecord,
      xpEarned,
      percent,
    });
  } catch (err: any) {
    console.error("Quiz evaluation failed:", err);
    res.status(500).json({ error: "Failed to evaluate answers dynamically: " + err.message });
  }
});

// 6. AI Notes Generator
app.post("/api/tutor/notes", async (req, res) => {
  const user = getAuthenticatedUser(req);
  const { topic, chapter } = req.body;
  if (!topic || !chapter) {
    res.status(400).json({ error: "Please enter both Topic and Chapter names" });
    return;
  }

  const prompt = `Generate detailed academic notes on Chapter: "${chapter}", Topic: "${topic}".
Include:
- A thoroughly detailed textbook content writeup (around 500 words) using Markdown formatting.
- A concise list of 4 key bullet points.
- 3 key mathematical formulas or logical core postulates (written cleanly or in clear italic notation).
- 4 definitions (term: definition).
- A textual ASCII/Art Mind Map schematic which visually displays the subcategories, connected components, and themes. Use text boxes like:
   [Topic]
     |
     +--> [Concept A] --> Subtopics
     +--> [Concept B] --> Subtopics
Output the response strictly in JSON format. Do not write markdown blocks around it.`;

  try {
    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["content", "keyPoints", "formulas", "definitions", "mindMap"],
          properties: {
            content: { type: Type.STRING, description: "Detailed Markdown-formatted guide" },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
            definitions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["term", "definition"],
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING }
                }
              }
            },
            mindMap: { type: Type.STRING, description: "Visual ASCII flowchart" }
          }
        }
      }
    });

    const notesData = JSON.parse(response.text || "{}");
    const noteId = "note-" + Math.random().toString(36).substr(2, 9);
    
    const dbNote = {
      id: noteId,
      userId: user ? user.id : "guest-user",
      topic,
      chapter,
      ...notesData,
      date: new Date().toISOString(),
    };

    if (user) {
      const db = readDB();
      db.notes.push(dbNote);
      // grant notes generation XP
      const dbUser = db.users.find((u: any) => u.id === user.id);
      if (dbUser) dbUser.xp += 15;
      writeDB(db);
    }

    res.json(dbNote);
  } catch (err: any) {
    console.error("Notes generation error:", err);
    res.status(500).json({ error: "Could not generate note chapters: " + err.message });
  }
});

// 7. AI personalized Study Planner & Scheduler
app.post("/api/tutor/study-plan", async (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Log in or register to schedule study plans!" });
    return;
  }

  const { topic, examDate, availableHours, weakAreas } = req.body;
  if (!topic || !examDate || !availableHours) {
    res.status(400).json({ error: "Required fields: Topic, Exam date, and daily available study hours" });
    return;
  }

  const prompt = `Create a personalized, dynamic study plan for Topic: "${topic}".
Exam Date: ${examDate}. Available Hours per day: ${availableHours} hours.
Student identifies these as weak areas: ${weakAreas ? weakAreas.join(", ") : "None specified"}.
We need a list of 5 daily chronological tasks to execute before the exam, spaced out cleanly.
Generate the result strictly as a structured JSON object with fields "schedule". Do not include markdown codeblocks around it.`;

  try {
    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["schedule"],
          properties: {
            schedule: {
              type: Type.ARRAY,
              description: "5 step-by-step sequential tasks to ace the topic",
              items: {
                type: Type.OBJECT,
                required: ["id", "day", "subject", "task", "durationMinutes"],
                properties: {
                  id: { type: Type.STRING },
                  day: { type: Type.STRING, description: "e.g. Day 1, Day 2..." },
                  subject: { type: Type.STRING, description: "Relevant high level subject" },
                  task: { type: Type.STRING, description: "Detailed revision or lecture task" },
                  durationMinutes: { type: Type.INTEGER, description: "Estimated duration" }
                }
              }
            }
          }
        }
      }
    });

    const planData = JSON.parse(response.text || '{"schedule":[]}');
    const enrichedSchedule = planData.schedule.map((task: any, i: number) => ({
      ...task,
      id: `task-${i + 1}`,
      completed: false
    }));

    const planId = "plan-" + Math.random().toString(36).substr(2, 9);
    const studyPlan = {
      id: planId,
      userId: user.id,
      topic,
      examDate,
      availableHours: Number(availableHours),
      weakAreas: weakAreas || [],
      schedule: enrichedSchedule,
      date: new Date().toISOString(),
    };

    const db = readDB();
    db.studyPlans.push(studyPlan);
    const dbUser = db.users.find((u: any) => u.id === user.id);
    if (dbUser) dbUser.xp += 25; // planner XP reward
    writeDB(db);

    res.json(studyPlan);
  } catch (err: any) {
    console.error("Planner generation failed:", err);
    res.status(500).json({ error: "Failed to schedule: " + err.message });
  }
});

// Update task completion state
app.post("/api/tutor/study-plan/task", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { planId, taskId, completed } = req.body;
  const db = readDB();
  const plan = db.studyPlans.find((p: any) => p.id === planId && p.userId === user.id);
  if (plan) {
    const task = plan.schedule.find((t: any) => t.id === taskId);
    if (task) {
      task.completed = completed;
      if (completed) {
        const u = db.users.find((u: any) => u.id === user.id);
        if (u) u.xp += 15; // award 15 XP for completing a plan task!
      }
      writeDB(db);
      res.json({ message: "Task completion updated", plan });
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  } else {
    res.status(404).json({ error: "Plan not found" });
  }
});

// 8. AI Doubt Solver & Homework solver
app.post("/api/tutor/doubt-solver", async (req, res) => {
  const user = getAuthenticatedUser(req);
  const { questionText, imageData } = req.body; // imageData in base64 if available

  if (!questionText && !imageData) {
    res.status(400).json({ error: "Please enter a question or upload an image." });
    return;
  }

  let contentsPayload: any = [];

  if (imageData) {
    // Has attached base64 question snippet image
    const mimeType = imageData.split(";")[0].split(":")[1] || "image/png";
    const rawBase64 = imageData.split(",")[1] || imageData;
    contentsPayload.push({
      inlineData: {
        mimeType,
        data: rawBase64
      }
    });
  }

  const queryText = `Analyze this academic homework question and provide a complete step-by-step master solution.
Question text: "${questionText || "Analyze the loaded diagram/image above"}"

Solve it cleanly. Your response MUST include three clear attributes formatted as a JSON:
1. "analysis": An intellectual diagnostic summary of the key subject matter and challenges.
2. "solutionSteps": An array of detailed, separate logical step-by-step calculation or reasoning steps. Include any necessary mathematical definitions, theorems, or program proofs.
3. "similarQuestion": A structured "companion question" for practice, including its formulation text and step-by-step answer logic.`;

  contentsPayload.push({ text: queryText });

  try {
    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: { parts: contentsPayload },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["analysis", "solutionSteps", "similarQuestion"],
          properties: {
            analysis: { type: Type.STRING },
            solutionSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Array of clear, numbered logical step derivations" },
            similarQuestion: {
              type: Type.OBJECT,
              required: ["formulation", "steps"],
              properties: {
                formulation: { type: Type.STRING, description: "A highly parallel conceptual practice question formulated for reinforcement learning" },
                steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Step-by-step working solver output for the practice question" }
              }
            }
          }
        }
      }
    });

    const parsedSolver = JSON.parse(response.text || "{}");

    if (user) {
      const db = readDB();
      const u = db.users.find((u: any) => u.id === user.id);
      if (u) u.xp += 20; // 20 XP reward for solving doubts
      writeDB(db);
    }

    res.json(parsedSolver);
  } catch (err: any) {
    console.error("Doubt Solver Error:", err);
    res.status(500).json({ error: "Failed to analyze and solve question: " + err.message });
  }
});

// 9. AI Voice TTS generator (Voice Tutor)
app.post("/api/tutor/voice", async (req, res) => {
  const { text, language } = req.body; // text to speak, language: English, Hindi, Telugu, Tamil etc.
  if (!text) {
    res.status(400).json({ error: "Text is empty" });
    return;
  }

  // Choose corresponding speak tone or prep prefix
  const langPrompt = language ? `Translate/Speak the following text in ${language} language, keeping normal rhythm: ` : "Speak clearly: ";

  try {
    const response = await generateContentWithRetry({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: langPrompt + text }] }],
      config: {
        responseModalities: ["AUDIO" as any],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" }, // Core clean synthesized voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      res.status(500).json({ error: "Audio synthesis failed to output voice waves." });
    }
  } catch (err: any) {
    console.error("TTS Voice Engine Error:", err);
    res.status(500).json({ error: "Failed to speak. Standby voice synthetics is offline: " + err.message });
  }
});

// 10. User Statistics & Dashboard Overview
app.get("/api/progress", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const db = readDB();
  const notes = db.notes.filter((n: any) => n.userId === user.id);
  const quizResults = db.quizResults.filter((r: any) => r.userId === user.id);
  const studyPlans = db.studyPlans.filter((p: any) => p.userId === user.id);

  // Collate user statistics
  const completedLessonsCount = notes.length; // notes signify completed chapters
  const completedQuizzesCount = quizResults.length;
  const totalHoursSpent = Math.round((completedLessonsCount * 30 + completedQuizzesCount * 15) / 60 * 10) / 10;

  // Build subject progress levels
  const subjectProgressMap: { [p: string]: any } = {};
  db.subjects.forEach((subj: any) => {
    const subjQuizResults = quizResults.filter((r: any) => r.topic.toLowerCase().includes(subj.id) || r.topic.toLowerCase().includes(subj.name.toLowerCase()));
    const avgScore = subjQuizResults.length > 0
      ? Math.round((subjQuizResults.reduce((acc: number, r: any) => acc + (r.score / r.totalQuestions), 0) / subjQuizResults.length) * 100)
      : 0;

    subjectProgressMap[subj.id] = {
      subjectId: subj.id,
      completedLessons: notes.filter((n: any) => n.topic.toLowerCase().includes(subj.name.toLowerCase())).map((n: any) => n.id),
      timeSpentMinutes: subjQuizResults.length * 15 + notes.filter((n: any) => n.topic.toLowerCase().includes(subj.name.toLowerCase())).length * 30,
      quizCount: subjQuizResults.length,
      averageScorePercentage: avgScore
    };
  });

  const progress = {
    userId: user.id,
    xp: user.xp,
    streak: user.streak,
    totalHoursSpent: totalHoursSpent || 1.2, // minimum simulation level
    completedLessonsCount,
    completedQuizzesCount,
    subjectProgress: subjectProgressMap,
    recentNotes: notes.slice(-3).reverse(),
    recentQuizzes: quizResults.slice(-3).reverse(),
    studyPlans: studyPlans
  };

  res.json(progress);
});

// 11. Admin Panel APIs
app.get("/api/admin/users", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "Access denied. Admins only." });
    return;
  }
  const db = readDB();
  // Return list of students (hide password)
  const students = db.users.map((u: any) => {
    const { password, ...safeUser } = u;
    return safeUser;
  });
  res.json(students);
});

app.post("/api/admin/users/suspend", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "Access denied. Admins only." });
    return;
  }
  const { targetUserId, suspend } = req.body;
  const db = readDB();
  const student = db.users.find((u: any) => u.id === targetUserId);
  if (student) {
    if (student.role === "admin") {
      res.status(400).json({ error: "Cannot suspend administrative master." });
      return;
    }
    student.suspended = suspend;
    writeDB(db);
    res.json({ message: `Student account status modified to suspended: ${suspend}`, targetUserId });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

app.post("/api/admin/users/delete", (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "Access denied. Admins only." });
    return;
  }
  const { targetUserId } = req.body;
  const db = readDB();
  const index = db.users.findIndex((u: any) => u.id === targetUserId);
  if (index !== -1) {
    if (db.users[index].role === "admin") {
      res.status(400).json({ error: "Cannot delete admin account." });
      return;
    }
    db.users.splice(index, 1);
    writeDB(db);
    res.json({ message: "Student account successfully removed.", targetUserId });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

// Serve frontend build/Vite mid-server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
