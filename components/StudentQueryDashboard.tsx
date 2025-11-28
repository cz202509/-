import React, { useState, useMemo, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Search, User } from 'lucide-react';
import { Student, Subject } from '../types';
import { calculateStudentRanks, getClassSubjectStats, StudentRanked } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';

interface StudentQueryDashboardProps {
  students: Student[];
}

export const StudentQueryDashboard: React.FC<StudentQueryDashboardProps> = ({ students }) => {
  const [searchId, setSearchId] = useState('20241004'); // Default example
  const [selectedStudent, setSelectedStudent] = useState<StudentRanked | null>(null);

  const rankedStudents = useMemo(() => calculateStudentRanks(students), [students]);

  // Find student logic
  useEffect(() => {
    if (searchId) {
      const found = rankedStudents.find(s => s.id === searchId || s.name.includes(searchId));
      if (found) setSelectedStudent(found);
    }
  }, [searchId, rankedStudents]);

  // Stats for Comparison
  const comparisonData = useMemo(() => {
    if (!selectedStudent) return { chartData: [], classStats: {} };

    const classStats = getClassSubjectStats(students, selectedStudent.classId);
    
    const chartData = Object.values(Subject).map(sub => ({
      subject: SUBJECT_LABELS[sub],
      '个人成绩': selectedStudent.scores[sub],
      '班级各科均分': classStats[sub] || 0
    }));

    return { chartData, classStats };
  }, [selectedStudent, students]);

  // Classmates for the bottom table
  const classmates = useMemo(() => {
    if (!selectedStudent) return [];
    return rankedStudents
      .filter(s => s.classId === selectedStudent.classId)
      .sort((a, b) => a.rank - b.rank); // This is global rank, maybe we want class rank
  }, [selectedStudent, rankedStudents]);

  // Recalculate Class Rank just for display in the table correctly relative to class
  const classmatesWithClassRank = useMemo(() => {
    const sorted = [...classmates].sort((a, b) => b.totalScore - a.totalScore);
    return sorted.map((s, i) => ({ ...s, classRank: i + 1 }));
  }, [classmates]);


  return (
    <div className="space-y-8">
      <div className="text-center mb-2">
        <h2 className="text-2xl font-bold text-slate-800 tracking-wide">学生成绩查询/分析表</h2>
      </div>

      {/* Top Search Bar */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-4 max-w-2xl mx-auto">
            <div className="relative flex-1">
                <input
                    type="text"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder="请输入学号或姓名查询..."
                    className="w-full pl-10 pr-4 py-3 border-2 border-teal-100 rounded-lg focus:outline-none focus:border-teal-500 text-lg transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-400 w-5 h-5" />
            </div>
            <button className="px-8 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors">
                查询
            </button>
        </div>
      </div>

      {selectedStudent && (
        <>
          {/* Comparison Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-center border-collapse">
              <thead className="bg-teal-600 text-white">
                <tr>
                  <th className="py-3 px-4 font-medium border-r border-teal-500">学号</th>
                  <th className="py-3 px-4 font-medium border-r border-teal-500">学生姓名</th>
                  <th className="py-3 px-4 font-medium border-r border-teal-500">班级</th>
                  {Object.values(Subject).map(sub => (
                    <th key={sub} className="py-3 px-4 font-medium border-r border-teal-500">{SUBJECT_LABELS[sub]}</th>
                  ))}
                  <th className="py-3 px-4 font-medium border-r border-teal-500">总分</th>
                  <th className="py-3 px-4 font-medium">班级排名</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {/* Student Row */}
                <tr className="border-b border-dashed border-slate-200">
                  <td className="py-4 font-bold text-slate-700">{selectedStudent.id}</td>
                  <td className="py-4 font-bold text-slate-800 text-lg">{selectedStudent.name}</td>
                  <td className="py-4 text-slate-600">{selectedStudent.classId}</td>
                  {Object.values(Subject).map(sub => (
                    <td key={sub} className="py-4 font-bold text-slate-800 text-lg">
                      {selectedStudent.scores[sub]}
                    </td>
                  ))}
                  <td className="py-4 font-bold text-teal-600 text-xl">{selectedStudent.totalScore}</td>
                  <td className="py-4 font-bold text-orange-500 text-xl">
                    {classmatesWithClassRank.find(s => s.id === selectedStudent.id)?.classRank}
                  </td>
                </tr>
                {/* Class Average Row */}
                <tr className="bg-teal-50/50">
                  <td colSpan={3} className="py-3 text-slate-500 font-medium text-right pr-6">各科平均分</td>
                  {Object.values(Subject).map(sub => (
                    <td key={sub} className="py-3 text-slate-500 font-medium">
                      {comparisonData.classStats[sub]}
                    </td>
                  ))}
                  <td colSpan={2}></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Comparison Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={comparisonData.chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="subject" tick={{fill: '#64748b'}} axisLine={{stroke: '#cbd5e1'}} tickLine={false} />
                        <YAxis domain={[0, 120]} hide />
                        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                        <Legend verticalAlign="top" height={36} />
                        <Line 
                            type="monotone" 
                            dataKey="班级各科均分" 
                            stroke="#2dd4bf" 
                            strokeWidth={3} 
                            dot={{r: 6, fill: '#2dd4bf', strokeWidth: 2, stroke: '#fff'}} 
                        />
                        <Line 
                            type="monotone" 
                            dataKey="个人成绩" 
                            stroke="#dc2626" 
                            strokeWidth={3} 
                            dot={{r: 6, fill: '#dc2626', strokeWidth: 2, stroke: '#fff'}} 
                        />
                    </LineChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* Class Ranking List */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-3 bg-teal-700 text-white font-bold pl-6">
                同班级学生列表
             </div>
             <div className="max-h-96 overflow-y-auto custom-scrollbar">
                <table className="w-full text-center text-sm">
                    <thead className="bg-teal-50 text-teal-800 sticky top-0">
                        <tr>
                            <th className="py-2 px-4">学号</th>
                            <th className="py-2 px-4">学生姓名</th>
                            <th className="py-2 px-4">班级</th>
                            {Object.values(Subject).map(sub => (
                                <th key={sub} className="py-2 px-4">{SUBJECT_LABELS[sub]}</th>
                            ))}
                            <th className="py-2 px-4">总分</th>
                            <th className="py-2 px-4">排名</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {classmatesWithClassRank.map((s) => (
                            <tr key={s.id} className={`${s.id === selectedStudent.id ? 'bg-yellow-50' : 'hover:bg-slate-50'}`}>
                                <td className="py-2 text-slate-500">{s.id}</td>
                                <td className={`py-2 font-medium ${s.id === selectedStudent.id ? 'text-teal-700' : 'text-slate-700'}`}>{s.name}</td>
                                <td className="py-2 text-slate-500">{s.classId}</td>
                                {Object.values(Subject).map(sub => (
                                    <td key={sub} className="py-2 text-slate-600">{s.scores[sub]}</td>
                                ))}
                                <td className="py-2 font-bold text-slate-700">{s.totalScore}</td>
                                <td className="py-2 font-medium text-slate-600">{s.classRank}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </div>
        </>
      )}
    </div>
  );
};