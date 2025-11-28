import React, { useState, useMemo } from 'react';
import { Student, Subject } from '../types';
import { getTotalScore } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Download } from 'lucide-react';

interface StudentTableProps {
  students: Student[];
}

type SortConfig = {
  key: keyof Student | Subject | 'total';
  direction: 'asc' | 'desc';
};

export const StudentTable: React.FC<StudentTableProps> = ({ students }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'total', direction: 'desc' });

  const sortedAndFilteredStudents = useMemo(() => {
    let result = [...students];

    if (searchTerm) {
      result = result.filter(
        s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
             s.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    result.sort((a, b) => {
      let aValue: number | string = '';
      let bValue: number | string = '';

      if (sortConfig.key === 'total') {
        aValue = getTotalScore(a);
        bValue = getTotalScore(b);
      } else if (Object.values(Subject).includes(sortConfig.key as Subject)) {
        aValue = a.scores[sortConfig.key as Subject];
        bValue = b.scores[sortConfig.key as Subject];
      } else {
        // @ts-ignore
        aValue = a[sortConfig.key];
        // @ts-ignore
        bValue = b[sortConfig.key];
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [students, searchTerm, sortConfig]);

  const handleSort = (key: SortConfig['key']) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleExport = () => {
    // Create CSV content with Chinese headers
    const headers = ['学号', '姓名', '班级', ...Object.values(Subject).map(s => SUBJECT_LABELS[s]), '总分'];
    const csvContent = [
        headers.join(','),
        ...sortedAndFilteredStudents.map(s => {
            const scores = Object.values(Subject).map(sub => s.scores[sub]).join(',');
            return `${s.id},${s.name},${s.classId},${scores},${getTotalScore(s)}`;
        })
    ].join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', '学生成绩单.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };

  const SortIcon = ({ columnKey }: { columnKey: SortConfig['key'] }) => {
    if (sortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 text-slate-300 ml-1" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-3 h-3 text-blue-500 ml-1" /> 
      : <ArrowDown className="w-3 h-3 text-blue-500 ml-1" />;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 font-semibold';
    if (score < 60) return 'text-red-500 font-semibold';
    return 'text-slate-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-200px)]">
      
      {/* Table Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="font-bold text-slate-800">详细成绩单</h3>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="搜索姓名或学号..."
              className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            导出数据
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 sticky top-0 z-10 text-slate-600 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('id')}>
                <div className="flex items-center">学号 <SortIcon columnKey="id" /></div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center">姓名 <SortIcon columnKey="name" /></div>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('classId')}>
                <div className="flex items-center">班级 <SortIcon columnKey="classId" /></div>
              </th>
              {Object.values(Subject).map(subject => (
                <th key={subject} className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort(subject)}>
                  <div className="flex items-center">{SUBJECT_LABELS[subject]} <SortIcon columnKey={subject} /></div>
                </th>
              ))}
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors bg-slate-100" onClick={() => handleSort('total')}>
                <div className="flex items-center text-blue-700">总分 <SortIcon columnKey="total" /></div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedAndFilteredStudents.map((student) => (
              <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-mono text-slate-500">{student.id}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{student.name}</td>
                <td className="px-6 py-4 text-slate-600">{student.classId}</td>
                {Object.values(Subject).map(subject => (
                  <td key={subject} className={`px-6 py-4 ${getScoreColor(student.scores[subject])}`}>
                    {student.scores[subject]}
                  </td>
                ))}
                <td className="px-6 py-4 font-bold text-blue-600 bg-slate-50/50">
                  {getTotalScore(student)}
                </td>
              </tr>
            ))}
            {sortedAndFilteredStudents.length === 0 && (
              <tr>
                <td colSpan={10} className="px-6 py-12 text-center text-slate-400">
                  没有找到匹配的学生数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between">
        <span>显示 {sortedAndFilteredStudents.length} 条记录</span>
        <span>EduAnalytics Pro System v1.0</span>
      </div>
    </div>
  );
};