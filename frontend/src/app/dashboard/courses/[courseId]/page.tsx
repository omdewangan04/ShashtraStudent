'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Course, Progress, Module, Lesson, Quiz } from '@/types';
import { getLessonTypeIcon, formatDuration } from '@/lib/utils';
import { ChevronLeft, ChevronRight, CheckCircle, Lock, Play, FileText, BookOpen, Award, Download, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import QuizModal from '@/components/quiz/QuizModal';
import dynamic from 'next/dynamic';

const ReactPlayer = dynamic(() => import('react-player/lazy'), { ssr: false });

export default function CourseLearnPage() {
  const { courseId } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [activeLesson, setActiveLesson] = useState<{ module: Module; lesson: Lesson } | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeQuizModuleId, setActiveQuizModuleId] = useState<string>('');
  const [lastQuizScore, setLastQuizScore] = useState<number>(0);
  const [quizPassed, setQuizPassed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchData = useCallback(async (selectLesson = true) => {
    try {
      const [courseRes, progressRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/progress/${courseId}`),
      ]);
      const courseData: Course = courseRes.data.course;
      const prog: Progress = progressRes.data.progress;

      if (courseRes.data.success) setCourse(courseData);
      if (progressRes.data.success) {
        setProgress(prog);

        // Auto-select first unlocked incomplete lesson
        if (selectLesson && courseData?.modules?.length > 0) {
          let found = false;
          for (const mod of courseData.modules) {
            const modProg = prog.modules?.find((m: any) => m.moduleId === mod._id || m.moduleId?.toString() === mod._id);
            if (!modProg?.isUnlocked) continue;
            for (const lesson of mod.lessons) {
              const lProg = modProg.lessons?.find((l: any) => l.lessonId === lesson._id || l.lessonId?.toString() === lesson._id);
              if (!lProg?.completed) {
                setActiveLesson({ module: mod, lesson });
                found = true;
                break;
              }
            }
            if (found) break;
          }
          if (!found) {
            // All done — pick first lesson
            const firstMod = courseData.modules[0];
            if (firstMod?.lessons?.length > 0) {
              setActiveLesson({ module: firstMod, lesson: firstMod.lessons[0] });
            }
          }
        }
      }
    } catch (err) {
      toast.error('Failed to load course');
      router.back();
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const isLessonCompleted = (modId: string, lessonId: string) => {
    const mod = progress?.modules?.find(m => m.moduleId === modId || (m.moduleId as any)?.toString() === modId);
    return mod?.lessons?.find(l => l.lessonId === lessonId || (l.lessonId as any)?.toString() === lessonId)?.completed || false;
  };

  const isModuleUnlocked = (modId: string) => {
    return progress?.modules?.find(m => m.moduleId === modId || (m.moduleId as any)?.toString() === modId)?.isUnlocked || false;
  };

  const isModuleCompleted = (modId: string) => {
    return progress?.modules?.find(m => m.moduleId === modId || (m.moduleId as any)?.toString() === modId)?.completed || false;
  };

  const isModuleQuizPassed = (modId: string) => {
    return progress?.modules?.find(m => m.moduleId === modId || (m.moduleId as any)?.toString() === modId)?.quizPassed || false;
  };

  const allModuleLessonsDone = (mod: Module) => {
    const modProg = progress?.modules?.find(m => m.moduleId === mod._id || (m.moduleId as any)?.toString() === mod._id);
    if (!modProg) return false;
    return modProg.lessons.every(l => l.completed);
  };

  const openQuizForModule = async (mod: Module) => {
    const quizId = typeof mod.quizId === 'string' ? mod.quizId : (mod.quizId as any)?._id;
    if (!quizId) return;
    try {
      const { data } = await api.get(`/quizzes/${quizId}`);
      if (data.success) {
        setActiveQuiz(data.quiz);
        setActiveQuizModuleId(mod._id);
        setShowQuiz(true);
      }
    } catch {
      toast.error('Failed to load quiz');
    }
  };

  const handleMarkComplete = async () => {
    if (!activeLesson || !course) return;
    setCompleting(true);
    try {
      const { data } = await api.post(
        `/progress/${courseId}/lesson/${activeLesson.lesson._id}/complete`,
        { moduleId: activeLesson.module._id, timeSpent: activeLesson.lesson.duration }
      );
      if (data.success) {
        setProgress(data.progress);
        toast.success('Lesson marked as complete!');

        const updatedProg: Progress = data.progress;
        const mod = activeLesson.module;
        const modProg = updatedProg.modules?.find((m: any) =>
          m.moduleId === mod._id || m.moduleId?.toString() === mod._id
        );
        const allLessonsDone = modProg?.lessons?.every((l: any) => l.completed);
        const hasQuiz = !!mod.quizId;

        // If all lessons in this module are done and it has a quiz → show quiz
        if (allLessonsDone && hasQuiz && !modProg?.quizPassed) {
          toast('📝 Complete the module quiz to continue!', { duration: 3000 });
          setTimeout(() => openQuizForModule(mod), 800);
        } else if (updatedProg.isCompleted) {
          // No quiz in course, all done
          toast.success('🎉 Congratulations! Course completed!', { duration: 5000 });
          setQuizPassed(true);
        }
      }
    } catch (err) {
      toast.error('Failed to update progress');
    } finally {
      setCompleting(false);
    }
  };

  const handleQuizComplete = async (passed: boolean, score: number, courseCompleted: boolean) => {
    setShowQuiz(false);
    setLastQuizScore(score);
    setQuizPassed(passed);

    // Refresh progress
    await fetchData(false);

    if (passed) {
      if (courseCompleted) {
        toast.success('🎉 Course completed!', { duration: 5000 });
      } else {
        toast.success('Quiz passed! Next module unlocked 🎉');
      }
    } else {
      toast.error(`Quiz score: ${score}%. Need ${activeQuiz?.passingScore || 60}% to pass. Try again!`);
    }
  };

  const navigateLesson = (direction: 'prev' | 'next') => {
    if (!course || !activeLesson) return;
    const allLessons: { module: Module; lesson: Lesson }[] = [];
    course.modules.forEach(mod => {
      mod.lessons.forEach(lesson => allLessons.push({ module: mod, lesson }));
    });
    const idx = allLessons.findIndex(
      l => l.lesson._id === activeLesson.lesson._id && l.module._id === activeLesson.module._id
    );
    const next = direction === 'next' ? idx + 1 : idx - 1;
    if (next >= 0 && next < allLessons.length) {
      const target = allLessons[next];
      if (!isModuleUnlocked(target.module._id)) {
        toast.error('Complete the previous module quiz first');
        return;
      }
      setActiveLesson(target);
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!course) return null;

  const lessonCompleted = activeLesson
    ? isLessonCompleted(activeLesson.module._id, activeLesson.lesson._id)
    : false;

  const courseIsComplete = progress?.isCompleted || false;

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden -m-4 md:-m-6">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} flex-shrink-0 border-r border-border bg-card overflow-y-auto transition-all duration-300`}>
        <div className="p-4 border-b border-border">
          <Link href="/dashboard/courses" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-3 transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to courses
          </Link>
          <h2 className="font-semibold text-sm line-clamp-2">{course.title}</h2>
          <div className="mt-2 w-full bg-muted rounded-full h-1.5">
            <div className="bg-primary h-1.5 rounded-full transition-all" style={{ width: `${progress?.overallProgress || 0}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">{progress?.overallProgress || 0}% lessons complete</p>

        </div>

        <div className="p-2">
          {course.modules.map((mod, mIdx) => {
            const unlocked = isModuleUnlocked(mod._id);
            const quizPassed = isModuleQuizPassed(mod._id);
            const modComplete = isModuleCompleted(mod._id);
            const allDone = allModuleLessonsDone(mod);
            const hasQuiz = !!mod.quizId;

            return (
              <div key={mod._id} className="mb-2">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {unlocked ? (
                    modComplete ? <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" /> : <BookOpen className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span className="truncate flex-1">{mod.title}</span>
                  {!unlocked && <span className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">Locked</span>}
                  {modComplete && <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />}
                </div>

                {unlocked && (
                  <div className="ml-3 border-l border-border pl-3 mt-1 space-y-0.5">
                    {mod.lessons.map((lesson) => {
                      const done = isLessonCompleted(mod._id, lesson._id);
                      const isActive = activeLesson?.lesson._id === lesson._id;
                      return (
                        <button
                          key={lesson._id}
                          onClick={() => setActiveLesson({ module: mod, lesson })}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-colors ${
                            isActive ? 'bg-primary/10 text-primary' : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {done
                            ? <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                            : <span className="text-sm flex-shrink-0">{getLessonTypeIcon(lesson.type)}</span>
                          }
                          <span className="truncate">{lesson.title}</span>
                          <span className="ml-auto text-muted-foreground">{lesson.duration}m</span>
                        </button>
                      );
                    })}

                    {/* Quiz button — show for any module with a quiz once all lessons done */}
                    {hasQuiz && (
                      <button
                        onClick={() => openQuizForModule(mod)}
                        disabled={!allDone}
                        title={!allDone ? 'Complete all lessons in this module first' : quizPassed ? 'Quiz passed!' : 'Take the module quiz'}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-colors ${
                          quizPassed
                            ? 'text-green-500 cursor-default'
                            : !allDone
                            ? 'opacity-40 cursor-not-allowed text-muted-foreground'
                            : 'hover:bg-accent text-orange-500 hover:text-orange-600 font-medium'
                        }`}
                      >
                        {quizPassed ? <Award className="w-3.5 h-3.5 flex-shrink-0" /> : <span className="flex-shrink-0">📝</span>}
                        <span className="truncate">{quizPassed ? 'Quiz Passed ✓' : 'Take Quiz'}</span>
                        {!quizPassed && allDone && <span className="ml-auto text-orange-500 font-bold">!</span>}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 p-3 border-b border-border bg-card/50 sticky top-0 z-10 backdrop-blur-sm">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors">
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {activeLesson && (
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium truncate">{activeLesson.lesson.title}</h3>
              <p className="text-xs text-muted-foreground">{activeLesson.module.title}</p>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button onClick={() => navigateLesson('prev')} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => navigateLesson('next')} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {activeLesson ? (
          <div className="p-6 max-w-4xl mx-auto">
            <LessonContent lesson={activeLesson.lesson} />

            <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
              {!lessonCompleted ? (
                <button
                  onClick={handleMarkComplete}
                  disabled={completing}
                  className="flex items-center gap-2 bg-primary text-primary-foreground font-medium px-6 py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all"
                >
                  {completing ? (
                    <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving...</>
                  ) : (
                    <><CheckCircle className="w-4 h-4" />Mark as Complete</>
                  )}
                </button>
              ) : (
                <div className="flex items-center gap-2 text-green-600 font-medium">
                  <CheckCircle className="w-5 h-5" /> Lesson Completed
                </div>
              )}

              {/* Show quiz trigger button if module lessons done but quiz not passed */}
              {activeLesson.module.quizId && allModuleLessonsDone(activeLesson.module) && !isModuleQuizPassed(activeLesson.module._id) && (
                <button
                  onClick={() => openQuizForModule(activeLesson.module)}
                  className="flex items-center gap-2 bg-orange-500 text-white font-medium px-5 py-2.5 rounded-xl hover:bg-orange-600 transition-colors"
                >
                  <span>📝</span> Take Module Quiz
                </button>
              )}

              <button
                onClick={() => navigateLesson('next')}
                className="flex items-center gap-2 bg-muted hover:bg-accent text-foreground font-medium px-6 py-2.5 rounded-xl transition-colors"
              >
                Next Lesson <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Select a lesson to begin</p>
          </div>
        )}
      </div>

      {showQuiz && activeQuiz && (
        <QuizModal
          quiz={activeQuiz}
          courseId={courseId as string}
          moduleId={activeQuizModuleId}
          onClose={() => setShowQuiz(false)}
          onComplete={handleQuizComplete}
        />
      )}

    </div>
  );
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  if (lesson.type === 'video') {
    return (
      <div>
        <div className="aspect-video bg-black rounded-2xl overflow-hidden mb-4">
          {lesson.content ? (
            <ReactPlayer url={lesson.content} controls width="100%" height="100%" />
          ) : (
            <div className="flex items-center justify-center h-full text-white/50">
              <div className="text-center">
                <Play className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Video content will be displayed here</p>
              </div>
            </div>
          )}
        </div>
        <h2 className="font-display text-xl font-bold mb-2">{lesson.title}</h2>
        {lesson.description && <p className="text-muted-foreground">{lesson.description}</p>}
      </div>
    );
  }

  if (lesson.type === 'pdf') {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">{lesson.title}</h2>
        {lesson.content ? (
          <div className="bg-card border border-border rounded-2xl p-8 text-center">
            <FileText className="w-12 h-12 text-primary mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">PDF document available for download</p>
            <a
              href={lesson.content}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors"
            >
              <Download className="w-4 h-4" /> Download PDF
            </a>
          </div>
        ) : (
          <div className="bg-muted rounded-2xl p-8 text-center text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>PDF not uploaded yet</p>
          </div>
        )}
        {lesson.description && <p className="text-muted-foreground mt-4">{lesson.description}</p>}
      </div>
    );
  }

  // notes / text
  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-4">{lesson.title}</h2>
      <div className="bg-card border border-border rounded-2xl p-6">
        <pre className="text-sm leading-relaxed whitespace-pre-wrap font-sans text-foreground">
          {lesson.content || lesson.description || 'No content available.'}
        </pre>
      </div>
    </div>
  );
}
