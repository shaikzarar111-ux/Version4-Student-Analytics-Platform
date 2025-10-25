from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import analytics, predictions, students, subjects

app = FastAPI(
    title="Student Analytics API",
    description="Backend API for Student Result Analytics Platform with ML Predictions",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analytics.router)
app.include_router(predictions.router)
app.include_router(students.router)
app.include_router(subjects.router)

@app.get("/")
async def root():
    return {
        "message": "Student Analytics API",
        "version": "1.0.0",
        "endpoints": {
            "analytics": "/api/analytics",
            "predictions": "/api/predictions",
            "students": "/api/students",
            "subjects": "/api/subjects",
            "docs": "/docs"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    from config import get_settings

    settings = get_settings()
    uvicorn.run("main:app", host="0.0.0.0", port=settings.port, reload=True)
