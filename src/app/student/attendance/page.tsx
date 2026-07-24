import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StudentRepository, AttendanceRepository } from '@/lib/repositories';
import { CalendarDays, CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function StudentAttendancePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const student = await StudentRepository.findByRegisterNumber(session.username);
  if (!student) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
        Student profile record not found.
      </div>
    );
  }

  const logs = await AttendanceRepository.getAttendanceReport({ studentId: student.id });

  // Calculate totals
  const totalLogs = logs.length;
  const presentLogs = logs.filter(l => l.status === 'present').length;
  const absentLogs = logs.filter(l => l.status === 'absent').length;
  const lateLogs = logs.filter(l => l.status === 'late').length;

  const attendancePercentage = totalLogs > 0 
    ? Math.round(((presentLogs + lateLogs) / totalLogs) * 100) 
    : 100;

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Overall Percentage */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Attendance Rate</p>
            <h3 className="text-3xl font-black text-white mt-1.5 font-mono">{attendancePercentage}%</h3>
            <p className={`text-[10px] mt-1 font-semibold ${
              attendancePercentage < 75 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {attendancePercentage < 75 ? 'Shortage Alert! (&lt;75%)' : 'Eligible for Exams'}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${
            attendancePercentage < 75 ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-450'
          }`}>
            <CalendarDays className="h-6 w-6" />
          </div>
        </div>

        {/* Present Days */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Present Days</p>
            <h3 className="text-3xl font-black text-emerald-400 mt-1.5 font-mono">{presentLogs}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Marked present</p>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        {/* Absent Days */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Absent Days</p>
            <h3 className="text-3xl font-black text-red-400 mt-1.5 font-mono">{absentLogs}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Leaves and unexcused absences</p>
          </div>
          <div className="p-3 bg-red-500/10 rounded-xl text-red-400">
            <XCircle className="h-6 w-6" />
          </div>
        </div>

        {/* Late entries */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Late Entries</p>
            <h3 className="text-3xl font-black text-amber-500 mt-1.5 font-mono">{lateLogs}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Arrived late to hour session</p>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <AlertCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
        <div className="p-5 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">Registry Logs history</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Log Type</th>
                <th className="py-4 px-6">Hour Period / Subject</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {logs.length > 0 ? (
                logs.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-white">
                      {new Date(log.date).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="py-3.5 px-6">
                      {log.type === 'daily' ? (
                        <span className="text-[10px] text-blue-400 font-bold bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                          Daily Attendance
                        </span>
                      ) : (
                        <span className="text-[10px] text-purple-400 font-bold bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                          Period Lecture
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-slate-300">
                      {log.type === 'period' 
                        ? `Hour ${log.periodNumber} • Subject ${log.subjectCode || 'General'}` 
                        : 'Full Day Session'}
                    </td>
                    <td className="py-3.5 px-6">
                      {log.status === 'present' ? (
                        <span className="text-[10px] text-emerald-450 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                          PRESENT
                        </span>
                      ) : log.status === 'absent' ? (
                        <span className="text-[10px] text-red-400 font-bold bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded-full">
                          ABSENT
                        </span>
                      ) : (
                        <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                          LATE ENTRY
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500 font-medium">
                    No attendance records logged for your profile yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
