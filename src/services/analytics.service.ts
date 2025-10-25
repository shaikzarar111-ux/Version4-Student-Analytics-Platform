import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Student = Database['public']['Tables']['students']['Row'];
type Mark = Database['public']['Tables']['marks']['Row'];
type Subject = Database['public']['Tables']['subjects']['Row'];

interface StudentPerformance {
  studentId: string;
  name: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
  attendancePercentage: number;
  subjectCount: number;
}

interface SubjectAnalytics {
  subjectId: string;
  subjectName: string;
  code: string;
  averageMarks: number;
  passRate: number;
  totalStudents: number;
  highestScore: number;
  lowestScore: number;
}

interface OverallAnalytics {
  totalStudents: number;
  averagePercentage: number;
  passRate: number;
  atRiskStudents: number;
  excellentPerformers: number;
  averageAttendance: number;
}

export class AnalyticsService {
  static async getStudentPerformance(studentId?: string): Promise<StudentPerformance[]> {
    let query = supabase
      .from('students')
      .select('*, marks(*, subjects(*))');

    if (studentId) {
      query = query.eq('id', studentId);
    }

    const { data: students, error } = await query;

    if (error) throw error;
    if (!students) return [];

    return students.map(student => {
      const marks = (student.marks as any[]) || [];
      const totalMarks = marks.reduce((sum, m) => sum + m.total_marks, 0);
      const obtainedMarks = marks.reduce((sum, m) => sum + m.marks_obtained, 0);
      const percentage = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;

      let grade = 'F';
      if (percentage >= 90) grade = 'A+';
      else if (percentage >= 80) grade = 'A';
      else if (percentage >= 70) grade = 'B+';
      else if (percentage >= 60) grade = 'B';
      else if (percentage >= 50) grade = 'C+';
      else if (percentage >= 40) grade = 'C';
      else if (percentage >= 35) grade = 'D';

      const hasFailed = marks.some(m => m.status === 'Fail');
      const status = hasFailed || marks.length === 0 ? 'Fail' : 'Pass';

      return {
        studentId: student.id,
        name: student.name,
        totalMarks,
        obtainedMarks,
        percentage,
        grade,
        status,
        attendancePercentage: student.attendance_percentage,
        subjectCount: marks.length
      };
    });
  }

  static async getSubjectAnalytics(subjectId?: string): Promise<SubjectAnalytics[]> {
    let query = supabase
      .from('subjects')
      .select('*, marks(*)');

    if (subjectId) {
      query = query.eq('id', subjectId);
    }

    const { data: subjects, error } = await query;

    if (error) throw error;
    if (!subjects) return [];

    return subjects.map(subject => {
      const marks = (subject.marks as any[]) || [];

      if (marks.length === 0) {
        return {
          subjectId: subject.id,
          subjectName: subject.name,
          code: subject.code,
          averageMarks: 0,
          passRate: 0,
          totalStudents: 0,
          highestScore: 0,
          lowestScore: 0
        };
      }

      const totalObtained = marks.reduce((sum, m) => sum + m.marks_obtained, 0);
      const totalMax = marks.reduce((sum, m) => sum + m.total_marks, 0);
      const averageMarks = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

      const passedCount = marks.filter(m => m.status === 'Pass').length;
      const passRate = (passedCount / marks.length) * 100;

      const percentages = marks.map(m => (m.marks_obtained / m.total_marks) * 100);
      const highestScore = Math.max(...percentages);
      const lowestScore = Math.min(...percentages);

      return {
        subjectId: subject.id,
        subjectName: subject.name,
        code: subject.code,
        averageMarks,
        passRate,
        totalStudents: marks.length,
        highestScore,
        lowestScore
      };
    }).filter(s => s.totalStudents > 0);
  }

  static async getOverallAnalytics(): Promise<OverallAnalytics> {
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('*');

    if (studentsError) throw studentsError;

    const { data: marks, error: marksError } = await supabase
      .from('marks')
      .select('*');

    if (marksError) throw marksError;

    if (!students || students.length === 0) {
      return {
        totalStudents: 0,
        averagePercentage: 0,
        passRate: 0,
        atRiskStudents: 0,
        excellentPerformers: 0,
        averageAttendance: 0
      };
    }

    const studentPerformances = students.map(student => {
      const studentMarks = marks?.filter(m => m.student_id === student.id) || [];
      const totalObtained = studentMarks.reduce((sum, m) => sum + m.marks_obtained, 0);
      const totalMax = studentMarks.reduce((sum, m) => sum + m.total_marks, 0);
      const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
      const hasFailed = studentMarks.some(m => m.status === 'Fail');

      return {
        percentage,
        passed: !hasFailed && studentMarks.length > 0,
        attendance: student.attendance_percentage
      };
    });

    const validPerformances = studentPerformances.filter(p => p.percentage > 0);
    const totalPercentage = validPerformances.reduce((sum, p) => sum + p.percentage, 0);
    const averagePercentage = validPerformances.length > 0 ? totalPercentage / validPerformances.length : 0;

    const passedCount = studentPerformances.filter(p => p.passed).length;
    const passRate = validPerformances.length > 0 ? (passedCount / validPerformances.length) * 100 : 0;

    const atRiskStudents = validPerformances.filter(p => p.percentage < 50).length;
    const excellentPerformers = validPerformances.filter(p => p.percentage >= 80).length;

    const totalAttendance = students.reduce((sum, s) => sum + s.attendance_percentage, 0);
    const averageAttendance = totalAttendance / students.length;

    return {
      totalStudents: students.length,
      averagePercentage,
      passRate,
      atRiskStudents,
      excellentPerformers,
      averageAttendance
    };
  }

  static async getTopPerformers(limit: number = 10): Promise<StudentPerformance[]> {
    const performances = await this.getStudentPerformance();
    return performances
      .filter(p => p.percentage > 0)
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, limit);
  }

  static async getAtRiskStudents(threshold: number = 50): Promise<StudentPerformance[]> {
    const performances = await this.getStudentPerformance();
    return performances
      .filter(p => p.percentage > 0 && p.percentage < threshold)
      .sort((a, b) => a.percentage - b.percentage);
  }

  static async getStudentsByClass(className: string): Promise<StudentPerformance[]> {
    const { data: students, error } = await supabase
      .from('students')
      .select('*, marks(*, subjects(*))')
      .eq('class', className);

    if (error) throw error;
    if (!students) return [];

    return students.map(student => {
      const marks = (student.marks as any[]) || [];
      const totalMarks = marks.reduce((sum, m) => sum + m.total_marks, 0);
      const obtainedMarks = marks.reduce((sum, m) => sum + m.marks_obtained, 0);
      const percentage = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;

      let grade = 'F';
      if (percentage >= 90) grade = 'A+';
      else if (percentage >= 80) grade = 'A';
      else if (percentage >= 70) grade = 'B+';
      else if (percentage >= 60) grade = 'B';
      else if (percentage >= 50) grade = 'C+';
      else if (percentage >= 40) grade = 'C';
      else if (percentage >= 35) grade = 'D';

      const hasFailed = marks.some(m => m.status === 'Fail');
      const status = hasFailed || marks.length === 0 ? 'Fail' : 'Pass';

      return {
        studentId: student.id,
        name: student.name,
        totalMarks,
        obtainedMarks,
        percentage,
        grade,
        status,
        attendancePercentage: student.attendance_percentage,
        subjectCount: marks.length
      };
    });
  }
}
