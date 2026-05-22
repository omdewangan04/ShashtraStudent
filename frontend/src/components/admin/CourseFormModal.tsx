'use client';
import { useState, useEffect } from 'react';
import { Course, Module, Lesson } from '@/types';
import api from '@/lib/api';
import { X, Plus, Trash2, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getThumbnailUrl } from '@/lib/utils';

interface Props {
  course: Course | null;
  onClose: () => void;
  onSave: (course?: Course) => void;
}

const emptyLesson = (): Omit<Lesson, '_id'> => ({
  title: '',
  type: 'video',
  content: '',
  duration: 10,
  order: 0,
  isPreview: false,
});

const emptyModule = (): Omit<Module, '_id' | 'quizId'> => ({
  title: '',
  description: '',
  order: 0,
  isLocked: true,
  lessons: [],
});

export default function CourseFormModal({ course, onClose, onSave }: Props) {
  const [title, setTitle] = useState(course?.title || '');
  const [description, setDescription] = useState(course?.description || '');
  const [shortDescription, setShortDescription] = useState(course?.shortDescription || '');
  const [category, setCategory] = useState(course?.category || 'General');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(course?.level || 'beginner');
  const [tags, setTags] = useState(course?.tags?.join(', ') || '');
  const [isPublished, setIsPublished] = useState(course?.isPublished || false);
  const [modules, setModules] = useState<any[]>(course?.modules || []);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(course?.thumbnail ? getThumbnailUrl(course.thumbnail) : '');
  const [saving, setSaving] = useState(false);
  const [expandedModule, setExpandedModule] = useState<number | null>(0);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid image format. Allowed formats: JPG, JPEG, PNG, WEBP');
        e.target.value = ''; // Clear selection
        return;
      }
      
      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error('Image size too large. Maximum size is 5MB');
        e.target.value = ''; // Clear selection
        return;
      }

      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const addModule = () => {
    const mod = { ...emptyModule(), order: modules.length, isLocked: modules.length > 0 };
    setModules([...modules, { ...mod, lessons: [] }]);
    setExpandedModule(modules.length);
  };

  const removeModule = (idx: number) => {
    setModules(modules.filter((_, i) => i !== idx));
  };

  const updateModule = (idx: number, field: string, value: any) => {
    const updated = [...modules];
    updated[idx] = { ...updated[idx], [field]: value };
    setModules(updated);
  };

  const addLesson = (modIdx: number) => {
    const updated = [...modules];
    updated[modIdx].lessons = [...(updated[modIdx].lessons || []), { ...emptyLesson(), order: updated[modIdx].lessons.length }];
    setModules(updated);
  };

  const removeLesson = (modIdx: number, lessonIdx: number) => {
    const updated = [...modules];
    updated[modIdx].lessons = updated[modIdx].lessons.filter((_: any, i: number) => i !== lessonIdx);
    setModules(updated);
  };

  const updateLesson = (modIdx: number, lessonIdx: number, field: string, value: any) => {
    const updated = [...modules];
    updated[modIdx].lessons[lessonIdx] = { ...updated[modIdx].lessons[lessonIdx], [field]: value };
    setModules(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Course title is required');
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('shortDescription', shortDescription);
      formData.append('category', category);
      formData.append('level', level);
      formData.append('tags', tags);
      formData.append('isPublished', String(isPublished));
      formData.append('modules', JSON.stringify(modules));
      if (thumbnail) formData.append('thumbnail', thumbnail);

      if (course) {
        const { data } = await api.put(`/courses/${course._id}`, formData, { headers: { 'Content-Type': undefined } });
        toast.success('Course updated!');
        onSave(data.course);
      } else {
        const { data } = await api.post('/courses', formData, { headers: { 'Content-Type': undefined } });
        toast.success('Course created!');
        onSave(data.course);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const CATEGORIES = ['Web Development', 'Data Science', 'Marketing', 'Design', 'Business', 'Finance', 'IT & Software', 'General'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <h3 className="font-display font-bold text-lg">{course ? 'Edit Course' : 'Create Course'}</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Course Title *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} required
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. Introduction to Web Development" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Short Description</label>
              <input value={shortDescription} onChange={e => setShortDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary" placeholder="One-line summary" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Full Description *</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} required
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Level</label>
              <select value={level} onChange={e => setLevel(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Tags (comma separated)</label>
              <input value={tags} onChange={e => setTags(e.target.value)}
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary" placeholder="html, css, javascript" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Thumbnail</label>
              <input type="file" accept="image/*" onChange={handleThumbnailChange}
                className="w-full px-4 py-2 bg-muted border border-border rounded-xl text-sm" />
              {thumbnailPreview && <img src={thumbnailPreview} alt="Preview" className="mt-2 h-24 w-full object-cover rounded-lg" />}
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isPublished" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} className="w-4 h-4 accent-primary" />
              <label htmlFor="isPublished" className="text-sm font-medium">Publish course (visible to students)</label>
            </div>
          </div>

          {/* Modules */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold">Course Modules</h4>
              <button type="button" onClick={addModule} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                <Plus className="w-4 h-4" /> Add Module
              </button>
            </div>

            <div className="space-y-3">
              {modules.map((mod, mIdx) => (
                <div key={mIdx} className="border border-border rounded-xl overflow-hidden">
                  <div
                    className="flex items-center gap-3 p-3 bg-muted cursor-pointer"
                    onClick={() => setExpandedModule(expandedModule === mIdx ? null : mIdx)}
                  >
                    {expandedModule === mIdx ? <ChevronUp className="w-4 h-4 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 flex-shrink-0" />}
                    <input
                      value={mod.title}
                      onChange={e => { e.stopPropagation(); updateModule(mIdx, 'title', e.target.value); }}
                      onClick={e => e.stopPropagation()}
                      placeholder={`Module ${mIdx + 1} title`}
                      className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
                    />
                    <button type="button" onClick={e => { e.stopPropagation(); removeModule(mIdx); }} className="text-destructive hover:bg-destructive/10 p-1 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {expandedModule === mIdx && (
                    <div className="p-4 space-y-3">
                      <div className="flex gap-3">
                        <input value={mod.description || ''} onChange={e => updateModule(mIdx, 'description', e.target.value)}
                          className="flex-1 px-3 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Module description" />
                        <label className="flex items-center gap-1.5 text-xs">
                          <input type="checkbox" checked={mod.isLocked} onChange={e => updateModule(mIdx, 'isLocked', e.target.checked)} className="accent-primary" />
                          Locked initially
                        </label>
                      </div>

                      {/* Lessons */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-medium text-muted-foreground">LESSONS</p>
                          <button type="button" onClick={() => addLesson(mIdx)} className="text-xs text-primary hover:underline flex items-center gap-1">
                            <Plus className="w-3 h-3" /> Add Lesson
                          </button>
                        </div>
                        <div className="space-y-2">
                          {(mod.lessons || []).map((lesson: any, lIdx: number) => (
                            <div key={lIdx} className="flex gap-2 items-start p-2 bg-background rounded-lg">
                              <div className="flex-1 grid grid-cols-2 gap-2">
                                <input value={lesson.title} onChange={e => updateLesson(mIdx, lIdx, 'title', e.target.value)}
                                  className="col-span-2 px-2.5 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none" placeholder="Lesson title" />
                                <select value={lesson.type} onChange={e => updateLesson(mIdx, lIdx, 'type', e.target.value)}
                                  className="px-2.5 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none">
                                  <option value="video">Video</option>
                                  <option value="pdf">PDF</option>
                                  <option value="notes">Notes</option>
                                  <option value="text">Text</option>
                                </select>
                                <input type="number" value={lesson.duration} onChange={e => updateLesson(mIdx, lIdx, 'duration', parseInt(e.target.value))}
                                  className="px-2.5 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none" placeholder="Duration (min)" min="1" />
                                {lesson.type === 'notes' || lesson.type === 'text' ? (
                                  <textarea value={lesson.content || ''} onChange={e => updateLesson(mIdx, lIdx, 'content', e.target.value)}
                                    className="col-span-2 px-2.5 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none resize-none" rows={2} placeholder="Content..." />
                                ) : (
                                  <input value={lesson.content || ''} onChange={e => updateLesson(mIdx, lIdx, 'content', e.target.value)}
                                    className="col-span-2 px-2.5 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none" placeholder="URL or leave for upload later" />
                                )}
                              </div>
                              <button type="button" onClick={() => removeLesson(mIdx, lIdx)} className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg mt-1 transition-colors flex-shrink-0">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                          {mod.lessons?.length === 0 && (
                            <p className="text-xs text-muted-foreground text-center py-2">No lessons yet. Click "Add Lesson".</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {modules.length === 0 && (
                <div className="text-center py-6 border border-dashed border-border rounded-xl text-muted-foreground text-sm">
                  No modules yet. Click "Add Module" to start building your course.
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2 border-t border-border">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-accent transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors font-medium text-sm ml-auto">
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : course ? 'Update Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
