'use server';

import { 
  AttendanceRepository, NotesRepository, MCQRepository, 
  InternalsRepository, SemesterResultsRepository 
} from '../repositories';
import { 
  Attendance, RepositoryFile, MCQExam, MCQExamAttempt, 
  InternalMark, SemesterResult 
} from '@/types';
import { ActionResponse } from './auth.actions';
import { revalidatePath } from 'next/cache';

// ==========================================
// ATTENDANCE ACTIONS
// ==========================================

export async function saveAttendanceAction(
  records: Omit<Attendance, 'id' | 'createdAt'>[]
): Promise<ActionResponse<void>> {
  try {
    await AttendanceRepository.saveAttendance(records);
    revalidatePath('/faculty/attendance');
    revalidatePath('/student/attendance');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to save attendance.' };
  }
}

// ==========================================
// NOTES & LAB MANUALS ACTIONS
// ==========================================

export async function uploadFileAction(
  file: Omit<RepositoryFile, 'id' | 'createdAt'>
): Promise<ActionResponse<RepositoryFile>> {
  try {
    const uploaded = await NotesRepository.uploadFile(file);
    revalidatePath('/faculty/repository');
    revalidatePath('/student/repository');
    return { success: true, data: uploaded };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to upload file.' };
  }
}

export async function deleteFileAction(id: string): Promise<ActionResponse<boolean>> {
  try {
    const success = await NotesRepository.deleteFile(id);
    revalidatePath('/faculty/repository');
    revalidatePath('/student/repository');
    return { success: true, data: success };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete file.' };
  }
}

// ==========================================
// MCQ EXAM ACTIONS
// ==========================================

export async function createExamAction(
  exam: Omit<MCQExam, 'id' | 'createdAt'>
): Promise<ActionResponse<MCQExam>> {
  try {
    const created = await MCQRepository.createExam(exam);
    revalidatePath('/faculty/mcq');
    revalidatePath('/student/mcq');
    return { success: true, data: created };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to create exam.' };
  }
}

export async function submitExamAttemptAction(
  attempt: Omit<MCQExamAttempt, 'id' | 'completedAt'>
): Promise<ActionResponse<MCQExamAttempt>> {
  try {
    const submitted = await MCQRepository.saveAttempt(attempt);
    revalidatePath('/student/mcq');
    return { success: true, data: submitted };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to submit exam attempt.' };
  }
}

// ==========================================
// INTERNAL MARKS ACTIONS
// ==========================================

export async function saveInternalMarksAction(
  marksList: Omit<InternalMark, 'id' | 'createdAt'>[]
): Promise<ActionResponse<void>> {
  try {
    await InternalsRepository.saveMarks(marksList);
    revalidatePath('/faculty/internals');
    revalidatePath('/student/results');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to save internal marks.' };
  }
}

// ==========================================
// SEMESTER RESULT ACTIONS
// ==========================================

export async function importSemesterResultsAction(
  resultsList: Omit<SemesterResult, 'id' | 'createdAt'>[]
): Promise<ActionResponse<{ count: number }>> {
  try {
    const result = await SemesterResultsRepository.importResults(resultsList);
    revalidatePath('/admin/results');
    revalidatePath('/student/results');
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to import semester results.' };
  }
}
