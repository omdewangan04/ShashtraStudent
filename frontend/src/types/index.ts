export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer' | 'student';
  profileImage?: string;
  mobile?: string;
  enrolledCourses: Course[] | string[];
  assignedCourses?: Course[] | string[];
  isActive: boolean;
  lastLogin?: string;
  notifications?: Notification[];
  createdAt: string;
}

export interface Notification {
  _id: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  createdAt: string;
}

export interface Lesson {
  _id: string;
  title: string;
  description?: string;
  type: 'video' | 'pdf' | 'notes' | 'text';
  content?: string;
  duration: number;
  order: number;
  isPreview?: boolean;
}

export interface Module {
  _id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
  quizId?: Quiz | string;
  isLocked: boolean;
}

export interface Course {
  _id: string;
  title: string;
  description: string;
  shortDescription?: string;
  thumbnail?: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  modules: Module[];
  totalDuration: number;
  totalLessons: number;
  isPublished: boolean;
  enrolledCount: number;
  createdAt: string;
}

export interface Quiz {
  _id: string;
  title: string;
  description?: string;
  courseId: string;
  moduleId?: string;
  questions: Question[];
  passingScore: number;
  timeLimit: number;
  maxAttempts: number;
  isActive: boolean;
}

export interface Question {
  _id: string;
  question: string;
  options: string[];
  correctAnswer?: number;
  explanation?: string;
  points: number;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: string;
  timeSpent: number;
}

export interface ModuleProgress {
  moduleId: string;
  completed: boolean;
  completedAt?: string;
  quizPassed: boolean;
  quizScore?: number;
  lessons: LessonProgress[];
  isUnlocked: boolean;
}

export interface Progress {
  _id: string;
  userId?: string;
  courseId: Course | string;
  modules: ModuleProgress[];
  overallProgress: number;
  completedLessons: number;
  totalLessons: number;
  totalTimeSpent: number;
  allLessonsCompleted?: boolean;
  isCompleted: boolean;          // true only after quiz pass (if applicable)
  completedAt?: string;
  lastAccessedAt: string;
  lastLessonId?: string;
}

export interface QuizAttempt {
  _id: string;
  userId: string;
  quizId: Quiz | string;
  courseId: string;
  moduleId?: string;
  score: number;
  totalPoints: number;
  earnedPoints: number;
  passed: boolean;
  timeTaken: number;
  attemptNumber: number;
  completedAt: string;
  answers: {
    questionId: string;
    selectedAnswer: number;
    isCorrect: boolean;
    points: number;
  }[];
}

export interface ActivityLog {
  _id: string;
  userId: User | string;
  action: string;
  courseId?: string;
  date: string;
  metadata?: Record<string, unknown>;
}

export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalAttempts: number;
  completedCourses: number;
  passedQuizzes: number;
  passRate: number;
  totalEnrollments: number;
  completionRate: number;
}

export interface QuizStats {
  quizzesTaken: number;
  passedQuizzes: number;
  avgQuizScore: number;
  completedCourses: number;
  pendingCourses: number;
}
