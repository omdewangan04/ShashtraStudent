'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { User, Course } from '@/types';
import { Plus, Edit2, Trash2, Search, MoreVertical, RefreshCcw, BookPlus, Loader2, CheckCircle, XCircle, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDate, getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';
import StudentFormModal from '@/components/admin/StudentFormModal';
import { useAuthStore } from '@/store/authStore';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editStudent, setEditStudent] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [actionStudent, setActionStudent] = useState<string | null>(null);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const fetchData = async () => {
    try {
      const [studentsRes, coursesRes] = await Promise.all([
        api.get('/users'),
        api.get('/courses/admin/all'),
      ]);
      if (studentsRes.data.success) setStudents(studentsRes.data.students || []);
      if (coursesRes.data.success) setCourses(coursesRes.data.courses || []);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this student? All their progress will be lost.')) return;
    setDeleting(id);
    try {
      await api.delete(`/users/${id}`);
      setStudents(prev => prev.filter(s => s._id !== id));
      toast.success('Student deleted');
    } catch { toast.error('Failed to delete student'); }
    finally { setDeleting(null); }
  };

  const handleToggleActive = async (student: User) => {
    try {
      const { data } = await api.put(`/users/${student._id}`, { isActive: !student.isActive });
      if (data.success) {
        setStudents(prev => prev.map(s => s._id === student._id ? (data.user || s) : s));
        toast.success(!student.isActive ? 'Account activated' : 'Account deactivated');
      }
    } catch { toast.error('Failed to update student'); }
  };

  const handleResetPassword = async (student: User) => {
    const newPassword = prompt(`Enter new password for ${student.name}:`);
    if (!newPassword || newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    try {
      await api.put(`/users/${student._id}/reset-password`, { newPassword: newPassword });
      toast.success('Password reset successfully');
    } catch { toast.error('Failed to reset password'); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Student Management</h1>
          <p className="text-muted-foreground text-sm mt-1">{students.length} total students</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditStudent(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" /> New Student
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Search students by name or email..."
        />
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No students found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Student</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Enrolled Courses</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Joined</th>
                  {isAdmin && <th className="text-left px-5 py-3 font-medium text-muted-foreground">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(student => (
                  <tr key={student._id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full gradient-brand flex items-center justify-center text-white text-sm font-bold flex-shrink-0 overflow-hidden">
                          {student.profileImage ? (
                            <img src={student.profileImage} alt={student.name} className="w-full h-full object-cover" />
                          ) : getInitials(student.name)}
                        </div>
                        <div>
                          <p className="font-medium">{student.name}</p>
                          <p className="text-muted-foreground text-xs">{student.email}</p>
                          {student.mobile && <p className="text-muted-foreground text-xs">{student.mobile}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded-full">
                        {student.enrolledCourses?.length || 0} courses
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${
                        student.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {student.isActive ? <><CheckCircle className="w-3 h-3" />Active</> : <><XCircle className="w-3 h-3" />Inactive</>}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{formatDate(student.createdAt)}</td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/students/${student._id}`}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => { setEditStudent(student); setShowForm(true); }}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                            title="Edit student"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleToggleActive(student)}
                            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${student.isActive ? 'hover:bg-red-100 hover:text-red-600 text-muted-foreground' : 'hover:bg-green-100 hover:text-green-600 text-muted-foreground'}`}
                            title={student.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {student.isActive ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleResetPassword(student)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                            title="Reset password"
                          >
                            <RefreshCcw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(student._id)}
                            disabled={deleting === student._id}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                            title="Delete student"
                          >
                            {deleting === student._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <StudentFormModal
          student={editStudent}
          courses={courses}
          onClose={() => setShowForm(false)}
          onSave={() => { setShowForm(false); fetchData(); }}
        />
      )}
    </div>
  );
}
