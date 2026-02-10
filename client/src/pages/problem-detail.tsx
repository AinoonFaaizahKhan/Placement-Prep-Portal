import { useProblem } from "@/hooks/use-problems";
import { useSubmitCode, useSubmissions } from "@/hooks/use-submissions";
import { useRoute } from "wouter";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeEditor } from "@/components/code-editor";
import { Clock, Database, CheckCircle2, XCircle, AlertCircle, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Card } from "@/components/ui/card";

export default function ProblemDetail() {
  const [, params] = useRoute("/problems/:id");
  const id = Number(params?.id);
  const { toast } = useToast();
  
  const { data: problem, isLoading } = useProblem(id);
  const { data: submissions } = useSubmissions(undefined, id);
  const { mutate: submit, isPending: isSubmitting } = useSubmitCode();

  const [lastResult, setLastResult] = useState<any>(null);

  if (isLoading || !problem) {
    return <div className="h-full flex items-center justify-center">Loading problem...</div>;
  }

  const handleRun = (code: string, language: string) => {
    setLastResult({ status: "Running...", output: "Executing code against first test case..." });
    submit({
      problemId: problem.id,
      code,
      language
    }, {
      onSuccess: (data) => {
        setLastResult(data);
        toast({
          title: "Run Complete",
          description: `Result: ${data.status}`,
        });
      },
      onError: () => {
        setLastResult({ status: "Error", output: "Failed to execute code." });
      }
    });
  };

  const handleSubmit = (code: string, language: string) => {
    setLastResult(null);
    submit({
      problemId: problem.id,
      code,
      language
    }, {
      onSuccess: (data) => {
        setLastResult(data);
        if (data.status === "Accepted") {
          toast({
            title: "Success!",
            description: "Your code was accepted.",
          });
        } else {
          toast({
            title: "Result: " + data.status,
            description: "The submission returned " + data.status,
            variant: data.status === "Compilation Error" ? "destructive" : "default",
          });
        }
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Something went wrong with your submission.",
          variant: "destructive",
        });
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Accepted": return "text-green-500";
      case "Wrong Answer": return "text-red-500";
      case "Time Limit Exceeded": return "text-yellow-500";
      default: return "text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Accepted": return CheckCircle2;
      case "Wrong Answer": return XCircle;
      default: return AlertCircle;
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] lg:h-[calc(100vh-4rem)] flex flex-col lg:flex-row gap-6">
      {/* Problem Description Panel */}
      <div className="flex-1 min-w-0 flex flex-col bg-card/30 rounded-2xl border border-white/5 overflow-hidden">
        <Tabs defaultValue="description" className="flex-1 flex flex-col">
          <div className="border-b border-border/50 px-4">
            <TabsList className="bg-transparent h-12">
              <TabsTrigger value="description" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">Description</TabsTrigger>
              <TabsTrigger value="submissions" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">Submissions</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="description" className="flex-1 overflow-auto p-6 m-0">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold font-display">{problem.title}</h1>
                <Badge variant="outline" className={cn(
                  problem.difficulty === "Easy" ? "text-green-500 border-green-500/20" :
                  problem.difficulty === "Medium" ? "text-yellow-500 border-yellow-500/20" :
                  "text-red-500 border-red-500/20"
                )}>
                  {problem.difficulty}
                </Badge>
              </div>
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {problem.timeLimit}ms</span>
                <span className="flex items-center gap-1"><Database className="w-3 h-3" /> {problem.memoryLimit}MB</span>
              </div>
            </div>
            
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {problem.description}
              </ReactMarkdown>
            </div>
          </TabsContent>

          <TabsContent value="submissions" className="flex-1 overflow-auto p-0 m-0">
            <div className="divide-y divide-border/50">
              {submissions?.map((sub) => {
                const Icon = getStatusIcon(sub.status);
                return (
                  <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <Icon className={cn("w-5 h-5", getStatusColor(sub.status))} />
                      <div>
                        <p className={cn("font-medium text-sm", getStatusColor(sub.status))}>{sub.status}</p>
                        <p className="text-xs text-muted-foreground">
                          {sub.createdAt ? new Date(sub.createdAt).toLocaleString() : '-'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p>{sub.language}</p>
                      <p>{sub.executionTime ? `${sub.executionTime}ms` : '-'}</p>
                    </div>
                  </div>
                );
              })}
              {submissions?.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  No submissions yet. Give it a try!
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Code Editor Panel */}
      <div className="flex-1 min-w-0 lg:h-full flex flex-col gap-4">
         <div className="flex-1 min-h-0">
           <CodeEditor 
              initialLanguage="python" 
              onRun={handleRun} 
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
           />
         </div>
         
         {lastResult && (
           <Card className="p-4 bg-black/40 border-white/5 font-mono text-sm overflow-auto max-h-[200px]">
             <div className="flex items-center justify-between mb-2">
               <div className="flex items-center gap-2">
                 <PlayCircle className="w-4 h-4 text-primary" />
                 <span className="font-semibold">Execution Output</span>
               </div>
               <Badge variant="outline" className={cn(
                 lastResult.status === "Accepted" ? "text-green-500 border-green-500/20" : "text-red-500 border-red-500/20"
               )}>
                 {lastResult.status}
               </Badge>
             </div>
             <pre className="text-muted-foreground whitespace-pre-wrap">
               {lastResult.output || "No output returned"}
             </pre>
             {lastResult.executionTime !== undefined && (
               <div className="mt-2 pt-2 border-t border-white/5 text-[10px] text-muted-foreground flex gap-4">
                 <span>Time: {lastResult.executionTime}ms</span>
               </div>
             )}
           </Card>
         )}
      </div>
    </div>
  );
}
