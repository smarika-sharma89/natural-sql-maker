import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Copy, Loader2, Send, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SQLHighlighter } from "./SQLHighlighter";

// API configuration
const API_BASE_URL = "http://localhost:3001";

interface SQLResponse {
  success: boolean;
  sql_query: string;
  question: string;
  error?: string;
}

export const SQLGenerator = () => {
  const [query, setQuery] = useState("");
  const [sqlResult, setSqlResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setSqlResult(""); // Clear previous results
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/generate-sql`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: query.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: SQLResponse = await response.json();
      
      if (data.success) {
        setSqlResult(data.sql_query);
        toast({
          title: "SQL Generated Successfully",
          description: "Your query has been converted to SQL.",
        });
      } else {
        throw new Error(data.error || "Failed to generate SQL");
      }
    } catch (error) {
      console.error("Error generating SQL:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate SQL. Please try again.",
        variant: "destructive",
      });
      
      // Show a fallback message
      setSqlResult("-- Error: Unable to generate SQL query. Please check your backend server and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sqlResult);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      
      toast({
        title: "Copied to clipboard",
        description: "SQL query copied successfully.",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center mb-4">
          <div className="p-3 rounded-full gradient-primary shadow-glow">
            <Database className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
          Text-to-SQL Generator
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Transform your natural language questions into precise SQL queries instantly. 
          Just describe what you want to find, and we'll generate the SQL for you.
        </p>
      </div>

      {/* Input Form */}
      <Card className="gradient-card shadow-medium border-0 p-8 mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="query" className="text-sm font-medium text-foreground">
              What would you like to query?
            </label>
            <Textarea
              id="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., How many projects are there in each tenant?"
              className="min-h-[120px] resize-none text-base leading-relaxed transition-smooth focus:shadow-glow"
              autoFocus
            />
          </div>
          
          <Button
            type="submit"
            disabled={!query.trim() || isLoading}
            className="w-full sm:w-auto gradient-primary text-white font-semibold px-8 py-3 rounded-lg transition-smooth hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating SQL...
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Generate SQL
              </>
            )}
          </Button>
        </form>
      </Card>

      {/* Results */}
      {(sqlResult || isLoading) && (
        <Card className="gradient-card shadow-medium border-0 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-foreground">Generated SQL</h2>
            {sqlResult && (
              <Button
                onClick={copyToClipboard}
                variant="outline"
                size="sm"
                className={`transition-smooth ${
                  isCopied ? "copy-success" : "hover:bg-accent"
                }`}
              >
                <Copy className="w-4 h-4 mr-2" />
                {isCopied ? "Copied!" : "Copy"}
              </Button>
            )}
          </div>
          
          {isLoading ? (
            <div className="bg-muted rounded-lg p-6">
              <div className="animate-pulse-soft text-muted-foreground font-mono">
                Generating your SQL query...
              </div>
            </div>
          ) : (
            <SQLHighlighter sql={sqlResult} />
          )}
        </Card>
      )}

      {/* Examples */}
      <div className="mt-12 text-center">
        <h3 className="text-lg font-semibold text-foreground mb-4">Try these examples:</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "How many projects are there in each tenant?",
            "What is the total plan budget of project kyarry test?",
            "Who is the client in project kyarry test?"
          ].map((example, index) => (
            <button
              key={index}
              onClick={() => setQuery(example)}
              className="p-3 text-sm bg-accent rounded-lg hover:bg-accent-foreground/10 transition-smooth text-left"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
