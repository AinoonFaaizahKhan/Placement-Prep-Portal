import{ useEffect } from "react";
import { useState } from "react";
import { useLogin, useUser } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Code2, Loader2, Lock, User } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { api } from "@shared/routes";

const loginSchema = api.auth.login.input;

export default function Login() {
  const { mutate: login, isPending } = useLogin();
  const { data: user } = useUser();
  const [_, setLocation] = useLocation();

  const { register, handleSubmit, formState: { errors } } =
    useForm<z.infer<typeof loginSchema>>({
      resolver: zodResolver(loginSchema),
    });

  // redirect AFTER render, not during render
 // add this at top

 useEffect(() => {
  if (user) {
    setLocation("/dashboard"); // or "/dashboard"
  }
}, [user, setLocation]);



  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    login(data);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Visuals */}
      <div className="hidden lg:flex flex-col justify-center items-center bg-gradient-to-br from-background via-card to-background relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] -top-20 -left-20 animate-pulse duration-500"></div>
        
        <div className="relative z-10 text-center p-12 max-w-lg">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary to-accent mx-auto mb-8 flex items-center justify-center shadow-2xl shadow-primary/30">
            <Code2 className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-display font-bold mb-4 tracking-tight">Master the Code</h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Practice for your technical interviews with our comprehensive problem set and real-time execution environment.
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex items-center justify-center p-6 bg-background">
        <Card className="w-full max-w-md p-8 border-none shadow-none bg-transparent">
          <div className="mb-10">
            <h2 className="text-3xl font-display font-bold mb-2">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to continue your preparation</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  {...register("username")} 
                  className="pl-10 h-12 bg-card/50 border-input hover:border-primary/50 focus:border-primary transition-all"
                  placeholder="Enter your username"
                />
              </div>
              {errors.username && <p className="text-sm text-destructive">{errors.username.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  {...register("password")} 
                  type="password"
                  className="pl-10 h-12 bg-card/50 border-input hover:border-primary/50 focus:border-primary transition-all"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5" 
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              <p>Demo accounts:</p>
              <div className="flex justify-center gap-4 mt-2">
                <code className="bg-muted px-2 py-1 rounded">admin / admin</code>
                <code className="bg-muted px-2 py-1 rounded">student / student</code>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
