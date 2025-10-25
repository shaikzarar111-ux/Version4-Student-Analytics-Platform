from typing import List, Optional
from database import get_db
from models import SubjectCreate, SubjectResponse

class SubjectService:
    def __init__(self):
        self.db = get_db()

    def create_subject(self, subject: SubjectCreate):
        subject_dict = subject.model_dump()
        response = self.db.table('subjects').insert(subject_dict).execute()
        return response.data[0] if response.data else None

    def update_subject(self, subject_id: str, updates: dict):
        response = self.db.table('subjects').update(updates).eq('id', subject_id).execute()
        return response.data[0] if response.data else None

    def delete_subject(self, subject_id: str):
        self.db.table('subjects').delete().eq('id', subject_id).execute()

    def get_subject(self, subject_id: str):
        response = self.db.table('subjects').select('*').eq('id', subject_id).execute()
        return response.data[0] if response.data else None

    def get_all_subjects(self) -> List:
        response = self.db.table('subjects').select('*').order('name').execute()
        return response.data

    def get_subjects_by_semester(self, semester: int) -> List:
        response = self.db.table('subjects').select('*').eq('semester', semester).order('name').execute()
        return response.data

    def search_subjects(self, query: str) -> List:
        response = self.db.table('subjects').select('*').or_(f'name.ilike.%{query}%,code.ilike.%{query}%').order('name').execute()
        return response.data

    def get_subject_with_marks(self, subject_id: str):
        subject_response = self.db.table('subjects').select('*').eq('id', subject_id).execute()

        if not subject_response.data:
            return None

        subject = subject_response.data[0]

        marks_response = self.db.table('marks').select('*, students(*)').eq('subject_id', subject_id).execute()
        marks = marks_response.data

        return {
            'subject': subject,
            'marks': marks
        }

    def bulk_create_subjects(self, subjects: List[SubjectCreate]):
        subjects_data = [s.model_dump() for s in subjects]
        response = self.db.table('subjects').insert(subjects_data).execute()
        return response.data
