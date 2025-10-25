import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type SubjectInsert = Database['public']['Tables']['subjects']['Insert'];
type SubjectUpdate = Database['public']['Tables']['subjects']['Update'];

export class SubjectService {
  static async createSubject(subject: SubjectInsert) {
    const { data, error } = await supabase
      .from('subjects')
      .insert(subject)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateSubject(subjectId: string, updates: SubjectUpdate) {
    const { data, error } = await supabase
      .from('subjects')
      .update(updates)
      .eq('id', subjectId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async deleteSubject(subjectId: string) {
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', subjectId);

    if (error) throw error;
  }

  static async getSubject(subjectId: string) {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', subjectId)
      .single();

    if (error) throw error;
    return data;
  }

  static async getAllSubjects() {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('name');

    if (error) throw error;
    return data;
  }

  static async getSubjectsBySemester(semester: number) {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('semester', semester)
      .order('name');

    if (error) throw error;
    return data;
  }

  static async searchSubjects(query: string) {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .or(`name.ilike.%${query}%,code.ilike.%${query}%`)
      .order('name');

    if (error) throw error;
    return data;
  }

  static async getSubjectWithMarks(subjectId: string) {
    const { data: subject, error: subjectError } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', subjectId)
      .single();

    if (subjectError) throw subjectError;

    const { data: marks, error: marksError } = await supabase
      .from('marks')
      .select('*, students(*)')
      .eq('subject_id', subjectId);

    if (marksError) throw marksError;

    return {
      subject,
      marks: marks || []
    };
  }

  static async bulkCreateSubjects(subjects: SubjectInsert[]) {
    const { data, error } = await supabase
      .from('subjects')
      .insert(subjects)
      .select();

    if (error) throw error;
    return data;
  }
}
