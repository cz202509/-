import { Student, Subject } from './types';

export const SUBJECT_COLORS: Record<Subject, string> = {
  [Subject.Chinese]: '#ef4444',
  [Subject.Math]: '#3b82f6',
  [Subject.English]: '#10b981',
  [Subject.Physics]: '#8b5cf6',
  [Subject.Chemistry]: '#f59e0b',
  [Subject.Biology]: '#ec4899',
};

// Helper to generate a random class name
const getClassId = (index: number) => {
  const classNum = (index % 8) + 1;
  return `四年 (${classNum}) 班`;
};

export const MOCK_STUDENTS: Student[] = Array.from({ length: 300 }).map((_, i) => {
  const id = (1000 + i).toString();
  // Generate some realistic looking variance
  // Make some classes slightly better than others to show variation in charts
  const classIndex = i % 8;
  const classPerformanceFactor = Math.random() * 10 * (classIndex % 3 === 0 ? 1 : -0.5); 
  const baseScore = 70 + classPerformanceFactor; 
  
  return {
    id: `2024${id}`,
    name: `学生 ${i + 1}`,
    classId: getClassId(i),
    scores: {
      [Subject.Chinese]: Math.min(100, Math.max(0, Math.floor(baseScore + (Math.random() * 30 - 10)))),
      [Subject.Math]: Math.min(100, Math.max(0, Math.floor(baseScore + (Math.random() * 40 - 20)))),
      [Subject.English]: Math.min(100, Math.max(0, Math.floor(baseScore + (Math.random() * 35 - 15)))),
      [Subject.Physics]: Math.min(100, Math.max(0, Math.floor(baseScore + (Math.random() * 30 - 15)))),
      [Subject.Chemistry]: Math.min(100, Math.max(0, Math.floor(baseScore + (Math.random() * 30 - 15)))),
      [Subject.Biology]: Math.min(100, Math.max(0, Math.floor(baseScore + (Math.random() * 20 - 10)))),
    }
  };
});

export const SUBJECT_LABELS: Record<Subject, string> = {
  [Subject.Chinese]: '语文',
  [Subject.Math]: '数学',
  [Subject.English]: '英语',
  [Subject.Physics]: '物理',
  [Subject.Chemistry]: '化学',
  [Subject.Biology]: '生物',
};