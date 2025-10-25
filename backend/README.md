# Student Analytics Backend API

A comprehensive Python backend built with FastAPI for the Student Result Analytics Platform, featuring ML-powered predictions and advanced analytics.

## Features

### Core Services
- **Analytics Service**: Student performance analysis, subject analytics, and overall system metrics
- **Prediction Service**: ML models for pass/fail, grade, and next semester predictions
- **Student Service**: Complete CRUD operations for students and marks
- **Subject Service**: Subject management and performance tracking

### Machine Learning Models
1. **Logistic Regression** - Pass/Fail Prediction
2. **Random Forest** - Grade Prediction
3. **LSTM-style** - Next Semester Performance Forecasting

### API Endpoints

#### Analytics (`/api/analytics`)
- `GET /student-performance` - Get student performance metrics
- `GET /subject-analytics` - Get subject-wise analytics
- `GET /overall` - Get overall system analytics
- `GET /top-performers` - Get top performing students
- `GET /at-risk-students` - Get at-risk students
- `GET /class/{class_name}` - Get class-wise performance

#### Predictions (`/api/predictions`)
- `POST /pass-fail/{student_id}` - Predict pass/fail outcome
- `POST /grade/{student_id}` - Predict final grade
- `POST /next-semester/{student_id}` - Predict next semester performance
- `POST /batch-predict-all` - Run predictions for all students
- `GET /student/{student_id}` - Get all predictions for a student

#### Students (`/api/students`)
- `POST /` - Create new student
- `PUT /{student_id}` - Update student
- `DELETE /{student_id}` - Delete student
- `GET /{student_id}` - Get student details
- `GET /` - Get all students
- `GET /semester/{semester}` - Get students by semester
- `GET /class/{class_name}` - Get students by class
- `GET /search/` - Search students
- `POST /{student_id}/marks` - Add marks
- `GET /{student_id}/marks` - Get student marks
- `POST /bulk` - Bulk create students
- `GET /reports/attendance` - Attendance report

#### Subjects (`/api/subjects`)
- `POST /` - Create new subject
- `PUT /{subject_id}` - Update subject
- `DELETE /{subject_id}` - Delete subject
- `GET /{subject_id}` - Get subject details
- `GET /` - Get all subjects
- `GET /semester/{semester}` - Get subjects by semester
- `GET /search/` - Search subjects
- `GET /{subject_id}/with-marks` - Get subject with marks
- `POST /bulk` - Bulk create subjects

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up environment variables in `.env`:
```
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
PORT=8000
```

3. Run the server:
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Documentation

Once running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Project Structure

```
backend/
├── main.py                 # FastAPI application
├── config.py              # Configuration settings
├── database.py            # Database connection
├── models.py              # Pydantic models
├── requirements.txt       # Dependencies
├── routers/               # API route handlers
│   ├── analytics.py
│   ├── predictions.py
│   ├── students.py
│   └── subjects.py
├── services/              # Business logic
│   ├── analytics_service.py
│   ├── prediction_service.py
│   ├── student_service.py
│   └── subject_service.py
└── utils/                 # Utility functions
    └── data_processor.py
```

## Data Processing Utilities

The `DataProcessor` class provides:
- Statistical calculations (mean, median, std, variance)
- Score normalization
- Percentile calculations
- Outlier detection
- Trend analysis
- Moving averages
- Correlation matrices
- Performance grouping
- Consistency scoring

## ML Prediction Models

### Pass/Fail Predictor
- Uses attendance and marks data
- Provides confidence score and risk level
- Generates personalized recommendations

### Grade Predictor
- Analyzes performance consistency
- Considers attendance impact
- Predicts letter grade with confidence

### Next Semester Forecaster
- Time series analysis
- Trend detection
- Performance trajectory prediction

## Database Integration

Connects to Supabase PostgreSQL database with tables:
- `students` - Student information
- `subjects` - Subject catalog
- `marks` - Student marks and grades
- `predictions` - ML prediction history

## Error Handling

All endpoints include comprehensive error handling:
- 404 for not found resources
- 500 for server errors
- Validation errors for invalid input

## CORS Configuration

CORS is enabled for all origins to support frontend integration.
