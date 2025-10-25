import { useEffect, useState } from 'react';
import { apiService } from '../services/api.service';
import { Users, TrendingUp, Award, AlertCircle } from 'lucide-react';

interface AnalyticsData {
  totalStudents: number;
  averagePercentage: number;
  passRate: number;
  atRiskStudents: number;
  topPerformers: Array<{ name: string; percentage: number }>;
  subjectPerformance: Array<{ subject_name: string; average_marks: number }>;
}

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalStudents: 0,
    averagePercentage: 0,
    passRate: 0,
    atRiskStudents: 0,
    topPerformers: [],
    subjectPerformance: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    try {
      const [overallData, topPerformers, subjectAnalytics] = await Promise.all([
        apiService.get<{
          total_students: number;
          average_percentage: number;
          pass_rate: number;
          at_risk_students: number;
        }>('/api/analytics/overall'),
        apiService.get<Array<{ name: string; percentage: number }>>('/api/analytics/top-performers?limit=5'),
        apiService.get<Array<{ subject_name: string; average_marks: number }>>('/api/analytics/subject-analytics')
      ]);

      setAnalytics({
        totalStudents: overallData.total_students,
        averagePercentage: overallData.average_percentage,
        passRate: overallData.pass_rate,
        atRiskStudents: overallData.at_risk_students,
        topPerformers,
        subjectPerformance: subjectAnalytics
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard Overview</h2>
        <p className="text-slate-600 mt-1">Key performance indicators and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Students</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{analytics.totalStudents}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Average Score</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {analytics.averagePercentage.toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Pass Rate</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {analytics.passRate.toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">At Risk Students</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{analytics.atRiskStudents}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top 5 Performers</h3>
          <div className="space-y-3">
            {analytics.topPerformers.length === 0 ? (
              <p className="text-slate-500 text-sm">No data available</p>
            ) : (
              analytics.topPerformers.map((student, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm font-semibold text-slate-700">
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium text-slate-900">{student.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-green-600">
                    {student.percentage.toFixed(2)}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Subject Performance</h3>
          <div className="space-y-3">
            {analytics.subjectPerformance.length === 0 ? (
              <p className="text-slate-500 text-sm">No data available</p>
            ) : (
              analytics.subjectPerformance.map((subject, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-900">{subject.subject_name}</span>
                    <span className="text-sm font-semibold text-slate-700">
                      {subject.average_marks.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(subject.average_marks, 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
