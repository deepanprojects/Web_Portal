import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StudentRepository, InternalsRepository, SemesterResultsRepository } from '@/lib/repositories';
import ResultsView from './results-view';

export const dynamic = 'force-dynamic';

export default async function ResultsPage() {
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

  // Load internal grades for this student
  const internals = await InternalsRepository.getMarks({ studentId: student.id });

  // Load official semester board exam results
  const officialResults = await SemesterResultsRepository.getResults({ 
    registerNumber: student.registerNumber 
  });

  return (
    <div className="space-y-6">
      <ResultsView 
        internals={internals} 
        officialResults={officialResults} 
      />
    </div>
  );
}
