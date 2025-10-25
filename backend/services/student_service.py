from typing import List, Optional
from database import get_db
from models import StudentCreate, StudentUpdate, StudentResponse, MarkCreate

class StudentService:
    def __init__(self):
        self.db = get_db()

    def create_student(self, student: StudentCreate):
        student_dict = student.model_dump(by_alias=True)
        response = self.db.table('students').insert(student_dict).execute()
        return response.data[0] if response.data else None

    def update_student(self, student_id: str, updates: StudentUpdate):
        update_dict = {k: v for k, v in updates.model_dump(by_alias=True, exclude_unset=True).items() if v is not None}

        if not update_dict:
            return None

        response = self.db.table('students').update(update_dict).eq('id', student_id).execute()
        return response.data[0] if response.data else None

    def delete_student(self, student_id: str):
        self.db.table('students').delete().eq('id', student_id).execute()

    def get_student(self, student_id: str):
        student_response = self.db.table('students').select('*').eq('id', student_id).execute()

        if not student_response.data:
            return None

        student = student_response.data[0]

        marks_response = self.db.table('marks').select('*, subjects(*)').eq('student_id', student_id).execute()
        marks = marks_response.data

        return {
            'student': student,
            'marks': marks,
            'subjects': [m['subjects'] for m in marks if m.get('subjects')]
        }

    def get_all_students(self) -> List:
        response = self.db.table('students').select('*').order('name').execute()
        return response.data

    def get_students_by_semester(self, semester: int) -> List:
        response = self.db.table('students').select('*').eq('semester', semester).order('name').execute()
        return response.data

    def get_students_by_class(self, class_name: str) -> List:
        response = self.db.table('students').select('*').eq('class', class_name).order('name').execute()
        return response.data

    def search_students(self, query: str) -> List:
        response = self.db.table('students').select('*').or_(f'name.ilike.%{query}%,seat_number.ilike.%{query}%,email.ilike.%{query}%').order('name').execute()
        return response.data

    def add_marks(self, marks: MarkCreate):
        marks_dict = marks.model_dump()
        response = self.db.table('marks').insert(marks_dict).execute()
        return response.data[0] if response.data else None

    def update_marks(self, mark_id: str, updates: dict):
        response = self.db.table('marks').update(updates).eq('id', mark_id).execute()
        return response.data[0] if response.data else None

    def delete_marks(self, mark_id: str):
        self.db.table('marks').delete().eq('id', mark_id).execute()

    def get_student_marks(self, student_id: str):
        response = self.db.table('marks').select('*, subjects(*)').eq('student_id', student_id).order('exam_date', desc=True).execute()
        return response.data

    def bulk_create_students(self, students: List[StudentCreate]):
        students_data = [s.model_dump(by_alias=True) for s in students]
        response = self.db.table('students').insert(students_data).execute()
        return response.data

    def bulk_add_marks(self, marks: List[MarkCreate]):
        marks_data = [m.model_dump() for m in marks]
        response = self.db.table('marks').insert(marks_data).execute()
        return response.data

    def get_student_attendance_report(self):
        response = self.db.table('students').select('id, name, seat_number, attendance_percentage, class').order('attendance_percentage', desc=False).execute()

        students = response.data
        return [{
            **student,
            'status': 'Good' if student['attendance_percentage'] >= 75 else 'Warning' if student['attendance_percentage'] >= 60 else 'Critical'
        } for student in students]
