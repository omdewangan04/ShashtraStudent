'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Clock, BookOpen, CheckCircle, Award, FileCheck, AlertCircle } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

export default function StudentAnalyticsPage() {
  const [progressList, setProgressList] = useState<any[]>([]);
  const [quizStats, setQuizStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/progress/my')
      .then(({ data }) => {
        if (data.success) {
          setProgressList(data.progress || []);
          setQuizStats(data.quizStats || null);
        }
      })
      .catch(() => setError('Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-4">
      {[1, 2, 3].map(i => <div key={i} className="h-40 bg-muted rounded-2xl shimmer" />)}
    </div>
  );

  if (error) return (
    <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-2xl p-5">
      <AlertCircle className="w-5 h-5" />
      <p className="text-sm font-medium">{error}</p>
    </div>
  );

  const completed = progressList.filter(p => p.isCompleted).length;
  const pending = progressList.filter(p => !p.isCompleted).length;
  const avgProgress = progressList.length
    ? Math.round(progressList.reduce((s, p) => s + p.overallProgress, 0) / progressList.length)
    : 0;
  const totalTime = progressList.reduce((s, p) => s + (p.totalTimeSpent || 0), 0);

  const courseProgressData = progressList.map(p => ({
    name: ((p.courseId as any)?.title || 'Course').substring(0, 20),
    progress: p.overallProgress,
    isCompleted: p.isCompleted,
  }));

  const STATS = [
    { icon: BookOpen, label: 'Enrolled', value: progressList.length, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { icon: CheckCircle, label: 'Completed', value: completed, color: 'text-green-500', bg: 'bg-green-500/10' },
    { icon: AlertCircle, label: 'Pending', value: pending, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { icon: TrendingUp, label: 'Avg Progress', value: `${avgProgress}%`, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { icon: Clock, label: 'Learning Time', value: formatDuration(totalTime), color: 'text-teal-500', bg: 'bg-teal-500/10' },
    { icon: Award, label: 'Avg Quiz Score', value: `${quizStats?.avgQuizScore ?? 0}%`, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold">My Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Track your learning progress and performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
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

      {/* Course Progress Chart */}
      {courseProgressData.length > 0 ? (
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Course Progress Overview</h3>
          <ResponsiveContainer width="100%" height={Math.max(200, courseProgressData.length * 52)}>
            <BarChart data={courseProgressData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={140} />
              <Tooltip formatter={(v) => [`${v}%`, 'Progress']} />
              <Bar dataKey="progress" radius={[0, 4, 4, 0]}>
                {courseProgressData.map((entry, i) => (
                  <Cell key={i} fill={entry.isCompleted ? '#22c55e' : '#3b82f6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded-full inline-block" />Completed</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-500 rounded-full inline-block" />In Progress</span>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No course data yet</h3>
          <p className="text-muted-foreground text-sm">Your admin will assign courses to you. Check back soon!</p>
        </div>
      )}

      {/* Per-course breakdown */}
      {progressList.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="font-semibold">Course Breakdown</h3>
          </div>
          <div className="divide-y divide-border">
            {progressList.map(p => {
              const course = p.courseId as any;
              return (
                <div key={p._id} className="px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{course?.title || 'Untitled'}</p>
                    <p className="text-xs text-muted-foreground">{course?.category} · {course?.level}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full">
                        <div
                          className="h-1.5 rounded-full bg-primary transition-all"
                          style={{ width: `${p.overallProgress}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">{p.overallProgress}%</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      p.isCompleted
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : p.allLessonsCompleted
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                      {p.isCompleted ? 'Passed' : p.allLessonsCompleted ? 'Quiz Pending' : `${p.completedLessons}/${p.totalLessons} lessons`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
