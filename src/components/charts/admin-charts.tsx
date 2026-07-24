'use client';

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, CartesianGrid, AreaChart, Area
} from 'recharts';

interface ChartsProps {
  deptData: { department: string; count: number; attendance: number }[];
  semData: { semester: string; passRate: number; count: number }[];
}

export default function AdminCharts({ deptData, semData }: ChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Department Wise Student Count & Attendance */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="mb-4">
          <h3 className="text-base font-bold text-white tracking-tight">Department Statistics</h3>
          <p className="text-xs text-slate-400">Student enrollment and average attendance by branch</p>
        </div>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis dataKey="department" stroke="#475569" fontSize={11} tickLine={false} />
              <YAxis yAxisId="left" stroke="#3b82f6" fontSize={11} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} stroke="#f59e0b" fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a' }}
                labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              <Bar yAxisId="left" dataKey="count" name="Total Students" fill="url(#colorCount)" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="attendance" name="Attendance %" fill="url(#colorAtt)" radius={[4, 4, 0, 0]} />
              
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.2}/>
                </linearGradient>
                <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#d97706" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Semester Wise Results Analytics */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="mb-4">
          <h3 className="text-base font-bold text-white tracking-tight">Academic Performance</h3>
          <p className="text-xs text-slate-400">Overall passing percentage and test taker counts per semester</p>
        </div>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={semData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis dataKey="semester" stroke="#475569" fontSize={11} tickLine={false} />
              <YAxis stroke="#475569" domain={[0, 100]} fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a' }}
                labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              <Area type="monotone" dataKey="passRate" name="Pass Percentage" stroke="#10b981" fillOpacity={1} fill="url(#colorPass)" />
              
              <defs>
                <linearGradient id="colorPass" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
