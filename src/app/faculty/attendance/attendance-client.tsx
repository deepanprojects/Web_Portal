'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { Student, Attendance, AttendanceStatus, AttendanceType } from '@/types';
import { saveAttendanceAction } from '@/lib/actions/portal.actions';
import { 
  CalendarDays, Check, X, AlertTriangle, Save, 
  FileSpreadsheet, Loader2, Search, CheckSquare 
} from 'lucide-react';
import { getSubjectsForSemester } from '@/constants/ece-curriculum';

interface AttendanceClientProps {
  students: Student[];
  initialLogs: (Attendance & { studentName?: string; registerNumber?: string })[];
  facultyId: string;
  facultyDept: string;
}

export default function AttendanceClient({ 
  students, initialLogs, facultyId, facultyDept 
}: AttendanceClientProps) {
  const [activeTab, setActiveTab] = useState<'mark' | 'report'>('mark');
  
  // Selection filters
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attType, setAttType] = useState<AttendanceType>('daily');
  const [department, setDepartment] = useState(facultyDept || 'CSE');
  const [semester, setSemester] = useState(6);
  const [section, setSection] = useState('A');
  const [period, setPeriod] = useState(1);
  const [subjectCode, setSubjectCode] = useState('');
  const [isCustomSubject, setIsCustomSubject] = useState(false);

  const semesterSubjects = department === 'ECE' ? getSubjectsForSemester(semester) : [];

  useEffect(() => {
    if (semesterSubjects.length > 0 && !isCustomSubject) {
      setSubjectCode(semesterSubjects[0].code);
    } else if (!isCustomSubject) {
      setSubjectCode('');
    }
  }, [semester, department, isCustomSubject]);

  // Marking lists
  const [classStudents, setClassStudents] = useState<Student[]>([]);
  const [markedRecords, setMarkedRecords] = useState<Record<string, AttendanceStatus>>({});
  
  const [isPending, startTransition] = useTransition();

  // Load students matching chosen filters
  useEffect(() => {
    const filtered = students.filter(s => 
      s.department === department && 
      s.semester === semester && 
      s.section === section
    );
    setClassStudents(filtered);
    
    // Initialize marked state to "present" for all students
    const initialStates: Record<string, AttendanceStatus> = {};
    filtered.forEach(s => {
      // Check if there is already a log for this student on this date/period
      const existingLog = initialLogs.find(log => 
        log.studentId === s.id && 
        log.date === date && 
        log.type === attType &&
        (attType === 'daily' || log.periodNumber === period)
      );
      initialStates[s.id] = existingLog ? existingLog.status : 'present';
    });
    setMarkedRecords(initialStates);
  }, [department, semester, section, date, attType, period, students, initialLogs]);

  // Handle status toggle
  const toggleStatus = (studentId: string, status: AttendanceStatus) => {
    setMarkedRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  // Submit roll call
  const handleSaveAttendance = () => {
    if (classStudents.length === 0) return;

    const payload: Omit<Attendance, 'id' | 'createdAt'>[] = classStudents.map(s => ({
      studentId: s.id,
      date,
      type: attType,
      periodNumber: attType === 'period' ? period : undefined,
      subjectCode: attType === 'period' ? subjectCode : undefined,
      status: markedRecords[s.id] || 'present',
      markedById: facultyId
    }));

    startTransition(async () => {
      const res = await saveAttendanceAction(payload);
      if (res.success) {
        alert('Attendance successfully recorded!');
        window.location.reload();
      } else {
        alert(res.error || 'Failed to save attendance log.');
      }
    });
  };

  // Report calculations
  // Group log history by student to calculate percentages
  const filteredLogsForReport = initialLogs.filter(log => {
    const student = students.find(s => s.id === log.studentId);
    if (!student) return false;
    
    const matchesDept = department ? student.department === department : true;
    const matchesSem = semester ? student.semester === semester : true;
    const matchesSec = section ? student.section === section : true;
    return matchesDept && matchesSem && matchesSec;
  });

  const studentsReportList = classStudents.map(student => {
    const studentLogs = filteredLogsForReport.filter(log => log.studentId === student.id);
    const totalDays = studentLogs.length;
    const presentDays = studentLogs.filter(log => log.status === 'present' || log.status === 'late').length;
    const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100; // default 100 if no logs

    return {
      ...student,
      totalDays,
      presentDays,
      percentage
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Selector Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-amber-500" />
              Attendance Control Desk
            </h1>
            <p className="text-xs text-slate-400 mt-1">Manage Daily Registry, hourly periods, and generate academic reports.</p>
          </div>
          
          {/* Tab buttons */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850">
            <button
              onClick={() => setActiveTab('mark')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'mark' 
                  ? 'bg-amber-500 text-slate-950' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Roll Call
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'report' 
                  ? 'bg-amber-500 text-slate-950' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Attendance Reports
            </button>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Log Type</label>
            <select
              value={attType}
              onChange={e => setAttType(e.target.value as AttendanceType)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="daily">Daily Attendance</option>
              <option value="period">Period Wise (Hours)</option>
            </select>
          </div>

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

          {attType === 'period' && (
            <>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Hour Period</label>
                <select
                  value={period}
                  onChange={e => setPeriod(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {[1,2,3,4,5,6,7].map(p => (
                    <option key={p} value={p}>Period {p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Subject</label>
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
                      placeholder="e.g. 1040234110"
                      value={subjectCode}
                      onChange={e => setSubjectCode(e.target.value.toUpperCase())}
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
            </>
          )}
        </div>
      </div>

      {/* Main Grid View */}
      {activeTab === 'mark' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckSquare className="h-4.5 w-4.5 text-amber-500" />
              Student List ({classStudents.length} enrolled)
            </h3>
            {classStudents.length > 0 && (
              <button
                onClick={handleSaveAttendance}
                disabled={isPending}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer shadow transition-all active:scale-[0.98]"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Roll Call
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-4 px-6">Reg Number</th>
                  <th className="py-4 px-6">Roll</th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6 text-center">Status Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {classStudents.length > 0 ? (
                  classStudents.map(student => {
                    const currentStatus = markedRecords[student.id] || 'present';
                    return (
                      <tr key={student.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 px-6 font-mono font-bold text-amber-500">{student.registerNumber}</td>
                        <td className="py-3.5 px-6 font-mono text-slate-350">{student.rollNumber}</td>
                        <td className="py-3.5 px-6 text-white font-semibold">{student.name}</td>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => toggleStatus(student.id, 'present')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase transition-all cursor-pointer ${
                                currentStatus === 'present'
                                  ? 'bg-emerald-500 text-slate-950 shadow'
                                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => toggleStatus(student.id, 'absent')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase transition-all cursor-pointer ${
                                currentStatus === 'absent'
                                  ? 'bg-red-500 text-white shadow'
                                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400'
                              }`}
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => toggleStatus(student.id, 'late')}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase transition-all cursor-pointer ${
                                currentStatus === 'late'
                                  ? 'bg-amber-500 text-slate-950 shadow'
                                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400'
                              }`}
                            >
                              Late Entry
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-500 font-medium">
                      No students found in {department} Sem {semester} Section {section}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Reports tab */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="h-4.5 w-4.5 text-amber-500" />
              Attendance Report Summary
            </h3>
            <span className="text-[10px] text-slate-400 bg-slate-950 border border-slate-850 px-3 py-1 rounded-full">
              Attendance thresholds monitored at 75%
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-4 px-6">Reg Number</th>
                  <th className="py-4 px-6">Roll</th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Marked Logs</th>
                  <th className="py-4 px-6">Present Count</th>
                  <th className="py-4 px-6">Percentage</th>
                  <th className="py-4 px-6">Status Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {studentsReportList.length > 0 ? (
                  studentsReportList.map(student => {
                    const lowAttendance = student.percentage < 75;
                    return (
                      <tr key={student.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 px-6 font-mono font-bold text-amber-500">{student.registerNumber}</td>
                        <td className="py-3.5 px-6 font-mono text-slate-350">{student.rollNumber}</td>
                        <td className="py-3.5 px-6 text-white font-semibold">{student.name}</td>
                        <td className="py-3.5 px-6 font-mono text-slate-300">{student.totalDays} sessions</td>
                        <td className="py-3.5 px-6 font-mono text-emerald-400 font-bold">{student.presentDays}</td>
                        <td className={`py-3.5 px-6 font-mono font-black ${
                          lowAttendance ? 'text-red-400' : 'text-emerald-400'
                        }`}>
                          {student.percentage}%
                        </td>
                        <td className="py-3.5 px-6">
                          {lowAttendance ? (
                            <span className="flex items-center gap-1 text-[10px] text-red-400 font-bold bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full w-max">
                              <AlertTriangle className="h-3 w-3" />
                              Shortage (&lt;75%)
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full w-max">
                              <Check className="h-3 w-3" />
                              Eligible
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500 font-medium">
                      No student reports available for this class.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
