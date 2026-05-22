'use client';
import { useState, useEffect } from 'react';
import { Quiz, Course } from '@/types';
import api from '@/lib/api';
import { X, Plus, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface FetchedModule {
  _id: string;
  title: string;
  courseId: {
    _id: string;
    title: string;
  };
}

interface Props {
  quiz: Quiz | null;
  courses: Course[];
  onClose: () => void;
  onSave: () => void;
}

interface QuestionDraft {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

const emptyQuestion = (): QuestionDraft => ({
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  explanation: '',
  points: 1,
});

export default function QuizFormModal({ quiz, courses, onClose, onSave }: Props) {
  const [title, setTitle] = useState(quiz?.title || '');
  const [description, setDescription] = useState(quiz?.description || '');
  const [courseId, setCourseId] = useState(quiz?.courseId || '');
  const [moduleId, setModuleId] = useState(quiz?.moduleId || '');
  const [passingScore, setPassingScore] = useState(quiz?.passingScore || 70);
  const [timeLimit, setTimeLimit] = useState(quiz?.timeLimit || 0);
  const [maxAttempts, setMaxAttempts] = useState(quiz?.maxAttempts || 3);
  const [isActive, setIsActive] = useState(quiz?.isActive ?? true);
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    quiz?.questions?.map(q => ({
      question: q.question,
      options: [...q.options],
      correctAnswer: q.correctAnswer || 0,
      explanation: q.explanation || '',
      points: q.points,
    })) || [emptyQuestion()]
  );
  const [saving, setSaving] = useState(false);
  const [fetchedModules, setFetchedModules] = useState<FetchedModule[]>([]);

  useEffect(() => {
    api.get('/modules')
      .then(({ data }) => {
        setFetchedModules(data || []);
      })
      .catch(() => {
        toast.error('Failed to load modules');
      });
  }, []);

  const filteredModules = courseId
    ? fetchedModules.filter(m => m.courseId?._id === courseId)
    : fetchedModules;

  const handleModuleChange = (selectedModId: string) => {
    setModuleId(selectedModId);
    if (selectedModId) {
      const found = fetchedModules.find(m => m._id === selectedModId);
      if (found && found.courseId && found.courseId._id) {
        setCourseId(found.courseId._id);
      }
    }
  };

  const addQuestion = () => setQuestions([...questions, emptyQuestion()]);

  const removeQuestion = (idx: number) => {
    if (questions.length === 1) return toast.error('At least one question is required');
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx: number, field: keyof QuestionDraft, value: any) => {
    const updated = [...questions];
    updated[idx] = { ...updated[idx], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qIdx: number, oIdx: number, value: string) => {
    const updated = [...questions];
    updated[qIdx].options[oIdx] = value;
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Quiz title required');
    if (!courseId) return toast.error('Please select a course');
    if (!moduleId) return toast.error('Please select a module');
    for (const q of questions) {
      if (!q.question.trim()) return toast.error('All questions must have text');
      if (q.options.some(o => !o.trim())) return toast.error('All options must be filled');
    }

    setSaving(true);
    try {
      const payload = { title, description, courseId, moduleId, passingScore, timeLimit, maxAttempts, isActive, questions };
      if (quiz) {
        await api.put(`/quizzes/${quiz._id}`, payload);
        toast.success('Quiz updated!');
      } else {
        await api.post('/quizzes', payload);
        toast.success('Quiz created!');
      }
      onSave();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save quiz');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <h3 className="font-display font-bold text-lg">{quiz ? 'Edit Quiz' : 'Create Quiz'}</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Quiz Title *</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g. HTML Fundamentals Quiz"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <input
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Optional quiz description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Course *</label>
              <select
                value={courseId}
                onChange={e => { setCourseId(e.target.value); setModuleId(''); }}
                required
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select a course</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Attach to Module *</label>
              <select
                value={moduleId}
                onChange={e => handleModuleChange(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select a module</option>
                {filteredModules.map(m => (
                  <option key={m._id} value={m._id}>
                    {m.title} {m.courseId?.title ? `— ${m.courseId.title}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Passing Score (%)</label>
              <input
                type="number"
                value={passingScore}
                onChange={e => setPassingScore(parseInt(e.target.value))}
                min="1" max="100"
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Time Limit (minutes, 0 = no limit)</label>
              <input
                type="number"
                value={timeLimit}
                onChange={e => setTimeLimit(parseInt(e.target.value))}
                min="0"
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Max Attempts</label>
              <input
                type="number"
                value={maxAttempts}
                onChange={e => setMaxAttempts(parseInt(e.target.value))}
                min="1"
                className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex items-center gap-3 pt-5">
              <input
                type="checkbox"
                id="isActiveQuiz"
                checked={isActive}
                onChange={e => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <label htmlFor="isActiveQuiz" className="text-sm font-medium">Quiz Active</label>
            </div>
          </div>

          {/* Questions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold">Questions ({questions.length})</h4>
              <button
                type="button"
                onClick={addQuestion}
                className="flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                <Plus className="w-4 h-4" /> Add Question
              </button>
            </div>

            <div className="space-y-4">
              {questions.map((q, qIdx) => (
                <div key={qIdx} className="border border-border rounded-xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-medium text-muted-foreground flex-shrink-0 mt-2">Q{qIdx + 1}</span>
                    <textarea
                      value={q.question}
                      onChange={e => updateQuestion(qIdx, 'question', e.target.value)}
                      rows={2}
                      className="flex-1 px-3 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                      placeholder="Enter your question..."
                    />
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIdx)}
                      className="text-destructive hover:bg-destructive/10 p-1.5 rounded-lg transition-colors flex-shrink-0 mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 ml-7">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={q.correctAnswer === oIdx}
                          onChange={() => updateQuestion(qIdx, 'correctAnswer', oIdx)}
                          className="accent-primary flex-shrink-0"
                          title="Mark as correct answer"
                        />
                        <input
                          value={opt}
                          onChange={e => updateOption(qIdx, oIdx, e.target.value)}
                          className={`flex-1 px-2.5 py-1.5 bg-muted border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-primary transition-colors ${
                            q.correctAnswer === oIdx
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-border'
                          }`}
                          placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground ml-7">Click radio button to mark correct answer</p>

                  <div className="grid grid-cols-2 gap-2 ml-7">
                    <input
                      value={q.explanation}
                      onChange={e => updateQuestion(qIdx, 'explanation', e.target.value)}
                      className="px-2.5 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none"
                      placeholder="Explanation (optional)"
                    />
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-muted-foreground flex-shrink-0">Points:</label>
                      <input
                        type="number"
                        value={q.points}
                        onChange={e => updateQuestion(qIdx, 'points', parseInt(e.target.value))}
                        min="1"
                        className="w-16 px-2 py-1.5 bg-muted border border-border rounded-lg text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
                : quiz ? 'Update Quiz' : 'Create Quiz'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
