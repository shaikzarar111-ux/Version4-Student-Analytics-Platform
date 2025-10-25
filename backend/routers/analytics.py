from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from services.analytics_service import AnalyticsService
from models import StudentPerformance, SubjectAnalytics, OverallAnalytics

router = APIRouter(prefix="/api/analytics", tags=["analytics"])
analytics_service = AnalyticsService()

@router.get("/student-performance", response_model=list[StudentPerformance])
async def get_student_performance(student_id: Optional[str] = Query(None)):
    try:
        return analytics_service.get_student_performance(student_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/subject-analytics", response_model=list[SubjectAnalytics])
async def get_subject_analytics(subject_id: Optional[str] = Query(None)):
    try:
        return analytics_service.get_subject_analytics(subject_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/overall", response_model=OverallAnalytics)
async def get_overall_analytics():
    try:
        return analytics_service.get_overall_analytics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/top-performers", response_model=list[StudentPerformance])
async def get_top_performers(limit: int = Query(10, ge=1, le=100)):
    try:
        return analytics_service.get_top_performers(limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/at-risk-students", response_model=list[StudentPerformance])
async def get_at_risk_students(threshold: float = Query(50, ge=0, le=100)):
    try:
        return analytics_service.get_at_risk_students(threshold)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/class/{class_name}", response_model=list[StudentPerformance])
async def get_students_by_class(class_name: str):
    try:
        return analytics_service.get_students_by_class(class_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
