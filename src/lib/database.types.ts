export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      students: {
        Row: {
          id: string
          seat_number: string
          name: string
          class: string
          semester: number
          email: string | null
          attendance_percentage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seat_number: string
          name: string
          class: string
          semester: number
          email?: string | null
          attendance_percentage?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          seat_number?: string
          name?: string
          class?: string
          semester?: number
          email?: string | null
          attendance_percentage?: number
          created_at?: string
          updated_at?: string
        }
      }
      subjects: {
        Row: {
          id: string
          code: string
          name: string
          credits: number
          semester: number
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          name: string
          credits: number
          semester: number
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          name?: string
          credits?: number
          semester?: number
          created_at?: string
        }
      }
      marks: {
        Row: {
          id: string
          student_id: string
          subject_id: string
          marks_obtained: number
          total_marks: number
          grade: string | null
          status: string
          exam_date: string
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          subject_id: string
          marks_obtained: number
          total_marks: number
          grade?: string | null
          status: string
          exam_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          subject_id?: string
          marks_obtained?: number
          total_marks?: number
          grade?: string | null
          status?: string
          exam_date?: string
          created_at?: string
        }
      }
      predictions: {
        Row: {
          id: string
          student_id: string
          model_type: string
          prediction_type: string
          predicted_value: string
          confidence: number | null
          features_used: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          model_type: string
          prediction_type: string
          predicted_value: string
          confidence?: number | null
          features_used?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          model_type?: string
          prediction_type?: string
          predicted_value?: string
          confidence?: number | null
          features_used?: Json | null
          created_at?: string
        }
      }
    }
  }
}
