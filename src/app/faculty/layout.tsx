import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/shared/sidebar';
import { FacultyRepository } from '@/lib/repositories';

export default async function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session || session.role !== 'faculty') {
    redirect('/login');
  }

  // Load faculty record to get their exact name
  const faculty = await FacultyRepository.findByFacultyCode(session.username);
  const name = faculty ? faculty.name : 'Faculty Member';
  const dept = faculty ? faculty.department : 'All';

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-100">
      <Sidebar role="faculty" username={session.username} name={name} />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="hidden md:flex items-center justify-between border-b border-slate-900 px-8 py-4 bg-slate-950/80 backdrop-blur">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Faculty Dashboard</h2>
            <p className="text-xs text-slate-500 font-medium">Department of {dept} Engineering • Academic Term 2026</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-semibold font-mono">Faculty Session Active</span>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
