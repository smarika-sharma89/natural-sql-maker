"""
Schema utilities for retrieving and formatting database schema information
"""
import ast
from .database import db_manager

def simplify_results(retriever_results):
    """
    Simplify retriever results to extract relevant information
    """
    simplified = []
    for item in retriever_results.items:
        # Convert string content to dict
        try:
            content_dict = ast.literal_eval(item.content)  # safer than eval
        except:
            content_dict = {"name": item.content, "description": ""}

        simplified.append({
            "name": content_dict.get("name"),
            "description": content_dict.get("description"),
            "id": item.metadata.get("id"),
            "labels": item.metadata.get("nodeLabels"),
        })
    return simplified

def get_schema_details_for_tables(table_names):
    """
    Takes a list of table names and retrieves their full schema
    (columns, descriptions, relationships) from Neo4j.
    """
    if not table_names:
        return "-- No tables provided to fetch schema for."

    # This query now uses a standard MATCH for relationships to be precise.
    cypher_query = """
    UNWIND $table_names AS table_name
    MATCH (t:Table {name: table_name})
    WITH COLLECT(DISTINCT t) AS matchedTables

    UNWIND matchedTables AS t
    OPTIONAL MATCH (t)-[:HAS_COLUMN]->(c:Column)
    WITH t, matchedTables, COLLECT({name: c.name, type: c.type, description: c.description}) AS columns
    WITH matchedTables, COLLECT({name: t.name, description: t.description, columns: columns}) AS table_details

    // Use MATCH instead of OPTIONAL MATCH to find only existing relationships
    MATCH (t1:Table)-[r:LINKS_TO]->(t2:Table)
    WHERE t1.name IN $table_names AND t2.name IN $table_names
    WITH table_details, COLLECT(DISTINCT {from_table: t1.name, to_table: t2.name, from_col: r.from_column, to_col: r.to_column}) AS relationships

    RETURN table_details, relationships
    """

    driver = db_manager.get_driver()
    with driver.session() as session:
        result = session.run(cypher_query, table_names=table_names)
        record = result.single()

        if not record or not record["table_details"]:
            return "-- No schema details found for the provided tables in the knowledge graph."

        table_details = record["table_details"]
        relationships = record["relationships"]

        # --- Formatting ---
        formatted_schema = ["-- This is the schema of the relevant tables, columns, and their relationships:"]
        if relationships:
            formatted_schema.append("\n-- Relationships:")
            unique_rels = {f"-- {rel['from_table']}.{rel['from_col']} can be joined with {rel['to_table']}.{rel['to_col']}" for rel in relationships if rel['from_table']}
            formatted_schema.extend(sorted(list(unique_rels)))

        formatted_schema.append("\n-- Table Definitions:")
        for table in sorted(table_details, key=lambda x: x['name']):
            formatted_schema.append(f"-- Table: {table['name']} (Description: {table.get('description', 'N/A')})")
            table_def = f"CREATE TABLE {table['name']} (\n"
            column_defs = []
            if table['columns'] and table['columns'][0].get('name'):
                for col in sorted(table['columns'], key=lambda x: x['name']):
                    col_desc = f" -- {col.get('description', 'NA')}"
                    column_defs.append(f"  {col['name']} {col.get('type', 'UNKNOWN')},{col_desc}")
            table_def += "\n".join(column_defs)
            table_def += "\n);"
            formatted_schema.append(table_def)

        return "\n".join(formatted_schema)
