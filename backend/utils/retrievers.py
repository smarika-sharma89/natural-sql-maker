"""
Vector retrieval utilities for table and column search
"""
import os
from neo4j_graphrag.retrievers import VectorRetriever
from neo4j_graphrag.embeddings import OpenAIEmbeddings
from .database import db_manager

class RetrievalManager:
    def __init__(self):
        self.openai_key = os.getenv('OPENAI_API_KEY')
        if not self.openai_key:
            raise ValueError("Missing OPENAI_API_KEY environment variable")
        
        self.embedder = OpenAIEmbeddings(
            model="text-embedding-3-small", 
            api_key=self.openai_key
        )
        
        self.driver = db_manager.get_driver()
        self.table_retriever = VectorRetriever(self.driver, "table_index", self.embedder)
        self.column_retriever = VectorRetriever(self.driver, "column_index", self.embedder)
    
    def search_tables(self, query_vector, top_k=4):
        """Search for relevant tables using vector similarity"""
        return self.table_retriever.search(query_vector, top_k=top_k)
    
    def search_columns(self, query_vector, top_k=4):
        """Search for relevant columns using vector similarity"""
        return self.column_retriever.search(query_vector, top_k=top_k)
    
    def embed_query(self, query):
        """Convert text query to vector embedding"""
        return self.embedder.embed_query(query)

# Global retrieval manager instance
retrieval_manager = RetrievalManager()
