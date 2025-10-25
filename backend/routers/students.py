from fastapi import APIRouter, HTTPException, Query
from typing import List
from services.student_service import StudentService
from models import StudentCreate, StudentUpdate, MarkCreate

router = APIRouter(prefix="/api/students", tags=["students"])
student_service = StudentService()

@router.post("/")
async def create_student(student: StudentCreate):
    try:
        return student_service.create_student(student)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{student_id}")
async def update_student(student_id: str, updates: StudentUpdate):
    try:
        result = student_service.update_student(student_id, updates)
        if not result:
            raise HTTPException(status_code=404, detail="Student not found")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{student_id}")
async def delete_student(student_id: str):
    try:
        student_service.delete_student(student_id)
        return {"message": "Student deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{student_id}")
async def get_student(student_id: str):
    try:
        result = student_service.get_student(student_id)
        if not result:
            raise HTTPException(status_code=404, detail="Student not found")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/")
async def get_all_students():
    try:
        return student_service.get_all_students()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/semester/{semester}")
async def get_students_by_semester(semester: int):
    try:
        return student_service.get_students_by_semester(semester)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/class/{class_name}")
async def get_students_by_class(class_name: str):
    try:
        return student_service.get_students_by_class(class_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/search/")
async def search_students(query: str = Query(..., min_length=1)):
    try:
        return student_service.search_students(query)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{student_id}/marks")
async def add_marks(student_id: str, marks: MarkCreate):
    try:
        return student_service.add_marks(marks)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/marks/{mark_id}")
async def update_marks(mark_id: str, updates: dict):
    try:
        result = student_service.update_marks(mark_id, updates)
        if not result:
            raise HTTPException(status_code=404, detail="Marks not found")
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/marks/{mark_id}")
async def delete_marks(mark_id: str):
    try:
        student_service.delete_marks(mark_id)
        return {"message": "Marks deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{student_id}/marks")
async def get_student_marks(student_id: str):
    try:
        return student_service.get_student_marks(student_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/bulk")
async def bulk_create_students(students: List[StudentCreate]):
    try:
        return student_service.bulk_create_students(students)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/marks/bulk")
async def bulk_add_marks(marks: List[MarkCreate]):
    try:
        return student_service.bulk_add_marks(marks)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/reports/attendance")
async def get_student_attendance_report():
    try:
        return student_service.get_student_attendance_report()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
