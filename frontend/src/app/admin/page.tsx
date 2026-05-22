'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, BookOpen, Award, TrendingUp, Activity, CheckCircle, FileCheck, AlertCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const COLORS = ['#f97316', '#3b82f6', '#22c55e', '#a855f7', '#f59e0b', '#06b6d4'];

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(({ data }) => {
        if (data.success) setData(data);
      })
      .catch(() => setError('Failed to load dashboard analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[1,2,3,4,5,6].map(i => <div key={i} className="h-28 bg-muted rounded-2xl shimmer" />)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {[1,2].map(i => <div key={i} className="h-72 bg-muted rounded-2xl shimmer" />)}
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-2xl p-5">
      <AlertCircle className="w-5 h-5" />
      <p className="text-sm font-medium">{error}</p>
    </div>
  );

  const totalStudents = data?.totalStudents ?? data?.stats?.totalStudents ?? 0;
  const totalCourses = data?.totalCourses ?? data?.stats?.totalCourses ?? 0;
  const completedCourses = data?.completedCourses ?? data?.stats?.completedCourses ?? 0;
  const totalEnrollments = data?.totalEnrollments ?? data?.stats?.totalEnrollments ?? 0;
  const completionRate = data?.completionRate ?? data?.stats?.completionRate ?? 0;
  const passedQuizzes = data?.passedQuizzes ?? data?.stats?.passedQuizzes ?? 0;

  const STATS = [
    { icon: Users, label: 'Total Students', value: totalStudents, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { icon: BookOpen, label: 'Courses', value: totalCourses, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { icon: CheckCircle, label: 'Completions', value: completedCourses, color: 'text-green-500', bg: 'bg-green-500/10' },
    { icon: TrendingUp, label: 'Enrollments', value: totalEnrollments, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { icon: Award, label: 'Quizzes Passed', value: passedQuizzes, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { icon: FileCheck, label: 'Completion %', value: `${completionRate}%`, color: 'text-teal-500', bg: 'bg-teal-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back, {user?.name}. Here's what's happening on Shashtra.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {STATS.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground leading-tight">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Enrollment vs Completion</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[
              { label: 'Enrolled', count: totalEnrollments },
              { label: 'Completed', count: completedCourses },
              { label: 'Quizzes Passed', count: passedQuizzes },
            ]}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                <Cell fill="#3b82f6" />
                <Cell fill="#22c55e" />
                <Cell fill="#f59e0b" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Platform Summary</h3>
          <div className="space-y-4 pt-2">
            {[
              { label: 'Total Students', value: totalStudents, max: Math.max(totalStudents, 1), color: 'bg-blue-500' },
              { label: 'Total Courses', value: totalCourses, max: Math.max(totalCourses, 1), color: 'bg-orange-500' },
              { label: 'Total Enrollments', value: totalEnrollments, max: Math.max(totalEnrollments, 1), color: 'bg-purple-500' },
              { label: 'Completions', value: completedCourses, max: Math.max(totalEnrollments, 1), color: 'bg-green-500' },
            ].map(({ label, value, max, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full">
                  <div
                    className={`h-2 rounded-full ${color} transition-all`}
                    style={{ width: `${Math.min(100, Math.round((value / max) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold">Recent Activity</h3>
          <span className="text-xs text-muted-foreground">Last 20 actions</span>
        </div>
        <div className="divide-y divide-border">
          {(data?.recentActivity || []).slice(0, 10).map((log: any) => (
            <div key={log._id} className="flex items-center gap-4 px-5 py-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                {getActivityEmoji(log.action)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">{log.userId?.name || 'Unknown Student'}</span>
                  {' '}<span className="text-muted-foreground">{getActivityLabel(log.action)}</span>
                </p>
                <p className="text-xs text-muted-foreground">{log.userId?.email || ''}</p>
              </div>
              <p className="text-xs text-muted-foreground flex-shrink-0">{formatDate(log.date)}</p>
            </div>
          ))}
          {(!data?.recentActivity || data.recentActivity.length === 0) && (
            <div className="px-5 py-8 text-center text-muted-foreground text-sm">No activity recorded yet</div>
          )}
        </div>
      </div>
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
    login: 'logged in', lesson_view: 'viewed a lesson', lesson_complete: 'completed a lesson',
    quiz_attempt: 'attempted a quiz', quiz_pass: 'passed a quiz!', quiz_fail: 'failed a quiz',
    course_enroll: 'enrolled in a course', course_complete: 'completed a course!',
  };
  return map[action] || action;
}
