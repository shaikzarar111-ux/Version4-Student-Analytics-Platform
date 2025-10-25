import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface ChartData {
  gradeDistribution: Array<{ grade: string; count: number }>;
  passFailBySubject: Array<{ subject: string; pass: number; fail: number }>;
  performanceTrends: Array<{ range: string; count: number }>;
}

export default function AnalyticsCharts() {
  const [chartData, setChartData] = useState<ChartData>({
    gradeDistribution: [],
    passFailBySubject: [],
    performanceTrends: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, []);

  async function fetchChartData() {
    try {
      const { data: marks, error: marksError } = await supabase
        .from('marks')
        .select('*, subjects(name), students(*)');

      if (marksError) throw marksError;

      const gradeCounts: Record<string, number> = {};
      marks.forEach(mark => {
        if (mark.grade) {
          gradeCounts[mark.grade] = (gradeCounts[mark.grade] || 0) + 1;
        }
      });

      const gradeDistribution = Object.entries(gradeCounts)
        .map(([grade, count]) => ({ grade, count }))
        .sort((a, b) => {
          const gradeOrder = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'];
          return gradeOrder.indexOf(a.grade) - gradeOrder.indexOf(b.grade);
        });

      const { data: subjects } = await supabase.from('subjects').select('*');

      const passFailBySubject = (subjects || []).map(subject => {
        const subjectMarks = marks.filter(m => m.subject_id === subject.id);
        const pass = subjectMarks.filter(m => m.status === 'Pass').length;
        const fail = subjectMarks.filter(m => m.status === 'Fail').length;
        return { subject: subject.name, pass, fail };
      }).filter(s => s.pass + s.fail > 0);

      const { data: students } = await supabase.from('students').select('*');

      const performanceTrends = [
        { range: '90-100%', count: 0 },
        { range: '80-89%', count: 0 },
        { range: '70-79%', count: 0 },
        { range: '60-69%', count: 0 },
        { range: '50-59%', count: 0 },
        { range: 'Below 50%', count: 0 }
      ];

      (students || []).forEach(student => {
        const studentMarks = marks.filter(m => m.student_id === student.id);
        const totalObtained = studentMarks.reduce((sum, m) => sum + m.marks_obtained, 0);
        const totalMax = studentMarks.reduce((sum, m) => sum + m.total_marks, 0);
        const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

        if (percentage >= 90) performanceTrends[0].count++;
        else if (percentage >= 80) performanceTrends[1].count++;
        else if (percentage >= 70) performanceTrends[2].count++;
        else if (percentage >= 60) performanceTrends[3].count++;
        else if (percentage >= 50) performanceTrends[4].count++;
        else if (percentage > 0) performanceTrends[5].count++;
      });

      setChartData({
        gradeDistribution,
        passFailBySubject,
        performanceTrends
      });
    } catch (error) {
      console.error('Error fetching chart data:', error);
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

  const maxCount = Math.max(...chartData.performanceTrends.map(d => d.count), 1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Analytics & Insights</h2>
        <p className="text-slate-600 mt-1">Detailed performance analysis and distributions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Grade Distribution</h3>
          <div className="space-y-4">
            {chartData.gradeDistribution.length === 0 ? (
              <p className="text-slate-500 text-sm">No data available</p>
            ) : (
              chartData.gradeDistribution.map((item) => {
                const maxGradeCount = Math.max(...chartData.gradeDistribution.map(d => d.count), 1);
                return (
                  <div key={item.grade}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-900">Grade {item.grade}</span>
                      <span className="text-sm font-semibold text-slate-700">{item.count}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all"
                        style={{ width: `${(item.count / maxGradeCount) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Performance Distribution</h3>
          <div className="space-y-4">
            {chartData.performanceTrends.map((item) => (
              <div key={item.range}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-900">{item.range}</span>
                  <span className="text-sm font-semibold text-slate-700">{item.count}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all"
                    style={{ width: `${(item.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">Pass/Fail by Subject</h3>
        <div className="space-y-4">
          {chartData.passFailBySubject.length === 0 ? (
            <p className="text-slate-500 text-sm">No data available</p>
          ) : (
            chartData.passFailBySubject.map((item) => {
              const total = item.pass + item.fail;
              const passPercentage = (item.pass / total) * 100;
              const failPercentage = (item.fail / total) * 100;

              return (
                <div key={item.subject}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-900">{item.subject}</span>
                    <div className="flex gap-4 text-sm">
                      <span className="text-green-600 font-semibold">Pass: {item.pass}</span>
                      <span className="text-red-600 font-semibold">Fail: {item.fail}</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 flex overflow-hidden">
                    <div
                      className="bg-green-500 h-3 transition-all"
                      style={{ width: `${passPercentage}%` }}
                    />
                    <div
                      className="bg-red-500 h-3 transition-all"
                      style={{ width: `${failPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
