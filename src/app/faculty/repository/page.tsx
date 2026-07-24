import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { FacultyRepository, NotesRepository } from '@/lib/repositories';
import RepositoryClient from './repository-client';

export const dynamic = 'force-dynamic';

export default async function RepositoryPage() {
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

  const allFiles = await NotesRepository.findFiles({});
  // Display only files uploaded by this specific faculty member
  const facultyFiles = allFiles.filter(f => f.uploadedById === faculty.id);

  return (
    <div className="space-y-6">
      <RepositoryClient 
        initialFiles={facultyFiles} 
        facultyId={faculty.id} 
        facultyName={faculty.name} 
        facultyDept={faculty.department} 
      />
    </div>
  );
}
