export interface User {
  id: string;
  name: string;
  email: string;
  grade: string;
  interests: string[];
  xp: number;
  streak: number;
  lastActiveDate?: string;
  role: 'student' | 'admin';
  createdAt: string;
  suspended?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'Science' | 'Humanities' | 'Tech';
}

export interface QuizQuestion {
  id: string;
  type: 'MCQ' | 'True/False' | 'Fill in the Blank' | 'Short Answer';
  question: string;
  options?: string[]; // for MCQ
  correctAnswer: string;
  explanation: string;
}

export interface Quiz {
  id: string;
  subjectId: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: QuizQuestion[];
}

export interface QuizResult {
  id: string;
  userId: string;
  quizId: string;
  topic: string;
  score: number;
  totalQuestions: number;
  answers: { [questionId: string]: string };
  feedback: string;
  suggestions: string[];
  date: string;
}

export interface GeneratedNote {
  id: string;
  userId: string;
  topic: string;
  chapter: string;
  content: string;
  keyPoints: string[];
  formulas: string[];
  definitions: { term: string; definition: string }[];
  mindMap: string; // ASCII / Text visual of mind map
  date: string;
}

export interface DailyTask {
  id: string;
  day: string;
  subject: string;
  task: string;
  durationMinutes: number;
  completed: boolean;
}

export interface StudyPlan {
  id: string;
  userId: string;
  topic: string;
  examDate: string;
  availableHours: number;
  weakAreas: string[];
  schedule: DailyTask[];
  date: string;
}

export interface SubjectProgress {
  subjectId: string;
  completedLessons: string[];
  timeSpentMinutes: number;
  quizCount: number;
  averageScorePercentage: number;
}

export interface UserProgressOverview {
  userId: string;
  totalXp: number;
  streak: number;
  totalHoursSpent: number;
  completedLessonsCount: number;
  completedQuizzesCount: number;
  subjectProgress: { [subjectId: string]: SubjectProgress };
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  badgeCode: string; // design identifier
  xpAwarded: number;
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  grade: string;
  xp: number;
  streak: number;
  rank: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  subject?: string;
}
