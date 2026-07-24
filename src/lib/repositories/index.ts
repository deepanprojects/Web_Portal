import { readDb, writeDb } from '../db';
import { 
  User, Student, Faculty, Attendance, RepositoryFile, 
  MCQExam, MCQExamAttempt, InternalMark, SemesterResult, UserRole,
  AttendanceType, FileCategory, ExamType
} from '@/types';
import crypto from 'crypto';

// Helper to generate UUIDs
export const generateId = () => crypto.randomUUID();

export class UserRepository {
  static async findByUsername(username: string): Promise<User | null> {
    const db = await readDb();
    const user = db.users.find((u: User) => u.username.toLowerCase() === username.toLowerCase());
    return user || null;
  }

  static async findById(id: string): Promise<User | null> {
    const db = await readDb();
    const user = db.users.find((u: User) => u.id === id);
    return user || null;
  }

  static async createUser(user: User): Promise<User> {
    const db = await readDb();
    db.users.push(user);
    await writeDb(db);
    return user;
  }
}

export class StudentRepository {
  static async findAll(): Promise<Student[]> {
    const db = await readDb();
    return db.students || [];
  }

  static async findById(id: string): Promise<Student | null> {
    const db = await readDb();
    const student = db.students.find((s: Student) => s.id === id);
    return student || null;
  }

  static async findByRegisterNumber(regNo: string): Promise<Student | null> {
    const db = await readDb();
    const student = db.students.find((s: Student) => s.registerNumber === regNo);
    return student || null;
  }

  static async create(studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>, passwordHash: string): Promise<Student> {
    const db = await readDb();
    
    // Check if user already exists
    const existing = db.users.find((u: User) => u.username === studentData.registerNumber);
    if (existing) {
      throw new Error(`Student with Register Number ${studentData.registerNumber} already exists.`);
    }

    const id = generateId();
    const now = new Date().toISOString();

    const newUser: User = {
      id,
      username: studentData.registerNumber,
      passwordHash,
      role: 'student',
      createdAt: now,
      updatedAt: now
    };

    const newStudent: Student = {
      ...studentData,
      id,
      createdAt: now,
      updatedAt: now
    };

    db.users.push(newUser);
    db.students.push(newStudent);
    
    await writeDb(db);
    return newStudent;
  }

  static async update(id: string, studentData: Partial<Student>): Promise<Student> {
    const db = await readDb();
    const index = db.students.findIndex((s: Student) => s.id === id);
    if (index === -1) {
      throw new Error('Student not found');
    }

    const now = new Date().toISOString();
    const updatedStudent = {
      ...db.students[index],
      ...studentData,
      id, // ensure id doesn't change
      updatedAt: now
    };

    db.students[index] = updatedStudent;
    await writeDb(db);
    return updatedStudent;
  }

  static async delete(id: string): Promise<boolean> {
    const db = await readDb();
    const studentIndex = db.students.findIndex((s: Student) => s.id === id);
    if (studentIndex === -1) {
      return false;
    }

    const regNo = db.students[studentIndex].registerNumber;
    db.students.splice(studentIndex, 1);

    // Also delete user credentials
    const userIndex = db.users.findIndex((u: User) => u.id === id || u.username === regNo);
    if (userIndex !== -1) {
      db.users.splice(userIndex, 1);
    }

    // Also delete related attendance, internal marks, and exam attempts to preserve referential integrity
    db.attendance = db.attendance.filter((a: Attendance) => a.studentId !== id);
    db.internalMarks = db.internalMarks.filter((im: InternalMark) => im.studentId !== id);
    db.attempts = db.attempts.filter((att: MCQExamAttempt) => att.studentId !== id);

    await writeDb(db);
    return true;
  }

  static async bulkUpload(studentsList: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[], defaultPasswordHash: string): Promise<{ successCount: number; errors: string[] }> {
    const db = await readDb();
    const now = new Date().toISOString();
    let successCount = 0;
    const errors: string[] = [];

    for (const studentData of studentsList) {
      const regNo = studentData.registerNumber;
      if (!regNo) {
        errors.push('Skipped record: Missing Register Number');
        continue;
      }

      // Check duplicate
      const duplicateUser = db.users.find((u: User) => u.username === regNo);
      const duplicateStudent = db.students.find((s: Student) => s.registerNumber === regNo);

      if (duplicateUser || duplicateStudent) {
        errors.push(`Reg No ${regNo}: Already registered, skipped.`);
        continue;
      }

      const id = generateId();
      const newUser: User = {
        id,
        username: regNo,
        passwordHash: defaultPasswordHash,
        role: 'student',
        createdAt: now,
        updatedAt: now
      };

      const newStudent: Student = {
        ...studentData,
        id,
        createdAt: now,
        updatedAt: now
      };

      db.users.push(newUser);
      db.students.push(newStudent);
      successCount++;
    }

    await writeDb(db);
    return { successCount, errors };
  }
}

export class FacultyRepository {
  static async findAll(): Promise<Faculty[]> {
    const db = await readDb();
    return db.faculty || [];
  }

  static async findById(id: string): Promise<Faculty | null> {
    const db = await readDb();
    return db.faculty.find((f: Faculty) => f.id === id) || null;
  }

  static async findByFacultyCode(code: string): Promise<Faculty | null> {
    const db = await readDb();
    return db.faculty.find((f: Faculty) => f.facultyCode === code) || null;
  }

  static async create(facultyData: Omit<Faculty, 'id' | 'createdAt' | 'updatedAt'>, passwordHash: string): Promise<Faculty> {
    const db = await readDb();
    const existing = db.users.find((u: User) => u.username === facultyData.facultyCode);
    if (existing) {
      throw new Error(`Faculty with code ${facultyData.facultyCode} already exists.`);
    }

    const id = generateId();
    const now = new Date().toISOString();

    const newUser: User = {
      id,
      username: facultyData.facultyCode,
      passwordHash,
      role: 'faculty',
      createdAt: now,
      updatedAt: now
    };

    const newFaculty: Faculty = {
      ...facultyData,
      id,
      createdAt: now,
      updatedAt: now
    };

    db.users.push(newUser);
    db.faculty.push(newFaculty);
    await writeDb(db);
    return newFaculty;
  }
}

export class AttendanceRepository {
  static async saveAttendance(records: Omit<Attendance, 'id' | 'createdAt'>[]): Promise<void> {
    const db = await readDb();
    const now = new Date().toISOString();

    for (const record of records) {
      // Check if duplicate exists for key combo (studentId, date, type, periodNumber)
      const duplicateIndex = db.attendance.findIndex((a: Attendance) => 
        a.studentId === record.studentId &&
        a.date === record.date &&
        a.type === record.type &&
        (record.type === 'daily' || a.periodNumber === record.periodNumber)
      );

      const updatedRecord: Attendance = {
        ...record,
        id: duplicateIndex !== -1 ? db.attendance[duplicateIndex].id : generateId(),
        createdAt: duplicateIndex !== -1 ? db.attendance[duplicateIndex].createdAt : now
      };

      if (duplicateIndex !== -1) {
        db.attendance[duplicateIndex] = updatedRecord;
      } else {
        db.attendance.push(updatedRecord);
      }
    }
    await writeDb(db);
  }

  static async getAttendanceReport(filters: { 
    department?: string; 
    semester?: number; 
    date?: string; 
    type?: AttendanceType; 
    studentId?: string 
  }): Promise<(Attendance & { studentName?: string; registerNumber?: string })[]> {
    const db = await readDb();
    let records = db.attendance || [];

    if (filters.studentId) {
      records = records.filter((a: Attendance) => a.studentId === filters.studentId);
    }
    if (filters.date) {
      records = records.filter((a: Attendance) => a.date === filters.date);
    }
    if (filters.type) {
      records = records.filter((a: Attendance) => a.type === filters.type);
    }

    // Join with Student data for student information
    return records.map((a: Attendance) => {
      const student = db.students.find((s: Student) => s.id === a.studentId);
      return {
        ...a,
        studentName: student?.name || 'Unknown',
        registerNumber: student?.registerNumber || 'Unknown',
        studentDept: student?.department,
        studentSem: student?.semester
      };
    }).filter((record: any) => {
      // Filter joins by student filters
      if (filters.department && record.studentDept !== filters.department) return false;
      if (filters.semester && record.studentSem !== Number(filters.semester)) return false;
      return true;
    });
  }
}

export class NotesRepository {
  static async uploadFile(file: Omit<RepositoryFile, 'id' | 'createdAt'>): Promise<RepositoryFile> {
    const db = await readDb();
    const newFile: RepositoryFile = {
      ...file,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    db.files.push(newFile);
    await writeDb(db);
    return newFile;
  }

  static async findFiles(filters: { 
    department?: string; 
    semester?: number; 
    category?: FileCategory 
  }): Promise<RepositoryFile[]> {
    const db = await readDb();
    let files: RepositoryFile[] = db.files || [];

    if (filters.department) {
      files = files.filter((f: RepositoryFile) => f.department === filters.department);
    }
    if (filters.semester) {
      files = files.filter((f: RepositoryFile) => f.semester === Number(filters.semester));
    }
    if (filters.category) {
      files = files.filter((f: RepositoryFile) => f.category === filters.category);
    }

    return files.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async deleteFile(id: string): Promise<boolean> {
    const db = await readDb();
    const index = db.files.findIndex((f: RepositoryFile) => f.id === id);
    if (index === -1) return false;
    db.files.splice(index, 1);
    await writeDb(db);
    return true;
  }
}

export class MCQRepository {
  static async createExam(exam: Omit<MCQExam, 'id' | 'createdAt'>): Promise<MCQExam> {
    const db = await readDb();
    const newExam: MCQExam = {
      ...exam,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    db.exams.push(newExam);
    await writeDb(db);
    return newExam;
  }

  static async findExamById(id: string): Promise<MCQExam | null> {
    const db = await readDb();
    return db.exams.find((e: MCQExam) => e.id === id) || null;
  }

  static async findExams(filters: { department?: string; semester?: number }): Promise<MCQExam[]> {
    const db = await readDb();
    let exams = db.exams || [];
    if (filters.department) {
      exams = exams.filter((e: MCQExam) => e.department === filters.department);
    }
    if (filters.semester) {
      exams = exams.filter((e: MCQExam) => e.semester === Number(filters.semester));
    }
    return exams;
  }

  static async saveAttempt(attempt: Omit<MCQExamAttempt, 'id' | 'completedAt'>): Promise<MCQExamAttempt> {
    const db = await readDb();
    const newAttempt: MCQExamAttempt = {
      ...attempt,
      id: generateId(),
      completedAt: new Date().toISOString()
    };
    db.attempts.push(newAttempt);
    await writeDb(db);
    return newAttempt;
  }

  static async findAttemptsByStudent(studentId: string): Promise<MCQExamAttempt[]> {
    const db = await readDb();
    return db.attempts.filter((a: MCQExamAttempt) => a.studentId === studentId);
  }

  static async findAttemptsByExam(examId: string): Promise<MCQExamAttempt[]> {
    const db = await readDb();
    return db.attempts.filter((a: MCQExamAttempt) => a.examId === examId);
  }
}

export class InternalsRepository {
  static async saveMarks(marksList: Omit<InternalMark, 'id' | 'createdAt'>[]): Promise<void> {
    const db = await readDb();
    const now = new Date().toISOString();

    for (const record of marksList) {
      const duplicateIndex = db.internalMarks.findIndex((m: InternalMark) => 
        m.studentId === record.studentId &&
        m.subjectCode === record.subjectCode &&
        m.examType === record.examType
      );

      const updatedRecord: InternalMark = {
        ...record,
        id: duplicateIndex !== -1 ? db.internalMarks[duplicateIndex].id : generateId(),
        createdAt: duplicateIndex !== -1 ? db.internalMarks[duplicateIndex].createdAt : now
      };

      if (duplicateIndex !== -1) {
        db.internalMarks[duplicateIndex] = updatedRecord;
      } else {
        db.internalMarks.push(updatedRecord);
      }
    }
    await writeDb(db);
  }

  static async getMarks(filters: { 
    studentId?: string; 
    department?: string; 
    semester?: number; 
    subjectCode?: string; 
    examType?: ExamType 
  }): Promise<InternalMark[]> {
    const db = await readDb();
    let marks = db.internalMarks || [];

    if (filters.studentId) {
      marks = marks.filter((m: InternalMark) => m.studentId === filters.studentId);
    }
    if (filters.subjectCode) {
      marks = marks.filter((m: InternalMark) => m.subjectCode === filters.subjectCode);
    }
    if (filters.examType) {
      marks = marks.filter((m: InternalMark) => m.examType === filters.examType);
    }
    if (filters.department) {
      marks = marks.filter((m: InternalMark) => m.department === filters.department);
    }
    if (filters.semester) {
      marks = marks.filter((m: InternalMark) => m.semester === Number(filters.semester));
    }

    return marks;
  }
}

export class SemesterResultsRepository {
  static async importResults(resultsList: Omit<SemesterResult, 'id' | 'createdAt'>[]): Promise<{ count: number }> {
    const db = await readDb();
    const now = new Date().toISOString();
    let count = 0;

    for (const record of resultsList) {
      // Update or create based on registerNumber and semester and examMonthYear
      const duplicateIndex = db.semesterResults.findIndex((r: SemesterResult) => 
        r.registerNumber === record.registerNumber &&
        r.semester === record.semester &&
        r.examMonthYear === record.examMonthYear
      );

      const newRecord: SemesterResult = {
        ...record,
        id: duplicateIndex !== -1 ? db.semesterResults[duplicateIndex].id : generateId(),
        createdAt: duplicateIndex !== -1 ? db.semesterResults[duplicateIndex].createdAt : now
      };

      if (duplicateIndex !== -1) {
        db.semesterResults[duplicateIndex] = newRecord;
      } else {
        db.semesterResults.push(newRecord);
      }
      count++;
    }

    await writeDb(db);
    return { count };
  }

  static async getResults(filters: { 
    registerNumber?: string; 
    department?: string; 
    semester?: number 
  }): Promise<SemesterResult[]> {
    const db = await readDb();
    let results = db.semesterResults || [];

    if (filters.registerNumber) {
      results = results.filter((r: SemesterResult) => r.registerNumber === filters.registerNumber);
    }
    if (filters.department) {
      results = results.filter((r: SemesterResult) => r.department === filters.department);
    }
    if (filters.semester) {
      results = results.filter((r: SemesterResult) => r.semester === Number(filters.semester));
    }

    return results;
  }
}
