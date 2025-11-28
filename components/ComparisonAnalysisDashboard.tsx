import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Student, Subject } from '../types';
import { getStudentExamScores, TrendRow } from '../services/analysisService';
import { SUBJECT_LABELS } from '../constants';
import { Check, User, Users, FileSpreadsheet, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ComparisonAnalysisDashboardProps {
  students: Student[];
}

export const ComparisonAnalysisDashboard: React.FC<ComparisonAnalysisDashboardProps> = ({ students }) => {
  const [selectedExam, setSelectedExam] = useState<number | 'final'>('final'); // 0-4 or 'final'
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>(Object.values(Subject));
  
  // Store imported trend data: studentId -> TrendRow[]
  const [importedTrends, setImportedTrends] = useState<Record<string, TrendRow[]> | undefined>(undefined);

  // Limit student selection for demo to first 15 for usability, grouped by class
  const studentOptions = useMemo(() => {
    return students.slice(0, 16);
  }, [students]);

  // Pre-select first 3 students
  useMemo(() => {
    if (selectedStudentIds.length === 0 && students.length > 0) {
      setSelectedStudentIds(students.slice(0, 3).map(s => s.id));
    }
  }, [students]);

  const chartData = useMemo(() => {
    // Pass importedTrends to service. If undefined, service uses mocks.
    return getStudentExamScores(students, selectedStudentIds, selectedExam, selectedSubjects, importedTrends);
  }, [students, selectedStudentIds, selectedExam, selectedSubjects, importedTrends]);

  const toggleStudent = (id: string) => {
    setSelectedStudentIds(prev => {
      if (prev.includes(id)) return prev.filter(sid => sid !== id);
      if (prev.length >= 5) return prev; // Limit to 5 for clarity
      return [...prev, id];
    });
  };

  const toggleSubject = (sub: Subject) => {
    setSelectedSubjects(prev => {
      if (prev.includes(sub)) return prev.filter(s => s !== sub);
      return [...prev, sub];
    });
  };

  const handleDownloadTemplate = () => {
    const headers = ['学号', '姓名', '科目', '上学期期末', '第一次测试', '第二次测试', '期中考试', '第四次测试', '第五次测试', '期末考试'];
    const sampleData = [
      ['20241001', '示例学生', '语文', 85, 80, 82, 88, 86, 85, 90],
      ['20241001', '示例学生', '数学', 70, 75, 72, 80, 78, 82, 85],
    ];
    
    const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "成绩对比导入模板");
    XLSX.writeFile(wb, "成绩对比数据模板.xlsx");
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

      const newTrendMap: Record<string, TrendRow[]> = {};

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

        // Status logic matches ScoreAnalysisDashboard
        let status: '进步' | '退步' | '保持' = '保持';
        if (final > prevTerm + 3) status = '进步';
        else if (final < prevTerm - 3) status = '退步';

        newTrendMap[id].push({
          subject,
          prevTerm,
          tests: [t1, t2, t3, t4, t5],
          final,
          status,
          progress: final - prevTerm
        });
      });

      setImportedTrends(prev => ({ ...prev, ...newTrendMap }));
      alert(`成功导入 ${Object.keys(newTrendMap).length} 名学生的对比数据`);
    };
    reader.readAsBinaryString(file);
  };

  const studentColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-6">
      
      {/* 1. Notebook Style Header / Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-blue-200 overflow-hidden relative">
        {/* Notebook Spiral Decoration */}
        <div className="absolute top-0 left-0 right-0 h-4 flex justify-around -mt-2 z-10 px-4">
            {Array.from({length: 30}).map((_, i) => (
                <div key={i} className="w-2 h-6 bg-slate-300 rounded-full shadow-inner border border-slate-400"></div>
            ))}
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-blue-500 pt-8 pb-6 px-6 text-center text-white relative">
            <h2 className="text-2xl font-bold tracking-wider mb-2">学生考试成绩分析对比表</h2>
            <div className="w-16 h-1 bg-white/30 mx-auto rounded-full"></div>
            
            {/* Import/Export Buttons Positioned Absolute in Header */}
            <div className="absolute top-6 right-6 flex gap-3">
                <button 
                    onClick={handleDownloadTemplate}
                    className="flex items-center px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white border border-white/40 rounded text-sm font-medium transition-colors backdrop-blur-sm"
                >
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    下载模板
                </button>
                <label className="flex items-center px-3 py-1.5 bg-white text-blue-600 rounded text-sm font-medium hover:bg-blue-50 cursor-pointer transition-colors shadow-sm">
                    <Upload className="w-4 h-4 mr-2" />
                    导入数据
                    <input type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleImport} />
                </label>
            </div>
        </div>

        <div className="p-6 space-y-6 bg-slate-50/50">
            
            {/* Exam Selector */}
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center border-b border-dashed border-slate-300 pb-4">
                <div className="bg-[#667eea] text-white px-4 py-1.5 rounded shadow-sm text-sm font-bold min-w-[100px] text-center">
                    考试类别
                </div>
                <div className="flex flex-wrap gap-4">
                    {[
                        { label: '第1次考试', val: 0 },
                        { label: '第2次考试', val: 1 },
                        { label: '第3次考试', val: 2 },
                        { label: '第4次考试', val: 3 },
                        { label: '期末考试', val: 'final' }
                    ].map((exam) => (
                        <label key={exam.label} className="flex items-center gap-2 cursor-pointer group">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${selectedExam === exam.val ? 'border-blue-600' : 'border-slate-300 group-hover:border-blue-400'}`}>
                                {selectedExam === exam.val && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                            </div>
                            <span className={`font-medium ${selectedExam === exam.val ? 'text-blue-700' : 'text-slate-600'}`}>{exam.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Student Selector */}
            <div className="flex flex-col md:flex-row gap-4 items-start border-b border-dashed border-slate-300 pb-4">
                <div className="bg-[#667eea] text-white px-4 py-1.5 rounded shadow-sm text-sm font-bold min-w-[100px] text-center">
                    人员选择
                </div>
                <div className="flex-1 flex flex-wrap gap-3">
                    {studentOptions.map(s => (
                        <button
                            key={s.id}
                            onClick={() => toggleStudent(s.id)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded border text-sm transition-all
                                ${selectedStudentIds.includes(s.id) 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                                    : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400 hover:text-blue-500'
                                }`}
                        >
                            {selectedStudentIds.includes(s.id) ? <Check className="w-3 h-3" /> : <User className="w-3 h-3" />}
                            {s.name}
                        </button>
                    ))}
                    <div className="text-xs text-slate-400 flex items-center ml-2">
                        (最多选择5人对比)
                    </div>
                </div>
            </div>

            {/* Subject Selector */}
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="bg-[#667eea] text-white px-4 py-1.5 rounded shadow-sm text-sm font-bold min-w-[100px] text-center">
                    科目选择
                </div>
                <div className="flex flex-wrap gap-3">
                    {Object.values(Subject).map(sub => (
                        <button
                            key={sub}
                            onClick={() => toggleSubject(sub)}
                            className={`px-3 py-1.5 rounded text-sm font-bold transition-all border
                                ${selectedSubjects.includes(sub) 
                                    ? 'bg-[#4c51bf] text-white border-[#4c51bf]' 
                                    : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
                                }`}
                        >
                            {SUBJECT_LABELS[sub]}
                        </button>
                    ))}
                </div>
            </div>

        </div>
      </div>

      {/* 2. Charts */}
      
      {/* Chart 1: Subject Score Comparison */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-xl font-serif text-slate-700 text-center mb-6">各科目成绩对比</h3>
        <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="subject" tick={{fill: '#64748b'}} axisLine={{stroke: '#cbd5e1'}} tickLine={false} />
                    <YAxis domain={[0, 120]} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                    <Legend verticalAlign="top" height={36} />
                    
                    {/* Class Average Line */}
                    <Line 
                        type="monotone" 
                        dataKey="平均分" 
                        stroke="#94a3b8" 
                        strokeDasharray="5 5" 
                        strokeWidth={2} 
                        dot={{r: 4, fill: '#fff', stroke: '#94a3b8', strokeWidth: 2}} 
                    />

                    {/* Selected Students Lines */}
                    {selectedStudentIds.map((id, index) => {
                        const student = students.find(s => s.id === id);
                        return (
                            <Line 
                                key={id}
                                type="monotone" 
                                dataKey={student?.name} 
                                stroke={studentColors[index % studentColors.length]} 
                                strokeWidth={3} 
                                dot={{r: 6, fill: '#fff', stroke: studentColors[index % studentColors.length], strokeWidth: 3}} 
                                activeDot={{r: 8}}
                            />
                        );
                    })}
                </LineChart>
            </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
