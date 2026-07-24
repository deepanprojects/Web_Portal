import { SubjectResult, SemesterResult } from '@/types';

export const GRADE_POINTS: Record<string, number> = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C': 5,
  'U': 0,
  'RA': 0,
  'AB': 0
};

/**
 * Calculates the GPA for a single semester's results.
 * Formula: Sum(Credits * GradePoints) / Sum(Credits)
 */
export function calculateGPA(results: SubjectResult[]): number {
  if (!results || results.length === 0) return 0;

  let totalCredits = 0;
  let weightedPoints = 0;

  for (const subject of results) {
    const points = GRADE_POINTS[subject.grade] ?? 0;
    weightedPoints += subject.credits * points;
    totalCredits += subject.credits;
  }

  if (totalCredits === 0) return 0;
  
  const gpa = weightedPoints / totalCredits;
  // Round to 2 decimal places
  return Math.round(gpa * 100) / 100;
}

/**
 * Calculates the CGPA across multiple semesters' results.
 * Formula: Sum(Credits * GradePoints for all registered subjects) / Sum(Credits of all registered subjects)
 */
export function calculateCGPA(allSemesters: SemesterResult[]): number {
  if (!allSemesters || allSemesters.length === 0) return 0;

  let totalCredits = 0;
  let weightedPoints = 0;

  for (const semester of allSemesters) {
    for (const subject of semester.results) {
      const points = GRADE_POINTS[subject.grade] ?? 0;
      weightedPoints += subject.credits * points;
      totalCredits += subject.credits;
    }
  }

  if (totalCredits === 0) return 0;

  const cgpa = weightedPoints / totalCredits;
  return Math.round(cgpa * 100) / 100;
}
