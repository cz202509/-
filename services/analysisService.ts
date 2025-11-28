import { Student, Subject, ClassStats, GradeLevel } from '../types';
import { SUBJECT_LABELS } from '../constants';

export interface ClassComparisonStats {
  classId: string;
  studentCount: number;
  maxScore: number;
  avgScore: number;
  passCount: number;
  passRate: number;
  excellentCount: number;
  excellentRate: number;
}

export interface StudentRanked extends Student {
  totalScore: number;
  rank: number;
  subjectRanks: Record<Subject, number>;
}

export interface TrendRow {
  subject: string;
  prevTerm: number;
  tests: number[];
  final: number;
  status: '进步' | '退步' | '保持';
  progress?: number;
}

export interface ScoreBucket {
  label: string;
  min: number;
  max: number | null;
  color: string;
  items: { id: string; name: string; score: number; rank: number }[];
}

export interface DistributionStats {
  subject: Subject;
  excellent: number; // 90-100
  good: number;      // 80-89
  medium: number;    // 70-79
  pass: number;      // 60-69
  fail: number;      // <60
  total: number;
}

export interface SingleSubjectStats {
  studentList: {
    id: string;
    name: string;
    score: number;
    rank: number;
    grade: string;
  }[];
  kpi: {
    count: number;
    avg: number;
    max: number;
    min: number;
    excellentCount: number;
    excellentRate: number;
    passCount: number;
    passRate: number;
  };
  distribution: {
    label: string;
    count: number;
    color: string;
  }[];
}

export interface ClassExamStatColumn {
  classId: string;
  avg: number;
  max: number;
  min: number;
  students: { name: string; score: number }[];
}

export interface FinalAnalysisStats {
  top3: StudentRanked[];
  distribution: { name: string; value: number; fill: string }[];
  subjectStats: { subject: string; avg: number; passRate: number }[];
  allStudents: StudentRanked[];
}

export const calculateSubjectStats = (students: Student[]): ClassStats[] => {
  return Object.values(Subject).map(subject => {
    const scores = students.map(s => s.scores[subject]);
    if (scores.length === 0) {
      return { subject, avg: 0, max: 0, min: 0, passRate: 0 };
    }

    const sum = scores.reduce((a, b) => a + b, 0);
    const passed = scores.filter(s => s >= 60).length;

    return {
      subject,
      avg: Math.round(sum / scores.length),
      max: Math.max(...scores),
      min: Math.min(...scores),
      passRate: Math.round((passed / scores.length) * 100)
    };
  });
};

export const getGradeLevel = (score: number): GradeLevel => {
  if (score >= 90) return GradeLevel.Excellent;
  if (score >= 80) return GradeLevel.Good;
  if (score >= 60) return GradeLevel.Pass;
  return GradeLevel.Fail;
};

export const calculateGradeDistribution = (students: Student[], subject?: Subject) => {
  const distribution = {
    [GradeLevel.Excellent]: 0,
    [GradeLevel.Good]: 0,
    [GradeLevel.Pass]: 0,
    [GradeLevel.Fail]: 0
  };

  students.forEach(student => {
    // If specific subject, check that, else check average of all
    let scoreToCheck = 0;
    if (subject) {
      scoreToCheck = student.scores[subject];
    } else {
      const allScores = Object.values(student.scores);
      scoreToCheck = allScores.reduce((a, b) => a + b, 0) / allScores.length;
    }
    distribution[getGradeLevel(scoreToCheck)]++;
  });

  return [
    { name: '优秀 (90-100)', value: distribution[GradeLevel.Excellent], fill: '#10b981' },
    { name: '良好 (80-89)', value: distribution[GradeLevel.Good], fill: '#3b82f6' },
    { name: '及格 (60-79)', value: distribution[GradeLevel.Pass], fill: '#f59e0b' },
    { name: '不及格 (<60)', value: distribution[GradeLevel.Fail], fill: '#ef4444' },
  ];
};

export const getTotalScore = (student: Student) => {
  return Object.values(student.scores).reduce((sum, score) => sum + score, 0);
};

export const calculateClassComparison = (students: Student[]): ClassComparisonStats[] => {
  const classes = Array.from(new Set(students.map(s => s.classId))).sort();
  
  return classes.map(classId => {
    const classStudents = students.filter(s => s.classId === classId);
    const count = classStudents.length;
    
    // Calculate totals
    const totalScores = classStudents.map(getTotalScore);
    const maxScore = Math.max(...totalScores);
    const avgScore = Math.round(totalScores.reduce((a, b) => a + b, 0) / count);
    
    // Pass/Fail based on avg subject score > 60 (total > 360)
    const passCount = totalScores.filter(s => s >= 360).length;
    const excellentCount = totalScores.filter(s => s >= 540).length; // Avg > 90

    return {
      classId,
      studentCount: count,
      maxScore,
      avgScore,
      passCount,
      passRate: Math.round((passCount / count) * 100),
      excellentCount,
      excellentRate: Math.round((excellentCount / count) * 100)
    };
  });
};

export const calculateStudentRanks = (students: Student[]): StudentRanked[] => {
  // 1. Calculate totals
  const withTotals = students.map(s => ({
    ...s,
    totalScore: getTotalScore(s)
  }));

  // 2. Sort by total desc
  withTotals.sort((a, b) => b.totalScore - a.totalScore);

  // 3. Assign Rank and calculate subject ranks
  return withTotals.map((student, index) => {
    const subjectRanks: Record<string, number> = {};
    
    // Inefficient but simple: for each subject, sort all students and find index
    Object.values(Subject).forEach(sub => {
      // Sort all students by this subject
      const sortedBySub = [...students].sort((a, b) => b.scores[sub] - a.scores[sub]);
      subjectRanks[sub] = sortedBySub.findIndex(s => s.id === student.id) + 1;
    });

    return {
      ...student,
      rank: index + 1,
      subjectRanks: subjectRanks as Record<Subject, number>
    };
  });
};

export const getClassSubjectStats = (students: Student[], classId: string): Record<Subject, number> => {
  const classStudents = students.filter(s => s.classId === classId);
  const stats: Record<string, number> = {};
  
  if (classStudents.length === 0) return stats as Record<Subject, number>;

  Object.values(Subject).forEach(sub => {
    const sum = classStudents.reduce((acc, curr) => acc + curr.scores[sub], 0);
    stats[sub] = Math.round(sum / classStudents.length);
  });

  return stats as Record<Subject, number>;
};

export const getClassSubjectKPI = (students: Student[], classId: string, subject: Subject) => {
  const classStudents = students.filter(s => s.classId === classId);
  if (classStudents.length === 0) return null;

  const scores = classStudents.map(s => s.scores[subject]);
  const sum = scores.reduce((a,b) => a+b, 0);
  const avg = Math.round(sum / scores.length);
  const max = Math.max(...scores);
  const highScoreCount = scores.filter(s => s >= 90).length;
  const passCount = scores.filter(s => s >= 60).length;
  
  return {
    studentCount: classStudents.length,
    avg,
    max,
    highScoreCount,
    fullScore: 100, // Assuming 100
    passRate: Math.round((passCount / classStudents.length) * 100)
  };
};

export const getScoreBuckets = (students: Student[], classId: string, subject: Subject): ScoreBucket[] => {
  const classStudents = students.filter(s => s.classId === classId);
  
  // Calculate Global Ranks first to display in buckets
  // Sort ALL students by this subject to get global rank
  const allSorted = [...students].sort((a, b) => b.scores[subject] - a.scores[subject]);
  
  const getRank = (id: string) => allSorted.findIndex(s => s.id === id) + 1;

  // Adjust buckets for 100 scale since mock data is 0-100
  const standardBuckets: ScoreBucket[] = [
    { label: '90 - 100', min: 90, max: 101, color: 'bg-emerald-500', items: [] },
    { label: '85 - 89', min: 85, max: 90, color: 'bg-emerald-600', items: [] },
    { label: '80 - 84', min: 80, max: 85, color: 'bg-emerald-700', items: [] },
    { label: '70 - 79', min: 70, max: 80, color: 'bg-slate-700', items: [] },
    { label: '60 - 69', min: 60, max: 70, color: 'bg-slate-600', items: [] },
    { label: '60 以下', min: 0, max: 60, color: 'bg-slate-400', items: [] },
  ];

  classStudents.forEach(s => {
    const score = s.scores[subject];
    const item = { id: s.id, name: s.name, score, rank: getRank(s.id) };
    
    for (const bucket of standardBuckets) {
      if (score >= bucket.min && (bucket.max === null || score < bucket.max)) {
        bucket.items.push(item);
        break;
      }
    }
  });

  // Sort items within buckets by score desc
  standardBuckets.forEach(b => b.items.sort((a, b) => b.score - a.score));

  return standardBuckets;
};

export const generateTrendData = (student: Student): TrendRow[] => {
  // Generate deterministically random trends based on student ID hash
  const seed = parseInt(student.id.substring(student.id.length - 4));
  
  return Object.values(Subject).map((sub, idx) => {
    const base = student.scores[sub];
    // Mock historical data leading up to the current 'base' (final) score
    const variance = (i: number) => Math.floor(Math.sin(seed + idx + i) * 10);
    
    const prevTerm = Math.max(0, Math.min(100, base - variance(0)));
    const tests = [1, 2, 3, 4, 5].map(i => Math.max(0, Math.min(100, base - variance(i))));
    
    const diff = base - prevTerm;
    let status: '进步' | '退步' | '保持' = '保持';
    if (diff > 5) status = '进步';
    else if (diff < -5) status = '退步';

    return {
      subject: SUBJECT_LABELS[sub],
      prevTerm,
      tests,
      final: base,
      status,
      progress: diff
    };
  });
};

export const getDistributionMatrix = (students: Student[]): DistributionStats[] => {
  return Object.values(Subject).map(subject => {
    const scores = students.map(s => s.scores[subject]);
    const total = scores.length;
    
    if (total === 0) {
      return { subject, excellent: 0, good: 0, medium: 0, pass: 0, fail: 0, total: 0 };
    }

    return {
      subject,
      excellent: scores.filter(s => s >= 90).length,
      good: scores.filter(s => s >= 80 && s < 90).length,
      medium: scores.filter(s => s >= 70 && s < 80).length,
      pass: scores.filter(s => s >= 60 && s < 70).length,
      fail: scores.filter(s => s < 60).length,
      total
    };
  });
};

export const getSingleSubjectAnalysis = (students: Student[], classId: string, subject: Subject): SingleSubjectStats | null => {
  const classStudents = students.filter(s => s.classId === classId);
  if (classStudents.length === 0) return null;

  // Sort by score desc for rank
  const sortedStudents = [...classStudents].sort((a, b) => b.scores[subject] - a.scores[subject]);

  const studentList = sortedStudents.map((s, index) => {
    const score = s.scores[subject];
    let grade = 'E'; // Not standard but default
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = '不及格';

    return {
      id: s.id,
      name: s.name,
      score,
      rank: index + 1,
      grade
    };
  });

  const scores = classStudents.map(s => s.scores[subject]);
  const sum = scores.reduce((a, b) => a + b, 0);
  const passCount = scores.filter(s => s >= 60).length;
  const excellentCount = scores.filter(s => s >= 80).length; // Let's assume Good/Excellent (80+) is high quality for now, or adhere to standard? 90? Let's use 80 for "优良"

  const distribution = [
    { label: '90-100分', count: scores.filter(s => s >= 90).length, color: '#f97316' },
    { label: '80-89分', count: scores.filter(s => s >= 80 && s < 90).length, color: '#84cc16' },
    { label: '70-79分', count: scores.filter(s => s >= 70 && s < 80).length, color: '#fbbf24' },
    { label: '60-69分', count: scores.filter(s => s >= 60 && s < 70).length, color: '#94a3b8' },
    { label: '低于60分', count: scores.filter(s => s < 60).length, color: '#0ea5e9' },
  ];

  return {
    studentList,
    kpi: {
      count: classStudents.length,
      avg: parseFloat((sum / classStudents.length).toFixed(2)),
      max: Math.max(...scores),
      min: Math.min(...scores),
      excellentCount, // 80+
      excellentRate: parseFloat(((excellentCount / classStudents.length) * 100).toFixed(2)),
      passCount,
      passRate: parseFloat(((passCount / classStudents.length) * 100).toFixed(2))
    },
    distribution
  };
};

export const getMultiClassExamStats = (students: Student[], subject: Subject): { columns: ClassExamStatColumn[], maxRows: number } => {
  const classes = Array.from(new Set(students.map(s => s.classId))).sort();
  
  const columns: ClassExamStatColumn[] = classes.map(classId => {
    const classStudents = students.filter(s => s.classId === classId);
    const scores = classStudents.map(s => s.scores[subject]);
    
    const studentList = classStudents
      .sort((a, b) => a.id.localeCompare(b.id))
      .map(s => ({ name: s.name, score: s.scores[subject] }));

    const sum = scores.reduce((a, b) => a + b, 0);
    
    return {
      classId,
      avg: scores.length > 0 ? parseFloat((sum / scores.length).toFixed(2)) : 0,
      max: scores.length > 0 ? Math.max(...scores) : 0,
      min: scores.length > 0 ? Math.min(...scores) : 0,
      students: studentList
    };
  });

  const maxRows = Math.max(...columns.map(c => c.students.length));

  return { columns, maxRows };
};

export const getStudentExamScores = (
  students: Student[], 
  studentIds: string[], 
  examIndex: number | 'final', 
  subjects: Subject[],
  customTrends?: Record<string, TrendRow[]>
): any[] => {
  // Use generateTrendData logic to simulate data for the selected 'examIndex'
  // 0-4 are Tests 1-5, 'final' is Final Exam
  
  return subjects.map(sub => {
    const dataPoint: any = {
      subject: SUBJECT_LABELS[sub]
    };

    let totalScoreForAvg = 0;
    let countForAvg = 0;

    studentIds.forEach(id => {
      const student = students.find(s => s.id === id);
      if (student) {
        // Use custom imported trends if available, otherwise generate mock trends
        let trendRows = customTrends ? customTrends[id] : undefined;
        if (!trendRows) {
            trendRows = generateTrendData(student);
        }

        const trend = trendRows.find(t => t.subject === SUBJECT_LABELS[sub]);
        if (trend) {
          const score = examIndex === 'final' ? trend.final : trend.tests[examIndex];
          dataPoint[student.name] = score;
          
          totalScoreForAvg += score;
          countForAvg++;
        }
      }
    });

    dataPoint['平均分'] = countForAvg > 0 ? Math.round(totalScoreForAvg / countForAvg) : 0;
    return dataPoint;
  });
};

export const getStudentFinalAnalysis = (students: Student[]): FinalAnalysisStats => {
  // 1. Ranking
  const ranked = calculateStudentRanks(students);
  const top3 = ranked.slice(0, 3);

  // 2. Grade Distribution (Total Score)
  // Assume 6 subjects * 100 = 600 total
  // A: 540+, B: 480+, C: 360+ (Pass), D: 300+, E: <300
  const distMap = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  ranked.forEach(s => {
    if (s.totalScore >= 540) distMap.A++;
    else if (s.totalScore >= 480) distMap.B++;
    else if (s.totalScore >= 360) distMap.C++;
    else if (s.totalScore >= 300) distMap.D++;
    else distMap.E++;
  });

  const distribution = [
    { name: 'A (优秀)', value: distMap.A, fill: '#ffc658' }, // Goldish
    { name: 'B (良好)', value: distMap.B, fill: '#ff8042' }, // Orange
    { name: 'C (及格)', value: distMap.C, fill: '#00C49F' }, // Teal
    { name: 'D (不及格)', value: distMap.D, fill: '#8884d8' }, // Purple
    { name: 'E (低分)', value: distMap.E, fill: '#FFBB28' }, // Yellow
  ];

  // 3. Subject Stats (Avg, Pass Rate)
  const subjectStats = Object.values(Subject).map(sub => {
    const scores = students.map(s => s.scores[sub]);
    const passCount = scores.filter(s => s >= 60).length;
    return {
      subject: SUBJECT_LABELS[sub],
      avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      passRate: Math.round((passCount / scores.length) * 100)
    };
  });

  return {
    top3,
    distribution: distribution.filter(d => d.value > 0),
    subjectStats,
    allStudents: ranked
  };
};