import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Copy, Loader2, Send, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SQLHighlighter } from "./SQLHighlighter";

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
    
    // Simulate API call - replace with actual backend integration
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock SQL generation based on input
      const mockSQL = generateMockSQL(query);
      setSqlResult(mockSQL);
      
      toast({
        title: "SQL Generated Successfully",
        description: "Your query has been converted to SQL.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate SQL. Please try again.",
        variant: "destructive",
      });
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

  const generateMockSQL = (input: string): string => {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes("users") || lowerInput.includes("user")) {
      if (lowerInput.includes("all") || lowerInput.includes("show") || lowerInput.includes("get")) {
        return "SELECT * FROM users ORDER BY created_at DESC;";
      }
      if (lowerInput.includes("count")) {
        return "SELECT COUNT(*) as total_users FROM users;";
      }
      if (lowerInput.includes("active")) {
        return "SELECT * FROM users WHERE status = 'active' ORDER BY last_login DESC;";
      }
    }
    
    if (lowerInput.includes("orders") || lowerInput.includes("order")) {
      if (lowerInput.includes("total") || lowerInput.includes("sum")) {
        return "SELECT SUM(amount) as total_revenue FROM orders WHERE status = 'completed';";
      }
      if (lowerInput.includes("recent") || lowerInput.includes("latest")) {
        return "SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;";
      }
    }
    
    if (lowerInput.includes("products") || lowerInput.includes("product")) {
      if (lowerInput.includes("top") || lowerInput.includes("best")) {
        return "SELECT p.*, COUNT(oi.product_id) as sales_count FROM products p LEFT JOIN order_items oi ON p.id = oi.product_id GROUP BY p.id ORDER BY sales_count DESC LIMIT 5;";
      }
    }
    
    // Default response
    return "SELECT column1, column2, column3 FROM table_name WHERE condition = 'value' ORDER BY column1 ASC;";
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
              placeholder="e.g., Show me all active users sorted by registration date"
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
            "Show all users from the last 30 days",
            "Count total orders by status",
            "Find top 5 best-selling products",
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