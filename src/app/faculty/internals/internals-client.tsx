'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { Student, InternalMark, ExamType } from '@/types';
import { saveInternalMarksAction } from '@/lib/actions/portal.actions';
import { 
  Award, Save, Loader2, BarChart2, ShieldAlert, 
  HelpCircle, CheckCircle, Percent, ArrowUpDown 
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer
} from 'recharts';
import { getSubjectsForSemester } from '@/constants/ece-curriculum';

interface InternalsClientProps {
  students: Student[];
  initialMarks: InternalMark[];
  facultyDept: string;
}

export default function InternalsClient({ 
  students, initialMarks, facultyDept 
}: InternalsClientProps) {
  const [activeTab, setActiveTab] = useState<'entry' | 'analytics'>('entry');
  
  // Selection states
  const [department, setDepartment] = useState(facultyDept || 'CSE');
  const [semester, setSemester] = useState(6);
  const [section, setSection] = useState('A');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [examType, setExamType] = useState<ExamType>('CIA1');
  const [isCustomSubject, setIsCustomSubject] = useState(false);

  const semesterSubjects = department === 'ECE' ? getSubjectsForSemester(semester) : [];

  useEffect(() => {
    if (semesterSubjects.length > 0 && !isCustomSubject) {
      const defaultSub = semesterSubjects[0];
      setSubjectCode(defaultSub.code);
      setSubjectName(defaultSub.title);
    } else if (!isCustomSubject) {
      setSubjectCode('');
      setSubjectName('');
    }
  }, [semester, department, isCustomSubject]);

  // Entered marks
  const [classStudents, setClassStudents] = useState<Student[]>([]);
  const [marksState, setMarksState] = useState<Record<string, number>>({});
  
  const [isPending, startTransition] = useTransition();

  // Determine Max Marks based on exam type
  const maxMarks = examType === 'MODEL' ? 100 : 50;

  // Filter students and fetch existing marks
  useEffect(() => {
    const filtered = students.filter(s => 
      s.department === department && 
      s.semester === semester && 
      s.section === section
    );
    setClassStudents(filtered);

    // Initialize marks from database if they exist
    const initialValues: Record<string, number> = {};
    filtered.forEach(s => {
      const match = initialMarks.find(m => 
        m.studentId === s.id &&
        m.subjectCode === subjectCode &&
        m.examType === examType
      );
      initialValues[s.id] = match ? match.marksObtained : 0;
    });
    setMarksState(initialValues);
  }, [department, semester, section, subjectCode, examType, students, initialMarks]);

  const handleMarkChange = (studentId: string, value: string) => {
    const numeric = Math.min(maxMarks, Math.max(0, Number(value || 0)));
    setMarksState(prev => ({
      ...prev,
      [studentId]: numeric
    }));
  };

  // Save marks
  const handleSaveMarks = () => {
    if (classStudents.length === 0 || !subjectCode || !subjectName) {
      alert('Please fill out Subject Code, Subject Name, and ensure student list is loaded.');
      return;
    }

    const payload: Omit<InternalMark, 'id' | 'createdAt'>[] = classStudents.map(s => ({
      studentId: s.id,
      studentRegisterNumber: s.registerNumber,
      studentName: s.name,
      department,
      semester,
      subjectCode,
      subjectName,
      examType,
      marksObtained: marksState[s.id] || 0,
      maxMarks
    }));

    startTransition(async () => {
      const res = await saveInternalMarksAction(payload);
      if (res.success) {
        alert('CIA Marks saved successfully!');
        window.location.reload();
      } else {
        alert(res.error || 'Failed to save internal marks.');
      }
    });
  };

  // Dynamic calculations: Average, Rank, Pass rates
  const scoreSheet = classStudents.map(s => {
    const score = marksState[s.id] || 0;
    const passScore = maxMarks * 0.5; // 50% is pass threshold
    const result = score >= passScore ? 'PASS' : 'FAIL';
    
    return {
      studentId: s.id,
      regNo: s.registerNumber,
      name: s.name,
      score,
      result
    };
  });

  // Calculate ranks dynamically (sorting descending)
  const sortedScoreSheet = [...scoreSheet].sort((a, b) => b.score - a.score);
  
  // Apply rankings resolving ties correctly
  let currentRank = 1;
  const ranksMap: Record<string, number> = {};
  
  sortedScoreSheet.forEach((item, idx) => {
    if (idx > 0 && item.score < sortedScoreSheet[idx - 1].score) {
      currentRank = idx + 1;
    }
    ranksMap[item.studentId] = currentRank;
  });

  const finalScoreSheetWithRanks = scoreSheet.map(item => ({
    ...item,
    rank: ranksMap[item.studentId] || 0
  }));

  // Statistics Summary
  const totalStudentsCount = classStudents.length;
  const totalMarks = scoreSheet.reduce((acc, curr) => acc + curr.score, 0);
  const classAverage = totalStudentsCount > 0 ? Math.round((totalMarks / totalStudentsCount) * 10) / 10 : 0;
  
  const passedStudentsCount = scoreSheet.filter(s => s.result === 'PASS').length;
  const passPercentage = totalStudentsCount > 0 ? Math.round((passedStudentsCount / totalStudentsCount) * 100) : 0;

  // Chart preparation
  const chartData = [
    { name: 'Pass', count: passedStudentsCount },
    { name: 'Fail', count: totalStudentsCount - passedStudentsCount }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner Control Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              Internal Assessment Desk
            </h1>
            <p className="text-xs text-slate-400 mt-1">Record marks for CIA 1, CIA 2, and Model examinations; generate rankings.</p>
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850">
            <button
              onClick={() => setActiveTab('entry')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'entry' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Marks Entry
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'analytics' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Assessment Analytics
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-4 text-xs">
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

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Section</label>
            <select
              value={section}
              onChange={e => setSection(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Test Type</label>
            <select
              value={examType}
              onChange={e => setExamType(e.target.value as ExamType)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="CIA1">CIA 1 (Max 50)</option>
              <option value="CIA2">CIA 2 (Max 50)</option>
              <option value="MODEL">Model Exam (Max 100)</option>
            </select>
          </div>

          {semesterSubjects.length > 0 && !isCustomSubject ? (
            <div className="col-span-3">
              <label className="block text-slate-400 font-semibold mb-1">Select Subject *</label>
              <select
                value={subjectCode}
                onChange={e => {
                  if (e.target.value === 'CUSTOM') {
                    setIsCustomSubject(true);
                    setSubjectCode('');
                    setSubjectName('');
                  } else {
                    const selected = semesterSubjects.find(s => s.code === e.target.value);
                    if (selected) {
                      setSubjectCode(selected.code);
                      setSubjectName(selected.title);
                    }
                  }
                }}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2.5 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
              >
                {semesterSubjects.map(sub => (
                  <option key={sub.code} value={sub.code}>
                    {sub.code} - {sub.title}
                  </option>
                ))}
                <option value="CUSTOM">Type Custom Subject...</option>
              </select>
            </div>
          ) : (
            <>
              <div className="col-span-2">
                <label className="block text-slate-400 font-semibold mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Networks"
                  value={subjectName}
                  onChange={e => setSubjectName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Subject Code *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. NCS610"
                    value={subjectCode}
                    onChange={e => setSubjectCode(e.target.value.toUpperCase())}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold font-mono"
                  />
                  {semesterSubjects.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomSubject(false);
                        if (semesterSubjects.length > 0) {
                          setSubjectCode(semesterSubjects[0].code);
                          setSubjectName(semesterSubjects[0].title);
                        }
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 rounded-lg cursor-pointer"
                    >
                      List
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Analytics Summary */}
      {classStudents.length > 0 && subjectCode && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Class Average</p>
              <h3 className="text-2xl font-black text-white mt-1.5 font-mono">
                {classAverage} <span className="text-xs text-slate-500">/ {maxMarks}</span>
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">Mean score of class</p>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
              <ArrowUpDown className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Subject Pass Rate</p>
              <h3 className="text-2xl font-black text-white mt-1.5 font-mono">{passPercentage}%</h3>
              <p className="text-[10px] text-slate-500 mt-1">Scored &ge; 50% marks</p>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Percent className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Enrolled Takers</p>
              <h3 className="text-2xl font-black text-white mt-1.5 font-mono">{totalStudentsCount}</h3>
              <p className="text-[10px] text-slate-500 mt-1">Registered class students</p>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
        </div>
      )}

      {/* Tabs Content */}
      {activeTab === 'entry' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Student Sheet</h3>
            {classStudents.length > 0 && subjectCode && (
              <button
                onClick={handleSaveMarks}
                disabled={isPending}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer shadow transition-all active:scale-[0.98]"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Marks Sheet
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-4 px-6">Reg Number</th>
                  <th className="py-4 px-6">Roll Number</th>
                  <th className="py-4 px-6">Student Name</th>
                  <th className="py-4 px-6 text-center">Marks Secured (Max {maxMarks})</th>
                  <th className="py-4 px-6 text-center">Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {classStudents.length > 0 && subjectCode ? (
                  finalScoreSheetWithRanks.map(student => (
                    <tr key={student.studentId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-6 font-mono font-bold text-amber-500">{student.regNo}</td>
                      <td className="py-3 px-6 font-mono text-slate-350">{student.studentId === student.studentId ? students.find(s => s.id === student.studentId)?.rollNumber : ''}</td>
                      <td className="py-3 px-6 text-white font-semibold">{student.name}</td>
                      <td className="py-3 px-6 text-center">
                        <input
                          type="number"
                          min={0}
                          max={maxMarks}
                          value={marksState[student.studentId] ?? 0}
                          onChange={e => handleMarkChange(student.studentId, e.target.value)}
                          className="bg-slate-950 border border-slate-800 text-white rounded-lg py-1 px-3 w-20 text-center font-mono font-bold focus:outline-none focus:border-amber-500"
                        />
                      </td>
                      <td className="py-3 px-6 text-center font-bold font-mono text-amber-500">
                        {student.score > 0 ? `#${student.rank}` : '-'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 font-medium">
                      {!subjectCode 
                        ? 'Please input a Subject Code above to load score sheets.' 
                        : `No student records found in ${department} Sem ${semester} Sec ${section}`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Analytics Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Chart visual */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <BarChart2 className="h-4.5 w-4.5 text-amber-500" />
              Pass/Fail Split
            </h3>
            {classStudents.length > 0 && subjectCode ? (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#475569" fontSize={10} />
                    <YAxis stroke="#475569" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a' }}
                    />
                    <Bar dataKey="count" fill="#f59e0b" name="Students" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="py-16 text-center text-slate-500">No chart data.</div>
            )}
          </div>

          {/* Ranks list */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl shadow overflow-hidden">
            <div className="p-5 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-amber-500" />
                Performance Rankings
              </h3>
            </div>
            <div className="overflow-y-auto max-h-72">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold uppercase">
                    <th className="py-3 px-6">Rank</th>
                    <th className="py-3 px-6">Reg No</th>
                    <th className="py-3 px-6">Student Name</th>
                    <th className="py-3 px-6">Marks Obtained</th>
                    <th className="py-3 px-6">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {classStudents.length > 0 && subjectCode ? (
                    finalScoreSheetWithRanks
                      .sort((a,b) => a.rank - b.rank)
                      .map(student => (
                        <tr key={student.studentId} className="hover:bg-slate-800/20">
                          <td className="py-3 px-6 font-bold font-mono text-amber-500 text-sm">
                            {student.score > 0 ? `#${student.rank}` : '-'}
                          </td>
                          <td className="py-3 px-6 font-mono">{student.regNo}</td>
                          <td className="py-3 px-6 text-white font-semibold">{student.name}</td>
                          <td className="py-3 px-6 font-mono font-bold">
                            {student.score} <span className="text-[10px] text-slate-500">/ {maxMarks}</span>
                          </td>
                          <td className="py-3 px-6">
                            {student.result === 'PASS' ? (
                              <span className="bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-full text-[10px]">
                                PASS
                              </span>
                            ) : (
                              <span className="bg-red-500/10 text-red-400 font-bold px-2 py-0.5 rounded-full text-[10px]">
                                FAIL
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500">
                        Please load score sheet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
