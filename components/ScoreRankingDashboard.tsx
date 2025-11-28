import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { Search } from 'lucide-react';
import { Student, Subject } from '../types';
import { calculateStudentRanks, StudentRanked } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';

interface ScoreRankingDashboardProps {
  students: Student[];
}

export const ScoreRankingDashboard: React.FC<ScoreRankingDashboardProps> = ({ students }) => {
  const [searchId, setSearchId] = useState('20241002'); // Default search for demo
  const [selectedStudent, setSelectedStudent] = useState<StudentRanked | null>(null);

  const rankedStudents = useMemo(() => calculateStudentRanks(students), [students]);

  useEffect(() => {
    if (searchId) {
      const found = rankedStudents.find(s => s.id === searchId || s.name.includes(searchId));
      if (found) setSelectedStudent(found);
    } else {
        // Default to rank 1 if empty search
        if (rankedStudents.length > 0) setSelectedStudent(rankedStudents[0]);
    }
  }, [searchId, rankedStudents]);

  const chartData = useMemo(() => {
    if (!selectedStudent) return [];
    return Object.values(Subject).map(sub => ({
      subject: SUBJECT_LABELS[sub],
      score: selectedStudent.scores[sub]
    }));
  }, [selectedStudent]);

  return (
    <div className="space-y-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 tracking-wide">考试成绩及分析表</h2>
      </div>

      {/* Top Search and Individual Analysis Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        
        {/* Search Bar Row */}
        <div className="flex flex-col md:flex-row gap-4 mb-6 items-stretch">
          <div className="bg-orange-400 text-white px-6 py-2 flex items-center justify-center font-bold text-lg rounded-l-md whitespace-nowrap">
            查询学号
          </div>
          <div className="flex-1 relative">
             <input 
                type="text" 
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="输入学号或姓名..."
                className="w-full h-full border-2 border-orange-100 bg-orange-50/30 px-4 py-2 font-bold text-xl text-slate-800 focus:outline-none focus:border-orange-400 transition-colors"
             />
             <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-300 w-6 h-6" />
          </div>
          
          <div className="bg-orange-400 text-white px-6 py-2 flex items-center justify-center font-bold text-lg whitespace-nowrap">
            姓名
          </div>
          <div className="bg-orange-50 px-8 py-2 flex items-center justify-center font-bold text-xl text-slate-800 min-w-[100px]">
            {selectedStudent?.name || '-'}
          </div>

          <div className="bg-orange-400 text-white px-6 py-2 flex items-center justify-center font-bold text-lg whitespace-nowrap">
            总分
          </div>
          <div className="bg-orange-50 px-8 py-2 flex items-center justify-center font-bold text-xl text-slate-800 min-w-[100px]">
            {selectedStudent?.totalScore || '-'}
          </div>

          <div className="bg-orange-400 text-white px-6 py-2 flex items-center justify-center font-bold text-lg rounded-r-md whitespace-nowrap">
            排名
          </div>
          <div className="bg-orange-50 px-8 py-2 flex items-center justify-center font-bold text-xl text-slate-800 min-w-[80px]">
            {selectedStudent?.rank || '-'}
          </div>
        </div>

        {/* Individual Details: Table + Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Subject Scores Table */}
            <div className="overflow-hidden border border-orange-200 rounded-lg">
                <table className="w-full text-center">
                    <thead className="bg-orange-400 text-white">
                        <tr>
                            <th className="py-3 font-medium border-r border-orange-300 w-24">科目</th>
                            {Object.values(Subject).map(sub => (
                                <th key={sub} className="py-3 font-medium border-r border-orange-300 last:border-r-0">
                                    {SUBJECT_LABELS[sub]}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-orange-50">
                        <tr className="border-b border-orange-200">
                            <td className="py-4 font-bold text-white bg-orange-400">分数</td>
                            {Object.values(Subject).map(sub => (
                                <td key={sub} className="py-4 font-bold text-xl text-slate-800 border-r border-orange-200 last:border-r-0">
                                    {selectedStudent?.scores[sub]}
                                </td>
                            ))}
                        </tr>
                        <tr>
                            <td className="py-4 font-bold text-white bg-orange-400">名次</td>
                            {Object.values(Subject).map(sub => (
                                <td key={sub} className="py-4 font-bold text-lg text-slate-600 border-r border-orange-200 last:border-r-0">
                                    {selectedStudent?.subjectRanks[sub]}
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Horizontal Bar Chart */}
            <div className="h-48 bg-slate-50 rounded-lg p-2 border border-slate-100">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={chartData} margin={{ left: 20, right: 30 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} />
                        <XAxis type="number" domain={[0, 100]} hide />
                        <YAxis dataKey="subject" type="category" width={40} tick={{fontSize: 12}} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="score" barSize={12} radius={[0, 4, 4, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill="#fb923c" /> 
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Main Ranking Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-center">
                <thead className="bg-orange-400 text-white">
                    <tr>
                        <th className="py-3 px-4 font-medium border-r border-orange-300">学号</th>
                        <th className="py-3 px-4 font-medium border-r border-orange-300">姓名</th>
                        {Object.values(Subject).map(sub => (
                            <th key={sub} className="py-3 px-4 font-medium border-r border-orange-300">
                                {SUBJECT_LABELS[sub]}
                            </th>
                        ))}
                        <th className="py-3 px-4 font-medium border-r border-orange-300 bg-orange-500">总分</th>
                        <th className="py-3 px-4 font-medium bg-orange-500">总分排名</th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {rankedStudents.map((student, index) => (
                        <tr key={student.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-orange-50/30'} hover:bg-orange-100/50 transition-colors border-b border-slate-100`}>
                            <td className="py-3 border-r border-slate-100 text-slate-600">{student.id}</td>
                            <td className="py-3 border-r border-slate-100 font-medium text-slate-800">{student.name}</td>
                            {Object.values(Subject).map(sub => (
                                <td key={sub} className="py-3 border-r border-slate-100 text-slate-600">
                                    {student.scores[sub]}
                                </td>
                            ))}
                            <td className="py-3 border-r border-slate-100 font-bold text-slate-800 bg-orange-50">{student.totalScore}</td>
                            <td className={`py-3 font-bold ${student.rank <= 3 ? 'text-red-500 text-lg' : 'text-slate-600'}`}>
                                {student.rank}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="p-4 bg-orange-50 text-xs text-slate-500 text-center border-t border-orange-100">
            共 {rankedStudents.length} 名学生参加考试
        </div>
      </div>
    </div>
  );
};