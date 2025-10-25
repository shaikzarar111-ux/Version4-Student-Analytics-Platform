import { useState, useEffect } from 'react';
import { apiService } from '../services/api.service';
import { Brain, TrendingUp, Target, AlertTriangle, CheckCircle } from 'lucide-react';

interface Student {
  id: string;
  name: string;
  seat_number: string;
}

interface PredictionResult {
  student_id: string;
  student_name: string;
  model_type: string;
  prediction_type: string;
  predicted_value: string;
  confidence: number;
  recommendation: string;
  risk_level: 'low' | 'medium' | 'high';
}

export default function Predictions() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [predictions, setPredictions] = useState<{
    passFail?: PredictionResult;
    grade?: PredictionResult;
    nextSemester?: PredictionResult;
  }>({});
  const [loading, setLoading] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    try {
      const data = await apiService.get<Student[]>('/api/students');
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  }

  async function runPredictions() {
    if (!selectedStudent) return;

    setLoading(true);
    try {
      const [passFail, grade, nextSemester] = await Promise.all([
        apiService.post<PredictionResult>(`/api/predictions/pass-fail/${selectedStudent}`),
        apiService.post<PredictionResult>(`/api/predictions/grade/${selectedStudent}`),
        apiService.post<PredictionResult>(`/api/predictions/next-semester/${selectedStudent}`)
      ]);

      setPredictions({ passFail, grade, nextSemester });
    } catch (error) {
      console.error('Error running predictions:', error);
    } finally {
      setLoading(false);
    }
  }

  async function runBatchPredictions() {
    setBatchLoading(true);
    try {
      await apiService.post('/api/predictions/batch-predict-all');
      alert('Batch predictions completed successfully!');
    } catch (error) {
      console.error('Error running batch predictions:', error);
      alert('Failed to run batch predictions');
    } finally {
      setBatchLoading(false);
    }
  }

  function getRiskColor(riskLevel: string) {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  }

  function getRiskIcon(riskLevel: string) {
    switch (riskLevel) {
      case 'low': return <CheckCircle className="w-5 h-5" />;
      case 'medium': return <AlertTriangle className="w-5 h-5" />;
      case 'high': return <AlertTriangle className="w-5 h-5" />;
      default: return null;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">ML Predictions</h2>
        <p className="text-slate-600 mt-1">Machine learning models for performance predictions</p>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Run Predictions</h3>

        <div className="flex gap-4 mb-6">
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} ({student.seat_number})
              </option>
            ))}
          </select>

          <button
            onClick={runPredictions}
            disabled={!selectedStudent || loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? 'Running...' : 'Run Predictions'}
          </button>

          <button
            onClick={runBatchPredictions}
            disabled={batchLoading}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {batchLoading ? 'Running...' : 'Batch Predict All'}
          </button>
        </div>

        {Object.keys(predictions).length > 0 && (
          <div className="space-y-4">
            {predictions.passFail && (
              <div className={`border rounded-lg p-4 ${getRiskColor(predictions.passFail.risk_level)}`}>
                <div className="flex items-start gap-3">
                  {getRiskIcon(predictions.passFail.risk_level)}
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Pass/Fail Prediction</h4>
                    <p className="text-sm mb-2">
                      <span className="font-medium">Result:</span> {predictions.passFail.predicted_value}
                      <span className="ml-3 font-medium">Confidence:</span> {(predictions.passFail.confidence * 100).toFixed(1)}%
                    </p>
                    <p className="text-sm">{predictions.passFail.recommendation}</p>
                  </div>
                </div>
              </div>
            )}

            {predictions.grade && (
              <div className={`border rounded-lg p-4 ${getRiskColor(predictions.grade.risk_level)}`}>
                <div className="flex items-start gap-3">
                  {getRiskIcon(predictions.grade.risk_level)}
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Grade Prediction</h4>
                    <p className="text-sm mb-2">
                      <span className="font-medium">Predicted Grade:</span> {predictions.grade.predicted_value}
                      <span className="ml-3 font-medium">Confidence:</span> {(predictions.grade.confidence * 100).toFixed(1)}%
                    </p>
                    <p className="text-sm">{predictions.grade.recommendation}</p>
                  </div>
                </div>
              </div>
            )}

            {predictions.nextSemester && (
              <div className={`border rounded-lg p-4 ${getRiskColor(predictions.nextSemester.risk_level)}`}>
                <div className="flex items-start gap-3">
                  {getRiskIcon(predictions.nextSemester.risk_level)}
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Next Semester Forecast</h4>
                    <p className="text-sm mb-2">
                      <span className="font-medium">Prediction:</span> {predictions.nextSemester.predicted_value}
                      <span className="ml-3 font-medium">Confidence:</span> {(predictions.nextSemester.confidence * 100).toFixed(1)}%
                    </p>
                    <p className="text-sm">{predictions.nextSemester.recommendation}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <Brain className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Pass/Fail Predictor</h3>
          <p className="text-sm text-slate-600 mb-4">
            Predict whether a student will pass or fail based on attendance, previous marks, and study patterns.
          </p>
          <div className="text-xs text-slate-500 bg-slate-50 rounded p-3">
            Model: Logistic Regression
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Grade Predictor</h3>
          <p className="text-sm text-slate-600 mb-4">
            Predict final grades using Random Forest and Neural Network models with feature importance analysis.
          </p>
          <div className="text-xs text-slate-500 bg-slate-50 rounded p-3">
            Model: Random Forest & Neural Network
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Performance Forecaster</h3>
          <p className="text-sm text-slate-600 mb-4">
            LSTM-based time series model to predict next semester performance trends and identify at-risk students.
          </p>
          <div className="text-xs text-slate-500 bg-slate-50 rounded p-3">
            Model: LSTM Deep Learning
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">ML Models Coming Soon</h3>
            <p className="text-slate-700 mb-4">
              This section will feature advanced machine learning capabilities including:
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">✓</span>
                <span>Real-time prediction API endpoints using trained models</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">✓</span>
                <span>SHAP values for model explainability and feature importance</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">✓</span>
                <span>Student clustering analysis with K-Means and PCA visualization</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">✓</span>
                <span>Intervention recommendations for at-risk students</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">✓</span>
                <span>Model performance metrics and confidence scores</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Implementation Roadmap</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
              1
            </div>
            <div>
              <h4 className="font-medium text-slate-900">Data Collection & Processing</h4>
              <p className="text-sm text-slate-600 mt-1">
                Gather historical student performance data, clean and preprocess for model training
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
              2
            </div>
            <div>
              <h4 className="font-medium text-slate-900">Model Training & Validation</h4>
              <p className="text-sm text-slate-600 mt-1">
                Train multiple ML models, perform hyperparameter tuning, and validate accuracy
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-slate-100 text-slate-700 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
              3
            </div>
            <div>
              <h4 className="font-medium text-slate-900">API Integration</h4>
              <p className="text-sm text-slate-600 mt-1">
                Deploy models as API endpoints and integrate with frontend interface
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
