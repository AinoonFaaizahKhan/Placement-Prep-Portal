import Editor from "@monaco-editor/react";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Loader2, RotateCcw, CheckCircle2 } from "lucide-react";

interface CodeEditorProps {
  initialCode?: string;
  initialLanguage?: string;
  isSubmitting?: boolean;
  onRun: (code: string, language: string) => void;
  onSubmit: (code: string, language: string) => void;
}

const TEMPLATES: Record<string, string> = {
  python: `def solve():\n    print("Hello World")\n\nif __name__ == "__main__":\n    solve()`,
  javascript: `function solve() {\n    console.log("Hello World");\n}\n\nsolve();`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello World" << endl;\n    return 0;\n}`,
  java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}`,
  c: `#include <stdio.h>\n\nint main() {\n    printf("Hello World\\n");\n    return 0;\n}`
};

export function CodeEditor({ initialCode, initialLanguage = "python", isSubmitting, onRun, onSubmit }: CodeEditorProps) {
  const [language, setLanguage] = useState(initialLanguage);
  const [code, setCode] = useState(initialCode || TEMPLATES[initialLanguage]);

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    // Only reset code if it matches a default template to avoid losing user work
    // In a real app we might want to prompt or save code per language
    setCode(TEMPLATES[value]); 
  };

  const handleReset = () => {
    setCode(TEMPLATES[language]);
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center justify-between bg-card p-2 rounded-xl border">
        <div className="flex items-center gap-2">
          <Select value={language} onValueChange={handleLanguageChange}>
            <SelectTrigger className="w-[140px] border-none bg-background shadow-none focus:ring-0">
              <SelectValue placeholder="Select Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="python">Python</SelectItem>
              <SelectItem value="cpp">C++</SelectItem>
              <SelectItem value="c">C</SelectItem>
              <SelectItem value="java">Java</SelectItem>
            </SelectContent>
          </Select>
          <div className="h-6 w-px bg-border mx-2" />
          <Button variant="ghost" size="icon" onClick={handleReset} title="Reset Code">
            <RotateCcw className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline"
            onClick={() => onRun(code, language)} 
            disabled={isSubmitting}
            className="font-semibold"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Run
          </Button>
          <Button 
            onClick={() => onSubmit(code, language)} 
            disabled={isSubmitting}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold shadow-lg shadow-green-900/20"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mr-2" />
            )}
            Submit
          </Button>
        </div>
      </div>

      <Card className="flex-1 overflow-hidden border-0 shadow-xl shadow-black/20 ring-1 ring-white/10">
        <Editor
          height="100%"
          language={language === "c" || language === "cpp" ? "cpp" : language}
          value={code}
          onChange={(value) => setCode(value || "")}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', monospace",
            padding: { top: 20 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            roundedSelection: true,
          }}
        />
      </Card>
    </div>
  );
}
