'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { Student } from '@/types';
import { 
  createStudentAction, updateStudentAction, deleteStudentAction, bulkUploadStudentsAction 
} from '@/lib/actions/student.actions';
import { 
  Search, Plus, Pencil, Trash2, Download, Upload, Image, 
  FileText, Loader2, Sparkles, X, CheckCircle, Info 
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import DocumentCentreModal from '@/components/shared/document-centre';

interface StudentsClientProps {
  initialStudents: Student[];
}

export default function StudentsClient({ initialStudents }: StudentsClientProps) {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState<Partial<Student> | null>(null);
  
  // OCR Scan states
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrSuccessMsg, setOcrSuccessMsg] = useState('');
  const [formTab, setFormTab] = useState<'academic' | 'personal' | 'parents' | 'address' | 'docs'>('academic');
  
  // Document Centre states
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [selectedStudentForDocs, setSelectedStudentForDocs] = useState<Student | null>(null);
  
  const [isPending, startTransition] = useTransition();

  // Reset tab when modal is opened
  useEffect(() => {
    if (isModalOpen) {
      setFormTab('academic');
      setOcrSuccessMsg('');
    }
  }, [isModalOpen]);

  // Sync first and last name to full name
  const handleNameConcat = (field: 'first' | 'last', val: string) => {
    setCurrentStudent(prev => {
      if (!prev) return prev;
      const first = field === 'first' ? val : (prev.firstName || '');
      const last = field === 'last' ? val : (prev.lastName || '');
      const name = `${first} ${last}`.trim();
      return {
        ...prev,
        firstName: field === 'first' ? val : prev.firstName,
        lastName: field === 'last' ? val : prev.lastName,
        name
      };
    });
  };

  // Sync address fields
  const syncAddresses = (checked: boolean) => {
    setCurrentStudent(prev => {
      if (!prev) return prev;
      const same = checked ? 'Yes' : 'No';
      if (checked) {
        const fullAddr = `${prev.permAddressLine1 || ''}, ${prev.permAddressLine2 || ''}, ${prev.permCity || ''} - ${prev.permPincode || ''}`.replace(/^,\s*|,\s*$/g, '');
        return {
          ...prev,
          commAddressSameAsPerm: same,
          commAddressLine1: prev.permAddressLine1,
          commAddressLine2: prev.permAddressLine2,
          commAddressLine3: prev.permAddressLine3,
          commCity: prev.permCity,
          commDistrict: prev.permDistrict,
          commTaluk: prev.permTaluk,
          commState: prev.permState,
          commCountry: prev.permCountry,
          commPincode: prev.permPincode,
          address: fullAddr
        };
      } else {
        return {
          ...prev,
          commAddressSameAsPerm: same
        };
      }
    });
  };

  const handleAddressFieldChange = (field: keyof Student, val: string) => {
    setCurrentStudent(prev => {
      if (!prev) return prev;
      const updated = { ...prev, [field]: val };
      
      const line1 = updated.permAddressLine1 || '';
      const line2 = updated.permAddressLine2 || '';
      const city = updated.permCity || '';
      const pin = updated.permPincode || '';
      const fullAddr = `${line1}, ${line2}, ${city} - ${pin}`.replace(/^,\s*|,\s*$/g, '');
      updated.address = fullAddr;

      if (updated.commAddressSameAsPerm === 'Yes') {
        if (field.startsWith('perm')) {
          const commFieldName = field.replace('perm', 'comm') as keyof Student;
          (updated as any)[commFieldName] = val;
        }
      }
      
      return updated;
    });
  };

  // 1. Filtering Logic
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.registerNumber.includes(searchTerm) ||
      student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter ? student.department === deptFilter : true;
    const matchesSem = semFilter ? student.semester === Number(semFilter) : true;
    return matchesSearch && matchesDept && matchesSem;
  });

  // 2. CSV/Excel Import Handler
  const handleBulkImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop()?.toLowerCase();
    
    if (fileExt === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          const parsed = sanitizeImportedData(results.data);
          await triggerBulkUpload(parsed);
        }
      });
    } else if (fileExt === 'xlsx' || fileExt === 'xls') {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        const parsed = sanitizeImportedData(data);
        await triggerBulkUpload(parsed);
      };
      reader.readAsBinaryString(file);
    } else {
      alert('Unsupported file format. Please upload CSV or Excel (.xlsx).');
    }
  };

  const sanitizeImportedData = (rawList: any[]): Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[] => {
    return rawList.map((item, index) => {
      const rollNumber = String(item.rollNumber || item['Roll Number'] || '').trim();
      
      // Auto-extract registerNumber or generate one if missing (using sequence extractor)
      let registerNumber = String(item.registerNumber || item['Register Number'] || item['Register No'] || '').trim();
      if (!registerNumber && rollNumber) {
        const seqMatch = rollNumber.match(/\d+$/);
        const seq = seqMatch ? seqMatch[0] : String(index + 1).padStart(3, '0');
        registerNumber = `26104${seq.slice(-3)}`;
      }

      // Name builder
      const firstName = String(item.firstName || item['First Name'] || '').trim();
      const lastName = String(item.lastName || item['Last Name'] || '').trim();
      let name = String(item.name || item['Name'] || '').trim();
      if (!name && firstName) {
        name = `${firstName} ${lastName}`.trim();
      }

      // DOB parser
      let dob = String(item.dob || item['DOB'] || item['Date Of Birth'] || '2005-01-01').trim();
      if (dob.includes('/')) {
        const parts = dob.split('/');
        if (parts.length === 3) {
          dob = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
      }

      // Department builder
      let department = String(item.department || item['Department'] || '').toUpperCase().trim();
      if (!department) {
        const progName = String(item.programName || item['Program Name'] || '').toLowerCase();
        if (progName.includes('electronics') || progName.includes('communication')) {
          department = 'ECE';
        } else {
          department = 'CSE';
        }
      }

      // Perm Address constructor
      const permLine1 = String(item.permAddressLine1 || item['Permanent Address Line 1'] || '').trim();
      const permLine2 = String(item.permAddressLine2 || item['Permanent Address Line 2'] || '').trim();
      const permCity = String(item.permCity || item['Permanent City'] || '').trim();
      const permPin = String(item.permPincode || item['Permanent Pincode'] || '').trim();
      let address = String(item.address || item['Address'] || '').trim();
      if (!address && permLine1) {
        address = `${permLine1}, ${permLine2}, ${permCity} - ${permPin}`.replace(/^,\s*|,\s*$/g, '');
      } else if (!address) {
        address = 'Gandharvakkottai, Pudukkottai District, Tamil Nadu';
      }

      return {
        registerNumber,
        rollNumber,
        name,
        department,
        semester: Number(item.semester || item['Semester'] || item['Current Semester'] || 1),
        section: String(item.section || item['Section'] || 'A').toUpperCase().trim(),
        dob,
        aadhaar: String(item.aadhaar || item['Aadhaar'] || item['Aadhar Number'] || '').replace(/\D/g, '').trim(),
        mobile: String(item.mobile || item['Mobile'] || item['Email'] || '').trim(),
        parentMobile: String(item.parentMobile || item['Parent Mobile'] || item['Father Contact No'] || '').trim(),
        address,
        community: String(item.community || item['Community'] || 'BC').trim(),
        isFirstGraduate: String(item.isFirstGraduate || item['First Graduate'] || 'false').toLowerCase() === 'true' || item['First Graduate'] === 'Yes',
        emisNumber: String(item.emisNumber || item['EMIS Number'] || item['Apaar Number'] || '').trim(),
        photoUrl: '',

        // Additional optional fields
        dummyRollNumber: String(item.dummyRollNumber || item['Dummy Roll Number'] || '').trim(),
        firstName,
        lastName,
        programType: String(item.programType || item['Program Type'] || '').trim(),
        programCategory: String(item.programCategory || item['Program Category'] || '').trim(),
        programName: String(item.programName || item['Program Name'] || '').trim(),
        programCode: String(item.programCode || item['Program Code'] || '').trim(),
        batchYear: String(item.batchYear || item['Batch Year'] || '').trim(),
        admissionType: String(item.admissionType || item['Admission Type'] || '').trim(),
        email: String(item.email || item['Email'] || '').trim(),
        gender: String(item.gender || item['Gender'] || '').trim(),
        religion: String(item.religion || item['Religion'] || '').trim(),
        caste: String(item.caste || item['Caste'] || '').trim(),
        communityCertIssuedBy: String(item.communityCertIssuedBy || item['Community cert issued by'] || '').trim(),
        nationality: String(item.nationality || item['Nationality'] || 'Indian').trim(),
        admissionNumber: String(item.admissionNumber || item['Admission Number'] || '').trim(),
        courseRegNo: String(item.courseRegNo || item['Course Reg No'] || '').trim(),
        applicationFormNumber: String(item.applicationFormNumber || item['Application Form Number'] || '').trim(),
        apaarNumber: String(item.apaarNumber || item['Apaar Number'] || '').trim(),
        umisNumber: String(item.umisNumber || item['Umis Number'] || '').trim(),
        quota: String(item.quota || item['Quota'] || '').trim(),
        enrollmentDate: String(item.enrollmentDate || item['Enrollment Date'] || '').trim(),
        lastStudiedBoard: String(item.lastStudiedBoard || item['Last Studied Board/University'] || '').trim(),
        stream: String(item.stream || item['Stream'] || '').trim(),
        transferCertificate: String(item.transferCertificate || item['Transfer Certificate'] || 'No').trim(),
        marksheet10th: String(item.marksheet10th || item['10th Marksheet'] || 'No').trim(),
        marksheet12th: String(item.marksheet12th || item['12th Marksheet'] || 'No').trim(),
        aadharCardDoc: String(item.aadharCardDoc || item['Aadhar Card'] || 'No').trim(),
        communityCertDoc: String(item.communityCertDoc || item['Community Certificate'] || 'No').trim(),
        conductCertDoc: String(item.conductCertDoc || item['Conduct Certificate'] || 'No').trim(),
        status: String(item.status || item['Status'] || 'ACTIVE').trim(),
        statusReason: String(item.statusReason || item['Status Reason'] || 'AVAILABLE').trim(),
        cutOff: String(item.cutOff || item['Cut Off'] || '').trim(),
        percentage: String(item.percentage || item['Percentage'] || '').trim(),
        sportsPerson: String(item.sportsPerson || item['Sports Person'] || 'No').trim(),
        differentlyAbled: String(item.differentlyAbled || item['Differently Abled Person'] || 'No').trim(),
        exServicemenQuota: String(item.exServicemenQuota || item['Ex-Servicemen Quota'] || 'No').trim(),
        nccPerson: String(item.nccPerson || item['NCC Person'] || 'No').trim(),
        qualifyingExam: String(item.qualifyingExam || item['Qualifying Exam'] || '').trim(),
        tcDate: String(item.tcDate || item['TC Date'] || '').trim(),
        tcNo: String(item.tcNo || item['TC No'] || '').trim(),
        admissionThrough: String(item.admissionThrough || item['Admission Through'] || '').trim(),
        residentStatus: String(item.residentStatus || item['Resident Status'] || '').trim(),
        inactiveDate: String(item.inactiveDate || item['In-Active Date'] || '').trim(),
        inactiveReason: String(item.inactiveReason || item['In-Active Reason'] || '').trim(),
        motherTongue: String(item.motherTongue || item['Mother Tongue'] || 'Tamil').trim(),
        bloodGroup: String(item.bloodGroup || item['Blood Group'] || 'O+').trim(),

        // Parents details
        fatherName: String(item.fatherName || item['Father Name'] || '').trim(),
        fatherContactNo: String(item.fatherContactNo || item['Father Contact No'] || '').trim(),
        fatherOccupation: String(item.fatherOccupation || item['Father Occupation'] || '').trim(),
        fatherEmail: String(item.fatherEmail || item['Father Email'] || '').trim(),
        fatherIncome: String(item.fatherIncome || item['Father Income'] || '').trim(),
        motherName: String(item.motherName || item['Mother Name'] || '').trim(),
        motherContactNo: String(item.motherContactNo || item['Mother Contact No'] || '').trim(),
        motherOccupation: String(item.motherOccupation || item['Mother Occupation'] || '').trim(),
        motherEmail: String(item.motherEmail || item['Mother Email'] || '').trim(),
        motherIncome: String(item.motherIncome || item['Mother Income'] || '').trim(),

        // Address Split
        permAddressLine1: permLine1,
        permAddressLine2: permLine2,
        permAddressLine3: String(item.permAddressLine3 || item['Permanent Address Line 3'] || '').trim(),
        permCity: permCity,
        permDistrict: String(item.permDistrict || item['Permanent District'] || '').trim(),
        permTaluk: String(item.permTaluk || item['Permanent Taluk'] || '').trim(),
        permState: String(item.permState || item['Permanent State'] || '').trim(),
        permCountry: String(item.permCountry || item['Permanent Country'] || '').trim(),
        permPincode: permPin,
        commAddressSameAsPerm: String(item.commAddressSameAsPerm || item['Communication Address same as Permanent Address?'] || 'No').trim(),
        commAddressLine1: String(item.commAddressLine1 || item['Communication Address Line 1'] || '').trim(),
        commAddressLine2: String(item.commAddressLine2 || item['Communication Address Line 2'] || '').trim(),
        commAddressLine3: String(item.commAddressLine3 || item['Communication Address Line 3'] || '').trim(),
        commCity: String(item.commCity || item['Communication City'] || '').trim(),
        commDistrict: String(item.commDistrict || item['Communication District'] || '').trim(),
        commTaluk: String(item.commTaluk || item['Communication Taluk'] || '').trim(),
        commState: String(item.commState || item['Communication State'] || '').trim(),
        commCountry: String(item.commCountry || item['Communication Country'] || '').trim(),
        commPincode: String(item.commPincode || item['Communication Pincode'] || '').trim(),

        // Physical Admission Register Book Ledger Fields
        admittedOn: String(item.admittedOn || item['Admitted On'] || '').trim(),
        toClass: String(item.toClass || item['Admitted to Class'] || '').trim(),
        receiptNumberAndDate: String(item.receiptNumberAndDate || item['Receipt Number & Date'] || '').trim(),
        fatherAliveStatus: String(item.fatherAliveStatus || item["Father's Status"] || 'Alive').trim(),
        hailFrom: String(item.hailFrom || item['Hail From'] || 'Village').trim(),
        guardianName: String(item.guardianName || item["Guardian's Name"] || '').trim(),
        guardianRelationship: String(item.guardianRelationship || item['Relationship to Student'] || '').trim(),
        parentOccupationAndIncome: String(item.parentOccupationAndIncome || item['Parent/Guardian Occupation & Income Combined'] || '').trim(),
        guardianAddress: String(item.guardianAddress || item["Guardian's Address"] || '').trim(),
        communityCertificateNo: String(item.communityCertificateNo || item['Community Certificate No.'] || '').trim(),
        markSheetNo: String(item.markSheetNo || item['Mark Sheet Certificate No.'] || '').trim(),
        idMark1: String(item.idMark1 || item['Personal ID Mark 1'] || '').trim(),
        idMark2: String(item.idMark2 || item['Personal ID Mark 2'] || '').trim(),
        previousTCNo: String(item.previousTCNo || item['Prev TC No.'] || '').trim(),
        previousTCDate: String(item.previousTCDate || item['Prev TC Date'] || '').trim(),
        previousSchoolName: String(item.previousSchoolName || item['Prev School Name'] || '').trim(),
        previousClass: String(item.previousClass || item['Prev Class Studied'] || '').trim(),
        tenthPassingMonthYear: String(item.tenthPassingMonthYear || item['10th Month & Year of Passing'] || '').trim(),
        tenthInstitution: String(item.tenthInstitution || item['10th Institution'] || '').trim(),
        tenthAttempts: String(item.tenthAttempts || item['10th Attempts'] || '').trim(),
        tenthMedium: String(item.tenthMedium || item['10th Medium of Study'] || 'Tamil').trim(),
        higherPassingMonthYear: String(item.higherPassingMonthYear || item['Higher Month & Year of Passing'] || '').trim(),
        higherInstitution: String(item.higherInstitution || item['Higher Institution'] || '').trim(),
        higherAttempts: String(item.higherAttempts || item['Higher Attempts'] || '').trim(),
        higherMedium: String(item.higherMedium || item['Higher Medium of Study'] || '').trim(),
        tcProducedNoAndDate: String(item.tcProducedNoAndDate || item['TC Produced No & Date'] || '').trim(),
        protectedFromSmallPox: String(item.protectedFromSmallPox || item['Protected from Smallpox?'] || 'Yes').trim(),
        dateLastAttended: String(item.dateLastAttended || item['Date Last Attended'] || '').trim(),
        classOnLeaving: String(item.classOnLeaving || item['Class on Leaving (with Branch)'] || '').trim(),
        reasonsForLeaving: String(item.reasonsForLeaving || item['Reasons for Leaving'] || '').trim(),
        tcIssuedNoAndDate: String(item.tcIssuedNoAndDate || item['TC Issued details'] || '').trim(),
        institutionToWhichStudentHasGone: String(item.institutionToWhichStudentHasGone || item['Destination Institution'] || '').trim(),
        concessionsPriorToAdmission: String(item.concessionsPriorToAdmission || item['Concessions Prior to Admission'] || '').trim(),
        concessionsBeforeWithdrawal: String(item.concessionsBeforeWithdrawal || item['Concessions Before Withdrawal'] || '').trim()
      };
    });
  };

  const triggerBulkUpload = async (list: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    if (!confirm(`Found ${list.length} student records. Proceed to upload?`)) return;
    
    startTransition(async () => {
      const res = await bulkUploadStudentsAction(list);
      if (res.success && res.data) {
        alert(`Successfully imported ${res.data.successCount} students!`);
        if (res.data.errors.length > 0) {
          console.warn('Skipped imports:', res.data.errors);
        }
        // Force reload page state (can be optimized but simple is best)
        window.location.reload();
      } else {
        alert(res.error || 'Bulk upload failed');
      }
    });
  };

  // 3. Document/Image OCR Extraction
  const handleOcrFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOcrLoading(true);
    setOcrSuccessMsg('');
    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: m => console.log('OCR Progress:', m.progress)
      });
      const text = result.data.text;

      // Extract details using regex patterns
      const regNoMatch = text.match(/\b\d{8}\b/); // 8 digit reg number
      const nameMatch = text.match(/Name\s*:\s*([A-Za-z.\s]+)/i) || text.match(/Student\s+Name\s*:\s*([A-Za-z.\s]+)/i);
      const aadhaarMatch = text.match(/\b\d{4}\s?\d{4}\s?\d{4}\b/); // 12 digit aadhaar
      const mobileMatch = text.match(/\b[6789]\d{9}\b/); // 10 digit phone
      const emisMatch = text.match(/\b\d{16}\b/); // 16 digit EMIS
      
      const extracted: Partial<Student> = {};
      if (regNoMatch) extracted.registerNumber = regNoMatch[0];
      if (nameMatch) extracted.name = nameMatch[1].replace(/\n/g, '').trim();
      if (aadhaarMatch) extracted.aadhaar = aadhaarMatch[0].replace(/\s/g, '');
      if (mobileMatch) extracted.mobile = mobileMatch[0];
      if (emisMatch) extracted.emisNumber = emisMatch[0];

      // Seed values for others
      extracted.dob = '2005-01-01';
      extracted.department = 'CSE';
      extracted.semester = 6;
      extracted.section = 'A';
      extracted.community = 'BC';
      extracted.isFirstGraduate = false;

      setCurrentStudent(prev => ({
        ...prev,
        ...extracted
      }));
      
      setOcrSuccessMsg('OCR Scan complete! Auto-populated matched fields.');
      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('OCR Engine failed to scan the document. Please enter details manually.');
    } finally {
      setIsOcrLoading(false);
    }
  };

  // 4. Export to CSV & Excel
  const exportToCSV = () => {
    const dataToExport = filteredStudents.map(s => ({
      'Roll Number': s.rollNumber || '',
      'Dummy Roll Number': s.dummyRollNumber || s.rollNumber || '',
      'First Name': s.firstName || s.name.split(' ')[0] || '',
      'Last Name': s.lastName || s.name.split(' ').slice(1).join(' ') || '',
      'Program Type': s.programType || 'DIPLOMA',
      'Program Category': s.programCategory || 'GOVT',
      'Program Name': s.programName || 'Diploma in Electronics and communication Engineering',
      'Program Code': s.programCode || '13790',
      'Section': s.section || 'A',
      'Batch Year': s.batchYear || '2026',
      'Admission Type': s.admissionType || 'Regular',
      'Email': s.email || s.mobile || '',
      'Date Of Birth': s.dob || '',
      'Gender': s.gender || 'Male',
      'Aadhar Number': s.aadhaar || '',
      'Religion': s.religion || '',
      'Community': s.community || '',
      'Caste': s.caste || '',
      'Community cert issued by': s.communityCertIssuedBy || '',
      'Nationality': s.nationality || 'Indian',
      'Admission Number': s.admissionNumber || '',
      'Course Reg No': s.courseRegNo || '',
      'Register No': s.registerNumber || '',
      'Application Form Number': s.applicationFormNumber || '',
      'Apaar Number': s.apaarNumber || '',
      'Umis Number': s.umisNumber || '',
      'Quota': s.quota || '',
      'Enrollment Date': s.enrollmentDate || '',
      'Last Studied Board/University': s.lastStudiedBoard || '',
      'Stream': s.stream || '',
      'Transfer Certificate': s.transferCertificate || 'No',
      '10th Marksheet': s.marksheet10th || 'No',
      '12th Marksheet': s.marksheet12th || 'No',
      'Aadhar Card': s.aadharCardDoc || 'No',
      'Community Certificate': s.communityCertDoc || 'No',
      'Conduct Certificate': s.conductCertDoc || 'No',
      'Status': s.status || 'ACTIVE',
      'Status Reason': s.statusReason || 'AVAILABLE',
      'Cut Off': s.cutOff || '',
      'Percentage': s.percentage || '',
      'Sports Person': s.sportsPerson || 'No',
      'Differently Abled Person': s.differentlyAbled || 'No',
      'Ex-Servicemen Quota': s.exServicemenQuota || 'No',
      'NCC Person': s.nccPerson || 'No',
      'Qualifying Exam': s.qualifyingExam || '',
      'TC Date': s.tcDate || '',
      'TC No': s.tcNo || '',
      'Admission Through': s.admissionThrough || '',
      'Current Semester': s.semester || '',
      'Resident Status': s.residentStatus || '',
      'In-Active Date': s.inactiveDate || '',
      'In-Active Reason': s.inactiveReason || '',
      'Mother Tongue': s.motherTongue || 'Tamil',
      'Blood Group': s.bloodGroup || 'O+',
      'Father Name': s.fatherName || '',
      'Father Contact No': s.fatherContactNo || s.parentMobile || '',
      'Father Occupation': s.fatherOccupation || '',
      'Father Email': s.fatherEmail || '',
      'Father Income': s.fatherIncome || '',
      'Mother Name': s.motherName || '',
      'Mother Contact No': s.motherContactNo || '',
      'Mother Occupation': s.motherOccupation || '',
      'Mother Email': s.motherEmail || '',
      'Mother Income': s.motherIncome || '',
      'Permanent Address Line 1': s.permAddressLine1 || '',
      'Permanent Address Line 2': s.permAddressLine2 || '',
      'Permanent Address Line 3': s.permAddressLine3 || '',
      'Permanent City': s.permCity || '',
      'Permanent District': s.permDistrict || '',
      'Permanent Taluk': s.permTaluk || '',
      'Permanent State': s.permState || '',
      'Permanent Country': s.permCountry || '',
      'Permanent Pincode': s.permPincode || '',
      'Communication Address same as Permanent Address?': s.commAddressSameAsPerm || 'No',
      'Communication Address Line 1': s.commAddressLine1 || '',
      'Communication Address Line 2': s.commAddressLine2 || '',
      'Communication Address Line 3': s.commAddressLine3 || '',
      'Communication City': s.commCity || '',
      'Communication District': s.commDistrict || '',
      'Communication Taluk': s.commTaluk || '',
      'Communication State': s.commState || '',
      'Communication Country': s.commCountry || '',
      'Communication Pincode': s.commPincode || '',

      // Physical Admission Register Book Ledger Fields
      'Admitted On': s.admittedOn || '',
      'Admitted to Class': s.toClass || '',
      'Receipt Number & Date': s.receiptNumberAndDate || '',
      "Father's Status": s.fatherAliveStatus || 'Alive',
      'Hail From': s.hailFrom || 'Village',
      "Guardian's Name": s.guardianName || '',
      'Relationship to Student': s.guardianRelationship || '',
      'Parent/Guardian Occupation & Income Combined': s.parentOccupationAndIncome || '',
      "Guardian's Address": s.guardianAddress || '',
      'Community Certificate No.': s.communityCertificateNo || '',
      'Mark Sheet Certificate No.': s.markSheetNo || '',
      'Personal ID Mark 1': s.idMark1 || '',
      'Personal ID Mark 2': s.idMark2 || '',
      'Prev TC No.': s.previousTCNo || '',
      'Prev TC Date': s.previousTCDate || '',
      'Prev School Name': s.previousSchoolName || '',
      'Prev Class Studied': s.previousClass || '',
      '10th Month & Year of Passing': s.tenthPassingMonthYear || '',
      '10th Institution': s.tenthInstitution || '',
      '10th Attempts': s.tenthAttempts || '',
      '10th Medium of Study': s.tenthMedium || 'Tamil',
      'Higher Month & Year of Passing': s.higherPassingMonthYear || '',
      'Higher Institution': s.higherInstitution || '',
      'Higher Attempts': s.higherAttempts || '',
      'Higher Medium of Study': s.higherMedium || '',
      'TC Produced No & Date': s.tcProducedNoAndDate || '',
      'Protected from Smallpox?': s.protectedFromSmallPox || 'Yes',
      'Date Last Attended': s.dateLastAttended || '',
      'Class on Leaving (with Branch)': s.classOnLeaving || '',
      'Reasons for Leaving': s.reasonsForLeaving || '',
      'TC Issued details': s.tcIssuedNoAndDate || '',
      'Destination Institution': s.institutionToWhichStudentHasGone || '',
      'Concessions Prior to Admission': s.concessionsPriorToAdmission || '',
      'Concessions Before Withdrawal': s.concessionsBeforeWithdrawal || ''
    }));

    const csv = Papa.unparse(dataToExport);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `GPC_Gandharvakkottai_Students_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    const dataToExport = filteredStudents.map(s => ({
      'Roll Number': s.rollNumber || '',
      'Dummy Roll Number': s.dummyRollNumber || s.rollNumber || '',
      'First Name': s.firstName || s.name.split(' ')[0] || '',
      'Last Name': s.lastName || s.name.split(' ').slice(1).join(' ') || '',
      'Program Type': s.programType || 'DIPLOMA',
      'Program Category': s.programCategory || 'GOVT',
      'Program Name': s.programName || 'Diploma in Electronics and communication Engineering',
      'Program Code': s.programCode || '13790',
      'Section': s.section || 'A',
      'Batch Year': s.batchYear || '2026',
      'Admission Type': s.admissionType || 'Regular',
      'Email': s.email || s.mobile || '',
      'Date Of Birth': s.dob || '',
      'Gender': s.gender || 'Male',
      'Aadhar Number': s.aadhaar || '',
      'Religion': s.religion || '',
      'Community': s.community || '',
      'Caste': s.caste || '',
      'Community cert issued by': s.communityCertIssuedBy || '',
      'Nationality': s.nationality || 'Indian',
      'Admission Number': s.admissionNumber || '',
      'Course Reg No': s.courseRegNo || '',
      'Register No': s.registerNumber || '',
      'Application Form Number': s.applicationFormNumber || '',
      'Apaar Number': s.apaarNumber || '',
      'Umis Number': s.umisNumber || '',
      'Quota': s.quota || '',
      'Enrollment Date': s.enrollmentDate || '',
      'Last Studied Board/University': s.lastStudiedBoard || '',
      'Stream': s.stream || '',
      'Transfer Certificate': s.transferCertificate || 'No',
      '10th Marksheet': s.marksheet10th || 'No',
      '12th Marksheet': s.marksheet12th || 'No',
      'Aadhar Card': s.aadharCardDoc || 'No',
      'Community Certificate': s.communityCertDoc || 'No',
      'Conduct Certificate': s.conductCertDoc || 'No',
      'Status': s.status || 'ACTIVE',
      'Status Reason': s.statusReason || 'AVAILABLE',
      'Cut Off': s.cutOff || '',
      'Percentage': s.percentage || '',
      'Sports Person': s.sportsPerson || 'No',
      'Differently Abled Person': s.differentlyAbled || 'No',
      'Ex-Servicemen Quota': s.exServicemenQuota || 'No',
      'NCC Person': s.nccPerson || 'No',
      'Qualifying Exam': s.qualifyingExam || '',
      'TC Date': s.tcDate || '',
      'TC No': s.tcNo || '',
      'Admission Through': s.admissionThrough || '',
      'Current Semester': s.semester || '',
      'Resident Status': s.residentStatus || '',
      'In-Active Date': s.inactiveDate || '',
      'In-Active Reason': s.inactiveReason || '',
      'Mother Tongue': s.motherTongue || 'Tamil',
      'Blood Group': s.bloodGroup || 'O+',
      'Father Name': s.fatherName || '',
      'Father Contact No': s.fatherContactNo || s.parentMobile || '',
      'Father Occupation': s.fatherOccupation || '',
      'Father Email': s.fatherEmail || '',
      'Father Income': s.fatherIncome || '',
      'Mother Name': s.motherName || '',
      'Mother Contact No': s.motherContactNo || '',
      'Mother Occupation': s.motherOccupation || '',
      'Mother Email': s.motherEmail || '',
      'Mother Income': s.motherIncome || '',
      'Permanent Address Line 1': s.permAddressLine1 || '',
      'Permanent Address Line 2': s.permAddressLine2 || '',
      'Permanent Address Line 3': s.permAddressLine3 || '',
      'Permanent City': s.permCity || '',
      'Permanent District': s.permDistrict || '',
      'Permanent Taluk': s.permTaluk || '',
      'Permanent State': s.permState || '',
      'Permanent Country': s.permCountry || '',
      'Permanent Pincode': s.permPincode || '',
      'Communication Address same as Permanent Address?': s.commAddressSameAsPerm || 'No',
      'Communication Address Line 1': s.commAddressLine1 || '',
      'Communication Address Line 2': s.commAddressLine2 || '',
      'Communication Address Line 3': s.commAddressLine3 || '',
      'Communication City': s.commCity || '',
      'Communication District': s.commDistrict || '',
      'Communication Taluk': s.commTaluk || '',
      'Communication State': s.commState || '',
      'Communication Country': s.commCountry || '',
      'Communication Pincode': s.commPincode || '',

      // Physical Admission Register Book Ledger Fields
      'Admitted On': s.admittedOn || '',
      'Admitted to Class': s.toClass || '',
      'Receipt Number & Date': s.receiptNumberAndDate || '',
      "Father's Status": s.fatherAliveStatus || 'Alive',
      'Hail From': s.hailFrom || 'Village',
      "Guardian's Name": s.guardianName || '',
      'Relationship to Student': s.guardianRelationship || '',
      'Parent/Guardian Occupation & Income Combined': s.parentOccupationAndIncome || '',
      "Guardian's Address": s.guardianAddress || '',
      'Community Certificate No.': s.communityCertificateNo || '',
      'Mark Sheet Certificate No.': s.markSheetNo || '',
      'Personal ID Mark 1': s.idMark1 || '',
      'Personal ID Mark 2': s.idMark2 || '',
      'Prev TC No.': s.previousTCNo || '',
      'Prev TC Date': s.previousTCDate || '',
      'Prev School Name': s.previousSchoolName || '',
      'Prev Class Studied': s.previousClass || '',
      '10th Month & Year of Passing': s.tenthPassingMonthYear || '',
      '10th Institution': s.tenthInstitution || '',
      '10th Attempts': s.tenthAttempts || '',
      '10th Medium of Study': s.tenthMedium || 'Tamil',
      'Higher Month & Year of Passing': s.higherPassingMonthYear || '',
      'Higher Institution': s.higherInstitution || '',
      'Higher Attempts': s.higherAttempts || '',
      'Higher Medium of Study': s.higherMedium || '',
      'TC Produced No & Date': s.tcProducedNoAndDate || '',
      'Protected from Smallpox?': s.protectedFromSmallPox || 'Yes',
      'Date Last Attended': s.dateLastAttended || '',
      'Class on Leaving (with Branch)': s.classOnLeaving || '',
      'Reasons for Leaving': s.reasonsForLeaving || '',
      'TC Issued details': s.tcIssuedNoAndDate || '',
      'Destination Institution': s.institutionToWhichStudentHasGone || '',
      'Concessions Prior to Admission': s.concessionsPriorToAdmission || '',
      'Concessions Before Withdrawal': s.concessionsBeforeWithdrawal || ''
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `GPC_Gandharvakkottai_Students_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // 5. Submit Form (Save student / Update student)
  const handleSaveStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentStudent?.registerNumber || !currentStudent?.name) {
      alert('Register Number and Name are required.');
      return;
    }

    startTransition(async () => {
      let res;
      if (currentStudent.id) {
        res = await updateStudentAction(currentStudent.id, currentStudent);
      } else {
        res = await createStudentAction(currentStudent as Omit<Student, 'id' | 'createdAt' | 'updatedAt'>);
      }

      if (res.success && res.data) {
        if (currentStudent.id) {
          setStudents(prev => prev.map(s => s.id === currentStudent.id ? res.data! : s));
        } else {
          setStudents(prev => [...prev, res.data!]);
        }
        setIsModalOpen(false);
        setCurrentStudent(null);
        setOcrSuccessMsg('');
      } else {
        alert(res.error || 'Failed to save student record.');
      }
    });
  };

  // 6. Delete Action
  const handleDeleteStudent = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete student ${name}? This will clear their credentials, attendance logs, and exam marks permanently.`)) return;

    startTransition(async () => {
      const res = await deleteStudentAction(id);
      if (res.success) {
        setStudents(prev => prev.filter(s => s.id !== id));
      } else {
        alert(res.error || 'Failed to delete student.');
      }
    });
  };

  // Photo Selector
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setCurrentStudent(prev => ({ ...prev, photoUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Student Register</h1>
          <p className="text-xs text-slate-400 mt-1">Add, modify, search, or upload student sheets and ID scans.</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Add Student Button */}
          <button
            onClick={() => {
              setCurrentStudent({
                registerNumber: '', rollNumber: '', name: '', department: 'CSE',
                semester: 6, section: 'A', dob: '2005-01-01', aadhaar: '', mobile: '',
                parentMobile: '', address: '', community: 'BC', isFirstGraduate: false,
                emisNumber: '', photoUrl: ''
              });
              setOcrSuccessMsg('');
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow shadow-amber-500/10 active:scale-[0.98] transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>

          {/* OCR File Input */}
          <label className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow active:scale-[0.98] transition-all">
            {isOcrLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Image className="h-4 w-4" />}
            OCR Scan Identity
            <input type="file" accept="image/*" onChange={handleOcrFile} className="hidden" disabled={isOcrLoading} />
          </label>

          {/* Bulk Import */}
          <label className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer active:scale-[0.98] transition-all">
            <Upload className="h-4 w-4" />
            Bulk Import (XLS/CSV)
            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleBulkImport} className="hidden" />
          </label>

          {/* Export Dropdown */}
          <div className="flex gap-1.5">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs px-3.5 py-2.5 rounded-xl cursor-pointer transition-all"
            >
              <FileText className="h-4 w-4" />
              CSV
            </button>
            <button
              onClick={exportToExcel}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl cursor-pointer transition-all"
            >
              <Download className="h-4 w-4" />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Filters */}
        <div className="p-5 border-b border-slate-800 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name, register number or roll..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2.5 pl-10 pr-4 text-xs placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="">All Departments</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="EEE">EEE</option>
            </select>
            <select
              value={semFilter}
              onChange={e => setSemFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="">All Semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Semester 3</option>
              <option value="4">Semester 4</option>
              <option value="5">Semester 5</option>
              <option value="6">Semester 6</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                <th className="py-4 px-6">Photo</th>
                <th className="py-4 px-6">Reg Number</th>
                <th className="py-4 px-6">Name</th>
                <th className="py-4 px-6">Branch & Sec</th>
                <th className="py-4 px-6">Sem</th>
                <th className="py-4 px-6">EMIS Number</th>
                <th className="py-4 px-6">Contact</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <tr key={student.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-6">
                      {student.photoUrl ? (
                        <img 
                          src={student.photoUrl} 
                          alt={student.name} 
                          className="w-9 h-9 rounded-full object-cover border border-slate-700" 
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-400">
                          {student.name.charAt(0)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-6 font-mono font-bold text-amber-500">{student.registerNumber}</td>
                    <td className="py-3 px-6 font-medium text-white">{student.name}</td>
                    <td className="py-3 px-6 text-slate-300">
                      {student.department} - Section {student.section}
                    </td>
                    <td className="py-3 px-6 text-slate-300">Semester {student.semester}</td>
                    <td className="py-3 px-6 font-mono text-slate-400">{student.emisNumber}</td>
                    <td className="py-3 px-6 text-slate-300">{student.mobile}</td>
                    <td className="py-3 px-6">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedStudentForDocs(student);
                            setIsDocModalOpen(true);
                          }}
                          className="p-1.5 bg-slate-850 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-colors cursor-pointer"
                          title="Document Centre (PDF / Certificates)"
                        >
                          <FileText className="h-4 w-4 text-amber-500" />
                        </button>
                        <button
                          onClick={() => {
                            setCurrentStudent(student);
                            setOcrSuccessMsg('');
                            setIsModalOpen(true);
                          }}
                          className="p-1.5 bg-slate-850 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-colors cursor-pointer"
                          title="Edit Student"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student.id, student.name)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-colors cursor-pointer"
                          title="Delete Student"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                    No student records matching filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD Dialog Modal */}
      {isModalOpen && currentStudent && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative my-8 animate-zoom-in">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              {currentStudent.id ? 'Edit Student Details' : 'Register New Student'}
            </h3>
            
            {ocrSuccessMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold p-3 rounded-xl mb-4 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {ocrSuccessMsg}
              </div>
            )}

            {/* Form Tabs Nav */}
            <div className="flex border-b border-slate-800 mb-6 overflow-x-auto whitespace-nowrap text-xs">
              <button
                type="button"
                onClick={() => setFormTab('academic')}
                className={`py-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
                  formTab === 'academic'
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                1. Academic Profile
              </button>
              <button
                type="button"
                onClick={() => setFormTab('personal')}
                className={`py-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
                  formTab === 'personal'
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                2. Personal Details
              </button>
              <button
                type="button"
                onClick={() => setFormTab('parents')}
                className={`py-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
                  formTab === 'parents'
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                3. Parents & Family
              </button>
              <button
                type="button"
                onClick={() => setFormTab('address')}
                className={`py-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
                  formTab === 'address'
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                4. Addresses
              </button>
              <button
                type="button"
                onClick={() => setFormTab('docs')}
                className={`py-2.5 px-4 font-bold border-b-2 transition-all cursor-pointer ${
                  formTab === 'docs'
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                5. Admissions & Docs
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-6">
              {/* Form Grid */}
              <div className="text-xs">
                {formTab === 'academic' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-fade-in">
                    {/* Photo uploader */}
                    <div className="sm:col-span-2 md:col-span-3 flex items-center gap-4 bg-slate-950 p-4 border border-slate-800 rounded-xl">
                      {currentStudent.photoUrl ? (
                        <img 
                          src={currentStudent.photoUrl} 
                          alt="Avatar" 
                          className="w-16 h-16 rounded-xl object-cover border border-slate-700" 
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-slate-500 text-2xl">
                          ?
                        </div>
                      )}
                      <div>
                        <label className="block text-slate-350 font-bold uppercase tracking-wider mb-1">
                          Student Photo
                        </label>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handlePhotoUpload} 
                          className="text-xs text-slate-400 file:bg-amber-500 file:hover:bg-amber-600 file:text-slate-950 file:font-bold file:border-0 file:rounded-lg file:px-3 file:py-1.5 file:mr-3 file:cursor-pointer cursor-pointer" 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Register Number *</label>
                      <input
                        type="text"
                        required
                        value={currentStudent.registerNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, registerNumber: e.target.value }))}
                        placeholder="e.g. 22101001"
                        disabled={!!currentStudent.id}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 disabled:opacity-50 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Roll Number *</label>
                      <input
                        type="text"
                        required
                        value={currentStudent.rollNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, rollNumber: e.target.value }))}
                        placeholder="e.g. 22ECE01"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Dummy Roll Number</label>
                      <input
                        type="text"
                        value={currentStudent.dummyRollNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, dummyRollNumber: e.target.value }))}
                        placeholder="e.g. L261040001"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">First Name *</label>
                      <input
                        type="text"
                        required
                        value={currentStudent.firstName || ''}
                        onChange={e => handleNameConcat('first', e.target.value)}
                        placeholder="First Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Last Name *</label>
                      <input
                        type="text"
                        required
                        value={currentStudent.lastName || ''}
                        onChange={e => handleNameConcat('last', e.target.value)}
                        placeholder="Last Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Full Name (Auto-Generated) *</label>
                      <input
                        type="text"
                        required
                        value={currentStudent.name || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Full Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Department</label>
                      <select
                        value={currentStudent.department || 'CSE'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, department: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="CSE">CSE</option>
                        <option value="ECE">ECE</option>
                        <option value="MECH">MECH</option>
                        <option value="CIVIL">CIVIL</option>
                        <option value="EEE">EEE</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Semester</label>
                      <select
                        value={currentStudent.semester || 1}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, semester: Number(e.target.value) }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        {[1,2,3,4,5,6].map(s => (
                          <option key={s} value={s}>Semester {s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Section</label>
                      <select
                        value={currentStudent.section || 'A'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, section: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Program Type</label>
                      <select
                        value={currentStudent.programType || 'DIPLOMA'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, programType: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="DIPLOMA">DIPLOMA</option>
                        <option value="PART-TIME DIPLOMA">PART-TIME DIPLOMA</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Program Category</label>
                      <select
                        value={currentStudent.programCategory || 'GOVT'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, programCategory: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="GOVT">GOVT</option>
                        <option value="AIDED">AIDED</option>
                        <option value="SELF-FINANCE">SELF-FINANCE</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Program Code</label>
                      <input
                        type="text"
                        value={currentStudent.programCode || '13790'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, programCode: e.target.value }))}
                        placeholder="e.g. 13790"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-slate-400 font-semibold mb-1">Program Name</label>
                      <input
                        type="text"
                        value={currentStudent.programName || 'Diploma in Electronics and communication Engineering'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, programName: e.target.value }))}
                        placeholder="e.g. Diploma in Electronics..."
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Batch Year</label>
                      <input
                        type="text"
                        value={currentStudent.batchYear || '2026'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, batchYear: e.target.value }))}
                        placeholder="e.g. 2026"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Status</label>
                      <select
                        value={currentStudent.status || 'ACTIVE'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                        <option value="DISCONTINUED">DISCONTINUED</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Status Reason</label>
                      <input
                        type="text"
                        value={currentStudent.statusReason || 'AVAILABLE'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, statusReason: e.target.value }))}
                        placeholder="e.g. AVAILABLE"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Admitted On</label>
                      <input
                        type="date"
                        value={currentStudent.admittedOn || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, admittedOn: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Admitted to Class</label>
                      <input
                        type="text"
                        value={currentStudent.toClass || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, toClass: e.target.value }))}
                        placeholder="e.g. Diploma ECE (Lateral)"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Receipt Number & Date</label>
                      <input
                        type="text"
                        value={currentStudent.receiptNumberAndDate || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, receiptNumberAndDate: e.target.value }))}
                        placeholder="e.g. REC-9012 Date 08/06/2026"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                )}

                {formTab === 'personal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-fade-in">
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={currentStudent.dob || '2005-01-01'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, dob: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Gender</label>
                      <select
                        value={currentStudent.gender || 'Male'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, gender: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Aadhaar (12 digits)</label>
                      <input
                        type="text"
                        value={currentStudent.aadhaar || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, aadhaar: e.target.value.replace(/\D/g, '') }))}
                        placeholder="12 digit Aadhaar No"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">APAAR Number</label>
                      <input
                        type="text"
                        value={currentStudent.apaarNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, apaarNumber: e.target.value }))}
                        placeholder="APAAR Card ID"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">UMIS Number</label>
                      <input
                        type="text"
                        value={currentStudent.umisNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, umisNumber: e.target.value }))}
                        placeholder="UMIS Reg ID"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">EMIS Number (16 digits)</label>
                      <input
                        type="text"
                        value={currentStudent.emisNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, emisNumber: e.target.value.replace(/\D/g, '') }))}
                        placeholder="16 digit EMIS No"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Religion</label>
                      <input
                        type="text"
                        value={currentStudent.religion || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, religion: e.target.value }))}
                        placeholder="e.g. Hindu / Muslim / Christian"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Community</label>
                      <select
                        value={currentStudent.community || 'BC'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, community: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="OC">OC</option>
                        <option value="BC">BC</option>
                        <option value="MBC">MBC</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                        <option value="DNC">DNC</option>
                        <option value="BCM">BCM</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Caste</label>
                      <input
                        type="text"
                        value={currentStudent.caste || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, caste: e.target.value }))}
                        placeholder="e.g. Caste Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Community Cert Issued By</label>
                      <input
                        type="text"
                        value={currentStudent.communityCertIssuedBy || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, communityCertIssuedBy: e.target.value }))}
                        placeholder="e.g. Deputy Tahsildar"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Nationality</label>
                      <input
                        type="text"
                        value={currentStudent.nationality || 'Indian'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, nationality: e.target.value }))}
                        placeholder="e.g. Indian"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mother Tongue</label>
                      <input
                        type="text"
                        value={currentStudent.motherTongue || 'Tamil'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, motherTongue: e.target.value }))}
                        placeholder="e.g. Tamil"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Blood Group</label>
                      <select
                        value={currentStudent.bloodGroup || 'O+'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, bloodGroup: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Hail From</label>
                      <select
                        value={currentStudent.hailFrom || 'Village'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, hailFrom: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="City">City</option>
                        <option value="Town">Town</option>
                        <option value="Village">Village</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Personal ID Mark 1</label>
                      <input
                        type="text"
                        value={currentStudent.idMark1 || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, idMark1: e.target.value }))}
                        placeholder="e.g. A mole on left side of neck"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Personal ID Mark 2</label>
                      <input
                        type="text"
                        value={currentStudent.idMark2 || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, idMark2: e.target.value }))}
                        placeholder="e.g. A scar on right forearm"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Community Certificate No.</label>
                      <input
                        type="text"
                        value={currentStudent.communityCertificateNo || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, communityCertificateNo: e.target.value }))}
                        placeholder="e.g. CC-9031201"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mark Sheet Certificate No.</label>
                      <input
                        type="text"
                        value={currentStudent.markSheetNo || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, markSheetNo: e.target.value }))}
                        placeholder="e.g. MS-41031920"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Protected from Smallpox?</label>
                      <select
                        value={currentStudent.protectedFromSmallPox || 'Yes'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, protectedFromSmallPox: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                  </div>
                )}

                {formTab === 'parents' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-fade-in font-semibold">
                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-1">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Student Contacts</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Student Email</label>
                      <input
                        type="email"
                        value={currentStudent.email || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="student@example.com"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Student Mobile</label>
                      <input
                        type="tel"
                        value={currentStudent.mobile || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, mobile: e.target.value }))}
                        placeholder="10 digit mobile"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Default Parent Mobile</label>
                      <input
                        type="tel"
                        value={currentStudent.parentMobile || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, parentMobile: e.target.value }))}
                        placeholder="Parent contact number"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Father Details</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Father's Status</label>
                      <select
                        value={currentStudent.fatherAliveStatus || 'Alive'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, fatherAliveStatus: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="Alive">Alive</option>
                        <option value="Not Alive">Not Alive</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Father's Name</label>
                      <input
                        type="text"
                        value={currentStudent.fatherName || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, fatherName: e.target.value }))}
                        placeholder="Father's Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Father's Phone No</label>
                      <input
                        type="tel"
                        value={currentStudent.fatherContactNo || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, fatherContactNo: e.target.value }))}
                        placeholder="Father's Phone"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Father's Occupation</label>
                      <input
                        type="text"
                        value={currentStudent.fatherOccupation || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, fatherOccupation: e.target.value }))}
                        placeholder="e.g. Farmer / Driver"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Father's Email</label>
                      <input
                        type="email"
                        value={currentStudent.fatherEmail || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, fatherEmail: e.target.value }))}
                        placeholder="father@example.com"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Father's Annual Income</label>
                      <input
                        type="text"
                        value={currentStudent.fatherIncome || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, fatherIncome: e.target.value }))}
                        placeholder="e.g. 100000"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Mother Details</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mother's Name</label>
                      <input
                        type="text"
                        value={currentStudent.motherName || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, motherName: e.target.value }))}
                        placeholder="Mother's Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mother's Phone No</label>
                      <input
                        type="tel"
                        value={currentStudent.motherContactNo || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, motherContactNo: e.target.value }))}
                        placeholder="Mother's Phone"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mother's Occupation</label>
                      <input
                        type="text"
                        value={currentStudent.motherOccupation || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, motherOccupation: e.target.value }))}
                        placeholder="e.g. Homemaker"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mother's Email</label>
                      <input
                        type="email"
                        value={currentStudent.motherEmail || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, motherEmail: e.target.value }))}
                        placeholder="mother@example.com"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Mother's Annual Income</label>
                      <input
                        type="text"
                        value={currentStudent.motherIncome || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, motherIncome: e.target.value }))}
                        placeholder="e.g. 50000"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Guardian Details (If Father Not Alive)</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Guardian's Name</label>
                      <input
                        type="text"
                        value={currentStudent.guardianName || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, guardianName: e.target.value }))}
                        placeholder="Guardian's Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Relationship to Student</label>
                      <input
                        type="text"
                        value={currentStudent.guardianRelationship || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, guardianRelationship: e.target.value }))}
                        placeholder="e.g. Uncle / Brother"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Parent/Guardian Occupation & Income Combined</label>
                      <input
                        type="text"
                        value={currentStudent.parentOccupationAndIncome || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, parentOccupationAndIncome: e.target.value }))}
                        placeholder="e.g. Agriculture - Rs. 96,000/-"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div className="sm:col-span-2 md:col-span-3">
                      <label className="block text-slate-400 font-semibold mb-1">Guardian's Address</label>
                      <input
                        type="text"
                        value={currentStudent.guardianAddress || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, guardianAddress: e.target.value }))}
                        placeholder="Complete Guardian Address"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                )}

                {formTab === 'address' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-fade-in font-semibold">
                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-1">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Permanent Address</h4>
                    </div>

                    <div className="sm:col-span-2 md:col-span-3">
                      <label className="block text-slate-400 font-semibold mb-1">Address Line 1</label>
                      <input
                        type="text"
                        value={currentStudent.permAddressLine1 || ''}
                        onChange={e => handleAddressFieldChange('permAddressLine1', e.target.value)}
                        placeholder="Door No, Street Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Address Line 2</label>
                      <input
                        type="text"
                        value={currentStudent.permAddressLine2 || ''}
                        onChange={e => handleAddressFieldChange('permAddressLine2', e.target.value)}
                        placeholder="Area / Village Name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Address Line 3</label>
                      <input
                        type="text"
                        value={currentStudent.permAddressLine3 || ''}
                        onChange={e => handleAddressFieldChange('permAddressLine3', e.target.value)}
                        placeholder="Additional landmark info"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">City</label>
                      <input
                        type="text"
                        value={currentStudent.permCity || ''}
                        onChange={e => handleAddressFieldChange('permCity', e.target.value)}
                        placeholder="City"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">District</label>
                      <input
                        type="text"
                        value={currentStudent.permDistrict || ''}
                        onChange={e => handleAddressFieldChange('permDistrict', e.target.value)}
                        placeholder="District"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Taluk</label>
                      <input
                        type="text"
                        value={currentStudent.permTaluk || ''}
                        onChange={e => handleAddressFieldChange('permTaluk', e.target.value)}
                        placeholder="Taluk"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">State</label>
                      <input
                        type="text"
                        value={currentStudent.permState || 'Tamil Nadu'}
                        onChange={e => handleAddressFieldChange('permState', e.target.value)}
                        placeholder="State"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Country</label>
                      <input
                        type="text"
                        value={currentStudent.permCountry || 'India'}
                        onChange={e => handleAddressFieldChange('permCountry', e.target.value)}
                        placeholder="Country"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Pincode</label>
                      <input
                        type="text"
                        value={currentStudent.permPincode || ''}
                        onChange={e => handleAddressFieldChange('permPincode', e.target.value)}
                        placeholder="6 digit Pincode"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3 flex items-center justify-between">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Communication Address</h4>
                      <label className="flex items-center gap-2 text-slate-400 text-xs cursor-pointer font-bold select-none">
                        <input
                          type="checkbox"
                          checked={currentStudent.commAddressSameAsPerm === 'Yes'}
                          onChange={e => syncAddresses(e.target.checked)}
                          className="h-4 w-4 rounded bg-slate-950 border border-slate-800 text-amber-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                        />
                        Same as Permanent Address
                      </label>
                    </div>

                    {currentStudent.commAddressSameAsPerm !== 'Yes' && (
                      <>
                        <div className="sm:col-span-2 md:col-span-3">
                          <label className="block text-slate-400 font-semibold mb-1">Address Line 1</label>
                          <input
                            type="text"
                            value={currentStudent.commAddressLine1 || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commAddressLine1: e.target.value }))}
                            placeholder="Door No, Street Name"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Address Line 2</label>
                          <input
                            type="text"
                            value={currentStudent.commAddressLine2 || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commAddressLine2: e.target.value }))}
                            placeholder="Area / Village Name"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Address Line 3</label>
                          <input
                            type="text"
                            value={currentStudent.commAddressLine3 || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commAddressLine3: e.target.value }))}
                            placeholder="Additional landmark info"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">City</label>
                          <input
                            type="text"
                            value={currentStudent.commCity || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commCity: e.target.value }))}
                            placeholder="City"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">District</label>
                          <input
                            type="text"
                            value={currentStudent.commDistrict || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commDistrict: e.target.value }))}
                            placeholder="District"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Taluk</label>
                          <input
                            type="text"
                            value={currentStudent.commTaluk || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commTaluk: e.target.value }))}
                            placeholder="Taluk"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">State</label>
                          <input
                            type="text"
                            value={currentStudent.commState || 'Tamil Nadu'}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commState: e.target.value }))}
                            placeholder="State"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Country</label>
                          <input
                            type="text"
                            value={currentStudent.commCountry || 'India'}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commCountry: e.target.value }))}
                            placeholder="Country"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Pincode</label>
                          <input
                            type="text"
                            value={currentStudent.commPincode || ''}
                            onChange={e => setCurrentStudent(prev => ({ ...prev, commPincode: e.target.value }))}
                            placeholder="6 digit Pincode"
                            className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono font-semibold"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {formTab === 'docs' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-fade-in font-semibold">
                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-1">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Admission Details</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Admission Number</label>
                      <input
                        type="text"
                        value={currentStudent.admissionNumber || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, admissionNumber: e.target.value }))}
                        placeholder="e.g. ADM2026001"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Admission Type</label>
                      <select
                        value={currentStudent.admissionType || 'Regular'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, admissionType: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="Regular">Regular</option>
                        <option value="Lateral">Lateral Entry</option>
                        <option value="Transfer">Transfer</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Admission Through</label>
                      <input
                        type="text"
                        value={currentStudent.admissionThrough || 'Single Window'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, admissionThrough: e.target.value }))}
                        placeholder="e.g. Single Window"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Enrollment Date</label>
                      <input
                        type="date"
                        value={currentStudent.enrollmentDate || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, enrollmentDate: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Quota Code</label>
                      <input
                        type="text"
                        value={currentStudent.quota || 'General'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, quota: e.target.value }))}
                        placeholder="e.g. General / BC Quota"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-5">
                      <input
                        type="checkbox"
                        id="fg"
                        checked={currentStudent.isFirstGraduate || false}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, isFirstGraduate: e.target.checked }))}
                        className="h-4 w-4 rounded bg-slate-950 border border-slate-800 text-amber-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                      />
                      <label htmlFor="fg" className="text-slate-300 font-semibold select-none cursor-pointer">
                        First Graduate Benefit
                      </label>
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Special Quotas Checklist</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Sports Quota?</label>
                      <select
                        value={currentStudent.sportsPerson || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, sportsPerson: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Differently Abled?</label>
                      <select
                        value={currentStudent.differentlyAbled || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, differentlyAbled: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Ex-Servicemen Quota?</label>
                      <select
                        value={currentStudent.exServicemenQuota || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, exServicemenQuota: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">NCC Cadet?</label>
                      <select
                        value={currentStudent.nccPerson || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, nccPerson: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Prior Academic Qualification</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Qualifying Exam</label>
                      <input
                        type="text"
                        value={currentStudent.qualifyingExam || 'SSLC'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, qualifyingExam: e.target.value }))}
                        placeholder="e.g. SSLC / HSC"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Last Studied Board</label>
                      <input
                        type="text"
                        value={currentStudent.lastStudiedBoard || 'State Board'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, lastStudiedBoard: e.target.value }))}
                        placeholder="e.g. State Board / CBSE"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Stream</label>
                      <input
                        type="text"
                        value={currentStudent.stream || 'General'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, stream: e.target.value }))}
                        placeholder="e.g. Academic / Vocational"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Cut Off Marks</label>
                      <input
                        type="text"
                        value={currentStudent.cutOff || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, cutOff: e.target.value }))}
                        placeholder="e.g. 185"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Percentage Obtained</label>
                      <input
                        type="text"
                        value={currentStudent.percentage || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, percentage: e.target.value }))}
                        placeholder="e.g. 85%"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">TC Number</label>
                      <input
                        type="text"
                        value={currentStudent.tcNo || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tcNo: e.target.value }))}
                        placeholder="TC Number"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">TC Date</label>
                      <input
                        type="date"
                        value={currentStudent.tcDate || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tcDate: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Prior TC & School Records</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Prev School Name</label>
                      <input
                        type="text"
                        value={currentStudent.previousSchoolName || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, previousSchoolName: e.target.value }))}
                        placeholder="e.g. GHSS Gandharvakkottai"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Prev TC No.</label>
                      <input
                        type="text"
                        value={currentStudent.previousTCNo || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, previousTCNo: e.target.value }))}
                        placeholder="e.g. TC-104921"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Prev TC Date</label>
                      <input
                        type="date"
                        value={currentStudent.previousTCDate || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, previousTCDate: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Prev Class Studied</label>
                      <input
                        type="text"
                        value={currentStudent.previousClass || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, previousClass: e.target.value }))}
                        placeholder="e.g. 10th Standard / SSLC"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">TC Produced No & Date</label>
                      <input
                        type="text"
                        value={currentStudent.tcProducedNoAndDate || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tcProducedNoAndDate: e.target.value }))}
                        placeholder="e.g. TC-104921 dt 08/06/2026"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">10th Pass Metrics</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">10th Month & Year of Passing</label>
                      <input
                        type="text"
                        value={currentStudent.tenthPassingMonthYear || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tenthPassingMonthYear: e.target.value }))}
                        placeholder="e.g. March 2025"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">10th Institution</label>
                      <input
                        type="text"
                        value={currentStudent.tenthInstitution || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tenthInstitution: e.target.value }))}
                        placeholder="School name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">10th Attempts</label>
                      <input
                        type="text"
                        value={currentStudent.tenthAttempts || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tenthAttempts: e.target.value }))}
                        placeholder="e.g. 1"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">10th Medium of Study</label>
                      <select
                        value={currentStudent.tenthMedium || 'Tamil'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tenthMedium: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="Tamil">Tamil</option>
                        <option value="English">English</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Higher Qualification (12th/ITI) Pass Metrics</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Higher Month & Year of Passing</label>
                      <input
                        type="text"
                        value={currentStudent.higherPassingMonthYear || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, higherPassingMonthYear: e.target.value }))}
                        placeholder="e.g. March 2025"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Higher Institution</label>
                      <input
                        type="text"
                        value={currentStudent.higherInstitution || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, higherInstitution: e.target.value }))}
                        placeholder="School/College name"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Higher Attempts</label>
                      <input
                        type="text"
                        value={currentStudent.higherAttempts || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, higherAttempts: e.target.value }))}
                        placeholder="e.g. 1"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Higher Medium of Study</label>
                      <input
                        type="text"
                        value={currentStudent.higherMedium || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, higherMedium: e.target.value }))}
                        placeholder="e.g. English / Tamil"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Leaving & Withdrawal Registry</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Date Last Attended</label>
                      <input
                        type="date"
                        value={currentStudent.dateLastAttended || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, dateLastAttended: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Class on Leaving (with Branch)</label>
                      <input
                        type="text"
                        value={currentStudent.classOnLeaving || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, classOnLeaving: e.target.value }))}
                        placeholder="e.g. Diploma in ECE"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Reasons for Leaving</label>
                      <input
                        type="text"
                        value={currentStudent.reasonsForLeaving || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, reasonsForLeaving: e.target.value }))}
                        placeholder="e.g. Course Completed"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">TC Issued details</label>
                      <input
                        type="text"
                        value={currentStudent.tcIssuedNoAndDate || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, tcIssuedNoAndDate: e.target.value }))}
                        placeholder="e.g. TC-GPCGKK/2026/001 dt 24/07/2026"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Destination Institution</label>
                      <input
                        type="text"
                        value={currentStudent.institutionToWhichStudentHasGone || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, institutionToWhichStudentHasGone: e.target.value }))}
                        placeholder="e.g. GCE Bargur / Employed"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Concessions Prior to Admission</label>
                      <input
                        type="text"
                        value={currentStudent.concessionsPriorToAdmission || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, concessionsPriorToAdmission: e.target.value }))}
                        placeholder="Scholarship prior info"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Concessions Before Withdrawal</label>
                      <input
                        type="text"
                        value={currentStudent.concessionsBeforeWithdrawal || ''}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, concessionsBeforeWithdrawal: e.target.value }))}
                        placeholder="e.g. First Graduate waiver"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 font-semibold"
                      />
                    </div>

                    <div className="md:col-span-3 border-b border-slate-800 pb-1.5 mt-3">
                      <h4 className="text-slate-350 font-bold uppercase tracking-wide text-xs">Submitted Certificates Checklist</h4>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Transfer Certificate (TC)</label>
                      <select
                        value={currentStudent.transferCertificate || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, transferCertificate: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">10th Marksheet</label>
                      <select
                        value={currentStudent.marksheet10th || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, marksheet10th: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">12th Marksheet</label>
                      <select
                        value={currentStudent.marksheet12th || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, marksheet12th: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Aadhaar Card Copy</label>
                      <select
                        value={currentStudent.aadharCardDoc || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, aadharCardDoc: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Community Certificate</label>
                      <select
                        value={currentStudent.communityCertDoc || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, communityCertDoc: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Conduct Certificate</label>
                      <select
                        value={currentStudent.conductCertDoc || 'No'}
                        onChange={e => setCurrentStudent(prev => ({ ...prev, conductCertDoc: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer font-semibold"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Form Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow active:scale-[0.98] transition-all"
                >
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedStudentForDocs && (
        <DocumentCentreModal
          student={selectedStudentForDocs}
          isOpen={isDocModalOpen}
          onClose={() => {
            setIsDocModalOpen(false);
            setSelectedStudentForDocs(null);
          }}
        />
      )}
    </div>
  );
}
