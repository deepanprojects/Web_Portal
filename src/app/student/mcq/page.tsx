import React from 'react';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StudentRepository, MCQRepository } from '@/lib/repositories';
import MCQTaker from './mcq-taker';

export const dynamic = 'force-dynamic';

export default async function MCQPage() {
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

  // Load exams matching student department and semester
  const exams = await MCQRepository.findExams({ 
    department: student.department, 
    semester: student.semester 
  });

  // Load past attempts for this student
  const attempts = await MCQRepository.findAttemptsByStudent(student.id);

  return (
    <div className="space-y-6">
      <MCQTaker 
        exams={exams} 
        pastAttempts={attempts} 
        studentId={student.id} 
        studentRegNo={student.registerNumber} 
        studentName={student.name} 
      />
    </div>
  );
}
