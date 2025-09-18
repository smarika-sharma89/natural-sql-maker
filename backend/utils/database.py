"""
Database connection utilities for Neo4j
"""
import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

class DatabaseManager:
    def __init__(self):
        self.neo4j_uri = os.getenv('NEO4J_URI')
        self.neo4j_user = os.getenv('NEO4J_USER')
        self.neo4j_password = os.getenv('NEO4J_PASSWORD')
        
        if not all([self.neo4j_uri, self.neo4j_user, self.neo4j_password]):
            raise ValueError("Missing required Neo4j environment variables")
        
        self.driver = GraphDatabase.driver(
            self.neo4j_uri, 
            auth=(self.neo4j_user, self.neo4j_password)
        )
    
    def get_driver(self):
        """Get the Neo4j driver instance"""
        return self.driver
    
    def close(self):
        """Close the database connection"""
        if self.driver:
            self.driver.close()

# Global database manager instance
db_manager = DatabaseManager()
