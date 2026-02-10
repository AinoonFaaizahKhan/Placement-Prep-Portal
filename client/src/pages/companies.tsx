import { useProblems } from "@/hooks/use-problems";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Search, Building2, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function Companies() {
  const { data: problems, isLoading } = useProblems();
  const [search, setSearch] = useState("");

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-muted-foreground">Loading companies...</div>;
  }

  // Group problems by company
  const companiesMap = (problems || []).reduce((acc: Record<string, any[]>, prob) => {
    if (prob.company) {
      if (!acc[prob.company]) acc[prob.company] = [];
      acc[prob.company].push(prob);
    }
    return acc;
  }, {});

  const companies = Object.keys(companiesMap).filter(c => 
    c.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Company-wise Questions</h1>
          <p className="text-muted-foreground mt-2">Practice questions asked by top tech companies.</p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search companies..." 
            className="pl-9 bg-card/50 border-white/5"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map((company) => (
          <Card key={company} className="p-6 border-white/5 bg-card/50 backdrop-blur-sm hover-elevate group overflow-hidden">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{company}</h3>
                <p className="text-xs text-muted-foreground">{companiesMap[company].length} Questions</p>
              </div>
            </div>

            <div className="space-y-3">
              {companiesMap[company].slice(0, 3).map((prob) => (
                <Link key={prob.id} href={`/problems/${prob.id}`}>
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group/item">
                    <span className="text-sm font-medium group-hover/item:text-primary transition-colors">{prob.title}</span>
                    <Badge variant="outline" className="text-[10px] h-4">
                      {prob.difficulty}
                    </Badge>
                  </div>
                </Link>
              ))}
              {companiesMap[company].length > 3 && (
                <p className="text-xs text-center text-muted-foreground pt-2">
                  + {companiesMap[company].length - 3} more questions
                </p>
              )}
            </div>
            
            <div className="mt-6 pt-6 border-t border-white/5">
               <button className="w-full py-2 rounded-lg bg-primary/5 text-primary text-sm font-medium hover:bg-primary/10 transition-colors flex items-center justify-center gap-2">
                  View All Questions
                  <ChevronRight className="w-4 h-4" />
               </button>
            </div>
          </Card>
        ))}
      </div>

      {companies.length === 0 && (
        <div className="text-center py-20 bg-card/20 rounded-2xl border border-dashed border-white/10">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium text-muted-foreground">No companies found</h3>
          <p className="text-sm text-muted-foreground/60">Try searching for a different company name.</p>
        </div>
      )}
    </div>
  );
}
