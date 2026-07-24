import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { 
  StudentRepository, AttendanceRepository, SemesterResultsRepository, MCQRepository 
} from '@/lib/repositories';
import { calculateCGPA } from '@/lib/gpa-calc';
import { 
  User, Award, CalendarDays, HelpCircle, Mail, Phone, MapPin, BadgePercent 
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function StudentDashboard() {
  const session = await getSession();
  if (!session) redirect('/login');

  const student = await StudentRepository.findByRegisterNumber(session.username);
  if (!student) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
        Student profile record not found in database. Please contact system admin.
      </div>
    );
  }

  // Load student stats
  const attendance = await AttendanceRepository.getAttendanceReport({ studentId: student.id });
  let attendancePct = 100.0;
  if (attendance.length > 0) {
    const present = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
    attendancePct = Math.round((present / attendance.length) * 100);
  }

  const results = await SemesterResultsRepository.getResults({ registerNumber: student.registerNumber });
  const cgpa = calculateCGPA(results);

  // Available Exams matching department & semester
  const exams = await MCQRepository.findExams({ 
    department: student.department, 
    semester: student.semester 
  });

  return (
    <div className="space-y-6">
      {/* Student Profile Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-lg flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="absolute right-0 top-0 h-full w-[25%] bg-gradient-to-l from-amber-500/10 to-transparent pointer-events-none" />

        <div className="flex items-center gap-5">
          {student.photoUrl ? (
            <img 
              src={student.photoUrl} 
              alt={student.name} 
              className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-500 shadow-md"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-amber-500 flex items-center justify-center font-black text-slate-950 text-3xl shadow-md">
              {student.name.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">{student.name}</h1>
            <p className="text-xs text-amber-500 font-semibold uppercase tracking-wider mt-0.5">
              Roll No: {student.rollNumber} • Sec {student.section}
            </p>
            <p className="text-xs text-slate-350 mt-1">
              Dept of {student.department} Engineering • Semester {student.semester}
            </p>
            <p className="text-[10px] text-slate-500 font-mono mt-1">Reg No: {student.registerNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs text-slate-300 border-t xl:border-t-0 xl:border-l border-slate-850 pt-4 xl:pt-0 xl:pl-6">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-slate-500" />
            <span>EMIS: {student.emisNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-slate-500" />
            <span>Mobile: {student.mobile}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-500" />
            <span className="truncate max-w-[200px]" title={student.address}>{student.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-slate-500" />
            <span>Community: {student.community} {student.isFirstGraduate && '(First Graduate)'}</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Attendance Pct */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between hover:border-amber-500/20 transition-all">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">My Attendance</p>
            <h3 className="text-3xl font-black text-white mt-1.5 font-mono">{attendancePct}%</h3>
            <p className={`text-[10px] mt-1 font-semibold ${
              attendancePct < 75 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {attendancePct < 75 ? 'Shortage Alert! Min 75% req' : 'Good standing'}
            </p>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <CalendarDays className="h-6 w-6" />
          </div>
        </div>

        {/* CGPA */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between hover:border-amber-500/20 transition-all">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall CGPA</p>
            <h3 className="text-3xl font-black text-white mt-1.5 font-mono">
              {cgpa > 0 ? cgpa : 'N/A'}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Anna University Regulations</p>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Award className="h-6 w-6" />
          </div>
        </div>

        {/* Pending Tests */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between hover:border-amber-500/20 transition-all">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Online Exams</p>
            <h3 className="text-3xl font-black text-white mt-1.5 font-mono">{exams.length}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Tests open for attempts</p>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <HelpCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Notifications / Alerts of exams */}
      {exams.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
          <h3 className="text-sm font-bold text-white mb-4">Pending Online Examinations</h3>
          <div className="space-y-3">
            {exams.map(exam => (
              <div 
                key={exam.id} 
                className="flex items-center justify-between p-4 bg-slate-950 border border-slate-850 hover:border-amber-500/20 rounded-xl transition-all"
              >
                <div>
                  <h4 className="text-sm font-bold text-white">{exam.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Subject: {exam.subjectCode} • Duration: {exam.durationMinutes} mins • Questions: {exam.totalQuestionsToAsk}
                  </p>
                </div>
                <Link
                  href="/student/mcq"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl shadow transition-all cursor-pointer"
                >
                  Take Test
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
