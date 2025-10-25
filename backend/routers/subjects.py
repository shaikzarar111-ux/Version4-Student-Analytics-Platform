from fastapi import APIRouter, HTTPException, Query
from typing import List
from services.subject_service import SubjectService
from models import SubjectCreate

router = APIRouter(prefix="/api/subjects", tags=["subjects"])
subject_service = SubjectService()

@router.post("/")
async def create_subject(subject: SubjectCreate):
    try:
        return subject_service.create_subject(subject)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{subject_id}")
async def update_subject(subject_id: str, updates: dict):
    try:
        result = subject_service.update_subject(subject_id, updates)
        if not result:
            raise HTTPException(status_code=404, detail="Subject not found")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{subject_id}")
async def delete_subject(subject_id: str):
    try:
        subject_service.delete_subject(subject_id)
        return {"message": "Subject deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{subject_id}")
async def get_subject(subject_id: str):
    try:
        result = subject_service.get_subject(subject_id)
        if not result:
            raise HTTPException(status_code=404, detail="Subject not found")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def get_all_subjects():
    try:
        return subject_service.get_all_subjects()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/semester/{semester}")
async def get_subjects_by_semester(semester: int):
    try:
        return subject_service.get_subjects_by_semester(semester)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/search/")
async def search_subjects(query: str = Query(..., min_length=1)):
    try:
        return subject_service.search_subjects(query)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{subject_id}/with-marks")
async def get_subject_with_marks(subject_id: str):
    try:
        result = subject_service.get_subject_with_marks(subject_id)
        if not result:
            raise HTTPException(status_code=404, detail="Subject not found")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/bulk")
async def bulk_create_subjects(subjects: List[SubjectCreate]):
    try:
        return subject_service.bulk_create_subjects(subjects)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
