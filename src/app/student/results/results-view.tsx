'use client';

import React, { useState } from 'react';
import { InternalMark, SemesterResult, SubjectResult } from '@/types';
import { calculateGPA, calculateCGPA, GRADE_POINTS } from '@/lib/gpa-calc';
import { getSubjectsForSemester } from '@/constants/ece-curriculum';
import { 
  Award, Calculator, HelpCircle, ArrowUpDown, 
  BarChart, Sparkles, Plus, Trash2, RefreshCw 
} from 'lucide-react';

interface ResultsViewProps {
  internals: InternalMark[];
  officialResults: SemesterResult[];
}

interface SandboxCourse {
  code: string;
  name: string;
  grade: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'U';
  credits: number;
}

export default function ResultsView({ internals, officialResults }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<'grades' | 'sandbox'>('grades');
  const officialCGPA = calculateCGPA(officialResults);

  // Sandbox Calculator State
  const [sandboxCourses, setSandboxCourses] = useState<SandboxCourse[]>([
    { code: 'SUB1', name: 'Course 1', grade: 'O', credits: 4 },
    { code: 'SUB2', name: 'Course 2', grade: 'A+', credits: 3 },
    { code: 'SUB3', name: 'Course 3', grade: 'A', credits: 3 },
    { code: 'SUB4', name: 'Course 4', grade: 'B+', credits: 2 }
  ]);

  const handleAddSandboxCourse = () => {
    const idx = sandboxCourses.length + 1;
    setSandboxCourses(prev => [
      ...prev,
      { code: `SUB${idx}`, name: `Course ${idx}`, grade: 'B', credits: 3 }
    ]);
  };

  const handleRemoveSandboxCourse = (index: number) => {
    if (sandboxCourses.length === 1) return;
    setSandboxCourses(prev => prev.filter((_, i) => i !== index));
  };

  const handleSandboxChange = (index: number, field: keyof SandboxCourse, value: any) => {
    setSandboxCourses(prev => prev.map((c, i) => {
      if (i === index) {
        return { ...c, [field]: value };
      }
      return c;
    }));
  };

  const handlePreloadSemester = (semNum: number) => {
    const subjects = getSubjectsForSemester(semNum);
    if (subjects.length > 0) {
      const courses = subjects.map(sub => ({
        code: sub.code,
        name: sub.title,
        grade: 'A' as const,
        credits: sub.credits
      }));
      setSandboxCourses(courses);
    }
  };

  // Convert Sandbox Course format to SubjectResult for calculation
  const mappedSandboxCourses: SubjectResult[] = sandboxCourses.map(c => ({
    code: c.code,
    name: c.name,
    grade: c.grade as any,
    credits: c.credits,
    result: c.grade === 'U' ? 'FAIL' : 'PASS'
  }));

  const sandboxGPA = calculateGPA(mappedSandboxCourses);

  return (
    <div className="space-y-6">
      {/* Header and navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            Academic Ledger & GPA Sandbox
          </h1>
          <p className="text-xs text-slate-400 mt-1">Review internal marks, board exam history, and compute hypothetical GPA targets.</p>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('grades')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'grades' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            My Grades
          </button>
          <button
            onClick={() => setActiveTab('sandbox')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'sandbox' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            GPA Sandbox Tool
          </button>
        </div>
      </div>

      {activeTab === 'grades' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in text-xs">
          {/* Internal assessment scores */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex flex-col gap-4 self-start">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Internal Assessment Logs</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Continuous Assessment (CIA) marks for current semester</p>
            </div>

            <div className="space-y-3.5">
              {internals.length > 0 ? (
                internals.map(mark => (
                  <div key={mark.id} className="bg-slate-950/60 p-4 border border-slate-855 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] bg-slate-900 text-amber-500 font-bold px-2 py-0.5 border border-slate-800 rounded">
                        {mark.subjectCode}
                      </span>
                      <span className="text-[9px] text-purple-400 font-bold uppercase tracking-wider bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                        {mark.examType}
                      </span>
                    </div>
                    <h4 className="text-white font-bold">{mark.subjectName}</h4>
                    <div className="flex items-center justify-between border-t border-slate-900 pt-2 text-[10px]">
                      <span className="text-slate-500">Marks Scored:</span>
                      <span className="font-mono font-bold text-white">
                        {mark.marksObtained} <span className="text-slate-500">/ {mark.maxMarks}</span>
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-slate-500 font-semibold">
                  No internal marks recorded yet for this semester.
                </div>
              )}
            </div>
          </div>

          {/* Board Exam Semester Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* CGPA display */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between relative overflow-hidden">
              <div className="absolute right-0 top-0 h-full w-[25%] bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Official CGPA Summary</p>
                <h3 className="text-3xl font-black text-white mt-1.5 font-mono">
                  {officialCGPA > 0 ? officialCGPA : 'N/A'}
                </h3>
                <p className="text-[10px] text-slate-500 mt-1">Weighted average across all board results database</p>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                <Award className="h-6 w-6" />
              </div>
            </div>

            {/* Historical Board Results list */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow overflow-hidden">
              <div className="p-5 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white">Official Board Results</h3>
              </div>

              <div className="space-y-4 p-5">
                {officialResults.length > 0 ? (
                  officialResults.map(res => (
                    <div key={res.id} className="bg-slate-950/40 border border-slate-855 rounded-2xl overflow-hidden shadow">
                      {/* Header */}
                      <div className="bg-slate-950 p-4 border-b border-slate-855 flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white">Semester {res.semester} Results</h4>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Exam Term: {res.examMonthYear}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-500 font-bold uppercase">Semester GPA</p>
                          <p className="font-bold text-white font-mono text-sm">{res.gpa}</p>
                        </div>
                      </div>
                      
                      {/* Subject grades table */}
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="bg-slate-950/20 border-b border-slate-900 text-slate-500 font-bold">
                            <th className="py-2.5 px-4">Subject</th>
                            <th className="py-2.5 px-4 text-center">Credits</th>
                            <th className="py-2.5 px-4 text-center">Grade</th>
                            <th className="py-2.5 px-4 text-center">Result</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900">
                          {res.results.map(subj => (
                            <tr key={subj.code} className="text-slate-300">
                              <td className="py-2 px-4">
                                <span className="font-mono font-bold text-amber-500 mr-2">{subj.code}</span>
                                {subj.name}
                              </td>
                              <td className="py-2 px-4 text-center font-mono font-bold">{subj.credits}</td>
                              <td className="py-2 px-4 text-center font-mono font-black text-white">{subj.grade}</td>
                              <td className="py-2 px-4 text-center">
                                {subj.result === 'PASS' ? (
                                  <span className="bg-emerald-500/10 text-emerald-450 font-bold px-2 py-0.5 rounded-full text-[9px]">
                                    P
                                  </span>
                                ) : (
                                  <span className="bg-red-500/10 text-red-400 font-bold px-2 py-0.5 rounded-full text-[9px]">
                                    RA
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-slate-500 font-semibold text-xs">
                    No official semester board exam results imported yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Sandbox Simulator Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in text-xs">
          {/* GPA Result box */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow flex flex-col justify-between gap-6 self-start relative overflow-hidden">
            <div className="absolute right-0 top-0 h-full w-[25%] bg-gradient-to-l from-amber-500/10 to-transparent pointer-events-none" />
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Calculator className="h-5 w-5 text-amber-500" />
                GPA Simulator Dashboard
              </h3>
              <p className="text-slate-450">Simulate grades and credit values to determine potential term GPAs.</p>
            </div>

            <div className="py-6 border-y border-slate-850 text-center space-y-1 bg-slate-950/30 rounded-xl my-2">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Simulated GPA</p>
              <h2 className="text-5xl font-black text-amber-500 font-mono tracking-tighter">
                {sandboxGPA}
              </h2>
              <p className="text-[9px] text-slate-550">
                Sum of grade points: {sandboxCourses.reduce((acc, c) => acc + (GRADE_POINTS[c.grade] ?? 0) * c.credits, 0)} • Credits: {sandboxCourses.reduce((acc, c) => acc + c.credits, 0)}
              </p>
            </div>

            <div className="space-y-2 text-[10px] text-slate-450 bg-slate-950 p-3.5 border border-slate-850 rounded-xl">
              <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Anna University Grade Map
              </h4>
              <ul className="grid grid-cols-3 gap-2 font-mono mt-2">
                <li>O: 10 pts</li>
                <li>A+: 9 pts</li>
                <li>A: 8 pts</li>
                <li>B+: 7 pts</li>
                <li>B: 6 pts</li>
                <li>C: 5 pts</li>
              </ul>
            </div>
          </div>

          {/* Sandbox interactive table */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl shadow overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <RefreshCw className="h-4.5 w-4.5 text-amber-500" />
                Simulation Courses Ledger
              </h3>
              <div className="flex items-center gap-2.5">
                <select
                  onChange={e => {
                    const val = e.target.value;
                    if (val) handlePreloadSemester(Number(val));
                  }}
                  defaultValue=""
                  className="bg-slate-950 border border-slate-800 text-white rounded-lg text-xs py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                >
                  <option value="" disabled>Preload ECE Sem...</option>
                  <option value="3">Semester III</option>
                  <option value="4">Semester IV</option>
                  <option value="5">Semester V</option>
                  <option value="6">Semester VI</option>
                </select>
                <button
                  onClick={handleAddSandboxCourse}
                  className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg cursor-pointer transition-all shadow"
                >
                  <Plus className="h-4 w-4" />
                  Add Course
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3">
              {sandboxCourses.map((course, idx) => (
                <div 
                  key={idx} 
                  className="bg-slate-950 border border-slate-855 rounded-xl p-3.5 flex flex-wrap items-center gap-4 relative animate-fade-in text-xs font-semibold"
                >
                  {/* Remove course */}
                  <button
                    onClick={() => handleRemoveSandboxCourse(idx)}
                    className="absolute right-3 top-3.5 p-1 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Remove Course"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex-1 min-w-[150px] grid grid-cols-2 gap-3 pr-8">
                    <div>
                      <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Code</label>
                      <input
                        type="text"
                        value={course.code}
                        onChange={e => handleSandboxChange(idx, 'code', e.target.value.toUpperCase())}
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-1 px-2.5 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Course Name</label>
                      <input
                        type="text"
                        value={course.name}
                        onChange={e => handleSandboxChange(idx, 'name', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-1 px-2.5 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div>
                      <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Credits</label>
                      <select
                        value={course.credits}
                        onChange={e => handleSandboxChange(idx, 'credits', Number(e.target.value))}
                        className="bg-slate-900 border border-slate-800 text-white rounded-lg py-1 px-2.5 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        {[1,2,3,4,5].map(c => (
                          <option key={c} value={c}>{c} Credits</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 text-[10px] uppercase font-bold mb-1">Sim Grade</label>
                      <select
                        value={course.grade}
                        onChange={e => handleSandboxChange(idx, 'grade', e.target.value)}
                        className="bg-slate-900 border border-slate-800 text-white rounded-lg py-1 px-2.5 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        {['O','A+','A','B+','B','C','U'].map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
