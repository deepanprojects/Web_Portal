import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { FacultyRepository, MCQRepository } from '@/lib/repositories';
import MCQClient from './mcq-client';
import { readDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function MCQPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const faculty = await FacultyRepository.findByFacultyCode(session.username);
  if (!faculty) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
        Faculty record not found. Please contact admin.
      </div>
    );
  }

  const allExams = await MCQRepository.findExams({});
  const facultyExams = allExams.filter(e => e.createdById === faculty.id);
  const examIds = new Set(facultyExams.map(e => e.id));

  // Retrieve student attempts for these specific exams from raw db (to bypass filter looping where needed)
  const db = await readDb();
  const attempts = db.attempts || [];
  const facultyAttempts = attempts.filter((a: any) => examIds.has(a.examId));

  return (
    <div className="space-y-6">
      <MCQClient 
        initialExams={facultyExams} 
        initialAttempts={facultyAttempts} 
        facultyId={faculty.id} 
        facultyDept={faculty.department} 
      />
    </div>
  );
}
