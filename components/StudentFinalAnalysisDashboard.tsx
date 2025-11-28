
import React, { useMemo, useState } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar 
} from 'recharts';
import { Student, Subject } from '../types';
import { getStudentFinalAnalysis } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';
import { Trophy, Medal, ChevronDown, ChevronUp, Filter } from 'lucide-react';

interface StudentFinalAnalysisDashboardProps {
  students: Student[];
}

export const StudentFinalAnalysisDashboard: React.FC<StudentFinalAnalysisDashboardProps> = ({ students }) => {
  const [showAll, setShowAll] = useState(false);
  const [selectedClass, setSelectedClass] = useState<string>('all');

  // Extract unique classes
  const classes = useMemo(() => Array.from(new Set(students.map(s => s.classId))).sort(), [students]);

  // Filter students based on selection
  const filteredStudents = useMemo(() => {
    if (selectedClass === 'all') return students;
    return students.filter(s => s.classId === selectedClass);
  }, [students, selectedClass]);

  const data = useMemo(() => getStudentFinalAnalysis(filteredStudents), [filteredStudents]);

  const { top3, distribution, subjectStats, allStudents } = data;

  const displayedStudents = useMemo(() => {
    return showAll ? allStudents : allStudents.slice(0, 20);
  }, [allStudents, showAll]);

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner - Teal Theme */}
      <div className="bg-gradient-to-r from-teal-500 to-teal-400 rounded-xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-col gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-wide mb-1">学生期末成绩分析</h2>
                    <p className="opacity-90 text-teal-50 font-light">Student Final Score Analysis</p>
                </div>
                
                {/* Class Filter Dropdown */}
                <div className="flex items-center bg-white/20 backdrop-blur-md rounded-lg p-1 w-fit border border-white/30">
                    <Filter className="w-4 h-4 ml-2 mr-2 text-white" />
                    <select 
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="bg-transparent text-white font-bold outline-none py-1 pr-4 cursor-pointer text-sm"
                    >
                        <option value="all" className="text-slate-800">全年级数据</option>
                        {classes.map(c => (
                            <option key={c} value={c} className="text-slate-800">{c}</option>
                        ))}
                    </select>
                </div>
            </div>
            
            {/* Top 3 Podium Display */}
            <div className="flex items-end gap-4">
                {/* 2nd Place */}
                {top3[1] && (
                    <div className="flex flex-col items-center">
                        <div className="text-xs font-bold text-teal-100 mb-1">{top3[1].name}</div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-t-lg w-20 p-2 text-center border-t-4 border-slate-300">
                            <div className="flex items-center justify-center gap-1 mb-1">
                                <Medal className="w-4 h-4 text-slate-300" />
                                <span className="font-bold text-xl">2</span>
                            </div>
                            <div className="text-sm font-bold">{top3[1].totalScore}分</div>
                        </div>
                    </div>
                )}
                
                {/* 1st Place */}
                {top3[0] && (
                    <div className="flex flex-col items-center">
                        <div className="text-sm font-bold text-white mb-1 flex items-center gap-1">
                            <Trophy className="w-4 h-4 text-yellow-300" />
                            {top3[0].name}
                        </div>
                        <div className="bg-white/30 backdrop-blur-md rounded-t-lg w-24 p-3 text-center border-t-4 border-yellow-300 shadow-lg h-24 flex flex-col justify-end">
                            <div className="flex items-center justify-center gap-1 mb-1">
                                <span className="font-bold text-3xl text-yellow-100">1</span>
                            </div>
                            <div className="text-lg font-bold">{top3[0].totalScore}分</div>
                        </div>
                    </div>
                )}

                {/* 3rd Place */}
                {top3[2] && (
                    <div className="flex flex-col items-center">
                        <div className="text-xs font-bold text-teal-100 mb-1">{top3[2].name}</div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-t-lg w-20 p-2 text-center border-t-4 border-orange-300">
                            <div className="flex items-center justify-center gap-1 mb-1">
                                <Medal className="w-4 h-4 text-orange-300" />
                                <span className="font-bold text-xl">3</span>
                            </div>
                            <div className="text-sm font-bold">{top3[2].totalScore}分</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
        
        {/* Decorative Circle */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
      </div>

      {/* 2. Analysis Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pie Chart: Total Score Grade Distribution */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-slate-700 font-bold mb-4 text-center">总分评级占比图</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={distribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={2}
                            dataKey="value"
                        >
                            {distribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{fontSize: '12px'}} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Bar Chart: Subject Averages */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-slate-700 font-bold mb-4 text-center">各科平均分</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectStats} margin={{top: 10, right: 10, left: 0, bottom: 0}}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="subject" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="avg" fill="#5eead4" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Line Chart: Subject Pass Rates */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-slate-700 font-bold mb-4 text-center">各科及格率</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={subjectStats} margin={{top: 10, right: 10, left: 0, bottom: 0}}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="subject" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} hide />
                        <Tooltip />
                        <Line type="monotone" dataKey="passRate" stroke="#f97316" strokeWidth={3} dot={{fill: '#fff', stroke: '#f97316', strokeWidth: 2, r: 4}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

      </div>

      {/* 3. Detailed Ranking Table */}
      <div className="bg-white rounded-xl shadow-sm border border-teal-500 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-center text-sm">
                <thead className="bg-teal-500 text-white">
                    <tr>
                        <th className="py-3 px-4 font-medium">排名</th>
                        <th className="py-3 px-4 font-medium">姓名</th>
                        <th className="py-3 px-4 font-medium">学号</th>
                        {selectedClass === 'all' && <th className="py-3 px-4 font-medium">班级</th>}
                        {Object.values(Subject).map(sub => (
                            <th key={sub} className="py-3 px-4 font-medium">{SUBJECT_LABELS[sub]}</th>
                        ))}
                        <th className="py-3 px-4 font-medium bg-teal-600">总分</th>
                        <th className="py-3 px-4 font-medium bg-teal-600">评级</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                    {displayedStudents.map((student, index) => { 
                        let grade = 'E';
                        if (student.totalScore >= 540) grade = 'A';
                        else if (student.totalScore >= 480) grade = 'B';
                        else if (student.totalScore >= 360) grade = 'C';
                        else if (student.totalScore >= 300) grade = 'D';

                        return (
                            <tr key={student.id} className="hover:bg-teal-50/50">
                                <td className="py-3 font-bold text-slate-500">{student.rank}</td>
                                <td className="py-3 font-medium text-slate-800">{student.name}</td>
                                <td className="py-3 text-slate-500">{student.id}</td>
                                {selectedClass === 'all' && <td className="py-3 text-slate-500">{student.classId}</td>}
                                {Object.values(Subject).map(sub => (
                                    <td key={sub} className="py-3 text-slate-600">{student.scores[sub]}</td>
                                ))}
                                <td className="py-3 font-bold text-teal-700 bg-teal-50/30">{student.totalScore}</td>
                                <td className={`py-3 font-bold ${grade === 'A' ? 'text-teal-600' : 'text-slate-500'}`}>{grade}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
        <button 
            onClick={() => setShowAll(!showAll)}
            className="w-full p-4 bg-teal-50 hover:bg-teal-100 text-center text-sm text-teal-700 font-medium transition-colors border-t border-teal-100 flex items-center justify-center gap-2"
        >
            {showAll ? (
                <>
                    <ChevronUp className="w-4 h-4" />
                    收起数据 (仅显示前20名)
                </>
            ) : (
                <>
                    <ChevronDown className="w-4 h-4" />
                    加载所有数据 (共 {allStudents.length} 名学生)
                </>
            )}
        </button>
      </div>

    </div>
  );
};
