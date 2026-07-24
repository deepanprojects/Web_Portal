import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { 
  FacultyRepository, NotesRepository, MCQRepository, AttendanceRepository 
} from '@/lib/repositories';
import { 
  BookOpen, FileText, HelpCircle, CalendarDays, Award, Mail, Phone, Shield 
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function FacultyDashboard() {
  const session = await getSession();
  if (!session) redirect('/login');

  const faculty = await FacultyRepository.findByFacultyCode(session.username);
  if (!faculty) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
        Faculty record not found in database. Please contact system admin.
      </div>
    );
  }

  // Load faculty specific metrics
  const allFiles = await NotesRepository.findFiles({});
  const uploadedFiles = allFiles.filter(f => f.uploadedById === faculty.id);

  const allExams = await MCQRepository.findExams({});
  const createdExams = allExams.filter(e => e.createdById === faculty.id);

  const allAttendance = await AttendanceRepository.getAttendanceReport({});
  const markedAttendanceSheets = Array.from(new Set(
    allAttendance.filter(a => a.markedById === faculty.id).map(a => `${a.date}_${a.type}_${a.periodNumber || ''}`)
  )).length;

  return (
    <div className="space-y-6">
      {/* Faculty Profile Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute right-0 top-0 h-full w-[25%] bg-gradient-to-l from-amber-500/10 to-transparent pointer-events-none" />
        
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center font-black text-slate-950 text-2xl flex-shrink-0">
            {faculty.name.split('.').pop()?.trim().charAt(0) || 'F'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">{faculty.name}</h1>
            <p className="text-xs text-amber-500 font-semibold uppercase tracking-wider mt-0.5">
              {faculty.designation} • Dept of {faculty.department}
            </p>
            <p className="text-[11px] text-slate-400 font-mono mt-1">Faculty Code: {faculty.facultyCode}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-slate-500" />
            <span>{faculty.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-slate-500" />
            <span>{faculty.mobile}</span>
          </div>
        </div>
      </div>

      {/* Grid of actions / metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Marked Attendance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between hover:border-amber-500/20 transition-all">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Attendance Logs</p>
            <h3 className="text-2xl font-black text-white mt-1.5">{markedAttendanceSheets}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Classes marked this term</p>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <CalendarDays className="h-6 w-6" />
          </div>
        </div>

        {/* Uploaded Materials */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between hover:border-amber-500/20 transition-all">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Study Notes / Labs</p>
            <h3 className="text-2xl font-black text-white mt-1.5">{uploadedFiles.length}</h3>
            <p className="text-[10px] text-slate-500 mt-1">PDFs, Slides & Manuals</p>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Exams created */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between hover:border-amber-500/20 transition-all">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">MCQ Exams</p>
            <h3 className="text-2xl font-black text-white mt-1.5">{createdExams.length}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Active examinations</p>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <HelpCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Quick Nav Links */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
        <h3 className="text-sm font-bold text-white mb-4">Quick Classroom Controls</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <Link
            href="/faculty/attendance"
            className="p-4 bg-slate-950 border border-slate-850 hover:border-amber-500/30 rounded-xl text-slate-300 hover:text-white flex flex-col gap-2 transition-all group"
          >
            <CalendarDays className="h-5 w-5 text-amber-500 group-hover:scale-105 transition-transform" />
            <span className="font-bold">Mark Attendance</span>
            <span className="text-[10px] text-slate-500">Take daily roll call or select specific hours</span>
          </Link>
          <Link
            href="/faculty/repository"
            className="p-4 bg-slate-950 border border-slate-850 hover:border-amber-500/30 rounded-xl text-slate-300 hover:text-white flex flex-col gap-2 transition-all group"
          >
            <FileText className="h-5 w-5 text-purple-400 group-hover:scale-105 transition-transform" />
            <span className="font-bold">Upload Courseware</span>
            <span className="text-[10px] text-slate-500">Publish class PDFs, PPTs, or lab manual guides</span>
          </Link>
          <Link
            href="/faculty/mcq"
            className="p-4 bg-slate-950 border border-slate-850 hover:border-amber-500/30 rounded-xl text-slate-300 hover:text-white flex flex-col gap-2 transition-all group"
          >
            <HelpCircle className="h-5 w-5 text-amber-500 group-hover:scale-105 transition-transform" />
            <span className="font-bold">Exam Question Bank</span>
            <span className="text-[10px] text-slate-500">Design online tests with CO mapping features</span>
          </Link>
          <Link
            href="/faculty/internals"
            className="p-4 bg-slate-950 border border-slate-850 hover:border-amber-500/30 rounded-xl text-slate-300 hover:text-white flex flex-col gap-2 transition-all group"
          >
            <Award className="h-5 w-5 text-emerald-400 group-hover:scale-105 transition-transform" />
            <span className="font-bold">CIA Assessment</span>
            <span className="text-[10px] text-slate-500">Record CIA 1/2 or model exam scores and ranks</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
