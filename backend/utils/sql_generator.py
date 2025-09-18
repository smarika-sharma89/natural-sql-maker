"""
SQL generation utilities using OpenAI
"""
import os
import openai
from dotenv import load_dotenv

load_dotenv()

class SQLGenerator:
    def __init__(self):
        self.openai_key = os.getenv('OPENAI_API_KEY')
        if not self.openai_key:
            raise ValueError("Missing OPENAI_API_KEY environment variable")
        
        openai.api_key = self.openai_key
        self.client = openai.OpenAI(api_key=self.openai_key)
    
    def generate_sql(self, user_question, schema_context):
        """
        Generates an SQL query using the OpenAI API and the retrieved schema.
        """
        # Create the prompt for the ChatCompletion endpoint
        messages = [
            {
                "role": "system",
                "content": "You are an expert PostgreSQL developer. Based on the provided database schema and the user's question, write a valid SQL query. Only use tables and columns mentioned in the schema context. Based on the provided database schema and the user's question, write a valid SQL query. Only use tables and columns mentioned in the schema context.\n Make sure when you're aggrigating using group by or order by or any, use unique key identifier of that table."
            },
            {
                "role": "user",
                "content": f"""
                ### SCHEMA CONTEXT
                {schema_context}

                ### USER QUESTION
                {user_question}

                ### SQL QUERY
                """
            }
        ]

        # Call the OpenAI API
        response = self.client.chat.completions.create(
            model="gpt-4-turbo",  # Or another model like gpt-3.5-turbo
            messages=messages,
            temperature=0, # Use a low temperature for deterministic, factual output
            max_tokens=500
        )

        # Extract the SQL query from the response
        sql_query = response.choices[0].message.content.strip().replace("```sql", "").replace("```", "")
        return sql_query

# Global SQL generator instance
sql_generator = SQLGenerator()
