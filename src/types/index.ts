export type UserRole = 'admin' | 'faculty' | 'student';

export interface User {
  id: string; // UUID
  username: string; // Register No (student) or Faculty Code (faculty) or 'admin'
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string; // matches User.id
  registerNumber: string;
  rollNumber: string;
  name: string;
  department: string; // 'CSE' | 'ECE' | 'MECH' | 'CIVIL' | 'EEE'
  semester: number; // 1 to 6
  section: string; // 'A' | 'B'
  dob: string; // YYYY-MM-DD
  aadhaar: string; // 12 digits
  mobile: string;
  parentMobile: string;
  address: string;
  community: string;
  isFirstGraduate: boolean;
  emisNumber: string; // 16 digits
  photoUrl: string; // base64 or placeholder URL
  createdAt: string;
  updatedAt: string;

  // Additional Google Sheet registry columns (optional for backward-compatibility)
  dummyRollNumber?: string;
  firstName?: string;
  lastName?: string;
  programType?: string;
  programCategory?: string;
  programName?: string;
  programCode?: string;
  batchYear?: string;
  admissionType?: string;
  email?: string;
  gender?: string;
  religion?: string;
  caste?: string;
  communityCertIssuedBy?: string;
  nationality?: string;
  admissionNumber?: string;
  courseRegNo?: string;
  applicationFormNumber?: string;
  apaarNumber?: string;
  umisNumber?: string;
  quota?: string;
  enrollmentDate?: string;
  lastStudiedBoard?: string;
  stream?: string;
  transferCertificate?: string;
  marksheet10th?: string;
  marksheet12th?: string;
  aadharCardDoc?: string;
  communityCertDoc?: string;
  conductCertDoc?: string;
  status?: string;
  statusReason?: string;
  cutOff?: string;
  percentage?: string;
  sportsPerson?: string;
  differentlyAbled?: string;
  exServicemenQuota?: string;
  nccPerson?: string;
  qualifyingExam?: string;
  tcDate?: string;
  tcNo?: string;
  admissionThrough?: string;
  residentStatus?: string;
  inactiveDate?: string;
  inactiveReason?: string;
  motherTongue?: string;
  bloodGroup?: string;
  
  // Parent Details
  fatherName?: string;
  fatherContactNo?: string;
  fatherOccupation?: string;
  fatherEmail?: string;
  fatherIncome?: string;
  motherName?: string;
  motherContactNo?: string;
  motherOccupation?: string;
  motherEmail?: string;
  motherIncome?: string;

  // Address Split Fields
  permAddressLine1?: string;
  permAddressLine2?: string;
  permAddressLine3?: string;
  permCity?: string;
  permDistrict?: string;
  permTaluk?: string;
  permState?: string;
  permCountry?: string;
  permPincode?: string;
  commAddressSameAsPerm?: string;
  commAddressLine1?: string;
  commAddressLine2?: string;
  commAddressLine3?: string;
  commCity?: string;
  commDistrict?: string;
  commTaluk?: string;
  commState?: string;
  commCountry?: string;
  commPincode?: string;

  // Physical Admission Register Book Ledger Fields
  admittedOn?: string;
  toClass?: string;
  receiptNumberAndDate?: string;
  fatherAliveStatus?: string;
  hailFrom?: string;
  guardianName?: string;
  guardianRelationship?: string;
  parentOccupationAndIncome?: string;
  guardianAddress?: string;
  communityCertificateNo?: string;
  markSheetNo?: string;
  idMark1?: string;
  idMark2?: string;
  previousTCNo?: string;
  previousTCDate?: string;
  previousSchoolName?: string;
  previousClass?: string;
  tenthPassingMonthYear?: string;
  tenthInstitution?: string;
  tenthAttempts?: string;
  tenthMedium?: string;
  higherPassingMonthYear?: string;
  higherInstitution?: string;
  higherAttempts?: string;
  higherMedium?: string;
  tcProducedNoAndDate?: string;
  protectedFromSmallPox?: string;
  dateLastAttended?: string;
  classOnLeaving?: string;
  reasonsForLeaving?: string;
  tcIssuedNoAndDate?: string;
  institutionToWhichStudentHasGone?: string;
  concessionsPriorToAdmission?: string;
  concessionsBeforeWithdrawal?: string;
}

export interface Faculty {
  id: string; // matches User.id
  facultyCode: string;
  name: string;
  department: string;
  email: string;
  mobile: string;
  designation: string;
  createdAt: string;
  updatedAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';
export type AttendanceType = 'daily' | 'period';

export interface Attendance {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  type: AttendanceType;
  periodNumber?: number; // 1 to 7 (only for 'period' type)
  subjectCode?: string; // (only for 'period' type)
  status: AttendanceStatus;
  markedById: string; // Faculty ID
  createdAt: string;
}

export type FileCategory = 'note' | 'lab_manual';

export interface RepositoryFile {
  id: string;
  title: string;
  description: string;
  fileUrl: string; // data URL or path
  fileType: 'pdf' | 'ppt' | 'docx';
  category: FileCategory;
  department: string;
  semester: number;
  uploadedById: string; // Faculty ID
  uploadedByName: string; // Faculty Name
  createdAt: string;
}

export interface Question {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  coMapping: string; // 'CO1' | 'CO2' | 'CO3' | 'CO4' | 'CO5'
}

export interface MCQExam {
  id: string;
  title: string;
  department: string;
  semester: number;
  subjectCode: string;
  durationMinutes: number;
  totalQuestionsToAsk: number;
  questions: Question[]; // Embedded in JSON server for simplicity, but can be split in SQL
  createdById: string;
  createdAt: string;
}

export interface MCQExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: Record<string, string>; // questionId -> chosenOption
  completedAt: string;
}

export type ExamType = 'CIA1' | 'CIA2' | 'MODEL';

export interface InternalMark {
  id: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  department: string;
  semester: number;
  subjectCode: string;
  subjectName: string;
  examType: ExamType;
  marksObtained: number; // Max marks depend on examType
  maxMarks: number; // e.g. 50 for CIA, 100 for Model
  createdAt: string;
}

export interface SubjectResult {
  code: string;
  name: string;
  grade: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'U' | 'RA' | 'AB';
  credits: number;
  result: 'PASS' | 'FAIL' | 'ABSENT';
}

export interface SemesterResult {
  id: string;
  registerNumber: string;
  studentName: string;
  department: string;
  semester: number;
  examMonthYear: string; // e.g. 'APR 2026'
  results: SubjectResult[];
  gpa: number;
  createdAt: string;
}
