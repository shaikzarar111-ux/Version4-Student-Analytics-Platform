from typing import List, Optional
from database import get_db
from models import StudentPerformance, SubjectAnalytics, OverallAnalytics, Status

class AnalyticsService:
    def __init__(self):
        self.db = get_db()

    def calculate_grade(self, percentage: float) -> str:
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

    def get_student_performance(self, student_id: Optional[str] = None) -> List[StudentPerformance]:
        query = self.db.table('students').select('*, marks(*, subjects(*))')

        if student_id:
            query = query.eq('id', student_id)

        response = query.execute()
        students = response.data

        performances = []
        for student in students:
            marks = student.get('marks', [])

            total_marks = sum(m['total_marks'] for m in marks)
            obtained_marks = sum(m['marks_obtained'] for m in marks)
            percentage = (obtained_marks / total_marks * 100) if total_marks > 0 else 0

            grade = self.calculate_grade(percentage)
            has_failed = any(m['status'] == 'Fail' for m in marks)
            status = Status.FAIL if has_failed or len(marks) == 0 else Status.PASS

            performances.append(StudentPerformance(
                student_id=student['id'],
                name=student['name'],
                total_marks=total_marks,
                obtained_marks=obtained_marks,
                percentage=percentage,
                grade=grade,
                status=status,
                attendance_percentage=student['attendance_percentage'],
                subject_count=len(marks)
            ))

        return performances

    def get_subject_analytics(self, subject_id: Optional[str] = None) -> List[SubjectAnalytics]:
        query = self.db.table('subjects').select('*, marks(*)')

        if subject_id:
            query = query.eq('id', subject_id)

        response = query.execute()
        subjects = response.data

        analytics = []
        for subject in subjects:
            marks = subject.get('marks', [])

            if len(marks) == 0:
                continue

            total_obtained = sum(m['marks_obtained'] for m in marks)
            total_max = sum(m['total_marks'] for m in marks)
            average_marks = (total_obtained / total_max * 100) if total_max > 0 else 0

            passed_count = sum(1 for m in marks if m['status'] == 'Pass')
            pass_rate = (passed_count / len(marks) * 100) if len(marks) > 0 else 0

            percentages = [(m['marks_obtained'] / m['total_marks'] * 100) for m in marks]
            highest_score = max(percentages) if percentages else 0
            lowest_score = min(percentages) if percentages else 0

            analytics.append(SubjectAnalytics(
                subject_id=subject['id'],
                subject_name=subject['name'],
                code=subject['code'],
                average_marks=average_marks,
                pass_rate=pass_rate,
                total_students=len(marks),
                highest_score=highest_score,
                lowest_score=lowest_score
            ))

        return analytics

    def get_overall_analytics(self) -> OverallAnalytics:
        students_response = self.db.table('students').select('*').execute()
        students = students_response.data

        marks_response = self.db.table('marks').select('*').execute()
        marks = marks_response.data

        if len(students) == 0:
            return OverallAnalytics(
                total_students=0,
                average_percentage=0,
                pass_rate=0,
                at_risk_students=0,
                excellent_performers=0,
                average_attendance=0
            )

        student_performances = []
        for student in students:
            student_marks = [m for m in marks if m['student_id'] == student['id']]

            total_obtained = sum(m['marks_obtained'] for m in student_marks)
            total_max = sum(m['total_marks'] for m in student_marks)
            percentage = (total_obtained / total_max * 100) if total_max > 0 else 0
            has_failed = any(m['status'] == 'Fail' for m in student_marks)

            student_performances.append({
                'percentage': percentage,
                'passed': not has_failed and len(student_marks) > 0,
                'attendance': student['attendance_percentage']
            })

        valid_performances = [p for p in student_performances if p['percentage'] > 0]

        if len(valid_performances) == 0:
            average_percentage = 0
            pass_rate = 0
        else:
            average_percentage = sum(p['percentage'] for p in valid_performances) / len(valid_performances)
            passed_count = sum(1 for p in student_performances if p['passed'])
            pass_rate = (passed_count / len(valid_performances) * 100)

        at_risk = sum(1 for p in valid_performances if p['percentage'] < 50)
        excellent = sum(1 for p in valid_performances if p['percentage'] >= 80)

        total_attendance = sum(s['attendance_percentage'] for s in students)
        average_attendance = total_attendance / len(students)

        return OverallAnalytics(
            total_students=len(students),
            average_percentage=average_percentage,
            pass_rate=pass_rate,
            at_risk_students=at_risk,
            excellent_performers=excellent,
            average_attendance=average_attendance
        )

    def get_top_performers(self, limit: int = 10) -> List[StudentPerformance]:
        performances = self.get_student_performance()
        valid = [p for p in performances if p.percentage > 0]
        return sorted(valid, key=lambda x: x.percentage, reverse=True)[:limit]

    def get_at_risk_students(self, threshold: float = 50) -> List[StudentPerformance]:
        performances = self.get_student_performance()
        at_risk = [p for p in performances if 0 < p.percentage < threshold]
        return sorted(at_risk, key=lambda x: x.percentage)

    def get_students_by_class(self, class_name: str) -> List[StudentPerformance]:
        response = self.db.table('students').select('*, marks(*, subjects(*))').eq('class', class_name).execute()
        students = response.data

        performances = []
        for student in students:
            marks = student.get('marks', [])

            total_marks = sum(m['total_marks'] for m in marks)
            obtained_marks = sum(m['marks_obtained'] for m in marks)
            percentage = (obtained_marks / total_marks * 100) if total_marks > 0 else 0

            grade = self.calculate_grade(percentage)
            has_failed = any(m['status'] == 'Fail' for m in marks)
            status = Status.FAIL if has_failed or len(marks) == 0 else Status.PASS

            performances.append(StudentPerformance(
                student_id=student['id'],
                name=student['name'],
                total_marks=total_marks,
                obtained_marks=obtained_marks,
                percentage=percentage,
                grade=grade,
                status=status,
                attendance_percentage=student['attendance_percentage'],
                subject_count=len(marks)
            ))

        return performances
