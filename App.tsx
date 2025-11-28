import React, { useState, useMemo } from 'react';
import { LayoutDashboard, Users, GraduationCap, School, TrendingUp, Award, AlertCircle, BarChart3, Upload, ListOrdered, ClipboardList, LineChart, Search, PieChart, BookOpen, Calculator, GitCompare, Flag } from 'lucide-react';
import * as XLSX from 'xlsx';
import { MOCK_STUDENTS, SUBJECT_LABELS } from './constants';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { StudentTable } from './components/StudentTable';
import { ClassComparisonDashboard } from './components/ClassComparisonDashboard';
import { ScoreRankingDashboard } from './components/ScoreRankingDashboard';
import { ScoreRegistrationDashboard } from './components/ScoreRegistrationDashboard';
import { ScoreAnalysisDashboard } from './components/ScoreAnalysisDashboard';
import { StudentQueryDashboard } from './components/StudentQueryDashboard';
import { ScoreDistributionDashboard } from './components/ScoreDistributionDashboard';
import { SingleSubjectAnalysisDashboard } from './components/SingleSubjectAnalysisDashboard';
import { ExamStatisticsDashboard } from './components/ExamStatisticsDashboard';
import { ComparisonAnalysisDashboard } from './components/ComparisonAnalysisDashboard';
import { StudentFinalAnalysisDashboard } from './components/StudentFinalAnalysisDashboard';
import { StatCard } from './components/StatCard';
import { getTotalScore } from './services/analysisService';
import { Subject } from './types';

type Tab = 'overview' | 'classes' | 'ranking' | 'registration' | 'analysis' | 'query' | 'distribution' | 'singlesubject' | 'statistics' | 'comparison' | 'final' | 'students';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [students, setStudents] = useState(MOCK_STUDENTS);
  
  // Calculate top level stats
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const allTotalScores = students.map(getTotalScore);
    const avgTotalScore = Math.round(allTotalScores.reduce((a, b) => a + b, 0) / totalStudents);
    const topScore = Math.max(...allTotalScores);
    
    // Assume pass if avg score per subject > 60. 6 subjects * 60 = 360
    const passCount = allTotalScores.filter(s => s >= 360).length;
    const passRate = Math.round((passCount / totalStudents) * 100);

    return {
      totalStudents,
      avgTotalScore,
      topScore,
      passRate
    };
  }, [students]);

  const processImportedData = (jsonData: any[]) => {
    // Helper to find value by possible keys (Chinese or English)
    const getValue = (row: any, keys: string[]) => {
      for (const key of keys) {
        if (row[key] !== undefined) return row[key];
      }
      return undefined;
    };

    const newStudents = jsonData.map((row: any) => {
      const id = String(getValue(row, ['学号', 'ID', 'id']) || '');
      const name = String(getValue(row, ['姓名', 'Name', 'name']) || '');
      // If class is missing, try to preserve existing structure or default
      const classId = String(getValue(row, ['班级', 'Class', 'class', 'classId']) || '导入班级');

      return {
        id,
        name,
        classId,
        scores: {
          [Subject.Chinese]: Number(getValue(row, ['语文', 'Chinese']) || 0),
          [Subject.Math]: Number(getValue(row, ['数学', 'Math']) || 0),
          [Subject.English]: Number(getValue(row, ['英语', 'English']) || 0),
          [Subject.Physics]: Number(getValue(row, ['物理', 'Physics']) || 0),
          [Subject.Chemistry]: Number(getValue(row, ['化学', 'Chemistry']) || 0),
          [Subject.Biology]: Number(getValue(row, ['生物', 'Biology']) || 0),
        }
      };
    }).filter(s => s.id && s.name); // Basic validation

    if (newStudents.length > 0) {
      setStudents(newStudents);
      alert(`成功导入 ${newStudents.length} 条学生数据`);
    } else {
      alert('未发现有效数据，请检查 Excel/CSV 表头是否包含：学号, 姓名, 班级, 语文, 数学, 英语, 物理, 化学, 生物');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileType = file.name.split('.').pop()?.toLowerCase();

    if (fileType === 'csv') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (!text) return;
        const workbook = XLSX.read(text, { type: 'string' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        processImportedData(jsonData);
      };
      reader.readAsText(file);
    } else if (['xlsx', 'xls'].includes(fileType || '')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        processImportedData(jsonData);
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert('不支持的文件格式。请上传 .xlsx, .xls 或 .csv 文件');
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 md:h-screen sticky top-0 flex flex-col z-20">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-100">
          <div className="bg-blue-600 p-2 rounded-lg">
            <School className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl text-slate-800 tracking-tight">学生成绩分析系统</span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'overview' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>成绩概览</span>
          </button>

          <button 
            onClick={() => setActiveTab('classes')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'classes' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>班级分析</span>
          </button>

          <button 
            onClick={() => setActiveTab('ranking')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'ranking' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <ListOrdered className="w-5 h-5" />
            <span>成绩排名</span>
          </button>

          <button 
            onClick={() => setActiveTab('registration')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'registration' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>成绩登记</span>
          </button>

          <button 
            onClick={() => setActiveTab('analysis')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'analysis' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LineChart className="w-5 h-5" />
            <span>成绩分析</span>
          </button>

          <button 
            onClick={() => setActiveTab('query')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'query' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Search className="w-5 h-5" />
            <span>学生查询</span>
          </button>

          <button 
            onClick={() => setActiveTab('distribution')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'distribution' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <PieChart className="w-5 h-5" />
            <span>成绩分布</span>
          </button>

          <button 
            onClick={() => setActiveTab('singlesubject')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'singlesubject' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <BookOpen className="w-5 h-5" />
            <span>单科分析</span>
          </button>

          <button 
            onClick={() => setActiveTab('statistics')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'statistics' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Calculator className="w-5 h-5" />
            <span>统计分析</span>
          </button>

          <button 
            onClick={() => setActiveTab('comparison')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'comparison' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <GitCompare className="w-5 h-5" />
            <span>分析对比</span>
          </button>

          <button 
            onClick={() => setActiveTab('final')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'final' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Flag className="w-5 h-5" />
            <span>期末分析</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('students')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'students' ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Users className="w-5 h-5" />
            <span>学生明细</span>
          </button>
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="mb-4">
             <label className="flex items-center justify-center w-full px-4 py-3 bg-blue-50 text-blue-700 border border-blue-100 rounded-lg text-sm font-medium hover:bg-blue-100 cursor-pointer transition-colors group">
                <Upload className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                <span>导入 Excel / CSV</span>
                <input type="file" accept=".csv, .xlsx, .xls" className="hidden" onChange={handleFileUpload} />
             </label>
             <p className="text-[10px] text-slate-400 mt-2 text-center">支持格式: .xlsx, .xls, .csv</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm/50 backdrop-blur-sm bg-white/80">
          <h2 className="text-xl font-bold text-slate-800">
            {activeTab === 'overview' && '成绩统计分析看板'}
            {activeTab === 'classes' && '班级成绩对比分析'}
            {activeTab === 'ranking' && '考试成绩及分析表'}
            {activeTab === 'registration' && '数学成绩登记分析表'}
            {activeTab === 'analysis' && '成绩分析表'}
            {activeTab === 'query' && '学生成绩查询表'}
            {activeTab === 'distribution' && '学生成绩分析统计表'}
            {activeTab === 'singlesubject' && '学生单科目考试成绩分析表'}
            {activeTab === 'statistics' && '学生考试成绩统计分析表'}
            {activeTab === 'comparison' && '学生考试成绩分析对比表'}
            {activeTab === 'final' && '学生期末成绩分析'}
            {activeTab === 'students' && '学生详细成绩单'}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex text-sm text-slate-500">
              <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">四年级组</span>
            </div>
            <img 
              src="https://picsum.photos/40/40" 
              alt="User" 
              className="w-10 h-10 rounded-full border-2 border-white shadow-sm cursor-pointer"
            />
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
          {/* Top Key Metrics Cards - Visible on both tabs for context */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="参考人数" 
              value={stats.totalStudents} 
              icon={Users} 
              colorClass="bg-blue-50 text-blue-600"
            />
            <StatCard 
              title="年级总平均分" 
              value={stats.avgTotalScore} 
              icon={TrendingUp} 
              colorClass="bg-emerald-50 text-emerald-600"
              subtext="总分满分 600"
            />
            <StatCard 
              title="综合及格率" 
              value={`${stats.passRate}%`} 
              icon={AlertCircle} 
              colorClass="bg-orange-50 text-orange-600"
            />
            <StatCard 
              title="最高总分" 
              value={stats.topScore} 
              icon={Award} 
              colorClass="bg-purple-50 text-purple-600"
              subtext="年级排名: 1"
            />
          </div>

          {/* Conditional Content */}
          <div className="transition-all duration-300 ease-in-out">
            {activeTab === 'overview' && <AnalysisDashboard students={students} />}
            {activeTab === 'classes' && <ClassComparisonDashboard students={students} />}
            {activeTab === 'ranking' && <ScoreRankingDashboard students={students} />}
            {activeTab === 'registration' && <ScoreRegistrationDashboard students={students} />}
            {activeTab === 'analysis' && <ScoreAnalysisDashboard students={students} />}
            {activeTab === 'query' && <StudentQueryDashboard students={students} />}
            {activeTab === 'distribution' && <ScoreDistributionDashboard students={students} />}
            {activeTab === 'singlesubject' && <SingleSubjectAnalysisDashboard students={students} />}
            {activeTab === 'statistics' && <ExamStatisticsDashboard students={students} />}
            {activeTab === 'comparison' && <ComparisonAnalysisDashboard students={students} />}
            {activeTab === 'final' && <StudentFinalAnalysisDashboard students={students} />}
            {activeTab === 'students' && <StudentTable students={students} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;