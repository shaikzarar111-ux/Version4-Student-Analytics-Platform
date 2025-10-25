import { useState } from 'react';
import { apiService } from '../services/api.service';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';

export default function UploadData() {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function generateSampleData() {
    setUploading(true);
    setMessage(null);

    try {
      const subjects = [
        { code: 'MATH101', name: 'Mathematics', credits: 4, semester: 1 },
        { code: 'PHY101', name: 'Physics', credits: 4, semester: 1 },
        { code: 'CHEM101', name: 'Chemistry', credits: 3, semester: 1 },
        { code: 'ENG101', name: 'English', credits: 3, semester: 1 },
        { code: 'CS101', name: 'Computer Science', credits: 4, semester: 1 }
      ];

      await apiService.post('/api/subjects/bulk', subjects);

      const students = Array.from({ length: 20 }, (_, i) => ({
        seat_number: `ST${2024}${String(i + 1).padStart(3, '0')}`,
        name: `Student ${i + 1}`,
        class: `Class ${(i % 3) + 1}`,
        semester: 1,
        email: `student${i + 1}@example.com`,
        attendance_percentage: Math.floor(Math.random() * 30) + 70
      }));

      const insertedStudents = await apiService.post<any[]>('/api/students/bulk', students);
      const insertedSubjects = await apiService.get<any[]>('/api/subjects');

      const marks = [];
      for (const student of insertedStudents) {
        for (const subject of insertedSubjects) {
          const totalMarks = 100;
          const marksObtained = Math.floor(Math.random() * 60) + 30;
          const percentage = (marksObtained / totalMarks) * 100;

          let grade = 'F';
          if (percentage >= 90) grade = 'A+';
          else if (percentage >= 80) grade = 'A';
          else if (percentage >= 70) grade = 'B+';
          else if (percentage >= 60) grade = 'B';
          else if (percentage >= 50) grade = 'C+';
          else if (percentage >= 40) grade = 'C';
          else if (percentage >= 35) grade = 'D';

          marks.push({
            student_id: student.id,
            subject_id: subject.id,
            marks_obtained: marksObtained,
            total_marks: totalMarks,
            grade,
            status: marksObtained >= 35 ? 'Pass' : 'Fail',
            exam_date: new Date().toISOString().split('T')[0]
          });
        }
      }

      await apiService.post('/api/students/marks/bulk', marks);

      setMessage({
        type: 'success',
        text: `Successfully generated ${students.length} students, ${subjects.length} subjects, and ${marks.length} marks records!`
      });
    } catch (error) {
      console.error('Error generating data:', error);
      setMessage({
        type: 'error',
        text: 'Failed to generate sample data. Please try again.'
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Upload Data</h2>
        <p className="text-slate-600 mt-1">Generate sample data or upload your own</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Upload className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Generate Sample Data</h3>
              <p className="text-sm text-slate-600">Create test data for demonstration</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-6">
            This will create 20 sample students with marks across 5 subjects. Perfect for testing the analytics features.
          </p>

          <button
            onClick={generateSampleData}
            disabled={uploading}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {uploading ? 'Generating...' : 'Generate Sample Data'}
          </button>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Upload className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">CSV Upload</h3>
              <p className="text-sm text-slate-600">Upload student data from CSV files</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-6">
            CSV upload functionality will be available in the next phase. For now, use the sample data generator.
          </p>

          <button
            disabled
            className="w-full bg-slate-300 text-slate-500 px-4 py-2 rounded-lg cursor-not-allowed font-medium"
          >
            Coming Soon
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-lg p-4 flex items-start gap-3 ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <p className={`text-sm ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
            {message.text}
          </p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-semibold text-blue-900 mb-2">What data is generated?</h4>
        <ul className="space-y-2 text-sm text-blue-800">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>20 students with unique seat numbers and attendance records</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>5 core subjects with credits and semester information</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>100 marks records with grades and pass/fail status</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Realistic score distributions for meaningful analytics</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
