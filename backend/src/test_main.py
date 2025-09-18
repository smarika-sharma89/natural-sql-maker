"""
Simple test FastAPI application for Natural SQL Maker
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import datetime

app = FastAPI(
    title="Natural SQL Maker API - Test",
    description="Test API for converting natural language questions to SQL queries",
    version="1.0.0"
)

# CORS middleware - more permissive for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Pydantic models
class QuestionRequest(BaseModel):
    question: str

class SQLResponse(BaseModel):
    success: bool
    sql_query: str
    question: str
    error: str = None

class HealthResponse(BaseModel):
    status: str
    message: str
    timestamp: str

@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="OK",
        message="Natural SQL Maker Backend is running",
        timestamp=datetime.datetime.now().isoformat()
    )

@app.post("/api/generate-sql", response_model=SQLResponse)
async def generate_sql(request: QuestionRequest):
    """
    Generate SQL query from natural language question (test version)
    """
    try:
        user_question = request.question.strip()
        
        if not user_question:
            raise HTTPException(status_code=400, detail="Question cannot be empty")
        
        # Simple mock response for testing
        mock_sql = f"-- Generated SQL for: {user_question}\nSELECT * FROM your_table WHERE condition = 'value';"
        
        return SQLResponse(
            success=True,
            sql_query=mock_sql,
            question=user_question
        )
        
    except HTTPException:
        raise
    except Exception as e:
        return SQLResponse(
            success=False,
            sql_query="",
            question=request.question,
            error=f"Error generating SQL: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3001)
