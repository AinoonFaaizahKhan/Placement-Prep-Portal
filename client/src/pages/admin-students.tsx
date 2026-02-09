import { useRegisterStudent } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@shared/routes";
import { Loader2, UserPlus } from "lucide-react";

const registerSchema = api.users.create.input;

export default function AdminStudents() {
  const { mutate: registerStudent, isPending } = useRegisterStudent();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student' }
  });

  const onSubmit = (data: z.infer<typeof registerSchema>) => {
    registerStudent(data, {
      onSuccess: () => reset()
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold">Manage Students</h1>
        <p className="text-muted-foreground">Register new students to the platform</p>
      </div>

      <Card className="p-6 bg-card/50 border-white/5">
        <div className="flex items-center gap-2 mb-6 text-lg font-semibold">
           <UserPlus className="w-5 h-5 text-primary" />
           <h3>Register New Student</h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input {...register("name")} placeholder="John Doe" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Username</Label>
            <Input {...register("username")} placeholder="johndoe" />
            {errors.username && <p className="text-sm text-destructive">{errors.username.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <Input type="password" {...register("password")} placeholder="••••••••" />
            {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Create Account"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
