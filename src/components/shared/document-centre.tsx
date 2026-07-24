'use client';

import React, { useState } from 'react';
import { Student } from '@/types';
import { X, Printer, FileText, FileCheck, Landmark, Award } from 'lucide-react';

interface DocumentCentreModalProps {
  student: Student;
  isOpen: boolean;
  onClose: () => void;
}

type DocType = 'ledger' | 'tc' | 'bonafide' | 'completion';

export default function DocumentCentreModal({ student, isOpen, onClose }: DocumentCentreModalProps) {
  const [docType, setDocType] = useState<DocType>('bonafide');
  const [bonafidePurpose, setBonafidePurpose] = useState('Educational Loan & Scholarship');
  const [tcIssuedDate, setTcIssuedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tcReason, setTcReason] = useState('Course Completed');
  const [tcConduct, setTcConduct] = useState('Good');

  if (!isOpen) return null;

  // Format Date helper
  const formatDateWords = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      
      const day = d.getDate();
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const month = monthNames[d.getMonth()];
      const year = d.getFullYear();

      // Number to Words for Day
      const numberToWords = (n: number): string => {
        const ones = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth',
                      'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth'];
        const tens = ['', '', 'Twenty', 'Thirty'];
        if (n < 20) return ones[n];
        return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
      };

      // Number to Words for Year
      const yearToWords = (y: number): string => {
        if (y === 2009) return 'Two Thousand Nine';
        if (y === 2008) return 'Two Thousand Eight';
        if (y === 2007) return 'Two Thousand Seven';
        if (y === 2006) return 'Two Thousand Six';
        if (y === 2005) return 'Two Thousand Five';
        if (y === 2010) return 'Two Thousand Ten';
        
        // Simple fallback
        return String(y);
      };

      return `${day.toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}.${year} (${numberToWords(day)} ${month} ${yearToWords(year)})`;
    } catch {
      return dateStr;
    }
  };

  const getDocTitle = () => {
    switch (docType) {
      case 'ledger': return 'Admission Register Sheet';
      case 'tc': return 'Transfer Certificate';
      case 'bonafide': return 'Bonafide Certificate';
      case 'completion': return 'Course Completion Certificate';
    }
  };

  // HTML content generator for window printing
  const generateDocumentHTML = (type: DocType): string => {
    const isLandscape = type === 'ledger';
    const logoUrl = '/logo.png';

    const headerHTML = `
      <div class="flex items-center justify-between border-b-4 border-[#0B4F8C] pb-4 mb-6">
        <div class="w-20 h-20 flex items-center justify-center bg-slate-100 rounded-full border border-slate-300">
          <img src="${logoUrl}" alt="College Emblem" class="w-16 h-16 object-contain" onerror="this.src='https://college-web-sable.vercel.app/images/logo.png'"/>
        </div>
        <div class="text-center flex-1 px-4">
          <h1 class="text-2xl font-serif font-bold text-[#0B4F8C] tracking-wide uppercase">Government Polytechnic College</h1>
          <p class="text-md font-serif font-bold text-slate-800">Gandharvakkottai, Pudukkottai District, Tamil Nadu - 613 301</p>
          <p class="text-xs font-serif font-semibold text-slate-500 italic">Motto: Uplifting the Society Through Technical Education</p>
          <p class="text-xs font-serif text-slate-600 mt-0.5">Email: n.deepangptc@gmail.com | Website: college-web-sable.vercel.app</p>
        </div>
        <div class="w-20 h-20 border border-slate-300 flex items-center justify-center bg-slate-50 rounded">
          <span class="text-[9px] font-bold text-slate-400 text-center">College<br>Official Seal</span>
        </div>
      </div>
    `;

    let bodyHTML = '';

    if (type === 'bonafide') {
      bodyHTML = `
        <div class="font-serif px-8 py-4">
          <div class="flex justify-between text-sm text-slate-700 mb-8">
            <div><strong>Ref No:</strong> GPCGKK/BON/2026/${student.registerNumber}</div>
            <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
          </div>

          <h2 class="text-center text-2xl font-bold uppercase tracking-wider mb-10 border-b-2 border-slate-800 pb-1 max-w-max mx-auto">Bonafide Certificate</h2>

          <p class="text-lg leading-loose text-justify text-slate-800">
            This is to certify that Mr. / Ms. <strong class="text-black uppercase text-xl font-bold border-b border-dotted border-slate-900">${student.name}</strong> 
            carrying Register Number <strong>${student.registerNumber}</strong> is a Bonafide student of this institution, 
            studying in the <strong class="capitalize">${student.semester === 3 ? 'Third' : student.semester === 4 ? 'Fourth' : student.semester === 5 ? 'Fifth' : student.semester === 6 ? 'Sixth' : 'First'} Semester</strong> 
            of the Three-Year <strong class="uppercase">Diploma in Electronics and Communication Engineering (ECE)</strong> 
            during the academic year <strong>2025 - 2026</strong>.
          </p>

          <p class="text-lg leading-loose text-justify text-slate-800 mt-6">
            His / Her conduct and character during the period of study in this institution have been <strong class="text-black uppercase">GOOD</strong>.
          </p>

          <p class="text-lg leading-loose text-justify text-slate-800 mt-6">
            This certificate is issued to enable him / her to apply for <strong class="underline font-semibold">${bonafidePurpose}</strong>.
          </p>

          <div class="mt-28 flex justify-between items-end">
            <div class="text-center font-serif text-sm">
              <div class="border-t border-slate-400 pt-1 w-40">Section Clerk</div>
            </div>
            <div class="text-center font-serif">
              <div class="font-bold text-md text-[#0B4F8C]">Principal</div>
              <div class="text-xs text-slate-500 font-bold">Govt. Polytechnic College, Gandharvakkottai</div>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'completion') {
      bodyHTML = `
        <div class="font-serif px-8 py-4">
          <div class="flex justify-between text-sm text-slate-700 mb-8">
            <div><strong>Ref No:</strong> GPCGKK/COMP/2026/${student.registerNumber}</div>
            <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
          </div>

          <h2 class="text-center text-2xl font-bold uppercase tracking-wider mb-10 border-b-2 border-slate-800 pb-1 max-w-max mx-auto">Course Completion Certificate</h2>

          <p class="text-lg leading-loose text-justify text-slate-800">
            This is to certify that Mr. / Ms. <strong class="text-black uppercase text-xl font-bold border-b border-dotted border-slate-900">${student.name}</strong> 
            carrying Register Number <strong>${student.registerNumber}</strong> has underwent the Three-Year Course of study prescribed 
            for the <strong class="uppercase">Diploma in Electronics and Communication Engineering (ECE)</strong> 
            in this institution from the academic year <strong>2023</strong> to <strong>2026</strong>.
          </p>

          <p class="text-lg leading-loose text-justify text-slate-800 mt-6">
            He / She has completed the course of study prescribed by the Board of Technical Education, Tamil Nadu, 
            and appeared for the Final Semester Examination held in <strong class="text-black font-bold">April 2026</strong>.
          </p>

          <p class="text-lg leading-loose text-justify text-slate-800 mt-6">
            His / Her conduct and character during the period of study in this institution have been <strong class="text-black uppercase">GOOD</strong>.
          </p>

          <div class="mt-32 flex justify-between items-end">
            <div class="text-center font-serif text-sm">
              <div class="border-t border-slate-400 pt-1 w-40">Office Superintendent</div>
            </div>
            <div class="text-center font-serif">
              <div class="font-bold text-md text-[#0B4F8C]">Principal</div>
              <div class="text-xs text-slate-500 font-bold">Govt. Polytechnic College, Gandharvakkottai</div>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'tc') {
      bodyHTML = `
        <div class="font-serif text-xs px-2">
          <div class="flex justify-between text-[11px] text-slate-700 mb-4">
            <div><strong>T.C. No:</strong> GPCGKK/TC/2026/${student.registerNumber}</div>
            <div><strong>Admission No:</strong> ${student.admissionNumber || 'ADM2026/' + student.rollNumber}</div>
          </div>

          <h2 class="text-center text-lg font-bold uppercase tracking-wider mb-6 border-b-2 border-slate-800 pb-0.5 max-w-max mx-auto">Transfer Certificate</h2>

          <table class="w-full border-collapse text-left border border-slate-350">
            <tbody>
              <tr>
                <td class="border border-slate-300 p-2 font-bold w-5">1.</td>
                <td class="border border-slate-300 p-2 w-1/3">Name of the Institution</td>
                <td class="border border-slate-300 p-2 font-bold uppercase text-[#0B4F8C]">Government Polytechnic College, Gandharvakkottai</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">2.</td>
                <td class="border border-slate-300 p-2">Name of the Pupil (in Block Letters)</td>
                <td class="border border-slate-300 p-2 font-bold uppercase">${student.name}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">3.</td>
                <td class="border border-slate-300 p-2">Name of the Father / Guardian</td>
                <td class="border border-slate-300 p-2 font-semibold">${student.fatherName || student.guardianName || 'N/A'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">4.</td>
                <td class="border border-slate-300 p-2">Nationality, Religion and Community</td>
                <td class="border border-slate-300 p-2">${student.nationality || 'Indian'} / ${student.religion || 'Hindu'} / ${student.community || 'BC'} (${student.caste || 'N/A'})</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">5.</td>
                <td class="border border-slate-300 p-2">Sex</td>
                <td class="border border-slate-300 p-2 capitalize">${student.gender || 'Male'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">6.</td>
                <td class="border border-slate-300 p-2">Date of Birth as entered in the Admission Register (in figures and words)</td>
                <td class="border border-slate-300 p-2 font-semibold">${formatDateWords(student.dob)}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold" rowspan="2">7.</td>
                <td class="border border-slate-300 p-2">Personal Marks of Identification (a)</td>
                <td class="border border-slate-300 p-2">${student.idMark1 || 'A mole on the left side of the neck.'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2">Personal Marks of Identification (b)</td>
                <td class="border border-slate-300 p-2">${student.idMark2 || 'A scar on the right forearm.'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">8.</td>
                <td class="border border-slate-300 p-2">Date of Admission and Class to which admitted</td>
                <td class="border border-slate-300 p-2">${student.admittedOn || '08/06/2026'} - Class ${student.toClass || 'Diploma ECE (Lateral)'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">9.</td>
                <td class="border border-slate-300 p-2">Class in which the pupil was studying at the time of leaving (in words)</td>
                <td class="border border-slate-300 p-2 font-bold text-[#0B4F8C]">Diploma in Electronics and Communication Engineering (ECE)</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">10.</td>
                <td class="border border-slate-300 p-2">Whether qualified for promotion to a higher class</td>
                <td class="border border-slate-300 p-2 font-bold">YES, COURSE COMPLETED</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">11.</td>
                <td class="border border-slate-300 p-2">Whether the pupil has paid all the fees due to the college</td>
                <td class="border border-slate-300 p-2 font-semibold">Yes, No Dues</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">12.</td>
                <td class="border border-slate-300 p-2">Whether the pupil was in receipt of any scholarship / concession</td>
                <td class="border border-slate-300 p-2">${student.concessionsBeforeWithdrawal || 'No'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">13.</td>
                <td class="border border-slate-300 p-2">Date on which the pupil actually left the institution</td>
                <td class="border border-slate-300 p-2 font-semibold">${student.dateLastAttended || '30.04.2026'}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">14.</td>
                <td class="border border-slate-300 p-2">Date of application for Transfer Certificate</td>
                <td class="border border-slate-300 p-2">${new Date().toLocaleDateString('en-IN')}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">15.</td>
                <td class="border border-slate-300 p-2">Date of issue of Transfer Certificate</td>
                <td class="border border-slate-300 p-2 font-semibold">${tcIssuedDate}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">16.</td>
                <td class="border border-slate-300 p-2">Reason for leaving</td>
                <td class="border border-slate-300 p-2 font-semibold">${tcReason}</td>
              </tr>
              <tr>
                <td class="border border-slate-300 p-2 font-bold">17.</td>
                <td class="border border-slate-300 p-2">Conduct and Character</td>
                <td class="border border-slate-300 p-2 font-bold uppercase">${tcConduct}</td>
              </tr>
            </tbody>
          </table>

          <div class="mt-14 flex justify-between items-end">
            <div class="text-center font-serif text-[11px] space-y-1">
              <div class="border-t border-slate-400 pt-1 w-32">Clerk</div>
            </div>
            <div class="text-center font-serif text-[11px] space-y-1">
              <div class="border-t border-slate-400 pt-1 w-32">Superintendent</div>
            </div>
            <div class="text-center font-serif">
              <div class="font-bold text-xs text-[#0B4F8C]">Principal</div>
              <div class="text-[9px] text-slate-500 font-bold">Govt. Polytechnic College, Gandharvakkottai</div>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'ledger') {
      bodyHTML = `
        <div class="font-serif text-[11px] px-1">
          <div class="flex items-center justify-between border-b-2 border-slate-800 pb-2 mb-4">
            <div>
              <h2 class="text-lg font-bold text-[#0B4F8C] uppercase">Register of Admissions & Withdrawals</h2>
              <p class="text-xs text-slate-600 font-semibold">Government Polytechnic College, Gandharvakkottai</p>
            </div>
            <div class="text-right">
              <span class="text-md font-bold font-mono border border-slate-400 px-3 py-1 rounded bg-slate-50">Page 224</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-8">
            <!-- Left Page -->
            <div class="space-y-2 border-r border-slate-350 pr-4">
              <h3 class="font-bold text-slate-900 border-b border-slate-300 pb-0.5 text-xs uppercase tracking-wider text-[#0B4F8C]">Register of Admissions</h3>
              <div class="grid grid-cols-2 gap-y-1 gap-x-2">
                <span class="text-slate-600 font-semibold">Name of Candidate:</span>
                <span class="font-bold uppercase">${student.name}</span>

                <span class="text-slate-600 font-semibold">Reg. No:</span>
                <span class="font-bold font-mono">${student.registerNumber}</span>

                <span class="text-slate-600 font-semibold">Admitted on:</span>
                <span>${student.admittedOn || '08/06/2026'}</span>

                <span class="text-slate-600 font-semibold">To Class:</span>
                <span>${student.toClass || 'Diploma ECE (Lateral)'}</span>

                <span class="text-slate-600 font-semibold">Receipt Number & Date:</span>
                <span>${student.receiptNumberAndDate || 'REC-9012 Date 08/06/2026'}</span>

                <span class="text-slate-600 font-semibold">Father's Name (Alive / Not):</span>
                <span>${student.fatherName || 'N/A'} (${student.fatherAliveStatus || 'Alive'})</span>

                <span class="text-slate-600 font-semibold">Aadhaar Number:</span>
                <span class="font-mono">${student.aadhaar || 'N/A'}</span>

                <span class="text-slate-600 font-semibold">Mobile No / Email ID:</span>
                <span>${student.mobile || 'N/A'} / ${student.email || 'N/A'}</span>

                <span class="text-slate-600 font-semibold">Hail from (City/Town/Vil):</span>
                <span>${student.hailFrom || 'Village'}</span>

                <span class="text-slate-600 font-semibold">Present Address:</span>
                <span>${student.address || 'N/A'}</span>

                <span class="text-slate-600 font-semibold">Permanent Address:</span>
                <span>${student.permAddressLine1 ? `${student.permAddressLine1}, ${student.permAddressLine2 || ''}, ${student.permCity || ''} - ${student.permPincode || ''}` : student.address || 'N/A'}</span>

                <span class="text-slate-600 font-semibold">Date of Birth / Age:</span>
                <span>${student.dob} / ${student.dob ? new Date().getFullYear() - new Date(student.dob).getFullYear() : '17'} Years</span>

                <span class="text-slate-600 font-semibold">Nationality / State:</span>
                <span>${student.nationality || 'Indian'} / Tamil Nadu</span>

                <span class="text-slate-600 font-semibold">Mother Tongue / Religion:</span>
                <span>${student.motherTongue || 'Tamil'} / ${student.religion || 'Hindu'}</span>

                <span class="text-slate-600 font-semibold">Caste / Community:</span>
                <span>${student.caste || 'N/A'} / ${student.community || 'BC'}</span>

                <span class="text-slate-600 font-semibold">Sex:</span>
                <span class="capitalize">${student.gender || 'Male'}</span>

                <span class="text-slate-600 font-semibold">Guardian Name (if Father not):</span>
                <span>${student.guardianName || 'N/A'} (${student.guardianRelationship || 'N/A'})</span>

                <span class="text-slate-600 font-semibold">Parent/Guardian Occ & Inc:</span>
                <span>${student.parentOccupationAndIncome || 'Agriculture - Rs. 96,000/-'}</span>

                <span class="text-slate-600 font-semibold">Community Certificate No:</span>
                <span class="font-mono">${student.communityCertificateNo || 'CC-9031201'}</span>

                <span class="text-slate-600 font-semibold">Marksheet No:</span>
                <span class="font-mono">${student.markSheetNo || 'MS-41031920'}</span>
              </div>
            </div>

            <!-- Right Page -->
            <div class="space-y-2">
              <h3 class="font-bold text-slate-900 border-b border-slate-300 pb-0.5 text-xs uppercase tracking-wider text-[#0B4F8C]">And Withdrawals</h3>

              <div class="border border-slate-300 p-2 rounded bg-slate-50 space-y-1">
                <span class="font-bold text-slate-700 block uppercase text-[10px]">Previous Education TC Block</span>
                <div class="grid grid-cols-2 gap-y-0.5">
                  <span class="text-slate-600 font-medium">TC No & Date:</span>
                  <span>${student.previousTCNo || 'TC-104921'} dt ${student.previousTCDate || '01/06/2026'}</span>
                  <span class="text-slate-600 font-medium">School Name:</span>
                  <span>${student.previousSchoolName || 'Government Higher Secondary School'}</span>
                  <span class="text-slate-600 font-medium">Class:</span>
                  <span>${student.previousClass || '10th Standard / SSLC'}</span>
                </div>
              </div>

              <div class="border border-slate-300 p-2 rounded bg-slate-50 space-y-1">
                <span class="font-bold text-slate-700 block uppercase text-[10px]">10th / H.S.C Pass Criteria</span>
                <div class="grid grid-cols-2 gap-y-0.5">
                  <span class="text-slate-600 font-medium">Month & Year of Passing:</span>
                  <span>${student.tenthPassingMonthYear || 'March 2025'}</span>
                  <span class="text-slate-600 font-medium">Institution:</span>
                  <span>${student.tenthInstitution || 'GHSS Gandharvakkottai'}</span>
                  <span class="text-slate-600 font-medium">No. of Attempts:</span>
                  <span>${student.tenthAttempts || '1'}</span>
                  <span class="text-slate-600 font-medium">Medium of Study:</span>
                  <span>${student.tenthMedium || 'Tamil'}</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-y-1">
                <span class="text-slate-600 font-semibold">TC Produced No & Date:</span>
                <span>${student.tcProducedNoAndDate || 'TC-104921 Date 08/06/2026'}</span>

                <span class="text-slate-600 font-semibold">Protected from Small Pox:</span>
                <span>${student.protectedFromSmallPox || 'Yes'}</span>

                <span class="text-slate-600 font-semibold">Date Last Attended:</span>
                <span>${student.dateLastAttended || '30/04/2026'}</span>

                <span class="text-slate-600 font-semibold">Class on leaving (ECE & Elec):</span>
                <span>${student.classOnLeaving || 'Diploma in ECE (General)'}</span>

                <span class="text-slate-600 font-semibold">Reasons for Leaving:</span>
                <span>${student.reasonsForLeaving || 'Course Completed'}</span>

                <span class="text-slate-600 font-semibold">TC Issued No & Date:</span>
                <span>${student.tcIssuedNoAndDate || 'TC-GPCGKK/2026/001 dt 24/07/2026'}</span>

                <span class="text-slate-600 font-semibold">Institution Student Has Gone:</span>
                <span>${student.institutionToWhichStudentHasGone || 'Higher Education / Employed'}</span>

                <span class="text-slate-600 font-semibold">Concessions (Prior to Adm):</span>
                <span>${student.concessionsPriorToAdmission || 'None'}</span>

                <span class="text-slate-600 font-semibold">Concessions (Before Withdr):</span>
                <span>${student.concessionsBeforeWithdrawal || 'First Graduate Tuition Waiver'}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${getDocTitle()} - ${student.name}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Outfit:wght@400;600;700&display=swap');
            
            body {
              font-family: 'Outfit', sans-serif;
            }
            .font-serif {
              font-family: Georgia, 'Times New Roman', serif;
            }
            .font-cinzel {
              font-family: 'Cinzel', serif;
            }

            @media print {
              body {
                background: white;
                color: black;
                margin: 0;
                padding: 0;
              }
              .no-print {
                display: none;
              }
              @page {
                size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'};
                margin: 1.5cm;
              }
            }
          </style>
        </head>
        <body class="bg-slate-100 p-8 flex justify-center items-start min-h-screen">
          <div class="w-full max-w-[21cm] ${isLandscape ? 'max-w-[29.7cm]' : ''} bg-white border border-slate-350 shadow-2xl p-8 relative rounded-lg border-double border-4 border-slate-400">
            <!-- Printing Letterhead -->
            ${headerHTML}

            <!-- Document Body -->
            ${bodyHTML}

            <!-- Floating Printer trigger button for non-print view -->
            <div class="no-print mt-12 flex justify-center gap-4">
              <button onclick="window.print()" class="bg-[#0B4F8C] hover:bg-[#1565C0] text-white font-bold text-xs px-6 py-2.5 rounded-lg shadow-md cursor-pointer flex items-center gap-2">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 00-2 2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                </svg>
                Trigger Print / Save as PDF
              </button>
              <button onclick="window.close()" class="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-6 py-2.5 rounded-lg border border-slate-700 cursor-pointer">
                Close Preview
              </button>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print certificates.');
      return;
    }
    printWindow.document.write(generateDocumentHTML(docType));
    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full shadow-2xl relative flex flex-col md:flex-row overflow-hidden animate-zoom-in my-6 text-xs text-white">
        
        {/* Left Side: Document selection & form parameters */}
        <div className="w-full md:w-80 bg-slate-950 p-6 border-r border-slate-850 flex flex-col gap-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-850">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-amber-500" />
              Document Centre
            </h3>
            <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-slate-400 font-semibold mb-1 uppercase tracking-wider">Select Document</label>
            <button
              onClick={() => setDocType('bonafide')}
              className={`w-full text-left py-2 px-3 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                docType === 'bonafide' ? 'bg-[#0B4F8C] text-white shadow' : 'bg-slate-900/50 hover:bg-slate-900 text-slate-350'
              }`}
            >
              <Landmark className="h-4 w-4" />
              Bonafide Certificate
            </button>
            <button
              onClick={() => setDocType('completion')}
              className={`w-full text-left py-2 px-3 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                docType === 'completion' ? 'bg-[#0B4F8C] text-white shadow' : 'bg-slate-900/50 hover:bg-slate-900 text-slate-350'
              }`}
            >
              <Award className="h-4 w-4" />
              Course Completion
            </button>
            <button
              onClick={() => setDocType('tc')}
              className={`w-full text-left py-2 px-3 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                docType === 'tc' ? 'bg-[#0B4F8C] text-white shadow' : 'bg-slate-900/50 hover:bg-slate-900 text-slate-350'
              }`}
            >
              <FileCheck className="h-4 w-4" />
              Transfer Certificate (TC)
            </button>
            <button
              onClick={() => setDocType('ledger')}
              className={`w-full text-left py-2 px-3 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                docType === 'ledger' ? 'bg-[#0B4F8C] text-white shadow' : 'bg-slate-900/50 hover:bg-slate-900 text-slate-350'
              }`}
            >
              <FileText className="h-4 w-4" />
              Admissions Ledger Sheet
            </button>
          </div>

          {/* Configuration Inputs based on Document */}
          <div className="flex-1 space-y-4">
            <h4 className="text-slate-400 font-bold border-b border-slate-850 pb-1 uppercase tracking-wider text-[10px]">Print Options</h4>
            
            {docType === 'bonafide' && (
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purpose of Certificate</label>
                <input
                  type="text"
                  value={bonafidePurpose}
                  onChange={e => setBonafidePurpose(e.target.value)}
                  placeholder="e.g. Bus Pass, Scholarship"
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                />
              </div>
            )}

            {docType === 'tc' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date of TC Issue</label>
                  <input
                    type="date"
                    value={tcIssuedDate}
                    onChange={e => setTcIssuedDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Reason for Leaving</label>
                  <input
                    type="text"
                    value={tcReason}
                    onChange={e => setTcReason(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Conduct & Character</label>
                  <select
                    value={tcConduct}
                    onChange={e => setTcConduct(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer"
                  >
                    <option value="GOOD">GOOD</option>
                    <option value="SATISFACTORY">SATISFACTORY</option>
                    <option value="EXCELLENT">EXCELLENT</option>
                  </select>
                </div>
              </div>
            )}

            {docType === 'completion' && (
              <p className="text-slate-500 leading-relaxed">
                Renders a completion certificate detailing standard 3-year term (2023-2026) for the Diploma program.
              </p>
            )}

            {docType === 'ledger' && (
              <p className="text-slate-500 leading-relaxed">
                Renders double-page details corresponding to Admissions Ledger Page 224 in Landscape A4 layout.
              </p>
            )}
          </div>

          <button
            onClick={handlePrint}
            className="w-full flex items-center justify-center gap-2 bg-[#0B4F8C] hover:bg-[#1565C0] text-white font-bold py-2.5 rounded-xl shadow cursor-pointer transition-colors active:scale-[0.98]"
          >
            <Printer className="h-4.5 w-4.5" />
            Generate PDF / Print
          </button>
        </div>

        {/* Right Side: A4 Page Preview Canvas */}
        <div className="flex-1 bg-slate-900 p-6 flex flex-col items-center justify-start overflow-y-auto max-h-[85vh]">
          <div className="text-slate-400 font-semibold mb-3 flex items-center justify-between w-full max-w-[21cm] text-xs">
            <span>A4 Document Canvas Preview</span>
            <span className="bg-slate-850 px-2.5 py-0.5 rounded text-[10px] text-amber-500 font-mono">100% Scale</span>
          </div>

          {/* White Page Simulating Paper Sheet */}
          <div className="w-full max-w-[21cm] bg-white border border-slate-350 p-8 shadow-2xl rounded relative text-slate-800 text-[10px] overflow-hidden leading-relaxed select-none border-double border-4 border-slate-300">
            
            {/* Letterhead */}
            <div className="flex items-center justify-between border-b border-[#0B4F8C] pb-1.5 mb-3 font-serif">
              <div className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full border border-slate-300">
                <img src="/logo.png" alt="Emblem" className="w-8 h-8 object-contain" onError={(e) => { (e.target as HTMLImageElement).src = 'https://college-web-sable.vercel.app/images/logo.png'; }} />
              </div>
              <div className="text-center flex-1 px-2">
                <h4 className="text-xs font-bold text-[#0B4F8C] tracking-wide uppercase">Government Polytechnic College</h4>
                <p className="text-[8px] text-slate-700 font-bold">Gandharvakkottai, Tamil Nadu - 613 301</p>
              </div>
              <div className="w-10 h-10 border border-slate-200 flex items-center justify-center bg-slate-50 rounded text-[7px] text-slate-400 font-bold text-center leading-tight">
                Official<br />Seal
              </div>
            </div>

            {/* Document Specific Preview */}
            {docType === 'bonafide' && (
              <div className="font-serif px-4 py-2 space-y-4 text-slate-800">
                <div className="flex justify-between text-[8px] text-slate-650">
                  <div><strong>Ref No:</strong> GPCGKK/BON/2026/{student.registerNumber}</div>
                  <div><strong>Date:</strong> {new Date().toLocaleDateString('en-IN')}</div>
                </div>

                <h3 className="text-center text-xs font-bold uppercase tracking-wider border-b border-slate-800 pb-0.5 max-w-max mx-auto text-slate-900 mt-2">Bonafide Certificate</h3>

                <p className="text-xs leading-loose text-justify">
                  This is to certify that Mr. / Ms. <strong className="text-black uppercase border-b border-slate-900 font-bold">{student.name}</strong> 
                  carrying Register Number <strong>{student.registerNumber}</strong> is a Bonafide student of this institution, 
                  studying in the <strong className="capitalize">{student.semester === 3 ? 'Third' : student.semester === 4 ? 'Fourth' : student.semester === 5 ? 'Fifth' : student.semester === 6 ? 'Sixth' : 'First'} Semester</strong> 
                  of the Three-Year <strong className="uppercase">Diploma in Electronics and Communication Engineering (ECE)</strong> 
                  during the academic year <strong>2025 - 2026</strong>.
                </p>

                <p className="text-xs leading-loose">
                  His / Her conduct and character during the period of study in this institution have been <strong className="text-black uppercase">GOOD</strong>.
                </p>

                <p className="text-xs leading-loose">
                  This certificate is issued to enable him / her to apply for <strong className="underline font-semibold">{bonafidePurpose}</strong>.
                </p>

                <div className="pt-12 flex justify-between items-end text-[9px]">
                  <div className="text-center w-24 border-t border-slate-300 pt-0.5 text-slate-500">Section Clerk</div>
                  <div className="text-center">
                    <div className="font-bold text-[#0B4F8C]">Principal</div>
                    <div className="text-[7px] text-slate-400 font-bold">GPC, Gandharvakkottai</div>
                  </div>
                </div>
              </div>
            )}

            {docType === 'completion' && (
              <div className="font-serif px-4 py-2 space-y-4 text-slate-800">
                <div className="flex justify-between text-[8px] text-slate-650">
                  <div><strong>Ref No:</strong> GPCGKK/COMP/2026/{student.registerNumber}</div>
                  <div><strong>Date:</strong> {new Date().toLocaleDateString('en-IN')}</div>
                </div>

                <h3 className="text-center text-xs font-bold uppercase tracking-wider border-b border-slate-800 pb-0.5 max-w-max mx-auto text-slate-900 mt-2">Course Completion Certificate</h3>

                <p className="text-xs leading-loose text-justify">
                  This is to certify that Mr. / Ms. <strong className="text-black uppercase border-b border-slate-900 font-bold">{student.name}</strong> 
                  carrying Register Number <strong>{student.registerNumber}</strong> has underwent the Three-Year Course of study prescribed 
                  for the <strong className="uppercase">Diploma in Electronics and Communication Engineering (ECE)</strong> 
                  in this institution from the academic year <strong>2023</strong> to <strong>2026</strong>.
                </p>

                <p className="text-xs leading-loose">
                  He / She has completed the course of study prescribed by the Board of Technical Education, Tamil Nadu, 
                  and appeared for the Final Semester Examination held in <strong className="text-black font-semibold">April 2026</strong>.
                </p>

                <p className="text-xs leading-loose">
                  His / Her conduct and character during the period of study in this institution have been <strong className="text-black uppercase">GOOD</strong>.
                </p>

                <div className="pt-16 flex justify-between items-end text-[9px]">
                  <div className="text-center w-28 border-t border-slate-300 pt-0.5 text-slate-500">Superintendent</div>
                  <div className="text-center">
                    <div className="font-bold text-[#0B4F8C]">Principal</div>
                    <div className="text-[7px] text-slate-400 font-bold">GPC, Gandharvakkottai</div>
                  </div>
                </div>
              </div>
            )}

            {docType === 'tc' && (
              <div className="font-serif px-2 space-y-3 text-slate-800">
                <div className="flex justify-between text-[8px] text-slate-650">
                  <div><strong>T.C. No:</strong> GPCGKK/TC/2026/{student.registerNumber}</div>
                  <div><strong>Admission No:</strong> {student.admissionNumber || 'ADM2026/' + student.rollNumber}</div>
                </div>

                <h3 className="text-center text-[10px] font-bold uppercase tracking-wider border-b border-slate-800 pb-0.5 max-w-max mx-auto text-slate-900">Transfer Certificate</h3>

                <table className="w-full border-collapse border border-slate-300 text-[7.5px]">
                  <tbody>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold w-4">1.</td>
                      <td className="border border-slate-200 p-0.5 w-1/2">Name of the Pupil (in Block Letters)</td>
                      <td className="border border-slate-200 p-0.5 font-bold uppercase">{student.name}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">2.</td>
                      <td className="border border-slate-200 p-0.5">Name of the Parent / Guardian</td>
                      <td className="border border-slate-200 p-0.5">{student.fatherName || student.guardianName || 'N/A'}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">3.</td>
                      <td className="border border-slate-200 p-0.5">Nationality, Religion and Community</td>
                      <td className="border border-slate-200 p-0.5">{student.nationality || 'Indian'} / {student.religion || 'Hindu'} / {student.community || 'BC'}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">4.</td>
                      <td className="border border-slate-200 p-0.5">Date of Birth (in figures and words)</td>
                      <td className="border border-slate-200 p-0.5 font-semibold">{formatDateWords(student.dob)}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">5.</td>
                      <td className="border border-slate-200 p-0.5">Personal Marks of Identification</td>
                      <td className="border border-slate-200 p-0.5">
                        (a) {student.idMark1 || 'A mole on the left side of the neck.'}<br />
                        (b) {student.idMark2 || 'A scar on the right forearm.'}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">6.</td>
                      <td className="border border-slate-200 p-0.5">Class in which pupil left (in words)</td>
                      <td className="border border-slate-200 p-0.5 font-bold text-[#0B4F8C]">Diploma in Electronics and Communication Engineering</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">7.</td>
                      <td className="border border-slate-200 p-0.5">Whether qualified for higher class promotion</td>
                      <td className="border border-slate-200 p-0.5 font-bold">YES, COURSE COMPLETED</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">8.</td>
                      <td className="border border-slate-200 p-0.5">Date of TC Issue</td>
                      <td className="border border-slate-200 p-0.5">{tcIssuedDate}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 p-0.5 font-bold">9.</td>
                      <td className="border border-slate-200 p-0.5">Reason for Leaving / Conduct</td>
                      <td className="border border-slate-200 p-0.5">{tcReason} / <strong className="font-bold">{tcConduct}</strong></td>
                    </tr>
                  </tbody>
                </table>

                <div className="pt-8 flex justify-between items-end text-[7px]">
                  <div className="text-center w-20 border-t border-slate-300 pt-0.5 text-slate-500">Superintendent</div>
                  <div className="text-center">
                    <div className="font-bold text-[#0B4F8C]">Principal</div>
                    <div className="text-[6px] text-slate-400 font-bold">GPC, Gandharvakkottai</div>
                  </div>
                </div>
              </div>
            )}

            {docType === 'ledger' && (
              <div className="font-serif px-1 text-[7.5px] space-y-2 text-slate-800">
                <div className="border-b border-slate-300 pb-0.5 flex justify-between font-sans text-[8px]">
                  <span className="font-bold uppercase text-[#0B4F8C]">Page 224: Register of Admissions & Withdrawals</span>
                  <span className="font-bold">Gandharvakkottai Office Copy</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div><span className="text-slate-500 font-bold">Name:</span> <span className="uppercase font-bold">{student.name}</span></div>
                    <div><span className="text-slate-500 font-bold">Reg No:</span> <span className="font-mono">{student.registerNumber}</span></div>
                    <div><span className="text-slate-500 font-bold">Admitted on/To Class:</span> <span>{student.admittedOn || '08/06/2026'} / {student.toClass || 'Diploma ECE (Lateral)'}</span></div>
                    <div><span className="text-slate-500 font-bold">Father's Name/Status:</span> <span>{student.fatherName || 'N/A'} (${student.fatherAliveStatus || 'Alive'})</span></div>
                    <div><span className="text-slate-500 font-bold">Aadhaar/Mobile:</span> <span className="font-mono">{student.aadhaar || 'N/A'}</span> / <span>{student.mobile || 'N/A'}</span></div>
                    <div><span className="text-slate-500 font-bold">Address:</span> <span>{student.address || 'N/A'}</span></div>
                    <div><span className="text-slate-500 font-bold">DOB/Nationality:</span> <span>{student.dob} / {student.nationality || 'Indian'}</span></div>
                    <div><span className="text-slate-500 font-bold">Community Certificate No:</span> <span className="font-mono">{student.communityCertificateNo || 'CC-9031201'}</span></div>
                  </div>
                  <div className="space-y-1">
                    <div className="border border-slate-200 p-1 rounded bg-slate-50">
                      <span className="font-bold block text-[6.5px] text-slate-500 uppercase">Previous School TC</span>
                      <div>No: {student.previousTCNo || 'TC-104921'} dt {student.previousTCDate || '01/06/2026'}</div>
                      <div>School: {student.previousSchoolName || 'GHSS'}</div>
                    </div>
                    <div><span className="text-slate-500 font-bold">TC Produced details:</span> <span>{student.tcProducedNoAndDate || 'TC-104921 dt 08/06/2026'}</span></div>
                    <div><span className="text-slate-500 font-bold">Date Last Attended:</span> <span>{student.dateLastAttended || '30/04/2026'}</span></div>
                    <div><span className="text-slate-500 font-bold">Reasons for leaving:</span> <span>{student.reasonsForLeaving || 'Course Completed'}</span></div>
                    <div><span className="text-slate-500 font-bold">TC Issued details:</span> <span>{student.tcIssuedNoAndDate || 'TC-GPCGKK/2026/001 dt 24/07/2026'}</span></div>
                    <div><span className="text-slate-500 font-bold">Concessions availed:</span> <span>{student.concessionsBeforeWithdrawal || 'First Graduate Tuition Waiver'}</span></div>
                  </div>
                </div>
              </div>
            )}
            
          </div>
        </div>
        
      </div>
    </div>
  );
}
