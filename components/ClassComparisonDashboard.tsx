import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, ComposedChart 
} from 'recharts';
import { Student } from '../types';
import { calculateClassComparison } from '../services/analysisService';

interface ClassComparisonDashboardProps {
  students: Student[];
}

export const ClassComparisonDashboard: React.FC<ClassComparisonDashboardProps> = ({ students }) => {
  const classStats = useMemo(() => calculateClassComparison(students), [students]);

  return (
    <div className="space-y-6">
      
      {/* 1. Class Comparison Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-white">
          <h3 className="text-lg font-bold text-slate-800 text-center">班级成绩对比分析表</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-center">
            <thead className="bg-[#1e405e] text-white">
              <tr>
                <th className="px-4 py-3 font-medium border-r border-slate-600">班级</th>
                <th className="px-4 py-3 font-medium border-r border-slate-600">班级人数</th>
                <th className="px-4 py-3 font-medium border-r border-slate-600">最高分</th>
                <th className="px-4 py-3 font-medium border-r border-slate-600">平均分</th>
                <th className="px-4 py-3 font-medium border-r border-slate-600">及格人数</th>
                <th className="px-4 py-3 font-medium border-r border-slate-600">及格率</th>
                <th className="px-4 py-3 font-medium border-r border-slate-600">优秀人数</th>
                <th className="px-4 py-3 font-medium">优秀率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {classStats.map((stat, index) => (
                <tr key={stat.classId} className={index % 2 === 0 ? 'bg-white hover:bg-slate-50' : 'bg-slate-50 hover:bg-slate-100'}>
                  <td className="px-4 py-3 font-medium text-slate-700 border-r border-slate-200">{stat.classId}</td>
                  <td className="px-4 py-3 text-slate-600 border-r border-slate-200">{stat.studentCount}</td>
                  <td className="px-4 py-3 text-slate-600 border-r border-slate-200">{stat.maxScore}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 border-r border-slate-200">{stat.avgScore}</td>
                  <td className="px-4 py-3 text-slate-600 border-r border-slate-200">{stat.passCount}</td>
                  <td className="px-4 py-3 text-slate-600 border-r border-slate-200">{stat.passRate}%</td>
                  <td className="px-4 py-3 text-slate-600 border-r border-slate-200">{stat.excellentCount}</td>
                  <td className="px-4 py-3 text-slate-600">{stat.excellentRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Average Score Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6 text-center">平均分</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={classStats}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis 
                  dataKey="classId" 
                  type="category" 
                  width={100} 
                  tick={{ fill: '#334155', fontSize: 13 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="avgScore" 
                  name="平均分" 
                  fill="#255a7c" 
                  radius={[0, 4, 4, 0]} 
                  barSize={24}
                  label={{ position: 'right', fill: '#fff', fontSize: 12, dx: -30 }} // Inside label simulated
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Pass Rate & Excellent Rate Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6 text-center">及格率和优秀率</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={classStats}
                margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="classId" 
                  angle={-30} 
                  textAnchor="end" 
                  height={60} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis 
                  domain={[0, 100]} 
                  tickFormatter={(val) => `${val}%`} 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b' }}
                />
                <Tooltip 
                  formatter={(val: number) => `${val}%`}
                  contentStyle={{ borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
                <Line 
                  type="monotone" 
                  dataKey="passRate" 
                  name="及格率" 
                  stroke="#c05299" 
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#c05299', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="excellentRate" 
                  name="优秀率" 
                  stroke="#255a7c" 
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#fff', strokeWidth: 2, stroke: '#255a7c' }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};