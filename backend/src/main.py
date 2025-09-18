"""
FastAPI application for Natural SQL Maker
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys
import os

# Add the parent directory to the path to import utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.database import db_manager
from utils.retrievers import retrieval_manager
from utils.schema_utils import simplify_results, get_schema_details_for_tables
from utils.sql_generator import sql_generator

app = FastAPI(
    title="Natural SQL Maker API",
    description="API for converting natural language questions to SQL queries",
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
    import datetime
    return HealthResponse(
        status="OK",
        message="Natural SQL Maker Backend is running",
        timestamp=datetime.datetime.now().isoformat()
    )

@app.post("/api/generate-sql", response_model=SQLResponse)
async def generate_sql(request: QuestionRequest):
    """
    Generate SQL query from natural language question
    """
    try:
        user_question = request.question.strip()
        
        if not user_question:
            raise HTTPException(status_code=400, detail="Question cannot be empty")
        
        # Step 1: Convert question to vector embedding
        query_vector = retrieval_manager.embed_query(user_question)
        
        # Step 2: Search for relevant tables
        tables = retrieval_manager.search_tables(query_vector, top_k=4)
        
        # Step 3: Simplify table results
        tables_simplified = simplify_results(tables)
        
        # Step 4: Extract table names and get schema details
        table_names_to_fetch = [t['name'] for t in tables_simplified if t['name']]
        
        if not table_names_to_fetch:
            raise HTTPException(
                status_code=404, 
                detail="No relevant tables found for the given question"
            )
        
        # Step 5: Get full schema context
        full_schema_context = get_schema_details_for_tables(table_names_to_fetch)
        
        # Step 6: Generate SQL query
        final_sql_query = sql_generator.generate_sql(user_question, full_schema_context)
        
        return SQLResponse(
            success=True,
            sql_query=final_sql_query,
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

@app.on_event("shutdown")
async def shutdown_event():
    """Clean up resources on shutdown"""
    db_manager.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3001)
