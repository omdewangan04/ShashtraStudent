'use client';
import { useEffect, useState } from 'react';
import { BookOpen, Clock, Award, TrendingUp, CheckCircle, AlertCircle, FileCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Progress, Course, QuizStats } from '@/types';
import { formatDuration, formatDate, truncate, getThumbnailUrl } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';
import { Play } from 'lucide-react';

interface Stats {
  enrolledCourses: number;
  completedCourses: number;
  pendingCourses: number;
  totalLearningTime: number;
  avgProgress: number;
  quizzesTaken: number;
  passedQuizzes: number;
  avgQuizScore: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [progressList, setProgressList] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get('/progress/my');
        if (data.success) {
          const list: Progress[] = data.progress || [];
          setProgressList(list);

          const completed = list.filter((p) => p.isCompleted).length;
          const pending = list.filter((p) => !p.isCompleted).length;
          const avgProg = list.length
            ? Math.round(list.reduce((s, p) => s + p.overallProgress, 0) / list.length)
            : 0;
          const totalTime = list.reduce((s, p) => s + (p.totalTimeSpent || 0), 0);

          setStats({
            enrolledCourses: list.length,
            completedCourses: completed,
            pendingCourses: pending,
            totalLearningTime: totalTime,
            avgProgress: avgProg,
            quizzesTaken: data.quizStats?.quizzesTaken || 0,
            passedQuizzes: data.quizStats?.passedQuizzes || 0,
            avgQuizScore: data.quizStats?.avgQuizScore || 0,
          });
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to load dashboard. Please refresh.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (error) return (
    <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-2xl p-5">
      <AlertCircle className="w-5 h-5 flex-shrink-0" />
      <p className="text-sm font-medium">{error}</p>
    </div>
  );

  const STAT_CARDS = [
    { icon: BookOpen, label: 'Enrolled Courses', value: stats?.enrolledCourses ?? 0, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { icon: CheckCircle, label: 'Completed', value: stats?.completedCourses ?? 0, color: 'text-green-500', bg: 'bg-green-500/10' },
    { icon: AlertCircle, label: 'Pending', value: stats?.pendingCourses ?? 0, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { icon: Clock, label: 'Learning Time', value: formatDuration(stats?.totalLearningTime ?? 0), color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { icon: Award, label: 'Quiz Score', value: `${stats?.avgQuizScore ?? 0}%`, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  ];

  const validProgress = progressList.filter(p => p.courseId && typeof p.courseId !== 'string');
  const inProgress = validProgress.filter(p => !p.isCompleted && p.overallProgress > 0);
  const completed = validProgress.filter(p => p.isCompleted);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-2xl font-bold">Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-muted-foreground mt-1">Continue your learning journey today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {STAT_CARDS.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card card-hover">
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

      {/* In Progress Courses */}
      {inProgress.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Continue Learning</h2>
            <Link href="/dashboard/courses" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {inProgress.slice(0, 3).map((prog) => {
              const course = prog.courseId as Course;
              return <CourseProgressCard key={prog._id} progress={prog} course={course} />;
            })}
          </div>
        </div>
      )}

      {/* Completed Courses */}
      {completed.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Completed Courses</h2>
            <Link href="/dashboard/courses?filter=completed" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {completed.slice(0, 3).map((prog) => {
              const course = prog.courseId as Course;
              return <CourseProgressCard key={prog._id} progress={prog} course={course} />;
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {validProgress.length === 0 && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No courses yet</h3>
          <p className="text-muted-foreground text-sm">Your admin will assign courses to you. Check back soon!</p>
        </div>
      )}
    </div>
  );
}

function CourseProgressCard({ progress, course }: { progress: Progress; course: Course }) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden card-hover">
      <div className="relative h-36">
        <Image
          src={getThumbnailUrl(course.thumbnail)}
          alt={course.title}
          fill className="object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        {progress.isCompleted && (
          <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Completed
          </div>
        )}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between text-white text-xs mb-1">
            <span>{progress.overallProgress}% lessons done</span>
            <span>{progress.completedLessons}/{course.totalLessons || 0}</span>
          </div>
          <div className="w-full bg-white/30 rounded-full h-1.5">
            <div
              className="bg-primary h-1.5 rounded-full transition-all"
              style={{ width: `${progress.overallProgress}%` }}
            />
          </div>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm mb-1 line-clamp-2">{course.title}</h3>
        <p className="text-xs text-muted-foreground mb-3">{course.category}</p>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {progress.isCompleted && (
            <span className="text-xs bg-green-500/10 text-green-600 px-2 py-0.5 rounded-full font-medium">
              Completed
            </span>
          )}
        </div>

        <Link
          href={`/dashboard/courses/${course._id}`}
          className="flex items-center gap-2 bg-primary text-primary-foreground text-xs font-medium px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors w-full justify-center"
        >
          <Play className="w-3.5 h-3.5" />
          {progress.overallProgress === 0 ? 'Start Learning' : progress.isCompleted ? 'Review Course' : 'Continue'}
        </Link>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 bg-muted rounded-lg w-64 shimmer" />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {[1,2,3,4,5].map(i => <div key={i} className="h-28 bg-muted rounded-2xl shimmer" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[1,2,3].map(i => <div key={i} className="h-56 bg-muted rounded-2xl shimmer" />)}
      </div>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}
