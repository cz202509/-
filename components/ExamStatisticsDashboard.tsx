import React, { useState, useMemo } from 'react';
import { Student, Subject } from '../types';
import { getMultiClassExamStats } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';
import { Calculator } from 'lucide-react';

interface ExamStatisticsDashboardProps {
  students: Student[];
}

export const ExamStatisticsDashboard: React.FC<ExamStatisticsDashboardProps> = ({ students }) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.Math);

  const { columns, maxRows } = useMemo(() => getMultiClassExamStats(students, selectedSubject), [students, selectedSubject]);

  // Helper to determine cell color based on score (Heatmap style)
  const getScoreColor = (score: number, avg: number) => {
    if (score >= 90) return 'text-red-500 font-bold'; // High score
    if (score < 60) return 'text-red-500 font-bold'; // Fail
    return 'text-slate-700';
  };

  // Helper for KPI background color
  const getKpiColor = (val: number, type: 'avg' | 'max' | 'min') => {
    if (type === 'avg') {
      if (val >= 85) return 'bg-red-400';
      if (val >= 80) return 'bg-amber-300'; // Yellowish
      return 'bg-emerald-400';
    }
    if (type === 'max') {
      if (val >= 98) return 'bg-red-400';
      return 'bg-emerald-400';
    }
    if (type === 'min') {
      if (val < 60) return 'bg-red-400';
      if (val < 75) return 'bg-emerald-400';
      return 'bg-amber-300';
    }
    return 'bg-slate-200';
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Calculator className="w-6 h-6 text-slate-600" />
          学生考试成绩统计分析表
        </h2>
        <div className="flex items-center gap-2">
          <label className="text-sm font-bold text-slate-600">选择科目:</label>
          <select 
            value={selectedSubject} 
            onChange={(e) => setSelectedSubject(e.target.value as Subject)}
            className="bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            {Object.values(Subject).map(sub => (
              <option key={sub} value={sub}>{SUBJECT_LABELS[sub]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Complex Table */}
      <div className="bg-white shadow-sm border border-slate-200 overflow-hidden rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-sm">
            <thead>
              {/* Row 1: Class Names */}
              <tr>
                {columns.map(col => (
                  <th key={col.classId} colSpan={2} className="border border-slate-300 bg-slate-50 py-3 font-bold text-slate-700 text-lg">
                    班级：{col.classId}
                  </th>
                ))}
              </tr>
              {/* Row 2: Average */}
              <tr>
                {columns.map(col => (
                  <React.Fragment key={`avg-${col.classId}`}>
                    <td className="border border-slate-300 bg-white py-2 font-medium">平均分:</td>
                    <td className={`border border-slate-300 py-2 font-bold text-slate-800 ${getKpiColor(col.avg, 'avg')}`}>
                      {col.avg.toFixed(2)}
                    </td>
                  </React.Fragment>
                ))}
              </tr>
              {/* Row 3: Max */}
              <tr>
                {columns.map(col => (
                  <React.Fragment key={`max-${col.classId}`}>
                    <td className="border border-slate-300 bg-white py-2 font-medium">最高分:</td>
                    <td className={`border border-slate-300 py-2 font-bold text-slate-800 ${getKpiColor(col.max, 'max')}`}>
                      {col.max}
                    </td>
                  </React.Fragment>
                ))}
              </tr>
              {/* Row 4: Min */}
              <tr>
                {columns.map(col => (
                  <React.Fragment key={`min-${col.classId}`}>
                    <td className="border border-slate-300 bg-white py-2 font-medium">最低分:</td>
                    <td className={`border border-slate-300 py-2 font-bold text-slate-800 ${getKpiColor(col.min, 'min')}`}>
                      {col.min}
                    </td>
                  </React.Fragment>
                ))}
              </tr>
              {/* Row 5: Headers for Student List */}
              <tr className="bg-[#1f1f1f] text-white">
                {columns.map(col => (
                  <React.Fragment key={`header-${col.classId}`}>
                    <th className="border border-slate-500 py-2 font-medium">学生</th>
                    <th className="border border-slate-500 py-2 font-medium">{SUBJECT_LABELS[selectedSubject]}分数</th>
                  </React.Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: maxRows }).map((_, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-slate-50">
                  {columns.map(col => {
                    const student = col.students[rowIndex];
                    return (
                      <React.Fragment key={`${col.classId}-${rowIndex}`}>
                        <td className="border border-slate-200 py-2 text-slate-600 bg-white">
                          {student?.name || ''}
                        </td>
                        <td className={`border border-slate-200 py-2 bg-white ${student ? getScoreColor(student.score, col.avg) : ''}`}>
                          {student?.score ?? ''}
                        </td>
                      </React.Fragment>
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