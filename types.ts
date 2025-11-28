export enum Subject {
  Chinese = 'Chinese',
  Math = 'Math',
  English = 'English',
  Physics = 'Physics',
  Chemistry = 'Chemistry',
  Biology = 'Biology'
}

export interface Student {
  id: string;
  name: string;
  classId: string;
  scores: Record<Subject, number>;
}

export interface ClassStats {
  subject: Subject;
  avg: number;
  max: number;
  min: number;
  passRate: number;
}

export enum GradeLevel {
  Excellent = 'Excellent', // 90+
  Good = 'Good',      // 80-89
  Pass = 'Pass',      // 60-79
  Fail = 'Fail'       // < 60
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill?: string;
}
