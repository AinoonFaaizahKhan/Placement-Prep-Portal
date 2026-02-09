import { exec } from "child_process";
import fs from "fs/promises";
import path from "path";
import { promisify } from "util";
import { v4 as uuidv4 } from "uuid";

const execAsync = promisify(exec);

export type ExecutionResult = {
  status: "Accepted" | "Wrong Answer" | "Time Limit Exceeded" | "Compilation Error" | "Runtime Error";
  output: string;
  executionTime: number; // ms
};

const TEMP_DIR = "/tmp/code_execution";

// Ensure temp dir exists
(async () => {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  } catch (e) {
    console.error("Failed to create temp dir:", e);
  }
})();

export class CodeExecutor {
  async execute(
    code: string,
    language: string,
    input: string,
    expectedOutput: string,
    timeLimit: number = 1000
  ): Promise<ExecutionResult> {
    const id = uuidv4();
    const sessionDir = path.join(TEMP_DIR, id);
    await fs.mkdir(sessionDir, { recursive: true });

    try {
      let runCommand = "";
      let compileCommand = "";
      let fileName = "";

      switch (language.toLowerCase()) {
        case "python":
          fileName = "main.py";
          runCommand = `python3 ${fileName}`;
          break;
        case "c":
          fileName = "main.c";
          compileCommand = `gcc ${fileName} -o main`;
          runCommand = `./main`;
          break;
        case "cpp":
          fileName = "main.cpp";
          compileCommand = `g++ ${fileName} -o main`;
          runCommand = `./main`;
          break;
        case "java":
          fileName = "Main.java";
          compileCommand = `javac ${fileName}`;
          runCommand = `java Main`;
          break;
        default:
          return { status: "Runtime Error", output: "Unsupported language", executionTime: 0 };
      }

      await fs.writeFile(path.join(sessionDir, fileName), code);
      if (input) {
        await fs.writeFile(path.join(sessionDir, "input.txt"), input);
      }

      // Compilation
      if (compileCommand) {
        try {
          await execAsync(compileCommand, { cwd: sessionDir });
        } catch (e: any) {
          return {
            status: "Compilation Error",
            output: e.stderr || e.message,
            executionTime: 0,
          };
        }
      }

      // Execution
      const startTime = process.hrtime();
      try {
        const cmd = input 
          ? `${runCommand} < input.txt`
          : runCommand;
        
        const { stdout, stderr } = await execAsync(cmd, { 
          cwd: sessionDir,
          timeout: timeLimit,
          maxBuffer: 1024 * 1024, // 1MB output limit
        });

        const endTime = process.hrtime(startTime);
        const executionTime = Math.round((endTime[0] * 1000) + (endTime[1] / 1000000));

        if (stderr) {
          return { status: "Runtime Error", output: stderr, executionTime };
        }

        const trimmedOutput = stdout.trim();
        const trimmedExpected = expectedOutput.trim();

        if (trimmedOutput === trimmedExpected) {
          return { status: "Accepted", output: trimmedOutput, executionTime };
        } else {
          return { status: "Wrong Answer", output: trimmedOutput, executionTime };
        }

      } catch (e: any) {
        const endTime = process.hrtime(startTime);
        const executionTime = Math.round((endTime[0] * 1000) + (endTime[1] / 1000000));
        
        if (e.killed || e.signal === "SIGTERM") {
          return { status: "Time Limit Exceeded", output: "Execution timed out", executionTime: timeLimit };
        }
        return { status: "Runtime Error", output: e.stderr || e.message, executionTime };
      }

    } catch (err: any) {
      return { status: "Runtime Error", output: err.message, executionTime: 0 };
    } finally {
      // Cleanup
      try {
        await fs.rm(sessionDir, { recursive: true, force: true });
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  }
}

export const executor = new CodeExecutor();
