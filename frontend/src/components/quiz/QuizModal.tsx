'use client';
import { useState, useEffect, useCallback } from 'react';
import { Quiz } from '@/types';
import api from '@/lib/api';
import { X, ChevronRight, CheckCircle, XCircle, Clock, Award, AlertCircle, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  quiz: Quiz;
  courseId: string;
  moduleId: string;
  onClose: () => void;
  onComplete: (passed: boolean, score: number, courseCompleted: boolean) => void;
}

export default function QuizModal({ quiz, courseId, moduleId, onClose, onComplete }: Props) {
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(quiz.questions.length).fill(null));
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(quiz.timeLimit ? quiz.timeLimit * 60 : 0);
  const [startTime, setStartTime] = useState<number>(0);
  const [remainingAttempts, setRemainingAttempts] = useState<number>(quiz.maxAttempts);

  // Fetch remaining attempts on mount
  useEffect(() => {
    api.get(`/quizzes/${quiz._id}/attempts`).then(({ data }) => {
      if (data.success) {
        setRemainingAttempts(data.remainingAttempts ?? quiz.maxAttempts);
      }
    }).catch(() => {});
  }, [quiz._id, quiz.maxAttempts]);

  useEffect(() => {
    if (step !== 'quiz' || !quiz.timeLimit) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(interval); handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step, quiz.timeLimit]);

  const handleStart = () => {
    setStep('quiz');
    setStartTime(Date.now());
  };

  const handleAnswer = (optionIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = optionIdx;
    setAnswers(newAnswers);
  };

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const timeTaken = Math.round((Date.now() - startTime) / 60000);
      // Send answers as plain numbers (indices) — what backend expects
      const formattedAnswers = answers.map(a => a ?? -1);

      const { data } = await api.post(`/quizzes/${quiz._id}/submit`, {
        answers: formattedAnswers,
        timeTaken,
        courseId,
        moduleId,
      });

      if (data.success) {
        setResult(data);
        setStep('result');
        if (data.passed) {
          toast.success(
            data.courseCompleted
              ? '🎉 Course completed!'
              : '✅ Quiz passed! Next module unlocked!',
            { duration: 4000 }
          );
        }
        setRemainingAttempts(prev => Math.max(0, prev - 1));
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to submit quiz';
      toast.error(msg);
      if (msg.includes('Maximum')) {
        // No more attempts
        setRemainingAttempts(0);
      }
    } finally {
      setSubmitting(false);
    }
  }, [answers, quiz._id, courseId, moduleId, startTime, submitting]);

  const handleRetry = () => {
    setStep('intro');
    setAnswers(new Array(quiz.questions.length).fill(null));
    setCurrentQ(0);
    setTimeLeft(quiz.timeLimit ? quiz.timeLimit * 60 : 0);
    setResult(null);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h3 className="font-display font-bold text-lg">{quiz.title}</h3>
            {quiz.description && <p className="text-sm text-muted-foreground">{quiz.description}</p>}
          </div>
          {step !== 'quiz' && (
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
          {step === 'quiz' && quiz.timeLimit > 0 && (
            <div className={`flex items-center gap-2 font-mono font-bold px-3 py-1.5 rounded-lg ${timeLeft < 60 ? 'bg-destructive/10 text-destructive' : 'bg-muted text-foreground'}`}>
              <Clock className="w-4 h-4" />
              {formatTime(timeLeft)}
            </div>
          )}
        </div>

        {/* Intro */}
        {step === 'intro' && (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📝</span>
            </div>
            <h4 className="font-semibold text-xl mb-2">Ready for the quiz?</h4>
            <div className="grid grid-cols-3 gap-3 my-6 text-sm">
              <div className="bg-muted rounded-xl p-3">
                <p className="font-bold text-lg">{quiz.questions.length}</p>
                <p className="text-muted-foreground">Questions</p>
              </div>
              <div className="bg-muted rounded-xl p-3">
                <p className="font-bold text-lg">{quiz.passingScore}%</p>
                <p className="text-muted-foreground">Pass Score</p>
              </div>
              <div className="bg-muted rounded-xl p-3">
                <p className={`font-bold text-lg ${remainingAttempts <= 1 ? 'text-destructive' : ''}`}>{remainingAttempts}</p>
                <p className="text-muted-foreground">Attempts Left</p>
              </div>
            </div>
            {remainingAttempts <= 0 ? (
              <div className="flex items-center gap-2 text-destructive bg-destructive/10 rounded-xl px-4 py-3 mb-4 justify-center">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">No attempts remaining. Contact your instructor.</span>
              </div>
            ) : (
              <>
                <p className="text-muted-foreground text-sm mb-6">
                  {quiz.timeLimit ? `You have ${quiz.timeLimit} minutes to complete this quiz.` : 'No time limit for this quiz.'}
                  {' '}Score {quiz.passingScore}% or above to pass.
                </p>
                <button onClick={handleStart} className="bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-xl hover:bg-primary/90 transition-colors">
                  Start Quiz
                </button>
              </>
            )}
          </div>
        )}

        {/* Quiz */}
        {step === 'quiz' && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm text-muted-foreground">Question {currentQ + 1} of {quiz.questions.length}</span>
              <div className="flex gap-1">
                {quiz.questions.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentQ(i)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      i === currentQ ? 'bg-primary' : answers[i] !== null ? 'bg-green-500' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>

            <h4 className="font-semibold text-lg mb-6">{quiz.questions[currentQ].question}</h4>

            <div className="space-y-3 mb-8">
              {quiz.questions[currentQ].options.map((option, oIdx) => (
                <button
                  key={oIdx}
                  onClick={() => handleAnswer(oIdx)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    answers[currentQ] === oIdx
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50 hover:bg-accent'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-sm font-medium flex-shrink-0 ${
                    answers[currentQ] === oIdx ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
                  }`}>
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  {option}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {currentQ > 0 && (
                <button onClick={() => setCurrentQ(currentQ - 1)} className="px-5 py-2.5 rounded-xl border border-border hover:bg-accent transition-colors text-sm font-medium">
                  Previous
                </button>
              )}
              {currentQ < quiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQ(currentQ + 1)}
                  className="ml-auto flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting || answers.some(a => a === null)}
                  className="ml-auto bg-primary text-primary-foreground px-5 py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm font-medium"
                  title={answers.some(a => a === null) ? 'Answer all questions before submitting' : ''}
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </span>
                  ) : 'Submit Quiz'}
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              {answers.filter(a => a !== null).length} / {quiz.questions.length} answered
            </p>
          </div>
        )}

        {/* Result */}
        {step === 'result' && result && (
          <div className="p-6">
            <div className={`text-center mb-6 p-6 rounded-2xl ${result.passed ? 'bg-green-500/10 border border-green-500/20' : 'bg-destructive/10 border border-destructive/20'}`}>
              <div className="text-5xl mb-3">{result.passed ? '🏆' : '😔'}</div>
              <h4 className={`font-display font-bold text-2xl mb-1 ${result.passed ? 'text-green-600' : 'text-destructive'}`}>
                {result.passed ? 'Passed!' : 'Not Passed'}
              </h4>
              <p className="text-4xl font-bold">{result.score ?? result.percentage}%</p>
              <p className="text-muted-foreground text-sm mt-1">
                {result.passed
                  ? `Required ${quiz.passingScore}% — You did it!`
                  : `Required ${quiz.passingScore}% to pass. ${remainingAttempts > 0 ? `${remainingAttempts} attempt(s) remaining.` : 'No attempts remaining.'}`}
              </p>
              {result.passed && result.courseCompleted && (
                <div className="mt-3 inline-flex items-center gap-2 bg-green-600 text-white px-4 py-1.5 rounded-full text-sm font-medium">
                  <Award className="w-4 h-4" /> Course Completed!
                </div>
              )}
            </div>

            {/* Answer Review */}
            {result.evaluatedAnswers && result.evaluatedAnswers.length > 0 && (
              <div className="space-y-3 mb-6">
                <h5 className="font-semibold">Answer Review</h5>
                {result.evaluatedAnswers.map((ans: any, i: number) => (
                  <div key={i} className={`p-4 rounded-xl border ${ans.isCorrect ? 'border-green-500/30 bg-green-500/5' : 'border-destructive/30 bg-destructive/5'}`}>
                    <div className="flex items-start gap-2">
                      {ans.isCorrect
                        ? <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        : <XCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                      }
                      <div className="flex-1">
                        <p className="text-sm font-medium">{ans.question}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Your answer: <span className={ans.isCorrect ? 'text-green-600' : 'text-destructive'}>
                            {ans.options?.[ans.selectedAnswer] ?? ans.options?.[ans.selectedOption] ?? 'Not answered'}
                          </span>
                        </p>
                        {!ans.isCorrect && ans.correctAnswer !== undefined && (
                          <p className="text-xs text-green-600 mt-0.5">
                            Correct: {ans.options?.[ans.correctAnswer]}
                          </p>
                        )}
                        {ans.explanation && (
                          <p className="text-xs text-muted-foreground mt-1 italic">{ans.explanation}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              {!result.passed && remainingAttempts > 0 && (
                <button
                  onClick={handleRetry}
                  className="flex-1 flex items-center justify-center gap-2 border border-border px-5 py-2.5 rounded-xl hover:bg-accent transition-colors text-sm font-medium"
                >
                  <RotateCcw className="w-4 h-4" /> Try Again
                </button>
              )}
              <button
                onClick={() => {
                  onClose();
                  onComplete(result.passed, result.score ?? result.percentage ?? 0, result.courseCompleted ?? false);
                }}
                className="flex-1 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors text-sm font-medium"
              >
                {result.passed ? (result.courseCompleted ? 'Finish Course 🎉' : 'Continue Learning →') : 'Close'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
