import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { FacultyRepository, StudentRepository, AttendanceRepository } from '@/lib/repositories';
import AttendanceClient from './attendance-client';

export const dynamic = 'force-dynamic';

export default async function AttendancePage() {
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
  const logs = await AttendanceRepository.getAttendanceReport({});

  return (
    <div className="space-y-6">
      <AttendanceClient 
        students={students} 
        initialLogs={logs} 
        facultyId={faculty.id} 
        facultyDept={faculty.department} 
      />
    </div>
  );
}
