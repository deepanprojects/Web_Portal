'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { MCQExam, MCQExamAttempt, Question } from '@/types';
import { submitExamAttemptAction } from '@/lib/actions/portal.actions';
import { 
  HelpCircle, Clock, CheckCircle2, AlertCircle, 
  Play, ClipboardList, Loader2, Sparkles, Award
} from 'lucide-react';

interface MCQTakerProps {
  exams: MCQExam[];
  pastAttempts: MCQExamAttempt[];
  studentId: string;
  studentRegNo: string;
  studentName: string;
}

export default function MCQTaker({ 
  exams, pastAttempts, studentId, studentRegNo, studentName 
}: MCQTakerProps) {
  // Test navigation states
  const [selectedExam, setSelectedExam] = useState<MCQExam | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  
  // Timer states
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  const [isPending, startTransition] = useTransition();

  // Handle timer ticks
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false);
      handleAutoEvaluate(true); // force auto submit on timeout
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  // Start exam
  const handleStartExam = (exam: MCQExam) => {
    setSelectedExam(exam);
    setAnswers({});
    
    // 1. Randomize questions out of the exam questions pool
    const pool = exam.questions;
    const count = exam.totalQuestionsToAsk || pool.length;
    const randomized = [...pool].sort(() => 0.5 - Math.random()).slice(0, count);
    
    setActiveQuestions(randomized);
    setTimeLeft(exam.durationMinutes * 60);
    setTimerActive(true);
  };

  const handleSelectOption = (questionId: string, option: 'A' | 'B' | 'C' | 'D') => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  // Evaluate scores
  const handleAutoEvaluate = (isTimeout = false) => {
    if (!selectedExam) return;

    if (!isTimeout && !confirm('Are you sure you want to submit your answers?')) return;

    setTimerActive(false);

    // Calculate score
    let score = 0;
    activeQuestions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    const totalQuestions = activeQuestions.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    const payload: Omit<MCQExamAttempt, 'id' | 'completedAt'> = {
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      studentId,
      studentRegisterNumber: studentRegNo,
      studentName,
      score,
      totalQuestions,
      percentage,
      answers
    };

    startTransition(async () => {
      const res = await submitExamAttemptAction(payload);
      if (res.success) {
        alert(isTimeout 
          ? `Time is up! Exam auto-submitted. Score: ${score}/${totalQuestions}` 
          : `Exam submitted successfully! Score: ${score}/${totalQuestions} (${percentage}%)`
        );
        window.location.reload();
      } else {
        alert(res.error || 'Failed to submit exam attempt.');
      }
    });
  };

  // Helper to format remaining time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Active testing overlay interface
  if (selectedExam) {
    return (
      <div className="min-h-[80vh] bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col justify-between shadow-2xl animate-zoom-in text-xs">
        {/* Header with Timer */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">{selectedExam.title}</h2>
            <p className="text-slate-400 text-[10px] uppercase font-semibold mt-0.5">
              Subject Code: {selectedExam.subjectCode} • Department of {selectedExam.department}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-sm shadow animate-pulse">
            <Clock className="h-4.5 w-4.5" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Questions Body */}
        <div className="flex-1 space-y-6 overflow-y-auto pr-1 max-h-[55vh]">
          {activeQuestions.map((q, idx) => (
            <div key={q.id} className="bg-slate-950/40 border border-slate-850 p-5 rounded-xl space-y-4">
              <h4 className="font-bold text-amber-500">Question {idx + 1} of {activeQuestions.length}</h4>
              <p className="text-sm font-semibold text-white leading-relaxed">{q.questionText}</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs font-medium">
                {(['A', 'B', 'C', 'D'] as const).map(opt => {
                  const isSelected = answers[q.id] === opt;
                  const optionLabel = opt === 'A' ? q.optionA : opt === 'B' ? q.optionB : opt === 'C' ? q.optionC : q.optionD;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-amber-500 border-amber-500 text-slate-950 shadow shadow-amber-500/10 font-bold'
                          : 'bg-slate-950 border-slate-850 text-slate-350 hover:bg-slate-900 hover:text-white'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                        isSelected ? 'bg-slate-950 text-amber-500' : 'bg-slate-900 text-slate-400'
                      }`}>
                        {opt}
                      </span>
                      <span>{optionLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Action Submit Footer */}
        <div className="flex items-center justify-end border-t border-slate-800 pt-6 mt-6">
          <button
            onClick={() => handleAutoEvaluate(false)}
            disabled={isPending}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer shadow active:scale-[0.98] transition-all"
          >
            {isPending ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4.5 w-4.5" />
            )}
            Submit Exam Papers
          </button>
        </div>
      </div>
    );
  }

  // Dashboard exam browsing
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      {/* Available Exams */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow">
          <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-amber-500" />
            Available Online Exams
          </h2>
          <p className="text-xs text-slate-400">Select an assessment to start. Questions will be randomized on start.</p>
        </div>

        <div className="space-y-4">
          {exams.length > 0 ? (
            exams.map(exam => {
              const alreadyAttempted = pastAttempts.some(a => a.examId === exam.id);
              return (
                <div 
                  key={exam.id} 
                  className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-amber-500/10 border border-amber-500/20 text-amber-500 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">
                        {exam.subjectCode}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">Duration: {exam.durationMinutes} mins</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{exam.title}</h3>
                    <p className="text-[11px] text-slate-400">Total questions: {exam.totalQuestionsToAsk} (selected randomly)</p>
                  </div>

                  {alreadyAttempted ? (
                    <button
                      disabled
                      className="bg-slate-800 border border-slate-700 text-slate-500 font-bold text-xs px-5 py-2.5 rounded-xl cursor-not-allowed"
                    >
                      Attempted
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartExam(exam)}
                      className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow transition-all duration-300"
                    >
                      <Play className="h-4 w-4 fill-slate-950" />
                      Start Exam
                    </button>
                  )}
                </div>
              );
            })
          ) : (
            <div className="bg-slate-900 border border-slate-850 rounded-2xl py-12 text-center text-slate-500 font-semibold text-xs">
              No online examinations scheduled for your class.
            </div>
          )}
        </div>
      </div>

      {/* Score attempts list */}
      <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex flex-col gap-4 self-start">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Award className="h-4.5 w-4.5 text-amber-500" />
          Test History
        </h3>

        <div className="space-y-3">
          {pastAttempts.length > 0 ? (
            pastAttempts.map(attempt => (
              <div 
                key={attempt.id} 
                className="bg-slate-950 p-4 border border-slate-855 rounded-xl flex items-center justify-between text-xs font-medium"
              >
                <div>
                  <h4 className="text-xs font-bold text-white truncate max-w-[150px]">{attempt.examTitle}</h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {new Date(attempt.completedAt).toLocaleDateString('en-IN', {
                      day: '2-digit', month: 'short'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-white font-mono">{attempt.score} / {attempt.totalQuestions}</p>
                  <p className={`text-[10px] font-bold font-mono mt-0.5 ${
                    attempt.percentage >= 50 ? 'text-emerald-450' : 'text-red-400'
                  }`}>
                    {attempt.percentage}%
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-slate-500 font-medium text-xs">
              No test attempts found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
