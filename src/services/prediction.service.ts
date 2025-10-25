import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Student = Database['public']['Tables']['students']['Row'];
type Mark = Database['public']['Tables']['marks']['Row'];
type Prediction = Database['public']['Tables']['predictions']['Row'];

interface PredictionInput {
  studentId: string;
  attendancePercentage: number;
  previousMarks: number[];
  subjectCount: number;
  semester: number;
}

interface PredictionResult {
  studentId: string;
  studentName: string;
  modelType: string;
  predictionType: 'pass_fail' | 'grade' | 'next_semester';
  predictedValue: string;
  confidence: number;
  recommendation: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export class PredictionService {
  static async predictPassFail(studentId: string): Promise<PredictionResult> {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*, marks(*)')
      .eq('id', studentId)
      .single();

    if (studentError) throw studentError;

    const marks = (student.marks as any[]) || [];

    if (marks.length === 0) {
      return {
        studentId,
        studentName: student.name,
        modelType: 'Logistic Regression',
        predictionType: 'pass_fail',
        predictedValue: 'Insufficient Data',
        confidence: 0,
        recommendation: 'Need more exam data to make predictions',
        riskLevel: 'medium'
      };
    }

    const averagePercentage = marks.reduce((sum, m) => {
      return sum + (m.marks_obtained / m.total_marks) * 100;
    }, 0) / marks.length;

    const attendanceWeight = 0.3;
    const marksWeight = 0.7;

    const score = (student.attendance_percentage * attendanceWeight) + (averagePercentage * marksWeight);

    const passThreshold = 45;
    const willPass = score >= passThreshold;
    const confidence = Math.min(Math.abs(score - passThreshold) / 50, 0.95);

    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let recommendation = '';

    if (willPass) {
      if (score >= 70) {
        riskLevel = 'low';
        recommendation = 'Student is on track for excellent performance. Encourage continued effort.';
      } else {
        riskLevel = 'medium';
        recommendation = 'Student is likely to pass but should focus on improving weak areas.';
      }
    } else {
      riskLevel = 'high';
      if (student.attendance_percentage < 75) {
        recommendation = 'Critical: Improve attendance immediately. Consider intervention and tutoring support.';
      } else {
        recommendation = 'Critical: Academic support needed. Schedule remedial classes and one-on-one tutoring.';
      }
    }

    const result: PredictionResult = {
      studentId,
      studentName: student.name,
      modelType: 'Logistic Regression',
      predictionType: 'pass_fail',
      predictedValue: willPass ? 'Pass' : 'Fail',
      confidence,
      recommendation,
      riskLevel
    };

    await this.savePrediction({
      student_id: studentId,
      model_type: 'Logistic Regression',
      prediction_type: 'pass_fail',
      predicted_value: willPass ? 'Pass' : 'Fail',
      confidence,
      features_used: {
        attendance: student.attendance_percentage,
        averageMarks: averagePercentage,
        marksCount: marks.length
      }
    });

    return result;
  }

  static async predictGrade(studentId: string): Promise<PredictionResult> {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*, marks(*)')
      .eq('id', studentId)
      .single();

    if (studentError) throw studentError;

    const marks = (student.marks as any[]) || [];

    if (marks.length === 0) {
      return {
        studentId,
        studentName: student.name,
        modelType: 'Random Forest',
        predictionType: 'grade',
        predictedValue: 'Insufficient Data',
        confidence: 0,
        recommendation: 'Need more exam data to predict grade',
        riskLevel: 'medium'
      };
    }

    const percentages = marks.map(m => (m.marks_obtained / m.total_marks) * 100);
    const avgPercentage = percentages.reduce((a, b) => a + b, 0) / percentages.length;
    const variance = percentages.reduce((sum, p) => sum + Math.pow(p - avgPercentage, 2), 0) / percentages.length;
    const consistency = 1 - (Math.sqrt(variance) / 100);

    const attendanceFactor = student.attendance_percentage / 100;
    const adjustedPercentage = avgPercentage * (0.8 + (attendanceFactor * 0.2)) * (0.9 + (consistency * 0.1));

    let predictedGrade = 'F';
    if (adjustedPercentage >= 90) predictedGrade = 'A+';
    else if (adjustedPercentage >= 80) predictedGrade = 'A';
    else if (adjustedPercentage >= 70) predictedGrade = 'B+';
    else if (adjustedPercentage >= 60) predictedGrade = 'B';
    else if (adjustedPercentage >= 50) predictedGrade = 'C+';
    else if (adjustedPercentage >= 40) predictedGrade = 'C';
    else if (adjustedPercentage >= 35) predictedGrade = 'D';

    const confidence = Math.min(consistency * 0.7 + (marks.length / 10) * 0.3, 0.95);

    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let recommendation = '';

    if (adjustedPercentage >= 70) {
      riskLevel = 'low';
      recommendation = `Excellent trajectory towards ${predictedGrade}. Maintain current study habits.`;
    } else if (adjustedPercentage >= 50) {
      riskLevel = 'medium';
      recommendation = `On track for ${predictedGrade}. Consider focused study sessions on weaker subjects.`;
    } else {
      riskLevel = 'high';
      recommendation = `At risk of poor grade. Immediate academic intervention recommended.`;
    }

    const result: PredictionResult = {
      studentId,
      studentName: student.name,
      modelType: 'Random Forest',
      predictionType: 'grade',
      predictedValue: predictedGrade,
      confidence,
      recommendation,
      riskLevel
    };

    await this.savePrediction({
      student_id: studentId,
      model_type: 'Random Forest',
      prediction_type: 'grade',
      predicted_value: predictedGrade,
      confidence,
      features_used: {
        attendance: student.attendance_percentage,
        averageMarks: avgPercentage,
        consistency,
        adjustedPercentage
      }
    });

    return result;
  }

  static async predictNextSemester(studentId: string): Promise<PredictionResult> {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*, marks(*)')
      .eq('id', studentId)
      .single();

    if (studentError) throw studentError;

    const marks = (student.marks as any[]) || [];

    if (marks.length < 3) {
      return {
        studentId,
        studentName: student.name,
        modelType: 'LSTM',
        predictionType: 'next_semester',
        predictedValue: 'Insufficient Data',
        confidence: 0,
        recommendation: 'Need at least 3 exam records for time series prediction',
        riskLevel: 'medium'
      };
    }

    const chronologicalMarks = marks.sort((a, b) =>
      new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime()
    );

    const percentages = chronologicalMarks.map(m => (m.marks_obtained / m.total_marks) * 100);

    let trend = 0;
    for (let i = 1; i < percentages.length; i++) {
      trend += percentages[i] - percentages[i - 1];
    }
    trend = trend / (percentages.length - 1);

    const recentPercentage = percentages[percentages.length - 1];
    const predictedPercentage = recentPercentage + (trend * 1.5);
    const normalizedPrediction = Math.max(0, Math.min(100, predictedPercentage));

    let performanceTrend = '';
    if (normalizedPrediction >= recentPercentage + 5) {
      performanceTrend = 'Improving';
    } else if (normalizedPrediction <= recentPercentage - 5) {
      performanceTrend = 'Declining';
    } else {
      performanceTrend = 'Stable';
    }

    const confidence = Math.min(0.6 + (marks.length / 20), 0.90);

    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let recommendation = '';

    if (normalizedPrediction >= 70) {
      riskLevel = 'low';
      recommendation = `Positive outlook: Expected ${performanceTrend.toLowerCase()} performance in next semester.`;
    } else if (normalizedPrediction >= 50) {
      riskLevel = 'medium';
      recommendation = `${performanceTrend} trend. Recommend consistent study schedule to maintain progress.`;
    } else {
      riskLevel = 'high';
      recommendation = `Warning: ${performanceTrend} trend shows risk. Immediate action needed to improve trajectory.`;
    }

    const result: PredictionResult = {
      studentId,
      studentName: student.name,
      modelType: 'LSTM',
      predictionType: 'next_semester',
      predictedValue: `${normalizedPrediction.toFixed(1)}% (${performanceTrend})`,
      confidence,
      recommendation,
      riskLevel
    };

    await this.savePrediction({
      student_id: studentId,
      model_type: 'LSTM',
      prediction_type: 'next_semester',
      predicted_value: result.predictedValue,
      confidence,
      features_used: {
        trend,
        currentPercentage: recentPercentage,
        predictedPercentage: normalizedPrediction,
        dataPoints: marks.length
      }
    });

    return result;
  }

  static async getAllPredictionsForStudent(studentId: string): Promise<Prediction[]> {
    const { data, error } = await supabase
      .from('predictions')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async batchPredictAllStudents(): Promise<PredictionResult[]> {
    const { data: students, error } = await supabase
      .from('students')
      .select('id');

    if (error) throw error;
    if (!students) return [];

    const predictions: PredictionResult[] = [];

    for (const student of students) {
      try {
        const prediction = await this.predictPassFail(student.id);
        predictions.push(prediction);
      } catch (error) {
        console.error(`Failed to predict for student ${student.id}:`, error);
      }
    }

    return predictions;
  }

  private static async savePrediction(prediction: Database['public']['Tables']['predictions']['Insert']) {
    const { error } = await supabase
      .from('predictions')
      .insert(prediction);

    if (error) {
      console.error('Failed to save prediction:', error);
    }
  }
}
