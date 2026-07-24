import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { FacultyRepository, StudentRepository, InternalsRepository } from '@/lib/repositories';
import InternalsClient from './internals-client';

export const dynamic = 'force-dynamic';

export default async function InternalsPage() {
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

  const students = await StudentRepository.findAll();
  const marks = await InternalsRepository.getMarks({});

  return (
    <div className="space-y-6">
      <InternalsClient 
        students={students} 
        initialMarks={marks} 
        facultyDept={faculty.department} 
      />
    </div>
  );
}
