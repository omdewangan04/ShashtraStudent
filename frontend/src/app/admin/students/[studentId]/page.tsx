'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatDate, formatDuration, getThumbnailUrl } from '@/lib/utils';
import { ChevronLeft, BookOpen, CheckCircle, Clock, Award, AlertCircle, FileCheck, XCircle, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function StudentDetailPage() {
  const { studentId } = useParams();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get(`/analytics/student/${studentId}`)
      .then(({ data }) => {
        if (data.success) setData(data);
        else setError('Failed to load student data');
      })
      .catch(() => setError('Failed to load student data'))
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) return (
    <div className="space-y-6">
      <div className="h-32 bg-muted rounded-2xl shimmer" />
      {[1,2,3].map(i => <div key={i} className="h-40 bg-muted rounded-2xl shimmer" />)}
    </div>
  );

  if (error || !data) return (
    <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-2xl p-5">
      <AlertCircle className="w-5 h-5" />
      <p className="text-sm font-medium">{error || 'Student not found'}</p>
    </div>
  );

  const { student, progressList = [], quizAttempts = [], activityLogs = [] } = data;

  const completedCourses = progressList.filter((p: any) => p.isCompleted).length;
  const pendingCourses = progressList.filter((p: any) => !p.isCompleted).length;
  const passedQuizzes = quizAttempts.filter((a: any) => a.passed).length;
  const avgScore = quizAttempts.length > 0
    ? Math.round(quizAttempts.reduce((s: number, a: any) => s + a.score, 0) / quizAttempts.length)
    : 0;
  const totalTime = progressList.reduce((s: number, p: any) => s + (p.totalTimeSpent || 0), 0);

  const STATS = [
    { icon: BookOpen, label: 'Enrolled', value: progressList.length, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { icon: CheckCircle, label: 'Completed', value: completedCourses, color: 'text-green-500', bg: 'bg-green-500/10' },
    { icon: AlertCircle, label: 'Pending', value: pendingCourses, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { icon: Clock, label: 'Learning Time', value: formatDuration(totalTime), color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { icon: Award, label: 'Avg Quiz Score', value: `${avgScore}%`, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back + Header */}
      <div>
        <Link
          href="/admin/students"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Students
        </Link>
        <div className="bg-card border border-border rounded-2xl p-6 flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {student.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-2xl font-bold">{student.name}</h1>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                student.isActive
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {student.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-muted-foreground mt-1">{student.email}</p>
            {student.mobile && <p className="text-muted-foreground text-sm">{student.mobile}</p>}
            <p className="text-xs text-muted-foreground mt-2">
              Joined: {formatDate(student.createdAt)}
              {student.lastLogin && ` · Last login: ${formatDate(student.lastLogin)}`}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {STATS.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground leading-tight">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Course Progress */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="font-semibold">Course Progress</h3>
        </div>
        {progressList.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">No courses enrolled yet</div>
        ) : (
          <div className="divide-y divide-border">
            {progressList.map((p: any) => {
              const course = p.courseId;
              return (
                <div key={p._id} className="px-5 py-4">
                  <div className="flex items-start gap-4">
                    {course?.thumbnail && (
                      <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 relative">
                        <Image src={getThumbnailUrl(course.thumbnail)} alt={course.title} fill className="object-cover" unoptimized />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <p className="font-medium text-sm">{course?.title || 'Unknown Course'}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                            p.isCompleted
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : p.allLessonsCompleted
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {p.isCompleted ? '✓ Passed' : p.allLessonsCompleted ? '📝 Quiz Pending' : 'In Progress'}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{course?.category} · {course?.level}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex-1 h-2 bg-muted rounded-full">
                          <div
                            className={`h-2 rounded-full transition-all ${p.isCompleted ? 'bg-green-500' : 'bg-primary'}`}
                            style={{ width: `${p.overallProgress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0 font-medium">{p.overallProgress}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {p.completedLessons}/{p.totalLessons} lessons · {formatDuration(p.totalTimeSpent || 0)} spent
                        {p.completedAt && ` · Completed ${formatDate(p.completedAt)}`}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quiz Attempts */}
      {quizAttempts.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="font-semibold">Quiz Attempts ({quizAttempts.length})</h3>
          </div>
          <div className="divide-y divide-border">
            {quizAttempts.map((attempt: any) => (
              <div key={attempt._id} className="px-5 py-3.5 flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  attempt.passed ? 'bg-green-500/10' : 'bg-destructive/10'
                }`}>
                  {attempt.passed
                    ? <CheckCircle className="w-4 h-4 text-green-500" />
                    : <XCircle className="w-4 h-4 text-destructive" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{attempt.quizId?.title || 'Quiz'}</p>
                  <p className="text-xs text-muted-foreground">
                    Attempt #{attempt.attemptNumber} · {formatDate(attempt.completedAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${attempt.passed ? 'text-green-600' : 'text-destructive'}`}>
                    {attempt.score}%
                  </p>
                  <p className="text-xs text-muted-foreground">{attempt.passed ? 'Passed' : 'Failed'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {activityLogs.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="font-semibold">Recent Activity</h3>
          </div>
          <div className="divide-y divide-border">
            {activityLogs.slice(0, 15).map((log: any) => (
              <div key={log._id} className="flex items-center gap-3 px-5 py-3">
                <span className="text-lg">{getActivityEmoji(log.action)}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{getActivityLabel(log.action)}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(log.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getActivityEmoji(action: string) {
  const map: Record<string, string> = {
    login: '🔐', lesson_view: '👁️', lesson_complete: '✅',
    quiz_attempt: '📝', quiz_pass: '🏆', quiz_fail: '❌',
    course_enroll: '📚', course_complete: '🎉',
  };
  return map[action] || '📌';
}

function getActivityLabel(action: string) {
  const map: Record<string, string> = {
    login: 'Logged in', lesson_view: 'Viewed a lesson', lesson_complete: 'Completed a lesson',
    quiz_attempt: 'Attempted a quiz', quiz_pass: 'Passed a quiz!', quiz_fail: 'Failed a quiz',
    course_enroll: 'Enrolled in a course', course_complete: 'Completed a course!',
  };
  return map[action] || action;
}
