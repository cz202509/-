import React, { useState, useMemo } from 'react';
import { Student } from '../types';
import { generateTrendData, TrendRow } from '../services/analysisService';
import { Search, ArrowUp, ArrowDown, Download, Upload, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ScoreAnalysisDashboardProps {
  students: Student[];
}

// Define the structure for the imported trend map
type TrendDataMap = Record<string, TrendRow[]>;

export const ScoreAnalysisDashboard: React.FC<ScoreAnalysisDashboardProps> = ({ students }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student>(students[0]);
  const [importedTrends, setImportedTrends] = useState<TrendDataMap>({});

  // Use imported data if available for the student, otherwise fall back to mock generation
  const trendData = useMemo(() => {
    if (importedTrends[selectedStudent.id]) {
      return importedTrends[selectedStudent.id];
    }
    return generateTrendData(selectedStudent);
  }, [selectedStudent, importedTrends]);

  // Filter students for search dropdown
  const filteredStudents = useMemo(() => {
    if (!searchTerm) return [];
    return students.filter(s => s.name.includes(searchTerm) || s.id.includes(searchTerm)).slice(0, 10);
  }, [students, searchTerm]);

  const TrendIcon = ({ current, prev }: { current: number, prev: number }) => {
    if (current > prev) return <ArrowUp className="w-3 h-3 text-emerald-500 inline mr-1" />;
    if (current < prev) return <ArrowDown className="w-3 h-3 text-red-500 inline mr-1" />;
    return <ArrowUp className="w-3 h-3 text-yellow-500 rotate-90 inline mr-1" />; // Right arrow/dash for neutral
  };

  const getStatusColor = (status: string) => {
    if (status === '进步') return 'text-emerald-600';
    if (status === '退步') return 'text-red-500';
    return 'text-slate-500';
  };

  const handleDownloadTemplate = () => {
    const headers = ['学号', '姓名', '科目', '上学期期末', '第一次测试', '第二次测试', '期中考试', '第四次测试', '第五次测试', '期末考试'];
    const sampleData = [
      ['20241001', '示例学生', '语文', 85, 80, 82, 88, 86, 85, 90],
      ['20241001', '示例学生', '数学', 70, 75, 72, 80, 78, 82, 85],
    ];
    
    const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "成绩趋势模板");
    XLSX.writeFile(wb, "成绩分析导入模板.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);

      const newTrendMap: TrendDataMap = {};

      data.forEach((row: any) => {
        const id = String(row['学号'] || row['ID'] || '');
        const subject = String(row['科目'] || row['Subject'] || '');
        
        if (!id || !subject) return;

        if (!newTrendMap[id]) {
          newTrendMap[id] = [];
        }

        const prevTerm = Number(row['上学期期末'] || 0);
        const t1 = Number(row['第一次测试'] || 0);
        const t2 = Number(row['第二次测试'] || 0);
        const t3 = Number(row['期中考试'] || 0);
        const t4 = Number(row['第四次测试'] || 0);
        const t5 = Number(row['第五次测试'] || 0);
        const final = Number(row['期末考试'] || 0);

        let status: '进步' | '退步' | '保持' = '保持';
        if (final > prevTerm + 3) status = '进步';
        else if (final < prevTerm - 3) status = '退步';

        newTrendMap[id].push({
          subject,
          prevTerm,
          tests: [t1, t2, t3, t4, t5],
          final,
          status
        });
      });

      // Calculate totals for each imported student
      Object.keys(newTrendMap).forEach(id => {
        const subjects = newTrendMap[id];
        const totalRow: TrendRow = {
            subject: '总分',
            prevTerm: subjects.reduce((sum, r) => sum + r.prevTerm, 0),
            tests: [0, 1, 2, 3, 4].map(i => subjects.reduce((sum, r) => sum + r.tests[i], 0)),
            final: subjects.reduce((sum, r) => sum + r.final, 0),
            status: '保持'
        };
        if (totalRow.final > totalRow.prevTerm + 10) totalRow.status = '进步';
        else if (totalRow.final < totalRow.prevTerm - 10) totalRow.status = '退步';
        
        newTrendMap[id].push(totalRow);
      });

      setImportedTrends(prev => ({ ...prev, ...newTrendMap }));
      alert(`成功导入 ${Object.keys(newTrendMap).length} 名学生的历史趋势数据`);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      {/* Header Section with Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-wide">成绩分析表</h2>
          <p className="text-slate-500 text-sm mt-1">学生个人学期成绩进退步分析</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={handleDownloadTemplate}
            className="flex items-center px-4 py-2 bg-white text-teal-600 border border-teal-200 rounded-lg text-sm font-medium hover:bg-teal-50 transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            下载模板
          </button>
          <label className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 cursor-pointer transition-colors shadow-sm">
            <Upload className="w-4 h-4 mr-2" />
            导入历史数据
            <input type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleImport} />
          </label>
        </div>
      </div>

      {/* Student Selector */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
            <div className="relative w-64">
                <input
                    type="text"
                    placeholder="搜索姓名或学号..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                
                {searchTerm && filteredStudents.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                        {filteredStudents.map(s => (
                            <div 
                                key={s.id}
                                className="px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm"
                                onClick={() => {
                                    setSelectedStudent(s);
                                    setSearchTerm('');
                                }}
                            >
                                <span className="font-bold text-slate-700">{s.name}</span>
                                <span className="text-slate-400 ml-2 text-xs">{s.id}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">当前分析:</span>
                <span className="px-3 py-1 bg-teal-50 text-teal-700 font-bold rounded-md border border-teal-100">
                    {selectedStudent.name}
                </span>
                <span className="px-3 py-1 bg-slate-50 text-slate-600 text-sm rounded-md border border-slate-200">
                    {selectedStudent.classId}
                </span>
                {importedTrends[selectedStudent.id] && (
                   <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-200">
                     已导入历史数据
                   </span>
                )}
            </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl shadow-sm border border-teal-600 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse">
                <thead>
                    <tr className="bg-[#2c7a94] text-white">
                        <th rowSpan={2} className="py-3 px-4 border-r border-teal-500/30">科目</th>
                        <th rowSpan={2} className="py-3 px-4 border-r border-teal-500/30 bg-[#358ba8]">上学期期末</th>
                        <th colSpan={6} className="py-2 px-4 border-b border-teal-500/30 bg-[#2c7a94]">新学期</th>
                        <th rowSpan={2} className="py-3 px-4 bg-[#358ba8]">本期总结</th>
                    </tr>
                    <tr className="bg-[#2c7a94] text-white text-sm">
                        <th className="py-2 px-2 border-r border-teal-500/30 font-normal">第一次测试</th>
                        <th className="py-2 px-2 border-r border-teal-500/30 font-normal">第二次测试</th>
                        <th className="py-2 px-2 border-r border-teal-500/30 font-normal">期中考试</th>
                        <th className="py-2 px-2 border-r border-teal-500/30 font-normal">第四次测试</th>
                        <th className="py-2 px-2 border-r border-teal-500/30 font-normal">第五次测试</th>
                        <th className="py-2 px-2 border-r border-teal-500/30 font-normal font-bold">期末考试</th>
                    </tr>
                </thead>
                <tbody className="text-slate-700">
                    {trendData.map((row, index) => {
                        const isTotal = row.subject === '总分';
                        return (
                            <tr key={row.subject} className={`border-b border-slate-200 ${isTotal ? 'bg-teal-50 font-bold' : 'hover:bg-slate-50 transition-colors'}`}>
                                <td className="py-4 border-r border-slate-200">{row.subject}</td>
                                <td className="py-4 border-r border-slate-200 text-lg">{row.prevTerm}</td>
                                
                                {/* Test Columns with Arrows */}
                                <td className="py-4 border-r border-slate-200">
                                    <div className="flex items-center justify-center">
                                        <TrendIcon current={row.tests[0]} prev={row.prevTerm} />
                                        {row.tests[0]}
                                    </div>
                                </td>
                                <td className="py-4 border-r border-slate-200">
                                    <div className="flex items-center justify-center">
                                        <TrendIcon current={row.tests[1]} prev={row.tests[0]} />
                                        {row.tests[1]}
                                    </div>
                                </td>
                                <td className="py-4 border-r border-slate-200 bg-orange-50/30">
                                    <div className="flex items-center justify-center">
                                        <TrendIcon current={row.tests[2]} prev={row.tests[1]} />
                                        {row.tests[2]}
                                    </div>
                                </td>
                                <td className="py-4 border-r border-slate-200">
                                    <div className="flex items-center justify-center">
                                        <TrendIcon current={row.tests[3]} prev={row.tests[2]} />
                                        {row.tests[3]}
                                    </div>
                                </td>
                                <td className="py-4 border-r border-slate-200">
                                    <div className="flex items-center justify-center">
                                        <TrendIcon current={row.tests[4]} prev={row.tests[3]} />
                                        {row.tests[4]}
                                    </div>
                                </td>
                                <td className="py-4 border-r border-slate-200 font-bold text-lg bg-teal-50/50">
                                    <div className="flex items-center justify-center">
                                        <TrendIcon current={row.final} prev={row.tests[4]} />
                                        {row.final}
                                    </div>
                                </td>

                                <td className={`py-4 font-bold ${getStatusColor(row.status)}`}>
                                    {row.status}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};
