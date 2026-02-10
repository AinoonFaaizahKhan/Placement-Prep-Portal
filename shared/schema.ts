
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["student", "admin"] }).default("student").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const problems = pgTable("problems", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(), // Markdown supported
  difficulty: text("difficulty", { enum: ["Easy", "Medium", "Hard"] }).notNull(),
  company: text("company"), // e.g., "Google", "Amazon"
  timeLimit: integer("time_limit").default(1000).notNull(), // ms
  memoryLimit: integer("memory_limit").default(256).notNull(), // MB
  testCases: jsonb("test_cases").$type<{input: string, output: string}[]>().notNull(),
  template: jsonb("template").$type<Record<string, string>>().notNull(), // { "cpp": "...", "java": "..." }
});

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  problemId: integer("problem_id").notNull(),
  code: text("code").notNull(),
  language: text("language").notNull(),
  status: text("status", { enum: ["Pending", "Accepted", "Wrong Answer", "Time Limit Exceeded", "Compilation Error", "Runtime Error"] }).default("Pending").notNull(),
  output: text("output"),
  executionTime: integer("execution_time"), // ms
  memoryUsage: integer("memory_usage"), // KB
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  submissions: many(submissions),
}));

export const problemsRelations = relations(problems, ({ many }) => ({
  submissions: many(submissions),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  user: one(users, {
    fields: [submissions.userId],
    references: [users.id],
  }),
  problem: one(problems, {
    fields: [submissions.problemId],
    references: [problems.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertProblemSchema = createInsertSchema(problems).omit({ id: true });
export const insertSubmissionSchema = createInsertSchema(submissions).omit({ id: true, createdAt: true, status: true, output: true, executionTime: true, memoryUsage: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Problem = typeof problems.$inferSelect;
export type InsertProblem = z.infer<typeof insertProblemSchema>;
export type Submission = typeof submissions.$inferSelect;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;

// API Types
export type ExecuteCodeRequest = {
  code: string;
  language: string;
  problemId: number;
};
