'use client';

import React, { useActionState, useState } from 'react';
import { loginAction } from '@/lib/actions/auth.actions';
import { ShieldCheck, BookOpen, GraduationCap, Lock, User, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<'admin' | 'faculty' | 'student'>('student');
  const [state, formAction, isPending] = useActionState(loginAction, null);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />

      {/* College Logo / Header */}
      <div className="text-center mb-8 z-10 animate-fade-in flex flex-col items-center">
        <div className="relative mb-4 group">
          <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-md group-hover:bg-amber-500/30 transition-all duration-300 pointer-events-none" />
          <img 
            src="/logo.png" 
            alt="Government Polytechnic College, Gandharvakkottai Logo" 
            className="w-24 h-24 object-contain relative z-10 border-2 border-slate-800 bg-slate-900/60 p-1.5 rounded-full"
          />
        </div>
        
        <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-blue-400 tracking-tight leading-none uppercase">
          Government Polytechnic College
        </h1>
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide mt-1 text-slate-100 uppercase">
          Gandharvakkottai
        </h2>
        <p className="text-slate-400 text-xs mt-2 tracking-wide uppercase font-semibold max-w-sm italic border-t border-b border-slate-800 py-1.5 px-3">
          "Uplifting the Society Through Technical Education"
        </p>
        <p className="text-amber-500 text-[10px] uppercase tracking-widest font-bold mt-3">
          Student Management Portal
        </p>
      </div>

      {/* Glassmorphic Login Container */}
      <div className="w-full max-w-md bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 z-10 relative">
        <h2 className="text-lg font-bold text-white text-center mb-6 uppercase tracking-wider">Portal Sign In</h2>

        {/* Custom Tab Selector */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-850 mb-6">
          <button
            type="button"
            onClick={() => setSelectedRole('student')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-semibold transition-all duration-300 cursor-pointer ${
              selectedRole === 'student'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-455 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <GraduationCap className="h-5 w-5 mb-1" />
            Student
          </button>
          <button
            type="button"
            onClick={() => setSelectedRole('faculty')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-semibold transition-all duration-300 cursor-pointer ${
              selectedRole === 'faculty'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-455 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <BookOpen className="h-5 w-5 mb-1" />
            Faculty
          </button>
          <button
            type="button"
            onClick={() => setSelectedRole('admin')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-semibold transition-all duration-300 cursor-pointer ${
              selectedRole === 'admin'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-455 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <ShieldCheck className="h-5 w-5 mb-1" />
            Admin
          </button>
        </div>

        {/* Login Form */}
        <form action={formAction} className="space-y-5">
          <div>
            <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
              {selectedRole === 'student'
                ? 'Register Number'
                : selectedRole === 'faculty'
                ? 'Faculty Code'
                : 'Username'}
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="text"
                name="username"
                required
                placeholder={
                  selectedRole === 'student'
                    ? 'e.g. 22101001'
                    : selectedRole === 'faculty'
                    ? 'e.g. F001'
                    : 'e.g. admin'
                }
                className="w-full bg-slate-950/80 border border-slate-800 text-white rounded-xl py-3.5 pl-11 pr-4 text-sm placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all font-semibold"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                className="w-full bg-slate-950/80 border border-slate-800 text-white rounded-xl py-3.5 pl-11 pr-4 text-sm placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all font-semibold"
              />
            </div>
          </div>

          {state?.error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium p-3 rounded-lg text-center">
              {state.error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 mr-2" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 text-center">
          <p className="text-[11px] text-slate-500">
            Demo Details: Student (<span className="text-amber-500/80 font-mono">22101001</span>/
            <span className="text-amber-500/80 font-mono">student123</span>) • Faculty (
            <span className="text-amber-500/80 font-mono">F001</span>/
            <span className="text-amber-500/80 font-mono">faculty123</span>) • Admin (
            <span className="text-amber-500/80 font-mono">admin</span>/
            <span className="text-amber-500/80 font-mono">admin123</span>)
          </p>
        </div>
      </div>
    </div>
  );
}
