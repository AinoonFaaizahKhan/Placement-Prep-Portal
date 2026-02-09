import { useProblems, useCreateProblem, useDeleteProblem } from "@/hooks/use-problems";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Edit2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@shared/routes";
import { z } from "zod";
import { useState } from "react";
import { Card } from "@/components/ui/card";

const problemSchema = api.problems.create.input;

export default function AdminProblems() {
  const { data: problems, isLoading } = useProblems();
  const { mutate: deleteProblem } = useDeleteProblem();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Manage Problems</h1>
          <p className="text-muted-foreground">Create and manage coding challenges</p>
        </div>
        <CreateProblemDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      </div>

      <Card className="bg-card/50 border-white/5">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead>Title</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Limits</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow>
                 <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell>
               </TableRow>
            ) : problems?.map((problem) => (
              <TableRow key={problem.id} className="border-white/5 hover:bg-white/5">
                <TableCell className="font-medium">{problem.title}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    problem.difficulty === "Easy" ? "bg-green-500/10 text-green-500" :
                    problem.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500" :
                    "bg-red-500/10 text-red-500"
                  }`}>
                    {problem.difficulty}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {problem.timeLimit}ms / {problem.memoryLimit}MB
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 hover:text-destructive"
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this problem?')) {
                          deleteProblem(problem.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function CreateProblemDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (o: boolean) => void }) {
  const { mutate: create, isPending } = useCreateProblem();
  const { register, handleSubmit, reset, setValue } = useForm<z.infer<typeof problemSchema>>({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      timeLimit: 1000,
      memoryLimit: 256,
      testCases: [{ input: "1 2", output: "3" }],
      template: { python: "print('Hello')" }
    }
  });

  const onSubmit = (data: z.infer<typeof problemSchema>) => {
    create(data, {
      onSuccess: () => {
        onOpenChange(false);
        reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" />
          New Problem
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Problem</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input {...register("title")} placeholder="Two Sum" />
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select onValueChange={(v) => setValue("difficulty", v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description (Markdown)</Label>
            <Textarea {...register("description")} className="h-32 font-mono text-xs" placeholder="## Problem Description..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Time Limit (ms)</Label>
              <Input type="number" {...register("timeLimit", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>Memory Limit (MB)</Label>
              <Input type="number" {...register("memoryLimit", { valueAsNumber: true })} />
            </div>
          </div>

          <div className="space-y-2">
             <Label>Test Cases (JSON)</Label>
             <Textarea 
                className="font-mono text-xs"
                defaultValue={JSON.stringify([{input: "1 2", output: "3"}], null, 2)}
                onChange={(e) => {
                  try {
                    setValue("testCases", JSON.parse(e.target.value));
                  } catch {}
                }}
             />
             <p className="text-xs text-muted-foreground">Enter valid JSON array of input/output objects</p>
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Create Problem
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
