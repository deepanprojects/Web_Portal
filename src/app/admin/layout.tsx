import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/shared/sidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  // Guard against missing session or unauthorized roles
  if (!session || session.role !== 'admin') {
    redirect('/login');
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-100">
      <Sidebar role="admin" username={session.username} name="Admin Coordinator" />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="hidden md:flex items-center justify-between border-b border-slate-900 px-8 py-4 bg-slate-950/80 backdrop-blur">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">System Administration</h2>
            <p className="text-xs text-slate-500 font-medium">Manage students, results database, and college reports</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-semibold font-mono">GPCG Node Online</span>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
