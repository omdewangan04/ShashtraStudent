'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Quiz, Course } from '@/types';
import { Plus, Edit2, Trash2, Search, FileQuestion, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import QuizFormModal from '@/components/admin/QuizFormModal';
import { useAuthStore } from '@/store/authStore';

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editQuiz, setEditQuiz] = useState<Quiz | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const fetchData = async () => {
    try {
      const coursesRes = await api.get('/courses');
      if (coursesRes.data.success) {
        const allCourses = coursesRes.data.courses || [];
        setCourses(allCourses);
        // Load quizzes for each course
        const quizPromises = allCourses.map((c: Course) =>
          api.get(`/quizzes/course/${c._id}`).then(r => r.data.quizzes || []).catch(() => [])
        );
        const allQuizArrays = await Promise.all(quizPromises);
        const allQuizzes = allQuizArrays.flat();
        setQuizzes(allQuizzes);
      }
    } catch {
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this quiz? Students will lose their attempt history.')) return;
    setDeleting(id);
    try {
      await api.delete(`/quizzes/${id}`);
      setQuizzes(prev => prev.filter(q => q._id !== id));
      toast.success('Quiz deleted');
    } catch {
      toast.error('Failed to delete quiz');
    } finally {
      setDeleting(null);
    }
  };

  const getCourseTitle = (courseId: string) =>
    courses.find(c => c._id === courseId)?.title || 'Unknown Course';

  const filtered = quizzes.filter(q =>
    q.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Quiz Management</h1>
          <p className="text-muted-foreground text-sm mt-1">{quizzes.length} total quizzes</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditQuiz(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" /> New Quiz
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Search quizzes..."
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-muted rounded-2xl shimmer" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <FileQuestion className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No quizzes found</h3>
          {isAdmin && <p className="text-muted-foreground text-sm">Create your first quiz to get started.</p>}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Quiz Title</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Course</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Questions</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Pass Score</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Attempts</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                  {isAdmin && <th className="text-left px-5 py-3 font-medium text-muted-foreground">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(quiz => (
                  <tr key={quiz._id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FileQuestion className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{quiz.title}</p>
                          {quiz.description && (
                            <p className="text-xs text-muted-foreground">{quiz.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs max-w-[160px] truncate">
                      {getCourseTitle(quiz.courseId)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-medium px-2 py-0.5 rounded-full">
                        {quiz.questions.length} Qs
                      </span>
                    </td>
                    <td className="px-5 py-4 font-medium">{quiz.passingScore}%</td>
                    <td className="px-5 py-4 text-muted-foreground">{quiz.maxAttempts} max</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${
                        quiz.isActive
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {quiz.isActive ? <><CheckCircle className="w-3 h-3" />Active</> : 'Inactive'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setEditQuiz(quiz); setShowForm(true); }}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(quiz._id)}
                            disabled={deleting === quiz._id}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                          >
                            {deleting === quiz._id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <Trash2 className="w-3.5 h-3.5" />
                            }
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <QuizFormModal
          quiz={editQuiz}
          courses={courses}
          onClose={() => setShowForm(false)}
          onSave={() => { setShowForm(false); fetchData(); }}
        />
      )}
    </div>
  );
}
