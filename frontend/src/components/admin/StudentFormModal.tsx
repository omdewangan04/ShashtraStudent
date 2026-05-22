'use client';
import { useState } from 'react';
import { User, Course } from '@/types';
import api from '@/lib/api';
import { X, Loader2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  student: User | null;
  courses: Course[];
  onClose: () => void;
  onSave: () => void;
}

export default function StudentFormModal({ student, courses, onClose, onSave }: Props) {
  const [name, setName] = useState(student?.name || '');
  const [email, setEmail] = useState(student?.email || '');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState(student?.mobile || '');
  const [isActive, setIsActive] = useState(student?.isActive ?? true);
  const [selectedCourses, setSelectedCourses] = useState<string[]>(
    ((student?.assignedCourses || student?.enrolledCourses) as any[])?.map(
      (c: any) => typeof c === 'string' ? c : c._id
    ) || []
  );
  const [saving, setSaving] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const toggleCourse = (courseId: string) => {
    setSelectedCourses(prev =>
      prev.includes(courseId) ? prev.filter(c => c !== courseId) : [...prev, courseId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return toast.error('Name and email are required');
    if (!student && !password) return toast.error('Password is required for new students');
    if (password && password.length < 6) return toast.error('Password must be at least 6 characters');

    setSaving(true);
    try {
      let studentId = student?._id;

      if (student) {
        // Update basic info
        const updateData: any = { name, email, isActive, enrolledCourses: selectedCourses };
        if (mobile) updateData.mobile = mobile;
        await api.put(`/users/${student._id}`, updateData);

        toast.success('Student updated successfully');
      } else {
        // Create student
        const { data } = await api.post('/users', { name, email, password, role: 'student', enrolledCourses: selectedCourses });
        studentId = data.student?._id;
        toast.success('Student created successfully');
      }

      onSave();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save student');
    } finally {
      setSaving(false);
    }

  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <h3 className="font-display font-bold text-lg">
            {student ? 'Edit Student' : 'Create New Student'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Full Name *</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. Arjun Sharma"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="student@example.com"
            />
          </div>

          {!student && (
            <div>
              <label className="block text-sm font-medium mb-1.5">Password *</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 pr-10 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Share this password with the student. They can change it after login.</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5">Mobile Number</label>
            <input
              value={mobile}
              onChange={e => setMobile(e.target.value)}
              className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="+91 98765 43210"
            />
          </div>

          {student && (
            <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={e => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                Account Active {!isActive && <span className="text-red-500 text-xs">(student cannot login)</span>}
              </label>
            </div>
          )}

          {/* Assign Courses */}
          <div>
            <label className="block text-sm font-medium mb-2">Assign Courses</label>
            {courses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No courses available</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {courses.map(course => (
                  <label
                    key={course._id}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      selectedCourses.includes(course._id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-accent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCourses.includes(course._id)}
                      onChange={() => toggleCourse(course._id)}
                      className="w-4 h-4 accent-primary"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{course.title}</p>
                      <p className="text-xs text-muted-foreground">{course.category} · {course.level}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">{selectedCourses.length} course(s) selected</p>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors font-medium text-sm ml-auto"
            >
              {saving
                ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</>
                : student ? 'Update Student' : 'Create Student'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
