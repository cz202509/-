import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList 
} from 'recharts';
import { Student, Subject } from '../types';
import { getDistributionMatrix } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';

interface ScoreDistributionDashboardProps {
  students: Student[];
}

type GradeTier = 'excellent' | 'good' | 'medium' | 'pass' | 'fail';

const GRADE_TIERS: { key: GradeTier; label: string; color: string }[] = [
  { key: 'excellent', label: '优秀', color: '#fbbf24' },  // Yellow/Orange
  { key: 'good', label: '良好', color: '#f59e0b' },      // Darker Orange
  { key: 'medium', label: '中等', color: '#fbbf24' },    // Yellow (using similar for UI consistency with image)
  { key: 'pass', label: '及格', color: '#fbbf24' },      // Yellow
  { key: 'fail', label: '不及格', color: '#fbbf24' }     // Yellow
];

export const ScoreDistributionDashboard: React.FC<ScoreDistributionDashboardProps> = ({ students }) => {
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.Chinese);
  const [selectedTier, setSelectedTier] = useState<GradeTier>('excellent');

  // Extract unique classes for the filter dropdown
  const classes = useMemo(() => Array.from(new Set(students.map(s => s.classId))).sort(), [students]);

  // Filter students based on selection
  const filteredStudents = useMemo(() => {
    if (selectedClass === 'all') return students;
    return students.filter(s => s.classId === selectedClass);
  }, [students, selectedClass]);

  const matrix = useMemo(() => getDistributionMatrix(filteredStudents), [filteredStudents]);

  // Data for the LEFT chart: Distribution of ONE subject
  const subjectChartData = useMemo(() => {
    const stats = matrix.find(m => m.subject === selectedSubject);
    if (!stats) return [];
    
    return GRADE_TIERS.map(tier => ({
      name: tier.label,
      count: stats[tier.key],
      fill: tier.color 
    }));
  }, [matrix, selectedSubject]);

  // Data for the RIGHT chart: Distribution of ONE tier across ALL subjects
  const tierChartData = useMemo(() => {
    return matrix.map(stat => ({
      name: SUBJECT_LABELS[stat.subject],
      count: stat[selectedTier],
      fill: '#ef4444' // Red/Pinkish for the bar
    }));
  }, [matrix, selectedTier]);

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Controls */}
      <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-blue-600">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-white bg-blue-600 px-4 py-2 inline-block shadow-md">
                学生成绩分析统计表-动态图表
            </h2>
            
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-600">分析范围:</span>
                    <select 
                        value={selectedClass} 
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="bg-white border border-slate-300 rounded-md px-3 py-1.5 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                    >
                        <option value="all">全年级</option>
                        {classes.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
                <div className="text-right hidden md:block border-l pl-4 border-slate-200">
                    <p className="text-slate-600 font-medium text-sm">学校名称：<span className="font-bold text-slate-800">XX第一中学</span></p>
                    <p className="text-slate-600 font-medium text-sm mt-1">统计人数：<span className="font-bold text-slate-800">{filteredStudents.length}</span></p>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Chart 1 Control */}
            <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-4">
                    <span className="font-bold text-slate-600 text-lg">成绩结果人数统计</span>
                    <select 
                        value={selectedSubject} 
                        onChange={(e) => setSelectedSubject(e.target.value as Subject)}
                        className="bg-slate-100 border border-slate-300 rounded px-2 py-1 text-slate-800 font-bold focus:outline-none focus:border-blue-500"
                    >
                        {Object.values(Subject).map(sub => (
                            <option key={sub} value={sub}>{SUBJECT_LABELS[sub]}</option>
                        ))}
                    </select>
                </div>
                <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart layout="vertical" data={subjectChartData} margin={{ left: 20, right: 30 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={50} tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="count" barSize={20} radius={[0, 4, 4, 0]}>
                                <LabelList dataKey="count" position="right" fill="#64748b" fontSize={12} />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Chart 2 Control */}
            <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-4">
                    <select 
                        value={selectedTier} 
                        onChange={(e) => setSelectedTier(e.target.value as GradeTier)}
                        className="bg-slate-100 border border-slate-300 rounded px-2 py-1 text-slate-800 font-bold focus:outline-none focus:border-blue-500"
                    >
                        {GRADE_TIERS.map(t => (
                            <option key={t.key} value={t.key}>{t.label}</option>
                        ))}
                    </select>
                    <span className="font-bold text-slate-600 text-lg">各科目成绩结果人数统计</span>
                </div>
                <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={tierChartData} margin={{ top: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                            <YAxis hide />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="count" fill="#f87171" barSize={30} radius={[4, 4, 0, 0]}>
                                <LabelList dataKey="count" position="top" fill="#64748b" fontSize={12} />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
      </div>

      {/* 2. Detailed Data Matrix Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse">
                <thead>
                    <tr className="bg-[#1e73be] text-white">
                        <th className="py-3 px-4 border-r border-blue-400 w-24">类别</th>
                        <th className="py-3 px-4 border-r border-blue-400 w-24">等级</th>
                        {Object.values(Subject).map(sub => (
                            <th key={sub} className="py-3 px-4 border-r border-blue-400">
                                {SUBJECT_LABELS[sub]}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="text-slate-700">
                    
                    {/* Section 1: Counts */}
                    {GRADE_TIERS.map((tier, idx) => (
                        <tr key={`count-${tier.key}`} className="border-b border-slate-200 hover:bg-slate-50">
                            {idx === 0 && (
                                <td rowSpan={5} className="py-4 font-bold border-r border-slate-200 text-slate-600 bg-slate-50">
                                    人数
                                </td>
                            )}
                            <td className="py-2 border-r border-slate-200 text-slate-600 font-medium bg-slate-50">
                                {tier.label}
                            </td>
                            {matrix.map(stat => (
                                <td key={stat.subject} className="py-2 border-r border-slate-100">
                                    {stat[tier.key]}
                                </td>
                            ))}
                        </tr>
                    ))}

                    {/* Section 2: Ratios */}
                    {GRADE_TIERS.map((tier, idx) => (
                        <tr key={`ratio-${tier.key}`} className="border-b border-slate-200 hover:bg-slate-50">
                            {idx === 0 && (
                                <td rowSpan={5} className="py-4 font-bold border-r border-slate-200 text-slate-600 bg-slate-50">
                                    占比
                                </td>
                            )}
                            <td className="py-2 border-r border-slate-200 text-slate-600 font-medium bg-slate-50">
                                {tier.label}
                            </td>
                            {matrix.map(stat => {
                                const ratio = stat.total > 0 ? (stat[tier.key] / stat.total * 100).toFixed(2) : '0.00';
                                return (
                                    <td key={stat.subject} className="py-2 border-r border-slate-100 text-slate-500 text-sm">
                                        {ratio}%
                                    </td>
                                );
                            })}
                        </tr>
                    ))}

                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
};