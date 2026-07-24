import React from 'react';
import { StudentRepository } from '@/lib/repositories';
import StudentsClient from './students-client';

// Ensure the page is rendered dynamically to query fresh data from our local JSON DB
export const dynamic = 'force-dynamic';

export default async function StudentsPage() {
  const students = await StudentRepository.findAll();

  return (
    <div className="space-y-6">
      <StudentsClient initialStudents={students} />
    </div>
  );
}
