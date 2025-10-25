from fastapi import APIRouter, HTTPException
from services.prediction_service import PredictionService
from models import PredictionResult

router = APIRouter(prefix="/api/predictions", tags=["predictions"])
prediction_service = PredictionService()

@router.post("/pass-fail/{student_id}", response_model=PredictionResult)
async def predict_pass_fail(student_id: str):
    try:
        return prediction_service.predict_pass_fail(student_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/grade/{student_id}", response_model=PredictionResult)
async def predict_grade(student_id: str):
    try:
        return prediction_service.predict_grade(student_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/next-semester/{student_id}", response_model=PredictionResult)
async def predict_next_semester(student_id: str):
    try:
        return prediction_service.predict_next_semester(student_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/batch-predict-all", response_model=list[PredictionResult])
async def batch_predict_all_students():
    try:
        return prediction_service.batch_predict_all_students()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/student/{student_id}")
async def get_all_predictions_for_student(student_id: str):
    try:
        return prediction_service.get_all_predictions_for_student(student_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
