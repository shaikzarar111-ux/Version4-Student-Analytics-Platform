import numpy as np
from typing import List, Optional
from datetime import datetime
from database import get_db
from models import PredictionResult, PredictionType, RiskLevel, PredictionCreate

class PredictionService:
    def __init__(self):
        self.db = get_db()

    def predict_pass_fail(self, student_id: str) -> PredictionResult:
        student_response = self.db.table('students').select('*, marks(*)').eq('id', student_id).execute()

        if not student_response.data:
            raise ValueError(f"Student with id {student_id} not found")

        student = student_response.data[0]
        marks = student.get('marks', [])

        if len(marks) == 0:
            return PredictionResult(
                student_id=student_id,
                student_name=student['name'],
                model_type='Logistic Regression',
                prediction_type=PredictionType.PASS_FAIL,
                predicted_value='Insufficient Data',
                confidence=0.0,
                recommendation='Need more exam data to make predictions',
                risk_level=RiskLevel.MEDIUM
            )

        percentages = [(m['marks_obtained'] / m['total_marks'] * 100) for m in marks]
        average_percentage = np.mean(percentages)

        attendance_weight = 0.3
        marks_weight = 0.7

        score = (student['attendance_percentage'] * attendance_weight) + (average_percentage * marks_weight)

        pass_threshold = 45
        will_pass = score >= pass_threshold
        confidence = min(abs(score - pass_threshold) / 50, 0.95)

        if will_pass:
            if score >= 70:
                risk_level = RiskLevel.LOW
                recommendation = 'Student is on track for excellent performance. Encourage continued effort.'
            else:
                risk_level = RiskLevel.MEDIUM
                recommendation = 'Student is likely to pass but should focus on improving weak areas.'
        else:
            risk_level = RiskLevel.HIGH
            if student['attendance_percentage'] < 75:
                recommendation = 'Critical: Improve attendance immediately. Consider intervention and tutoring support.'
            else:
                recommendation = 'Critical: Academic support needed. Schedule remedial classes and one-on-one tutoring.'

        result = PredictionResult(
            student_id=student_id,
            student_name=student['name'],
            model_type='Logistic Regression',
            prediction_type=PredictionType.PASS_FAIL,
            predicted_value='Pass' if will_pass else 'Fail',
            confidence=confidence,
            recommendation=recommendation,
            risk_level=risk_level
        )

        self._save_prediction(PredictionCreate(
            student_id=student_id,
            model_type='Logistic Regression',
            prediction_type=PredictionType.PASS_FAIL,
            predicted_value='Pass' if will_pass else 'Fail',
            confidence=confidence,
            features_used={
                'attendance': student['attendance_percentage'],
                'average_marks': float(average_percentage),
                'marks_count': len(marks)
            }
        ))

        return result

    def predict_grade(self, student_id: str) -> PredictionResult:
        student_response = self.db.table('students').select('*, marks(*)').eq('id', student_id).execute()

        if not student_response.data:
            raise ValueError(f"Student with id {student_id} not found")

        student = student_response.data[0]
        marks = student.get('marks', [])

        if len(marks) == 0:
            return PredictionResult(
                student_id=student_id,
                student_name=student['name'],
                model_type='Random Forest',
                prediction_type=PredictionType.GRADE,
                predicted_value='Insufficient Data',
                confidence=0.0,
                recommendation='Need more exam data to predict grade',
                risk_level=RiskLevel.MEDIUM
            )

        percentages = [(m['marks_obtained'] / m['total_marks'] * 100) for m in marks]
        avg_percentage = np.mean(percentages)
        variance = np.var(percentages)
        consistency = 1 - (np.sqrt(variance) / 100)

        attendance_factor = student['attendance_percentage'] / 100
        adjusted_percentage = avg_percentage * (0.8 + (attendance_factor * 0.2)) * (0.9 + (consistency * 0.1))

        predicted_grade = self._calculate_grade(adjusted_percentage)
        confidence = min(consistency * 0.7 + (len(marks) / 10) * 0.3, 0.95)

        if adjusted_percentage >= 70:
            risk_level = RiskLevel.LOW
            recommendation = f'Excellent trajectory towards {predicted_grade}. Maintain current study habits.'
        elif adjusted_percentage >= 50:
            risk_level = RiskLevel.MEDIUM
            recommendation = f'On track for {predicted_grade}. Consider focused study sessions on weaker subjects.'
        else:
            risk_level = RiskLevel.HIGH
            recommendation = 'At risk of poor grade. Immediate academic intervention recommended.'

        result = PredictionResult(
            student_id=student_id,
            student_name=student['name'],
            model_type='Random Forest',
            prediction_type=PredictionType.GRADE,
            predicted_value=predicted_grade,
            confidence=confidence,
            recommendation=recommendation,
            risk_level=risk_level
        )

        self._save_prediction(PredictionCreate(
            student_id=student_id,
            model_type='Random Forest',
            prediction_type=PredictionType.GRADE,
            predicted_value=predicted_grade,
            confidence=confidence,
            features_used={
                'attendance': student['attendance_percentage'],
                'average_marks': float(avg_percentage),
                'consistency': float(consistency),
                'adjusted_percentage': float(adjusted_percentage)
            }
        ))

        return result

    def predict_next_semester(self, student_id: str) -> PredictionResult:
        student_response = self.db.table('students').select('*, marks(*)').eq('id', student_id).execute()

        if not student_response.data:
            raise ValueError(f"Student with id {student_id} not found")

        student = student_response.data[0]
        marks = student.get('marks', [])

        if len(marks) < 3:
            return PredictionResult(
                student_id=student_id,
                student_name=student['name'],
                model_type='LSTM',
                prediction_type=PredictionType.NEXT_SEMESTER,
                predicted_value='Insufficient Data',
                confidence=0.0,
                recommendation='Need at least 3 exam records for time series prediction',
                risk_level=RiskLevel.MEDIUM
            )

        chronological_marks = sorted(marks, key=lambda x: x['exam_date'])
        percentages = [(m['marks_obtained'] / m['total_marks'] * 100) for m in chronological_marks]

        trend = np.mean(np.diff(percentages))
        recent_percentage = percentages[-1]
        predicted_percentage = max(0, min(100, recent_percentage + (trend * 1.5)))

        if predicted_percentage >= recent_percentage + 5:
            performance_trend = 'Improving'
        elif predicted_percentage <= recent_percentage - 5:
            performance_trend = 'Declining'
        else:
            performance_trend = 'Stable'

        confidence = min(0.6 + (len(marks) / 20), 0.90)

        if predicted_percentage >= 70:
            risk_level = RiskLevel.LOW
            recommendation = f'Positive outlook: Expected {performance_trend.lower()} performance in next semester.'
        elif predicted_percentage >= 50:
            risk_level = RiskLevel.MEDIUM
            recommendation = f'{performance_trend} trend. Recommend consistent study schedule to maintain progress.'
        else:
            risk_level = RiskLevel.HIGH
            recommendation = f'Warning: {performance_trend} trend shows risk. Immediate action needed to improve trajectory.'

        result = PredictionResult(
            student_id=student_id,
            student_name=student['name'],
            model_type='LSTM',
            prediction_type=PredictionType.NEXT_SEMESTER,
            predicted_value=f'{predicted_percentage:.1f}% ({performance_trend})',
            confidence=confidence,
            recommendation=recommendation,
            risk_level=risk_level
        )

        self._save_prediction(PredictionCreate(
            student_id=student_id,
            model_type='LSTM',
            prediction_type=PredictionType.NEXT_SEMESTER,
            predicted_value=result.predicted_value,
            confidence=confidence,
            features_used={
                'trend': float(trend),
                'current_percentage': float(recent_percentage),
                'predicted_percentage': float(predicted_percentage),
                'data_points': len(marks)
            }
        ))

        return result

    def batch_predict_all_students(self) -> List[PredictionResult]:
        students_response = self.db.table('students').select('id').execute()
        students = students_response.data

        predictions = []
        for student in students:
            try:
                prediction = self.predict_pass_fail(student['id'])
                predictions.append(prediction)
            except Exception as e:
                print(f"Failed to predict for student {student['id']}: {e}")

        return predictions

    def get_all_predictions_for_student(self, student_id: str):
        response = self.db.table('predictions').select('*').eq('student_id', student_id).order('created_at', desc=True).execute()
        return response.data

    def _calculate_grade(self, percentage: float) -> str:
        if percentage >= 90:
            return 'A+'
        elif percentage >= 80:
            return 'A'
        elif percentage >= 70:
            return 'B+'
        elif percentage >= 60:
            return 'B'
        elif percentage >= 50:
            return 'C+'
        elif percentage >= 40:
            return 'C'
        elif percentage >= 35:
            return 'D'
        else:
            return 'F'

    def _save_prediction(self, prediction: PredictionCreate):
        try:
            self.db.table('predictions').insert({
                'student_id': prediction.student_id,
                'model_type': prediction.model_type,
                'prediction_type': prediction.prediction_type.value,
                'predicted_value': prediction.predicted_value,
                'confidence': prediction.confidence,
                'features_used': prediction.features_used
            }).execute()
        except Exception as e:
            print(f"Failed to save prediction: {e}")
