'use server';

import { StudentRepository } from '../repositories';
import { hashPassword } from '../auth';
import { Student } from '@/types';
import { ActionResponse } from './auth.actions';
import { revalidatePath } from 'next/cache';

// Default password for students is student123
const DEFAULT_PASSWORD = 'student123';
const DEFAULT_PASSWORD_HASH = hashPassword(DEFAULT_PASSWORD);

export async function createStudentAction(
  studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ActionResponse<Student>> {
  try {
    const student = await StudentRepository.create(studentData, DEFAULT_PASSWORD_HASH);
    revalidatePath('/admin/students');
    return { success: true, data: student };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to create student.' };
  }
}

export async function updateStudentAction(
  id: string,
  studentData: Partial<Student>
): Promise<ActionResponse<Student>> {
  try {
    const student = await StudentRepository.update(id, studentData);
    revalidatePath('/admin/students');
    return { success: true, data: student };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update student.' };
  }
}

export async function deleteStudentAction(id: string): Promise<ActionResponse<boolean>> {
  try {
    const success = await StudentRepository.delete(id);
    revalidatePath('/admin/students');
    return { success: true, data: success };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete student.' };
  }
}

export async function bulkUploadStudentsAction(
  studentsList: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[]
): Promise<ActionResponse<{ successCount: number; errors: string[] }>> {
  try {
    const result = await StudentRepository.bulkUpload(studentsList, DEFAULT_PASSWORD_HASH);
    revalidatePath('/admin/students');
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to bulk upload students.' };
  }
}
