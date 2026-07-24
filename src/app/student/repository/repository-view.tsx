'use client';

import React, { useState } from 'react';
import { RepositoryFile, FileCategory } from '@/types';
import { BookOpen, FileText, Download, Clock, User } from 'lucide-react';

interface RepositoryViewProps {
  files: RepositoryFile[];
}

export default function RepositoryView({ files }: RepositoryViewProps) {
  const [filter, setFilter] = useState<'all' | 'note' | 'lab_manual'>('all');

  const filteredFiles = files.filter(f => {
    if (filter === 'all') return true;
    return f.category === filter;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner and Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-500" />
            Curriculum materials
          </h1>
          <p className="text-xs text-slate-400 mt-1">Download lecture notes and laboratory guides uploaded by your faculty.</p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 self-start sm:self-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filter === 'all' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Files
          </button>
          <button
            onClick={() => setFilter('note')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filter === 'note' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Lecture Notes
          </button>
          <button
            onClick={() => setFilter('lab_manual')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filter === 'lab_manual' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Lab Manuals
          </button>
        </div>
      </div>

      {/* Materials List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFiles.length > 0 ? (
          filteredFiles.map(file => (
            <div 
              key={file.id} 
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow flex flex-col justify-between gap-4 hover:border-amber-500/20 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-lg border uppercase tracking-wider ${
                    file.fileType === 'pdf'
                      ? 'bg-red-500/10 border-red-500/20 text-red-400'
                      : file.fileType === 'ppt'
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                      : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                  }`}>
                    {file.fileType}
                  </span>
                  
                  {file.category === 'note' ? (
                    <span className="text-[9px] text-purple-400 font-bold bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full uppercase">
                      Notes
                    </span>
                  ) : (
                    <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase">
                      Lab Manual
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-amber-500 transition-colors leading-tight">
                  {file.title}
                </h3>
                <p className="text-xs text-slate-450 leading-relaxed line-clamp-2">
                  {file.description || 'No description provided.'}
                </p>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between border-t border-slate-850 pt-3 text-[10px] text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-slate-650" />
                    {file.uploadedByName}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5 text-slate-655" />
                    {new Date(file.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit', month: 'short'
                    })}
                  </span>
                </div>

                <a 
                  href={file.fileUrl} 
                  download={file.title}
                  className="flex items-center gap-1 bg-slate-800 group-hover:bg-amber-500 text-slate-350 group-hover:text-slate-950 font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors shadow-md text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-2xl py-16 text-center text-slate-500 font-semibold">
            No study materials uploaded for this department/semester yet.
          </div>
        )}
      </div>
    </div>
  );
}
