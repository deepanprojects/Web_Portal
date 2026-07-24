'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/lib/actions/auth.actions';
import {
  LayoutDashboard, Users, GraduationCap, CalendarDays,
  FileCheck2, FileText, HelpCircle, ClipboardCheck,
  TrendingUp, Award, LogOut, Menu, X, ChevronLeft, ChevronRight,
  BookOpen
} from 'lucide-react';

interface SidebarProps {
  role: 'admin' | 'faculty' | 'student';
  username: string;
  name: string;
}

export default function Sidebar({ role, username, name }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = {
    admin: [
      { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
      { name: 'Student Database', path: '/admin/students', icon: Users },
      { name: 'Results Analysis', path: '/admin/results', icon: TrendingUp },
    ],
    faculty: [
      { name: 'Overview', path: '/faculty', icon: LayoutDashboard },
      { name: 'Mark Attendance', path: '/faculty/attendance', icon: CalendarDays },
      { name: 'Study Material', path: '/faculty/repository', icon: FileText },
      { name: 'MCQ Question Bank', path: '/faculty/mcq', icon: HelpCircle },
      { name: 'CIA Internals', path: '/faculty/internals', icon: FileCheck2 },
    ],
    student: [
      { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
      { name: 'My Attendance', path: '/student/attendance', icon: CalendarDays },
      { name: 'Material Repository', path: '/student/repository', icon: BookOpen },
      { name: 'Online Exams', path: '/student/mcq', icon: HelpCircle },
      { name: 'Academic Records', path: '/student/results', icon: Award },
    ]
  };

  const currentNav = navItems[role] || [];

  const handleLogout = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await logoutAction();
    }
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-slate-900 border-b border-slate-800 px-4 py-3 text-white sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain bg-slate-950/60 p-0.5 rounded-lg border border-slate-800" />
          <div>
            <h1 className="text-xs font-bold tracking-tight leading-none">GPC Gandharvakkottai</h1>
            <p className="text-[8px] text-amber-500 uppercase tracking-widest font-bold mt-0.5">{role}</p>
          </div>
        </div>
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Sidebar overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-30" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile Navigation Panel */}
      <div className={`md:hidden fixed top-0 bottom-0 left-0 w-64 bg-slate-950 border-r border-slate-900 z-40 transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-slate-900 flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain bg-slate-950/60 p-0.5 rounded-lg border border-slate-800" />
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight leading-none">GPC</h1>
            <h2 className="text-xs font-extrabold text-amber-500 tracking-tight leading-none mt-1">Gandharvakkottai</h2>
            <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold mt-1.5">{role} Portal</p>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-4 bg-slate-900/60 border border-slate-850 rounded-xl">
          <p className="text-xs text-slate-500 font-medium">Signed in as</p>
          <h4 className="text-sm font-bold text-white mt-0.5 truncate">{name}</h4>
          <p className="text-[10px] text-slate-400 font-mono mt-1">{username}</p>
        </div>

        {/* Navigation Links */}
        <nav className="px-2 space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.name}
                href={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {item.name}
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all mt-4 cursor-pointer"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            Sign Out
          </button>
        </nav>
      </div>

      {/* Desktop Sidebar */}
      <aside 
        className={`hidden md:flex flex-col bg-slate-950 border-r border-slate-900 transition-all duration-300 relative ${
          isOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-[-12px] top-6 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-full p-1 shadow-md hover:shadow-lg transition-all z-10 cursor-pointer"
        >
          {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        {/* Header */}
        <div className={`p-4 border-b border-slate-900 flex items-center gap-3 overflow-hidden ${!isOpen && 'justify-center'}`}>
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain bg-slate-950/60 p-0.5 rounded-lg border border-slate-805 flex-shrink-0" />
          {isOpen && (
            <div className="animate-fade-in whitespace-nowrap">
              <h1 className="text-sm font-extrabold text-white tracking-tight leading-none">GPC</h1>
              <h2 className="text-xs font-bold text-amber-500 tracking-tight leading-none mt-1">Gandharvakkottai</h2>
              <p className="text-[8px] text-slate-400 uppercase tracking-widest font-semibold mt-1.5">{role} Portal</p>
            </div>
          )}
        </div>

        {/* User Card */}
        {isOpen ? (
          <div className="p-4 mx-4 my-6 bg-slate-900/40 border border-slate-900 rounded-xl overflow-hidden">
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">User Profile</p>
            <h4 className="text-sm font-bold text-white mt-1 truncate">{name}</h4>
            <p className="text-xs text-slate-400 font-mono mt-0.5 truncate">{username}</p>
          </div>
        ) : (
          <div className="my-6 flex justify-center">
            <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-850 cursor-help" title={name}>
              {name.charAt(0)}
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.name}
                href={item.path}
                className={`flex items-center rounded-xl text-sm font-medium transition-all ${
                  isOpen ? 'px-4 py-3 gap-3' : 'p-3 justify-center'
                } ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
                title={!isOpen ? item.name : undefined}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {isOpen && <span className="animate-fade-in">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-3 border-t border-slate-900">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer ${
              isOpen ? 'px-4 py-3 gap-3' : 'p-3 justify-center'
            }`}
            title={!isOpen ? 'Sign Out' : undefined}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {isOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
