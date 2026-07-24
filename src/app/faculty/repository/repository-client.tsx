'use client';

import React, { useState, useTransition } from 'react';
import { RepositoryFile, FileCategory } from '@/types';
import { uploadFileAction, deleteFileAction } from '@/lib/actions/portal.actions';
import { 
  FileText, Upload, Trash2, File, BookOpen, 
  HelpCircle, CheckCircle, Loader2, Plus, Sparkles, X 
} from 'lucide-react';

interface RepositoryClientProps {
  initialFiles: RepositoryFile[];
  facultyId: string;
  facultyName: string;
  facultyDept: string;
}

export default function RepositoryClient({ 
  initialFiles, facultyId, facultyName, facultyDept 
}: RepositoryClientProps) {
  const [files, setFiles] = useState<RepositoryFile[]>(initialFiles);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FileCategory>('note');
  const [department, setDepartment] = useState(facultyDept || 'CSE');
  const [semester, setSemester] = useState(6);
  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState<'pdf' | 'ppt' | 'docx'>('pdf');

  const [isPending, startTransition] = useTransition();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    let type: 'pdf' | 'ppt' | 'docx' = 'pdf';
    
    if (ext === 'pdf') type = 'pdf';
    else if (ext === 'ppt' || ext === 'pptx') type = 'ppt';
    else if (ext === 'doc' || ext === 'docx') type = 'docx';

    setFileType(type);

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fileUrl) {
      alert('Please select a file to upload.');
      return;
    }

    const payload: Omit<RepositoryFile, 'id' | 'createdAt'> = {
      title,
      description,
      fileUrl,
      fileType,
      category,
      department,
      semester,
      uploadedById: facultyId,
      uploadedByName: facultyName
    };

    startTransition(async () => {
      const res = await uploadFileAction(payload);
      if (res.success && res.data) {
        setFiles(prev => [res.data!, ...prev]);
        setIsModalOpen(false);
        // Reset states
        setTitle('');
        setDescription('');
        setFileUrl('');
      } else {
        alert(res.error || 'Failed to upload document.');
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document from the portal?')) return;
    
    startTransition(async () => {
      const res = await deleteFileAction(id);
      if (res.success) {
        setFiles(prev => prev.filter(f => f.id !== id));
      } else {
        alert(res.error || 'Failed to delete file');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-500" />
            Curriculum Repository
          </h1>
          <p className="text-xs text-slate-400 mt-1">Upload lecture notes, laboratory manuals, and slides for students.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow active:scale-[0.98] transition-all"
        >
          <Plus className="h-4.5 w-4.5" />
          Upload Document
        </button>
      </div>

      {/* Files List Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
        <div className="p-5 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white">Your Uploaded Materials</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                <th className="py-4 px-6">File Type</th>
                <th className="py-4 px-6">Title</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Target Class</th>
                <th className="py-4 px-6">Uploaded Date</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {files.length > 0 ? (
                files.map(file => (
                  <tr key={file.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-6">
                      <span className={`font-bold font-mono text-[10px] px-2.5 py-1 rounded-lg border uppercase tracking-wider ${
                        file.fileType === 'pdf'
                          ? 'bg-red-500/10 border-red-500/20 text-red-400'
                          : file.fileType === 'ppt'
                          ? 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                          : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                      }`}>
                        {file.fileType}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <h4 className="text-sm font-semibold text-white">{file.title}</h4>
                        <p className="text-slate-400 text-[11px] mt-0.5 max-w-sm truncate">{file.description}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {file.category === 'note' ? (
                        <span className="bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                          Lecture Notes
                        </span>
                      ) : (
                        <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                          Lab Manual
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-300 font-medium">
                      {file.department} • Semester {file.semester}
                    </td>
                    <td className="py-4 px-6 text-slate-400 font-mono">
                      {new Date(file.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-2">
                        <a 
                          href={file.fileUrl} 
                          download={file.title}
                          className="bg-slate-800 hover:bg-slate-750 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                        >
                          Download
                        </a>
                        <button
                          onClick={() => handleDelete(file.id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-colors cursor-pointer"
                          title="Delete File"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">
                    No curriculum files uploaded yet. Click Upload Document above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Dialog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-zoom-in">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Upload Course Document
            </h3>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Unit 1 Cryptography Basics"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Brief Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Summarize file contents for students..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as FileCategory)}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="note">Lecture Notes</option>
                    <option value="lab_manual">Laboratory Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Target Semester</label>
                  <select
                    value={semester}
                    onChange={e => setSemester(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    {[1,2,3,4,5,6].map(s => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Department</label>
                  <select
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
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
                  <label className="block text-slate-400 font-semibold mb-1">Select File *</label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.ppt,.pptx,.doc,.docx"
                    onChange={handleFileChange}
                    className="w-full text-slate-400 file:bg-slate-800 file:hover:bg-slate-700 file:text-slate-200 file:font-bold file:border-0 file:rounded-lg file:px-2.5 file:py-1.5 file:mr-2 file:cursor-pointer cursor-pointer"
                  />
                </div>
              </div>

              {/* Footer */}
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
                  Publish File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
