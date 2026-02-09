import { useProblems } from "@/hooks/use-problems";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Problems() {
  const { data: problems, isLoading } = useProblems();
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");

  const filteredProblems = problems?.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesDiff = difficulty === "all" || p.difficulty === difficulty;
    return matchesSearch && matchesDiff;
  });

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "Easy": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      case "Medium": return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20";
      case "Hard": return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
      default: return "bg-gray-500/10 text-gray-500";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Problems</h1>
          <p className="text-muted-foreground">Practice coding problems to improve your skills.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 p-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search problems..." 
            className="pl-10 bg-card/50 border-input h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={difficulty} onValueChange={setDifficulty}>
          <SelectTrigger className="w-[180px] bg-card/50">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Difficulties</SelectItem>
            <SelectItem value="Easy">Easy</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
             <div key={i} className="h-20 bg-card/50 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredProblems?.map((problem) => (
            <Link key={problem.id} href={`/problems/${problem.id}`}>
              <div className="group bg-card/50 hover:bg-card border border-white/5 hover:border-primary/50 rounded-xl p-5 transition-all duration-200 cursor-pointer flex items-center justify-between shadow-sm hover:shadow-md">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">{problem.title}</h3>
                    <Badge variant="secondary" className={cn("transition-colors", getDifficultyColor(problem.difficulty))}>
                      {problem.difficulty}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Acceptance: 84%</span>
                    <span>•</span>
                    <span>Time Limit: {problem.timeLimit}ms</span>
                  </div>
                </div>
                <div className="hidden sm:block opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0 duration-200">
                  <ArrowRight className="w-5 h-5 text-primary" />
                </div>
              </div>
            </Link>
          ))}
          {filteredProblems?.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              No problems found matching your filters.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
