import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/shared/sidebar';
import { StudentRepository } from '@/lib/repositories';

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session || session.role !== 'student') {
    redirect('/login');
  }

  // Load student record to get their exact name
  const student = await StudentRepository.findByRegisterNumber(session.username);
  const name = student ? student.name : 'Student';
  const dept = student ? student.department : 'General';
  const sem = student ? `${student.semester}th Sem` : 'Term';

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-100">
      <Sidebar role="student" username={session.username} name={name} />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="hidden md:flex items-center justify-between border-b border-slate-900 px-8 py-4 bg-slate-950/80 backdrop-blur">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Student Academic Portal</h2>
            <p className="text-xs text-slate-500 font-medium">Department of {dept} • {sem} Section {student?.section || 'A'}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-semibold font-mono">Student Access Node</span>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
