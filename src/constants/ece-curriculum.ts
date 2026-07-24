export interface ECESubject {
  code: string;
  title: string;
  category: string;
  type: string;
  ltp: string;
  periods: number;
  credits: number;
  endExam: string;
}

export const ECE_CURRICULUM: Record<number, ECESubject[]> = {
  3: [
    { code: '1040233110', title: 'Electronic Devices and Circuits', category: 'Program Core', type: 'Theory', ltp: '4-0-0', periods: 60, credits: 4, endExam: 'Theory' },
    { code: '1040233210', title: 'Digital Electronics', category: 'Program Core', type: 'Theory', ltp: '4-0-0', periods: 60, credits: 4, endExam: 'Theory' },
    { code: '1040233320', title: 'Electronic Devices and Circuits Practical', category: 'Program Core', type: 'Practical', ltp: '0-0-4', periods: 60, credits: 2, endExam: 'Practical' },
    { code: '1040233420', title: 'Digital Electronics Practical', category: 'Program Core', type: 'Practical', ltp: '0-0-4', periods: 60, credits: 2, endExam: 'Practical' },
    { code: '1040233540', title: 'Linear Integrated Circuits', category: 'Program Core', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040233640', title: 'Electrical Circuits and Machines', category: 'Engineering Science', type: 'Practicum', ltp: '1-0-2', periods: 45, credits: 2, endExam: 'Practical' },
    { code: '1040233760', title: 'Advanced Skills Certification-3', category: 'Open Elective', type: 'Advanced Skill Certification', ltp: '2-0-2', periods: 60, credits: 2, endExam: 'NA' },
    { code: '1040233880', title: 'Growth Lab', category: 'Humanities & Social Science', type: 'Integrated Learning Experience', ltp: '0-0-3', periods: 45, credits: 0, endExam: '-' },
    { code: '1040233981', title: 'Induction Program-II', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 16, credits: 0, endExam: '-' },
    { code: '1040233982', title: 'I&E/ Club Activity / Community Initiatives', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 16, credits: 0, endExam: '-' },
    { code: '1040233985', title: 'Emerging Technology Seminars', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 8, credits: 0, endExam: '-' },
    { code: '1040233983', title: 'Shop floor Immersion', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 8, credits: 0, endExam: '-' },
    { code: '1040233986', title: 'Health & Wellness', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '0-0-2', periods: 30, credits: 1, endExam: 'NA' },
    { code: '1040233984', title: 'Student-Led Initiative', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 22, credits: 0, endExam: '-' }
  ],
  4: [
    { code: '1040234110', title: 'Microcontroller', category: 'Program Core', type: 'Theory', ltp: '4-0-0', periods: 60, credits: 4, endExam: 'Theory' },
    { code: '1040234210', title: 'Data Communication and Networking', category: 'Program Core', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '1040234340', title: 'Basics of Communication Engineering', category: 'Program Core', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040234440', title: 'Measuring Instruments and sensors', category: 'Program Core', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040234540', title: 'Programming in C', category: 'Engineering Science', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040234652', title: 'Microcontroller Practical', category: 'Program Core', type: 'Project', ltp: '0-0-4', periods: 60, credits: 2, endExam: 'Project' },
    { code: '1040234760', title: 'Advanced Skills Certification-4', category: 'Open Elective', type: 'Advanced Skill Certification', ltp: '2-0-2', periods: 60, credits: 2, endExam: 'NA' },
    { code: '1040234882', title: 'I&E/Club Activity/Community Initiatives', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 30, credits: 0, endExam: '-' },
    { code: '1040234887', title: 'Special Interest groups(Placement training)', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 30, credits: 0, endExam: '-' },
    { code: '1040234885', title: 'Emerging technology seminars', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 8, credits: 0, endExam: '-' },
    { code: '1040234883', title: 'Shop Floor Immersion', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 8, credits: 0, endExam: '-' },
    { code: '1040234886', title: 'Health & Wellness', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 30, credits: 0, endExam: '-' },
    { code: '1040234884', title: 'Student Led Initiative', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 24, credits: 0, endExam: '-' }
  ],
  5: [
    { code: '1040235130', title: 'Advanced Communication Systems', category: 'Program Core', type: 'Practicum', ltp: '2-0-2', periods: 60, credits: 3, endExam: 'Theory' },
    { code: '1040235230', title: 'Mobile Communication', category: 'Program Core', type: 'Practicum', ltp: '2-0-2', periods: 60, credits: 3, endExam: 'Theory' },
    { code: '1040235440', title: 'Embedded Systems', category: 'Program Core', type: 'Practicum', ltp: '2-0-4', periods: 90, credits: 4, endExam: 'Practical' },
    { code: '1040235660', title: 'Advanced Skills Certification – 5', category: 'Open Elective', type: 'Advanced Skill Certification', ltp: '2-0-2', periods: 60, credits: 2, endExam: 'NA' },
    { code: '1040235752', title: 'Innovation & Startup', category: 'Humanities & Social Science', type: 'Practicum', ltp: '1-0-2', periods: 45, credits: 2, endExam: 'Project' },
    { code: '1040235873', title: 'Industrial Training [Summer Vacation - 90 Hours]', category: 'Project/Internship', type: 'Internship', ltp: '-', periods: 90, credits: 2, endExam: 'Project' },
    { code: '1040235981', title: 'Induction program III', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 40, credits: 0, endExam: '-' },
    { code: '1040235987', title: 'Special Interest Groups (Placement Training)', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 40, credits: 0, endExam: '-' },
    { code: '1040235986', title: 'Health & Wellness', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 30, credits: 0, endExam: '-' },
    { code: '1040235984', title: 'Student-Led Initiative', category: 'Audit Course', type: 'Integrated Learning Experience', ltp: '-', periods: 30, credits: 0, endExam: '-' },
    
    // Elective 1
    { code: '1030235210', title: 'E-Vehicle Technology (Elective 1)', category: 'Program Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '1040235312', title: 'Medical Instrumentation (Elective 1)', category: 'Program Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '1040235313', title: 'Digital Communication (Elective 1)', category: 'Program Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '1040235314', title: 'Digital Manufacturing Technology (Elective 1)', category: 'Program Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '1040235315', title: 'Signal & Image Processing (Elective 1)', category: 'Program Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '1040235316', title: 'Electronic System Design (Elective 1)', category: 'Program Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },

    // Elective 2
    { code: '1040235541', title: 'Industrial automation (Elective 2)', category: 'Program Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040235542', title: 'Robotics (Elective 2)', category: 'Program Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040235543', title: 'Computer Hardware Servicing (Elective 2)', category: 'Program Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040235544', title: 'PCB Design & Assembly (Elective 2)', category: 'Program Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040235545', title: 'Industrial IoT (Elective 2)', category: 'Program Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040235546', title: 'Multimedia Systems (Elective 2)', category: 'Program Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' }
  ],
  6: [
    { code: '600023611X', title: 'Elective-3 (Pathway)', category: 'Open Elective', type: 'Theory', ltp: '3-0-0', periods: 45, credits: 3, endExam: 'Theory' },
    { code: '104023624X', title: 'Elective-4 (Specialization)', category: 'Open Elective', type: 'Practicum', ltp: '1-0-4', periods: 75, credits: 3, endExam: 'Practical' },
    { code: '1040236351', title: 'Internship', category: 'Project / Internship', type: 'Project / Internship', ltp: '-', periods: 540, credits: 12, endExam: 'Project' },
    { code: '1040236353', title: 'Fellowship', category: 'Project / Internship', type: 'Project / Internship', ltp: '-', periods: 540, credits: 12, endExam: 'Project' },
    { code: '1040236374', title: 'In-house Project', category: 'Project / Internship', type: 'Project / Internship', ltp: '-', periods: 540, credits: 12, endExam: 'Project' },
    { code: '2040236374', title: 'Industrial Training (SW)', category: 'Project / Internship', type: 'Project / Internship', ltp: '-', periods: 540, credits: 12, endExam: 'Project' }
  ]
};

export const getSubjectsForSemester = (semester: number): ECESubject[] => {
  return ECE_CURRICULUM[semester] || [];
};
