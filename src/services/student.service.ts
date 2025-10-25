import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type StudentInsert = Database['public']['Tables']['students']['Insert'];
type StudentUpdate = Database['public']['Tables']['students']['Update'];
type MarkInsert = Database['public']['Tables']['marks']['Insert'];

interface StudentWithMarks {
  student: Database['public']['Tables']['students']['Row'];
  marks: Database['public']['Tables']['marks']['Row'][];
  subjects: Database['public']['Tables']['subjects']['Row'][];
}

export class StudentService {
  static async createStudent(student: StudentInsert) {
    const { data, error } = await supabase
      .from('students')
      .insert(student)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateStudent(studentId: string, updates: StudentUpdate) {
    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', studentId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteStudent(studentId: string) {
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', studentId);

    if (error) throw error;
  }

  static async getStudent(studentId: string): Promise<StudentWithMarks> {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*')
      .eq('id', studentId)
      .single();

    if (studentError) throw studentError;

    const { data: marks, error: marksError } = await supabase
      .from('marks')
      .select('*, subjects(*)')
      .eq('student_id', studentId);

    if (marksError) throw marksError;

    const subjects = marks?.map(m => (m as any).subjects).filter(Boolean) || [];

    return {
      student,
      marks: marks || [],
      subjects
    };
  }

  static async getAllStudents() {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('name');

    if (error) throw error;
    return data;
  }

  static async getStudentsBySemester(semester: number) {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('semester', semester)
      .order('name');

    if (error) throw error;
    return data;
  }

  static async getStudentsByClass(className: string) {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('class', className)
      .order('name');

    if (error) throw error;
    return data;
  }

  static async searchStudents(query: string) {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .or(`name.ilike.%${query}%,seat_number.ilike.%${query}%,email.ilike.%${query}%`)
      .order('name');

    if (error) throw error;
    return data;
  }

  static async addMarks(marks: MarkInsert) {
    const { data, error } = await supabase
      .from('marks')
      .insert(marks)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateMarks(markId: string, updates: Partial<MarkInsert>) {
    const { data, error } = await supabase
      .from('marks')
      .update(updates)
      .eq('id', markId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteMarks(markId: string) {
    const { error } = await supabase
      .from('marks')
      .delete()
      .eq('id', markId);

    if (error) throw error;
  }

  static async getStudentMarks(studentId: string) {
    const { data, error } = await supabase
      .from('marks')
      .select('*, subjects(*)')
      .eq('student_id', studentId)
      .order('exam_date', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async bulkCreateStudents(students: StudentInsert[]) {
    const { data, error } = await supabase
      .from('students')
      .insert(students)
      .select();

    if (error) throw error;
    return data;
  }

  static async bulkAddMarks(marks: MarkInsert[]) {
    const { data, error } = await supabase
      .from('marks')
      .insert(marks)
      .select();

    if (error) throw error;
    return data;
  }

  static async getStudentAttendanceReport() {
    const { data, error } = await supabase
      .from('students')
      .select('id, name, seat_number, attendance_percentage, class')
      .order('attendance_percentage', { ascending: true });

    if (error) throw error;

    return data?.map(student => ({
      ...student,
      status: student.attendance_percentage >= 75 ? 'Good' :
              student.attendance_percentage >= 60 ? 'Warning' : 'Critical'
    }));
  }
}
