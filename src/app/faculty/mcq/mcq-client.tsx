'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { MCQExam, Question, MCQExamAttempt } from '@/types';
import { createExamAction } from '@/lib/actions/portal.actions';
import { getSubjectsForSemester } from '@/constants/ece-curriculum';
import { 
  HelpCircle, Plus, Trash2, Save, Sparkles, X, 
  CheckCircle, Loader2, Award, ClipboardList 
} from 'lucide-react';

interface MCQClientProps {
  initialExams: MCQExam[];
  initialAttempts: MCQExamAttempt[];
  facultyId: string;
  facultyDept: string;
}

export default function MCQClient({ 
  initialExams, initialAttempts, facultyId, facultyDept 
}: MCQClientProps) {
  const [exams, setExams] = useState<MCQExam[]>(initialExams);
  const [activeTab, setActiveTab] = useState<'create' | 'exams' | 'attempts'>('exams');
  const [isPending, startTransition] = useTransition();

  // Create Form states
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState(facultyDept || 'CSE');
  const [semester, setSemester] = useState(6);
  const [subjectCode, setSubjectCode] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [isCustomSubject, setIsCustomSubject] = useState(false);

  const semesterSubjects = department === 'ECE' ? getSubjectsForSemester(semester) : [];

  useEffect(() => {
    if (semesterSubjects.length > 0 && !isCustomSubject) {
      setSubjectCode(semesterSubjects[0].code);
    } else if (!isCustomSubject) {
      setSubjectCode('');
    }
  }, [semester, department, isCustomSubject]);
  const [totalQuestionsToAsk, setTotalQuestionsToAsk] = useState(5);
  
  // Questions array
  const [questions, setQuestions] = useState<Omit<Question, 'id'>[]>([
    { questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', coMapping: 'CO1' }
  ]);

  const handleAddQuestion = () => {
    setQuestions(prev => [
      ...prev,
      { questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', coMapping: 'CO1' }
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length === 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleQuestionFieldChange = (index: number, field: keyof Omit<Question, 'id'>, value: string) => {
    setQuestions(prev => prev.map((q, i) => {
      if (i === index) {
        return { ...q, [field]: value };
      }
      return q;
    }));
  };

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate
    const hasEmptyFields = questions.some(q => 
      !q.questionText || !q.optionA || !q.optionB || !q.optionC || !q.optionD
    );
    if (hasEmptyFields) {
      alert('Please fill out all question texts and their options.');
      return;
    }

    const payload: Omit<MCQExam, 'id' | 'createdAt'> = {
      title,
      department,
      semester,
      subjectCode,
      durationMinutes,
      totalQuestionsToAsk: Math.min(totalQuestionsToAsk, questions.length),
      createdById: facultyId,
      // Map questions with simple temp ids
      questions: questions.map((q, idx) => ({
        ...q,
        id: `q-${idx + 1}-${Date.now()}`
      }))
    };

    startTransition(async () => {
      const res = await createExamAction(payload);
      if (res.success && res.data) {
        alert('Exam successfully published!');
        setExams(prev => [res.data!, ...prev]);
        // Reset states
        setTitle('');
        setSubjectCode('');
        setQuestions([{ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', coMapping: 'CO1' }]);
        setActiveTab('exams');
      } else {
        alert(res.error || 'Failed to publish exam');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-500" />
            MCQ Examination Builder
          </h1>
          <p className="text-xs text-slate-400 mt-1">Design exams, input questions with CO mapping, and view scores.</p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('exams')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'exams' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Exams
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'create' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Exam
          </button>
          <button
            onClick={() => setActiveTab('attempts')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'attempts' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Student Marks
          </button>
        </div>
      </div>

      {/* Tabs Content */}
      {activeTab === 'exams' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Active Examinations</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-4 px-6">Subject Code</th>
                  <th className="py-4 px-6">Exam Title</th>
                  <th className="py-4 px-6">Target Class</th>
                  <th className="py-4 px-6">Duration</th>
                  <th className="py-4 px-6">Total Questions</th>
                  <th className="py-4 px-6">Random Selection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {exams.length > 0 ? (
                  exams.map(exam => (
                    <tr key={exam.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-amber-500">{exam.subjectCode}</td>
                      <td className="py-3.5 px-6 font-semibold text-white">{exam.title}</td>
                      <td className="py-3.5 px-6 text-slate-350">{exam.department} • Semester {exam.semester}</td>
                      <td className="py-3.5 px-6 text-slate-300">{exam.durationMinutes} mins</td>
                      <td className="py-3.5 px-6 text-slate-300">{exam.questions.length} Qs in Pool</td>
                      <td className="py-3.5 px-6 text-slate-300">Asks {exam.totalQuestionsToAsk} Qs</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">
                      No exams created yet. Switch to "Create Exam" tab.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'attempts' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Student Exam Score Records</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-4 px-6">Reg No</th>
                  <th className="py-4 px-6">Student Name</th>
                  <th className="py-4 px-6">Exam Title</th>
                  <th className="py-4 px-6">Marks Scored</th>
                  <th className="py-4 px-6">Percentage</th>
                  <th className="py-4 px-6">Attempt Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {initialAttempts.length > 0 ? (
                  initialAttempts.map(attempt => (
                    <tr key={attempt.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-semibold text-amber-500">{attempt.studentRegisterNumber}</td>
                      <td className="py-3.5 px-6 font-semibold text-white">{attempt.studentName}</td>
                      <td className="py-3.5 px-6 text-slate-300">{attempt.examTitle}</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-white">
                        {attempt.score} / {attempt.totalQuestions}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className={`font-bold font-mono px-2 py-0.5 rounded-full ${
                          attempt.percentage >= 50 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {attempt.percentage}%
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-slate-400 font-mono">
                        {new Date(attempt.completedAt).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">
                      No exam attempts submitted yet by students.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <form onSubmit={handleCreateSubmit} className="space-y-6 animate-fade-in text-xs">
          {/* Header Specs */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Exam Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Unit 1 Class Test"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Subject *</label>
              {semesterSubjects.length > 0 && !isCustomSubject ? (
                <select
                  value={subjectCode}
                  onChange={e => {
                    if (e.target.value === 'CUSTOM') {
                      setIsCustomSubject(true);
                      setSubjectCode('');
                    } else {
                      setSubjectCode(e.target.value);
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                >
                  {semesterSubjects.map(sub => (
                    <option key={sub.code} value={sub.code}>
                      {sub.code} - {sub.title}
                    </option>
                  ))}
                  <option value="CUSTOM">Type Custom Code...</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={subjectCode}
                    onChange={e => setSubjectCode(e.target.value.toUpperCase())}
                    placeholder="e.g. 1040234110"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold font-mono"
                  />
                  {semesterSubjects.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomSubject(false);
                        if (semesterSubjects.length > 0) setSubjectCode(semesterSubjects[0].code);
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 rounded-lg cursor-pointer"
                    >
                      List
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Department</label>
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="MECH">MECH</option>
                  <option value="CIVIL">CIVIL</option>
                  <option value="EEE">EEE</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={e => setSemester(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {[1,2,3,4,5,6].map(s => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Duration (Minutes)</label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={e => setDurationMinutes(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Questions to Ask Student</label>
              <input
                type="number"
                min={1}
                max={questions.length}
                value={totalQuestionsToAsk}
                onChange={e => setTotalQuestionsToAsk(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
              />
              <p className="text-[10px] text-slate-500 mt-1">Randomly select this many questions from pool.</p>
            </div>
          </div>

          {/* Questions Pool */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ClipboardList className="h-4.5 w-4.5 text-amber-500" />
                Question Pool ({questions.length})
              </h3>
              <button
                type="button"
                onClick={handleAddQuestion}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg cursor-pointer transition-all"
              >
                <Plus className="h-4 w-4" />
                Add Question
              </button>
            </div>

            {questions.map((q, idx) => (
              <div 
                key={idx} 
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow space-y-4 relative animate-fade-in"
              >
                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(idx)}
                  className="absolute right-4 top-4 p-1 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                  title="Remove Question"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <h4 className="text-xs font-bold text-amber-500">Question #{idx + 1}</h4>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Question text *</label>
                  <textarea
                    required
                    value={q.questionText}
                    onChange={e => handleQuestionFieldChange(idx, 'questionText', e.target.value)}
                    placeholder="Enter question wording..."
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Option A *</label>
                    <input
                      type="text"
                      required
                      value={q.optionA}
                      onChange={e => handleQuestionFieldChange(idx, 'optionA', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Option B *</label>
                    <input
                      type="text"
                      required
                      value={q.optionB}
                      onChange={e => handleQuestionFieldChange(idx, 'optionB', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Option C *</label>
                    <input
                      type="text"
                      required
                      value={q.optionC}
                      onChange={e => handleQuestionFieldChange(idx, 'optionC', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Option D *</label>
                    <input
                      type="text"
                      required
                      value={q.optionD}
                      onChange={e => handleQuestionFieldChange(idx, 'optionD', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Correct Answer Option</label>
                    <select
                      value={q.correctAnswer}
                      onChange={e => handleQuestionFieldChange(idx, 'correctAnswer', e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Course Outcome (CO Mapping)</label>
                    <select
                      value={q.coMapping}
                      onChange={e => handleQuestionFieldChange(idx, 'coMapping', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="CO1">CO1 (Remembering / Understanding)</option>
                      <option value="CO2">CO2 (Applying)</option>
                      <option value="CO3">CO3 (Analyzing)</option>
                      <option value="CO4">CO4 (Evaluating)</option>
                      <option value="CO5">CO5 (Creating)</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Submit bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-end gap-3 shadow-md">
            <button
              type="button"
              onClick={() => {
                setActiveTab('exams');
              }}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-6 py-3 rounded-xl cursor-pointer transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-6 py-3 rounded-xl cursor-pointer shadow active:scale-[0.98] transition-all"
            >
              {isPending ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Save className="h-4.5 w-4.5" />
              )}
              Publish MCQ Paper
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
