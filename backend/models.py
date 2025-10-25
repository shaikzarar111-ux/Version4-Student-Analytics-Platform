from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import date, datetime
from enum import Enum

class PredictionType(str, Enum):
    PASS_FAIL = "pass_fail"
    GRADE = "grade"
    NEXT_SEMESTER = "next_semester"

class Status(str, Enum):
    PASS = "Pass"
    FAIL = "Fail"

class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class StudentBase(BaseModel):
    seat_number: str
    name: str
    class_name: str = Field(alias="class")
    semester: int
    email: Optional[str] = None
    attendance_percentage: float = 0.0

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    class_name: Optional[str] = Field(None, alias="class")
    semester: Optional[int] = None
    email: Optional[str] = None
    attendance_percentage: Optional[float] = None

class StudentResponse(StudentBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SubjectBase(BaseModel):
    code: str
    name: str
    credits: int
    semester: int

class SubjectCreate(SubjectBase):
    pass

class SubjectResponse(SubjectBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class MarkBase(BaseModel):
    student_id: str
    subject_id: str
    marks_obtained: float
    total_marks: float
    grade: Optional[str] = None
    status: Status
    exam_date: Optional[date] = None

class MarkCreate(MarkBase):
    pass

class MarkResponse(MarkBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class PredictionBase(BaseModel):
    student_id: str
    model_type: str
    prediction_type: PredictionType
    predicted_value: str
    confidence: Optional[float] = None
    features_used: Optional[Dict[str, Any]] = None

class PredictionCreate(PredictionBase):
    pass

class PredictionResponse(PredictionBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class StudentPerformance(BaseModel):
    student_id: str
    name: str
    total_marks: float
    obtained_marks: float
    percentage: float
    grade: str
    status: Status
    attendance_percentage: float
    subject_count: int

class SubjectAnalytics(BaseModel):
    subject_id: str
    subject_name: str
    code: str
    average_marks: float
    pass_rate: float
    total_students: int
    highest_score: float
    lowest_score: float

class OverallAnalytics(BaseModel):
    total_students: int
    average_percentage: float
    pass_rate: float
    at_risk_students: int
    excellent_performers: int
    average_attendance: float

class PredictionResult(BaseModel):
    student_id: str
    student_name: str
    model_type: str
    prediction_type: PredictionType
    predicted_value: str
    confidence: float
    recommendation: str
    risk_level: RiskLevel
