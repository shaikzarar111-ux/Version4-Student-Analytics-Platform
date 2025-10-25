import { useEffect, useState } from 'react';
import { apiService } from '../services/api.service';
import { Search, ArrowUpDown } from 'lucide-react';

interface StudentPerformance {
  student_id: string;
  name: string;
  seat_number?: string;
  class_name?: string;
  semester?: number;
  attendance_percentage: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
  subject_count: number;
}

export default function StudentTable() {
  const [students, setStudents] = useState<StudentPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'seat_number' | 'average'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    try {
      const data = await apiService.get<StudentPerformance[]>('/api/analytics/student-performance');
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.seat_number && student.seat_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (student.class_name && student.class_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    let compareValue = 0;

    if (sortBy === 'name') {
      compareValue = a.name.localeCompare(b.name);
    } else if (sortBy === 'seat_number') {
      compareValue = (a.seat_number || '').localeCompare(b.seat_number || '');
    } else if (sortBy === 'average') {
      compareValue = (a.percentage || 0) - (b.percentage || 0);
    }

    return sortOrder === 'asc' ? compareValue : -compareValue;
  });

  const toggleSort = (column: 'name' | 'seat_number' | 'average') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, seat number, or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('seat_number')}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wider hover:text-slate-900"
                  >
                    Seat Number
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('name')}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wider hover:text-slate-900"
                  >
                    Name
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Class
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Semester
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Attendance
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('average')}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wider hover:text-slate-900"
                  >
                    Average %
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sortedStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    No students found
                  </td>
                </tr>
              ) : (
                sortedStudents.map((student) => (
                  <tr key={student.student_id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      {student.seat_number || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-900">{student.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{student.class_name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{student.semester || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {student.attendance_percentage.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      {student.percentage ? student.percentage.toFixed(2) : 'N/A'}%
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          student.status === 'Pass'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {student.status || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-between items-center text-sm text-slate-600">
        <span>Total Students: {sortedStudents.length}</span>
      </div>
    </div>
  );
}
