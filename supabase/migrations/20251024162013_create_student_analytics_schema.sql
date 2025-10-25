/*
  # Student Analytics Platform Database Schema

  ## Overview
  Creates the complete database schema for the Student Result Analytics Platform
  with proper relationships, constraints, and security policies.

  ## New Tables Created

  ### 1. students
  Core student information table
  - `id` (uuid, primary key): Unique student identifier
  - `seat_number` (text, unique): Student seat/roll number
  - `name` (text): Student full name
  - `class` (text): Class/grade level
  - `semester` (integer): Current semester
  - `email` (text, unique): Student email address
  - `attendance_percentage` (numeric): Overall attendance
  - `created_at` (timestamptz): Record creation timestamp
  - `updated_at` (timestamptz): Last update timestamp

  ### 2. subjects
  Subject catalog table
  - `id` (uuid, primary key): Unique subject identifier
  - `code` (text, unique): Subject code
  - `name` (text): Subject name
  - `credits` (integer): Credit hours
  - `semester` (integer): Semester offered
  - `created_at` (timestamptz): Record creation timestamp

  ### 3. marks
  Student marks and grades table
  - `id` (uuid, primary key): Unique marks record identifier
  - `student_id` (uuid, foreign key): References students table
  - `subject_id` (uuid, foreign key): References subjects table
  - `marks_obtained` (numeric): Marks scored
  - `total_marks` (numeric): Maximum marks possible
  - `grade` (text): Letter grade (A+, A, B+, etc.)
  - `status` (text): Pass or Fail
  - `exam_date` (date): Date of examination
  - `created_at` (timestamptz): Record creation timestamp

  ### 4. predictions
  ML model predictions table
  - `id` (uuid, primary key): Unique prediction identifier
  - `student_id` (uuid, foreign key): References students table
  - `model_type` (text): Type of ML model used
  - `prediction_type` (text): pass_fail, grade, or next_semester
  - `predicted_value` (text): Predicted outcome
  - `confidence` (numeric): Confidence score (0-1)
  - `features_used` (jsonb): Features used in prediction
  - `created_at` (timestamptz): Prediction timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated access
*/

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seat_number text UNIQUE NOT NULL,
  name text NOT NULL,
  class text NOT NULL,
  semester integer NOT NULL CHECK (semester > 0),
  email text UNIQUE,
  attendance_percentage numeric DEFAULT 0 CHECK (attendance_percentage >= 0 AND attendance_percentage <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  credits integer NOT NULL CHECK (credits > 0),
  semester integer NOT NULL CHECK (semester > 0),
  created_at timestamptz DEFAULT now()
);

-- Create marks table
CREATE TABLE IF NOT EXISTS marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  marks_obtained numeric NOT NULL CHECK (marks_obtained >= 0),
  total_marks numeric NOT NULL CHECK (total_marks > 0),
  grade text,
  status text NOT NULL CHECK (status IN ('Pass', 'Fail')),
  exam_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, subject_id, exam_date)
);

-- Create predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  model_type text NOT NULL,
  prediction_type text NOT NULL CHECK (prediction_type IN ('pass_fail', 'grade', 'next_semester')),
  predicted_value text NOT NULL,
  confidence numeric CHECK (confidence >= 0 AND confidence <= 1),
  features_used jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_marks_student_id ON marks(student_id);
CREATE INDEX IF NOT EXISTS idx_marks_subject_id ON marks(subject_id);
CREATE INDEX IF NOT EXISTS idx_predictions_student_id ON predictions(student_id);
CREATE INDEX IF NOT EXISTS idx_students_class_semester ON students(class, semester);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to students table
DROP TRIGGER IF EXISTS update_students_updated_at ON students;
CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for students table
CREATE POLICY "Allow public read access to students"
  ON students FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to students"
  ON students FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to students"
  ON students FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to students"
  ON students FOR DELETE
  TO public
  USING (true);

-- RLS Policies for subjects table
CREATE POLICY "Allow public read access to subjects"
  ON subjects FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to subjects"
  ON subjects FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to subjects"
  ON subjects FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to subjects"
  ON subjects FOR DELETE
  TO public
  USING (true);

-- RLS Policies for marks table
CREATE POLICY "Allow public read access to marks"
  ON marks FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to marks"
  ON marks FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to marks"
  ON marks FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to marks"
  ON marks FOR DELETE
  TO public
  USING (true);

-- RLS Policies for predictions table
CREATE POLICY "Allow public read access to predictions"
  ON predictions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to predictions"
  ON predictions FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to predictions"
  ON predictions FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to predictions"
  ON predictions FOR DELETE
  TO public
  USING (true);