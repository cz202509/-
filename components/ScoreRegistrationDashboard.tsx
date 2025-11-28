import React, { useState, useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis
} from 'recharts';
import { Student, Subject } from '../types';
import { getClassSubjectKPI, getScoreBuckets } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';
import { Trophy, Users, CheckCircle, Award } from 'lucide-react';

interface ScoreRegistrationDashboardProps {
  students: Student[];
}

export const ScoreRegistrationDashboard: React.FC<ScoreRegistrationDashboardProps> = ({ students }) => {
  // Extract unique classes
  const classes = useMemo(() => Array.from(new Set(students.map(s => s.classId))).sort(), [students]);
  
  const [selectedClass, setSelectedClass] = useState(classes[0] || '');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.Math);

  // Calculations
  const kpi = useMemo(() => getClassSubjectKPI(students, selectedClass, selectedSubject), [students, selectedClass, selectedSubject]);
  const buckets = useMemo(() => getScoreBuckets(students, selectedClass, selectedSubject), [students, selectedClass, selectedSubject]);

  // Sidebar Data
  const topStudents = useMemo(() => {
    const allInBucket = buckets.flatMap(b => b.items);
    return allInBucket.sort((a, b) => a.rank - b.rank).slice(0, 3);
  }, [buckets]);

  const pieData = useMemo(() => [
    { name: '及格', value: kpi?.passRate || 0, fill: '#10b981' }, // Green
    { name: '不及格', value: 100 - (kpi?.passRate || 0), fill: '#374151' } // Dark Gray
  ], [kpi]);

  const histData = useMemo(() => [
    { name: '90+', count: buckets[0].items.length + buckets[1].items.length },
    { name: '90-', count: (kpi?.studentCount || 0) - (buckets[0].items.length + buckets[1].items.length) }
  ], [buckets, kpi]);

  if (!kpi) return <div>No Data</div>;

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      
      {/* LEFT SIDEBAR - Green Theme */}
      <div className="w-full lg:w-72 flex flex-col gap-6 shrink-0">
        
        {/* Controls */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">选择班级</label>
                <select 
                    value={selectedClass} 
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:border-emerald-400"
                >
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">选择科目</label>
                <select 
                    value={selectedSubject} 
                    onChange={(e) => setSelectedSubject(e.target.value as Subject)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:border-emerald-400"
                >
                    {Object.values(Subject).map(sub => (
                        <option key={sub} value={sub}>{SUBJECT_LABELS[sub]}</option>
                    ))}
                </select>
            </div>
        </div>

        {/* Leaderboard Widget */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-emerald-400 p-3 text-white font-bold text-center flex items-center justify-center">
                <Trophy className="w-5 h-5 mr-2" />
                班级排行榜
            </div>
            <div className="p-4 space-y-3">
                {topStudents.map((s, i) => (
                    <div key={s.id} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <div className="flex items-center space-x-3">
                            <span className={`w-6 h-6 flex items-center justify-center text-xs font-bold text-white rounded shadow-sm ${i === 0 ? 'bg-yellow-400' : i === 1 ? 'bg-slate-400' : 'bg-orange-400'}`}>
                                {s.rank}
                            </span>
                            <span className="font-medium text-slate-700">{s.name}</span>
                        </div>
                        <span className="font-bold text-emerald-600">{s.score}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Pass Rate Pie */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="bg-emerald-400 text-white text-sm font-bold px-3 py-1 rounded inline-block mb-4">
                班级及格率
            </div>
            <div className="h-40 relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                            startAngle={90}
                            endAngle={-270}
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                    <span className="text-2xl font-bold text-slate-800">{kpi.passRate}%</span>
                </div>
            </div>
        </div>

        {/* Histogram Mini */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
             <div className="flex justify-between items-center mb-4">
                <span className="font-bold text-slate-600 text-sm">分数段分布</span>
                <span className="text-xs text-slate-400">90分界线</span>
             </div>
             <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={histData}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                    </BarChart>
                </ResponsiveContainer>
             </div>
        </div>

      </div>

      {/* RIGHT MAIN - Green Theme Grid */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        
        {/* Header Strip */}
        <div className="bg-emerald-400 p-6 text-white text-center">
            <h2 className="text-2xl font-bold tracking-wider mb-1">{SUBJECT_LABELS[selectedSubject]}成绩登记分析表</h2>
        </div>

        {/* Stats Row */}
        <div className="bg-white p-4 border-b border-slate-100">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
                <div>
                    <p className="text-xs text-slate-400 mb-1">{selectedClass}</p>
                    <p className="text-sm font-bold text-emerald-600">本学期期末考</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 mb-1">班级人数</p>
                    <p className="text-lg font-bold text-slate-700">{kpi.studentCount}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 mb-1">班级平均分</p>
                    <p className="text-lg font-bold text-emerald-500">{kpi.avg}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 mb-1">最高分</p>
                    <p className="text-lg font-bold text-slate-700">{kpi.max}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 mb-1">高分人数 (90+)</p>
                    <p className="text-lg font-bold text-emerald-500">{kpi.highScoreCount}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 mb-1">满分</p>
                    <p className="text-lg font-bold text-slate-700">{kpi.fullScore}</p>
                </div>
            </div>
        </div>

        {/* Buckets Grid */}
        <div className="flex-1 overflow-x-auto p-4 bg-slate-50/50">
            <div className="flex space-x-3 min-w-max h-full">
                {buckets.map((bucket, i) => (
                    <div key={i} className="w-40 flex flex-col rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm">
                        {/* Bucket Header */}
                        <div className={`${bucket.color} text-white font-bold text-center py-2 text-sm`}>
                            {bucket.label}
                        </div>
                        {/* Bucket List */}
                        <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
                            <table className="w-full text-xs text-left">
                                <tbody className="divide-y divide-slate-100">
                                    {bucket.items.map((item, idx) => (
                                        <tr key={item.id} className="group hover:bg-emerald-50 transition-colors">
                                            <td className="pl-3 py-2 text-slate-400 w-8 font-mono">{item.rank}</td>
                                            <td className="py-2 font-medium text-slate-700">{item.name}</td>
                                            <td className="pr-3 py-2 text-right font-bold text-slate-800">{item.score}</td>
                                        </tr>
                                    ))}
                                    {bucket.items.length === 0 && (
                                        <tr>
                                            <td colSpan={3} className="text-center py-8 text-slate-300">
                                                - 空 -
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Footer count */}
                        <div className="bg-slate-50 text-center py-1 text-[10px] text-slate-400 border-t border-slate-100">
                            {bucket.items.length} 人
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};