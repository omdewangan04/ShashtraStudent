'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Course } from '@/types';
import { Plus, Edit2, Trash2, Eye, EyeOff, Users, BookOpen, Search, Loader2 } from 'lucide-react';
import { formatDuration, getLevelColor, formatDate, getThumbnailUrl } from '@/lib/utils';
import toast from 'react-hot-toast';
import Image from 'next/image';
import CourseFormModal from '@/components/admin/CourseFormModal';
import { useAuthStore } from '@/store/authStore';

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const fetchCourses = async () => {
    try {
      const { data } = await api.get('/courses/admin/all');
      if (data.success) setCourses(data.courses || []);
    } catch { toast.error('Failed to load courses'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course? This will remove all progress data.')) return;
    setDeleting(id);
    try {
      await api.delete(`/courses/${id}`);
      setCourses(prev => prev.filter(c => c._id !== id));
      toast.success('Course deleted');
    } catch { toast.error('Failed to delete course'); }
    finally { setDeleting(null); }
  };

  const handleTogglePublish = async (course: Course) => {
    try {
      const { data } = await api.put(`/courses/${course._id}`, { isPublished: !course.isPublished });
      if (data.success) {
        setCourses(prev => prev.map(c => c._id === course._id ? data.course : c));
        toast.success(data.course.isPublished ? 'Course published' : 'Course unpublished');
      }
    } catch { toast.error('Failed to update course'); }
  };

  const filtered = courses.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Course Management</h1>
          <p className="text-muted-foreground text-sm mt-1">{courses.length} total courses</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditCourse(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" /> New Course
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Search courses..."
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-72 bg-muted rounded-2xl shimmer" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No courses found</h3>
          {isAdmin && <p className="text-muted-foreground text-sm">Create your first course to get started.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(course => (
            <div key={course._id} className="bg-card border border-border rounded-2xl overflow-hidden group">
              <div className="relative h-40">
                <Image
                  src={getThumbnailUrl(course.thumbnail)}
                  alt={course.title}
                  fill className="object-cover"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${getLevelColor(course.level)}`}>{course.level}</span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${course.isPublished ? 'bg-green-500/90 text-white' : 'bg-gray-500/90 text-white'}`}>
                    {course.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-primary font-medium mb-1">{course.category}</p>
                <h3 className="font-semibold mb-2 line-clamp-2">{course.title}</h3>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{course.totalLessons} lessons</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.enrolledCount} students</span>
                </div>
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => { setEditCourse(course); setShowForm(true); }}
                        className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-muted hover:bg-accent transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleTogglePublish(course)}
                        className="flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-muted hover:bg-accent transition-colors"
                      >
                        {course.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleDelete(course._id)}
                        disabled={deleting === course._id}
                        className="flex items-center justify-center text-destructive gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-muted hover:bg-destructive/10 transition-colors"
                      >
                        {deleting === course._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </>
                  )}
                  {!isAdmin && (
                    <div className="text-xs text-muted-foreground px-1">View only (viewer role)</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <CourseFormModal
          course={editCourse}
          onClose={() => setShowForm(false)}
          onSave={(savedCourse) => { 
            setShowForm(false); 
            if (savedCourse) {
               setCourses(prev => {
                 const exists = prev.find(c => c._id === savedCourse._id);
                 if (exists) return prev.map(c => c._id === savedCourse._id ? savedCourse : c);
                 return [savedCourse, ...prev];
               });
            } else {
               fetchCourses(); 
            }
          }}
        />
      )}
    </div>
  );
}
