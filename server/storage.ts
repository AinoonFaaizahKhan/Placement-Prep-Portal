import { hashPassword } from "./auth";
import { User, InsertUser, Problem, InsertProblem, Submission, InsertSubmission, users, problems, submissions } from "@shared/schema";
import session from "express-session";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

function normalizeTestCases(
  testCases: any
): { input: string; output: string }[] {
  if (!testCases) return [];

  if (Array.isArray(testCases)) {
    return testCases as { input: string; output: string }[];
  }

  return Object.values(testCases) as { input: string; output: string }[];
}


const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getProblems(): Promise<Problem[]>;
  getProblem(id: number): Promise<Problem | undefined>;
  createProblem(problem: InsertProblem): Promise<Problem>;
  updateProblem(id: number, problem: Partial<InsertProblem>): Promise<Problem>;
  deleteProblem(id: number): Promise<void>;

  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmissions(userId?: number, problemId?: number): Promise<(Submission & { problemTitle: string })[]>;
  getSubmission(id: number): Promise<Submission | undefined>;
  
  getLeaderboard(): Promise<{ username: string; solved: number; score: number }[]>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await hashPassword(insertUser.password);
  
    const [user] = await db.insert(users).values({
      ...insertUser,
      password: hashedPassword,
    }).returning();
  
    return user;
  }
  

  async getProblems(): Promise<Problem[]> {
    return db.select().from(problems).orderBy(problems.id);
  }

  async getProblem(id: number): Promise<Problem | undefined> {
    const [problem] = await db.select().from(problems).where(eq(problems.id, id));
    return problem;
  }

  async createProblem(problem: InsertProblem): Promise<Problem> {
    const fixedProblem = {
      ...problem,
      testCases: normalizeTestCases(problem.testCases),
    } satisfies InsertProblem;
  
    const [newProblem] = await db
      .insert(problems)
      .values(fixedProblem)
      .returning();
  
    return newProblem;
  }
  
  async updateProblem(
    id: number,
    problem: Partial<InsertProblem>
  ): Promise<Problem> {
    const fixedProblem = {
      ...problem,
      ...(problem.testCases && {
        testCases: normalizeTestCases(problem.testCases),
      }),
    } satisfies Partial<InsertProblem>;
  
    const [updated] = await db
      .update(problems)
      .set(fixedProblem)
      .where(eq(problems.id, id))
      .returning();
  
    return updated;
  }
  
  

  async deleteProblem(id: number): Promise<void> {
    await db.delete(problems).where(eq(problems.id, id));
  }

  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const [sub] = await db.insert(submissions).values(submission).returning();
    return sub;
  }

  async getSubmissions(userId?: number, problemId?: number): Promise<(Submission & { problemTitle: string })[]> {
    const query = db
      .select({
        id: submissions.id,
        userId: submissions.userId,
        problemId: submissions.problemId,
        code: submissions.code,
        language: submissions.language,
        status: submissions.status,
        output: submissions.output,
        executionTime: submissions.executionTime,
        memoryUsage: submissions.memoryUsage,
        createdAt: submissions.createdAt,
        problemTitle: problems.title,
      })
      .from(submissions)
      .innerJoin(problems, eq(submissions.problemId, problems.id));

    if (userId) {
      query.where(eq(submissions.userId, userId));
    }
    
    const results = await query.orderBy(desc(submissions.createdAt));
    if (userId && problemId) {
      return results.filter(s => s.userId === userId && s.problemId === problemId);
    }
    return results;
  }

  async getSubmission(id: number): Promise<Submission | undefined> {
    const [sub] = await db.select().from(submissions).where(eq(submissions.id, id));
    return sub;
  }

  async getLeaderboard(): Promise<{ username: string; solved: number; score: number }[]> {
    // This is a complex query.
    // Count distinct problems solved (status = 'Accepted') per user.
    // Score could be just number of solved.
    
    // Drizzle aggregation:
    const results = await db
      .select({
        username: users.username,
        solved: sql<number>`count(distinct ${submissions.problemId})`.mapWith(Number),
        score: sql<number>`count(distinct ${submissions.problemId}) * 10`.mapWith(Number), // 10 pts per problem
      })
      .from(submissions)
      .innerJoin(users, eq(submissions.userId, users.id))
      .where(eq(submissions.status, "Accepted"))
      .groupBy(users.username)
      .orderBy(desc(sql`count(distinct ${submissions.problemId})`));

    return results;
  }
}

export const storage = new DatabaseStorage();
