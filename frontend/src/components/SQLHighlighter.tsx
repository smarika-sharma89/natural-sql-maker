interface SQLHighlighterProps {
  sql: string;
}

export const SQLHighlighter = ({ sql }: SQLHighlighterProps) => {
  const highlightSQL = (sqlString: string) => {
    const keywords = [
      'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN',
      'GROUP BY', 'ORDER BY', 'HAVING', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'DROP', 'ALTER',
      'INDEX', 'TABLE', 'DATABASE', 'AS', 'AND', 'OR', 'NOT', 'IN', 'EXISTS', 'BETWEEN', 'LIKE',
      'IS', 'NULL', 'TRUE', 'FALSE', 'DISTINCT', 'LIMIT', 'OFFSET', 'UNION', 'ALL', 'CASE', 'WHEN',
      'THEN', 'ELSE', 'END', 'IF', 'ASC', 'DESC'
    ];
    
    const functions = [
      'COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'ROUND', 'FLOOR', 'CEIL', 'ABS', 'UPPER', 'LOWER',
      'LENGTH', 'SUBSTRING', 'CONCAT', 'REPLACE', 'TRIM', 'NOW', 'DATE', 'YEAR', 'MONTH', 'DAY'
    ];

    let highlighted = sqlString;
    
    // Highlight keywords
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      highlighted = highlighted.replace(regex, `<span class="sql-keyword">${keyword.toUpperCase()}</span>`);
    });
    
    // Highlight functions
    functions.forEach(func => {
      const regex = new RegExp(`\\b${func}\\s*\\(`, 'gi');
      highlighted = highlighted.replace(regex, (match) => 
        `<span class="sql-function">${match.replace(/\s*\(/, '')}</span>(`
      );
    });
    
    // Highlight strings (single quotes)
    highlighted = highlighted.replace(/'([^']*)'/g, '<span class="sql-string">\'$1\'</span>');
    
    // Highlight numbers
    highlighted = highlighted.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="sql-number">$1</span>');
    
    // Highlight comments
    highlighted = highlighted.replace(/--.*$/gm, '<span class="sql-comment">$&</span>');
    highlighted = highlighted.replace(/\/\*[\s\S]*?\*\//g, '<span class="sql-comment">$&</span>');
    
    return highlighted;
  };

  return (
    <div className="relative">
      <pre className="bg-muted rounded-lg p-6 overflow-x-auto">
        <code 
          className="font-mono text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlightSQL(sql) }}
        />
      </pre>
    </div>
  );
};