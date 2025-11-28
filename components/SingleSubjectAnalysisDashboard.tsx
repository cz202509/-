import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList, Cell 
} from 'recharts';
import { Student, Subject } from '../types';
import { getSingleSubjectAnalysis } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';
import { BookOpen } from 'lucide-react';

interface SingleSubjectAnalysisDashboardProps {
  students: Student[];
}

export const SingleSubjectAnalysisDashboard: React.FC<SingleSubjectAnalysisDashboardProps> = ({ students }) => {
  // Extract unique classes
  const classes = useMemo(() => Array.from(new Set(students.map(s => s.classId))).sort(), [students]);
  
  const [selectedClass, setSelectedClass] = useState(classes[0] || '');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.Chinese);

  const data = useMemo(() => getSingleSubjectAnalysis(students, selectedClass, selectedSubject), [students, selectedClass, selectedSubject]);

  if (!data) return <div className="p-8 text-center text-slate-500">暂无数据</div>;

  return (
    <div className="space-y-6">
      
      {/* Header Info */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
            <h2 className="text-2xl font-serif text-slate-800 tracking-wide flex items-center gap-3">
                <span className="p-2 bg-amber-100 rounded-lg text-amber-600">
                    <BookOpen className="w-6 h-6" />
                </span>
                学生单科目考试成绩分析表
            </h2>
            <p className="text-slate-400 text-sm mt-1 italic pl-14">Student single subject examination result analysis table</p>
        </div>
        <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="text-slate-500 text-sm font-bold">班级:</span>
                <select 
                    value={selectedClass} 
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer"
                >
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="text-slate-500 text-sm font-bold">科目:</span>
                <select 
                    value={selectedSubject} 
                    onChange={(e) => setSelectedSubject(e.target.value as Subject)}
                    className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer"
                >
                    {Object.values(Subject).map(sub => (
                        <option key={sub} value={sub}>{SUBJECT_LABELS[sub]}</option>
                    ))}
                </select>
            </div>
            <div className="bg-slate-100 px-3 py-1.5 rounded-lg text-slate-500 text-sm">
                教师: <span className="font-bold text-slate-700">赵宇程</span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Sidebar: Standard & Subject */}
        <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Subject Card */}
            <div className="bg-[#3e6b89] text-white rounded-xl p-6 flex flex-col items-center justify-center shadow-md min-h-[160px]">
                <div className="text-6xl font-bold mb-2">{SUBJECT_LABELS[selectedSubject][0]}</div>
                <div className="text-2xl font-medium tracking-widest">{SUBJECT_LABELS[selectedSubject]}</div>
            </div>

            {/* Grading Standards */}
            <div className="bg-[#3e6b89] text-white rounded-xl overflow-hidden shadow-md flex-1">
                <div className="p-3 text-center border-b border-white/20 font-bold bg-[#345a73]">
                    评级标准
                </div>
                <div className="p-4 space-y-2">
                    <div className="flex justify-between items-center bg-white/10 p-2 rounded">
                        <span className="font-bold">A</span>
                        <span>90 分以上</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/10 p-2 rounded">
                        <span className="font-bold">B</span>
                        <span>80 分以上</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/10 p-2 rounded">
                        <span className="font-bold">C</span>
                        <span>70 分以上</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/10 p-2 rounded">
                        <span className="font-bold">D</span>
                        <span>60 分以上</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/10 p-2 rounded text-red-200">
                        <span className="font-bold">不及格</span>
                        <span>60 分以下</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-9 flex flex-col gap-6">
            
            {/* Top Chart: Distribution */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                        layout="vertical" 
                        data={data.distribution} 
                        margin={{ top: 10, right: 40, left: 30, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="label" type="category" tick={{fill: '#64748b', fontSize: 13}} width={80} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="count" barSize={20} radius={[0, 4, 4, 0]}>
                            {
                                data.distribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))
                            }
                            <LabelList dataKey="count" position="right" formatter={(val: any) => `${val}人`} fill="#64748b" fontSize={12} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Bottom Split: Table & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[500px]">
                
                {/* Student List Table */}
                <div className="bg-white rounded-xl shadow-sm border border-[#3e6b89] overflow-hidden flex flex-col">
                    <table className="w-full text-center text-sm border-collapse">
                        <thead className="bg-[#3e6b89] text-white sticky top-0">
                            <tr>
                                <th className="py-3 px-2 border-r border-white/20">序号</th>
                                <th className="py-3 px-2 border-r border-white/20">学号</th>
                                <th className="py-3 px-2 border-r border-white/20">姓名</th>
                                <th className="py-3 px-2 border-r border-white/20">分数</th>
                                <th className="py-3 px-2 border-r border-white/20">排名</th>
                                <th className="py-3 px-2">评级</th>
                            </tr>
                        </thead>
                    </table>
                    <div className="overflow-y-auto custom-scrollbar flex-1">
                        <table className="w-full text-center text-sm border-collapse">
                            <tbody>
                                {data.studentList.map((s, i) => (
                                    <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                                        <td className="py-2 px-2 text-slate-500 w-[10%]">{i + 1}</td>
                                        <td className="py-2 px-2 text-slate-500 w-[20%]">{s.id}</td>
                                        <td className="py-2 px-2 text-slate-700 font-medium w-[20%]">{s.name}</td>
                                        <td className={`py-2 px-2 font-bold w-[15%] ${s.score < 60 ? 'text-red-500' : 'text-slate-800'}`}>
                                            {s.score}
                                        </td>
                                        <td className="py-2 px-2 text-slate-500 w-[15%]">{s.rank}</td>
                                        <td className={`py-2 px-2 font-bold w-[20%] ${s.grade === '不及格' ? 'text-red-500' : 'text-slate-600'}`}>
                                            {s.grade}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Summary Panel */}
                <div className="flex flex-col gap-6">
                    
                    {/* Performance Analysis Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-[#3e6b89] overflow-hidden">
                        <div className="bg-[#3e6b89] text-white py-2 px-4 font-bold text-center">
                            成绩分析
                        </div>
                        <div className="divide-y divide-slate-100">
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">参考人数</span>
                                <span className="text-slate-800 font-medium">{data.kpi.count}人</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">平均分</span>
                                <span className="text-slate-800 font-medium">{data.kpi.avg}</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">最高分</span>
                                <span className="text-slate-800 font-medium">{data.kpi.max}</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">最低分</span>
                                <span className="text-slate-800 font-medium">{data.kpi.min}</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">优秀人数 (80+)</span>
                                <span className="text-slate-800 font-medium">{data.kpi.excellentCount}</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">优秀率</span>
                                <span className="text-slate-800 font-medium">{data.kpi.excellentRate}%</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">及格人数</span>
                                <span className="text-slate-800 font-medium">{data.kpi.passCount}</span>
                            </div>
                            <div className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                <span className="text-slate-600">及格率</span>
                                <span className="text-slate-800 font-medium">{data.kpi.passRate}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Quality Statistics Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-[#3e6b89] overflow-hidden flex-1">
                        <div className="bg-[#3e6b89] text-white py-2 px-4 font-bold text-center">
                            质量统计
                        </div>
                        <div className="divide-y divide-slate-100 overflow-y-auto h-full max-h-[180px]">
                            {data.distribution.map((dist, i) => (
                                <div key={i} className="flex justify-between px-6 py-3 hover:bg-slate-50">
                                    <span className="text-slate-600">{dist.label}</span>
                                    <span className="text-slate-800 font-medium">{dist.count}人</span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>

            </div>

        </div>

      </div>
    </div>
  );
};
