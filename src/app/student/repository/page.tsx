import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StudentRepository, NotesRepository } from '@/lib/repositories';
import RepositoryView from './repository-view';

export const dynamic = 'force-dynamic';

export default async function RepositoryPage() {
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

  // Find all study materials uploaded for this department and semester
  const files = await NotesRepository.findFiles({ 
    department: student.department, 
    semester: student.semester 
  });

  return (
    <div className="space-y-6">
      <RepositoryView files={files} />
    </div>
  );
}
