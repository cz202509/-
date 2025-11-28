import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { Student, Subject } from '../types';
import { calculateSubjectStats, calculateGradeDistribution } from '../services/analysisService';
import { SUBJECT_LABELS, SUBJECT_COLORS } from '../constants';

interface AnalysisDashboardProps {
  students: Student[];
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ students }) => {
  
  const subjectStats = useMemo(() => calculateSubjectStats(students), [students]);
  const overallGradeDist = useMemo(() => calculateGradeDistribution(students), [students]);

  // Transform for Radar Chart (Average vs Max)
  const radarData = useMemo(() => {
    return subjectStats.map(stat => ({
      subject: SUBJECT_LABELS[stat.subject],
      Average: stat.avg,
      Max: stat.max,
      fullMark: 100
    }));
  }, [subjectStats]);

  // Transform for Bar Chart
  const barData = useMemo(() => {
    return subjectStats.map(stat => ({
      name: SUBJECT_LABELS[stat.subject],
      '平均分': stat.avg,
      '及格率': stat.passRate
    }));
  }, [subjectStats]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Subject Performance Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <span className="w-1 h-6 bg-blue-600 rounded mr-2"></span>
            学科平均分与及格率对比
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" unit="%" axisLine={false} tickLine={false}/>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="平均分" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar yAxisId="right" dataKey="及格率" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart: Class Competency */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <span className="w-1 h-6 bg-purple-600 rounded mr-2"></span>
            班级学科能力雷达图
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="平均分" dataKey="Average" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                <Radar name="最高分" dataKey="Max" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
                <Legend />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <span className="w-1 h-6 bg-orange-500 rounded mr-2"></span>
            总体成绩分布
          </h3>
          <div className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={overallGradeDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {overallGradeDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Min/Max Scatter/Range (Simulated with Bar for now) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <span className="w-1 h-6 bg-pink-500 rounded mr-2"></span>
            学科分差分析 (最高分 vs 最低分)
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats.map(s => ({ 
                  name: SUBJECT_LABELS[s.subject], 
                  min: s.min, 
                  diff: s.max - s.min 
                }))} 
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip formatter={(value: number, name: string) => {
                  if (name === 'diff') return [value, '分差'];
                  return [value, '最低分'];
                }} />
                <Bar dataKey="min" stackId="a" fill="transparent" />
                <Bar dataKey="diff" stackId="a" fill="#ec4899" radius={[4, 4, 4, 4]} name="分差区间" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};