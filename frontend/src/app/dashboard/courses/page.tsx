'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Progress, Course } from '@/types';
import { formatDuration, getLevelColor, getThumbnailUrl } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Clock, Play, CheckCircle, Search, Award, AlertCircle } from 'lucide-react';

export default function MyCoursesPage() {
  const { user } = useAuthStore();
  const [progressList, setProgressList] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'in-progress' | 'completed'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/progress/my')
      .then(({ data }) => {
        if (data.success) setProgressList(data.progress || []);
      })
      .catch(() => setError('Failed to load courses. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = progressList.filter(p => {
    const course = p.courseId as Course;
    if (!course || typeof course === 'string') return false;
    const matchSearch = course.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ||
      (filter === 'completed' && p.isCompleted) ||
      (filter === 'in-progress' && !p.isCompleted && p.overallProgress > 0);
    return matchSearch && matchFilter;
  });

  if (loading) return (
    <div className="space-y-4">
      <div className="h-10 bg-muted rounded-xl w-full shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map(i => <div key={i} className="h-72 bg-muted rounded-2xl shimmer" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">My Courses</h1>
          <p className="text-muted-foreground text-sm mt-1">{progressList.length} courses enrolled</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-4">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Search courses..."
          />
        </div>
        <div className="flex rounded-xl border border-border overflow-hidden bg-card">
          {(['all', 'in-progress', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'}`}
            >
              {f === 'in-progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No courses found</h3>
          <p className="text-muted-foreground text-sm">Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(prog => {
            const course = prog.courseId as Course;
            return (
              <div key={prog._id} className="bg-card border border-border rounded-2xl overflow-hidden card-hover group">
                <div className="relative h-44">
                  <Image
                    src={getThumbnailUrl(course.thumbnail)}
                    alt={course.title}
                    fill className="object-cover group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                  {/* Status badges */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
                    {prog.isCompleted && (
                      <span className="bg-green-500 text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Completed
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="flex items-center justify-between text-white text-xs mb-1.5">
                      <span>{prog.overallProgress}% complete</span>
                      <span>{prog.completedLessons}/{course.totalLessons || 0} lessons</span>
                    </div>
                    <div className="w-full bg-white/30 rounded-full h-1.5">
                      <div className="bg-primary h-1.5 rounded-full transition-all" style={{ width: `${prog.overallProgress}%` }} />
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${getLevelColor(course.level)}`}>{course.level}</span>
                    <span className="text-xs text-muted-foreground">{course.category}</span>
                  </div>
                  <h3 className="font-semibold mb-2 line-clamp-2">{course.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{course.totalLessons} lessons</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatDuration(course.totalDuration)}</span>
                  </div>

                  {/* Quiz status indicator */}
                  {prog.allLessonsCompleted && !prog.isCompleted && (
                    <div className="mb-3 flex items-center gap-1.5 text-xs text-orange-600 bg-orange-500/10 px-3 py-1.5 rounded-lg font-medium">
                      <span>📝</span> Quiz required to complete
                    </div>
                  )}

                  <Link
                    href={`/dashboard/courses/${course._id}`}
                    className="flex items-center justify-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-colors w-full"
                  >
                    <Play className="w-4 h-4" />
                    {prog.overallProgress === 0 ? 'Start Course' : prog.isCompleted ? 'Review Course' : 'Continue Learning'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
