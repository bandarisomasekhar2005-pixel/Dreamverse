import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Send, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { Problem, Language, ParamType, ReturnType } from "@/data/problems";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/dv/AuthProvider";

interface TestResult { passed: boolean; input: string; expected: string; got: string; error?: string }

const LANGS: Language[] = ["JavaScript", "TypeScript", "Python", "Java", "C++"];
const MONACO_LANG: Record<Language, string> = {
  JavaScript: "javascript",
  TypeScript: "typescript",
  Python: "python",
  Java: "java",
  "C++": "cpp",
};

// Judge0 CE public instance
const JUDGE0 = "https://ce.judge0.com";
const JUDGE0_LANG_ID: Record<Language, number> = {
  JavaScript: 93, // Node 18
  TypeScript: 94, // TS 5.0
  Python: 92,     // 3.11
  Java: 91,       // JDK 17
  "C++": 105,     // GCC 14
};

// ---------- Output normalization ----------
const normalize = (s: string) => s.replace(/\s+/g, "").toLowerCase();
const compareOutputs = (got: string, expected: any): boolean => {
  const expStr = JSON.stringify(expected);
  if (normalize(got) === normalize(expStr)) return true;
  try {
    const parsed = JSON.parse(got.trim());
    return JSON.stringify(parsed) === expStr;
  } catch { return false; }
};

// ---------- Java harness builder ----------
const javaInputLiteral = (val: any, type: ParamType): string => {
  if (type === "int") return String(val);
  if (type === "string") return JSON.stringify(val);
  if (type === "bool") return val ? "true" : "false";
  if (type === "int[]") return `new int[]{${(val as number[]).join(",")}}`;
  if (type === "int[][]") return `new int[][]{${(val as number[][]).map(r => `{${r.join(",")}}`).join(",")}}`;
  return "null";
};
const javaPrintResult = (returns: ReturnType): string => {
  if (returns === "int" || returns === "bool") return `System.out.println(__r);`;
  if (returns === "string") return `System.out.println("\\"" + __r.replace("\\\\","\\\\\\\\").replace("\\"","\\\\\\"") + "\\"");`;
  if (returns === "int[]") return `System.out.println(java.util.Arrays.toString(__r).replace(" ",""));`;
  if (returns === "int[][]") return `{StringBuilder sb=new StringBuilder("[");for(int i=0;i<__r.length;i++){if(i>0)sb.append(",");sb.append(java.util.Arrays.toString(__r[i]).replace(" ",""));}sb.append("]");System.out.println(sb.toString());}`;
  if (returns === "string[]") {
    // works for both String[] and List<String>
    return `{StringBuilder sb=new StringBuilder("[");java.util.List<String> __l = (__r instanceof java.util.List)?(java.util.List<String>)(Object)__r:java.util.Arrays.asList((String[])(Object)__r);for(int i=0;i<__l.size();i++){if(i>0)sb.append(",");sb.append("\\"").append(__l.get(i)).append("\\"");}sb.append("]");System.out.println(sb.toString());}`;
  }
  return `System.out.println(__r);`;
};
const javaReturnType = (returns: ReturnType): string => {
  if (returns === "int") return "int";
  if (returns === "bool") return "boolean";
  if (returns === "string") return "String";
  if (returns === "int[]") return "int[]";
  if (returns === "int[][]") return "int[][]";
  if (returns === "string[]") return "Object"; // accept either List<String> or String[]
  return "Object";
};

const buildJavaHarness = (userCode: string, fnName: string, sig: { params: ParamType[]; returns: ReturnType }, input: any[]): string => {
  // userCode must contain a `class Solution { ... }`. We append a Main class.
  const args = sig.params.map((t, i) => javaInputLiteral(input[i], t)).join(", ");
  const retType = javaReturnType(sig.returns);
  const main = `
public class Main {
  public static void main(String[] args) {
    Solution __s = new Solution();
    ${retType} __r = __s.${fnName}(${args});
    ${javaPrintResult(sig.returns)}
  }
}
`;
  return userCode + "\n" + main;
};

// ---------- C++ harness builder ----------
const cppInputLiteral = (val: any, type: ParamType): string => {
  if (type === "int") return String(val);
  if (type === "bool") return val ? "true" : "false";
  if (type === "string") return JSON.stringify(val);
  if (type === "int[]") return `vector<int>{${(val as number[]).join(",")}}`;
  if (type === "int[][]") return `vector<vector<int>>{${(val as number[][]).map(r => `{${r.join(",")}}`).join(",")}}`;
  return "{}";
};
const cppPrintResult = (returns: ReturnType): string => {
  if (returns === "int") return `cout << __r;`;
  if (returns === "bool") return `cout << (__r?"true":"false");`;
  if (returns === "string") return `cout << "\\"" << __r << "\\"";`;
  if (returns === "int[]") return `cout << "["; for(size_t i=0;i<__r.size();i++){if(i)cout<<",";cout<<__r[i];} cout<<"]";`;
  if (returns === "int[][]") return `cout << "["; for(size_t i=0;i<__r.size();i++){if(i)cout<<",";cout<<"[";for(size_t j=0;j<__r[i].size();j++){if(j)cout<<",";cout<<__r[i][j];}cout<<"]";} cout<<"]";`;
  if (returns === "string[]") return `cout << "["; for(size_t i=0;i<__r.size();i++){if(i)cout<<",";cout<<"\\""<<__r[i]<<"\\"";} cout<<"]";`;
  return `cout << __r;`;
};

const buildCppHarness = (userCode: string, fnName: string, sig: { params: ParamType[]; returns: ReturnType }, input: any[]): string => {
  // Bind each arg to a named variable so non-const refs (e.g. vector<int>&) compile.
  const cppType = (t: ParamType): string => {
    if (t === "int") return "int";
    if (t === "bool") return "bool";
    if (t === "string") return "string";
    if (t === "int[]") return "vector<int>";
    if (t === "int[][]") return "vector<vector<int>>";
    return "auto";
  };
  const decls = sig.params.map((t, i) => `${cppType(t)} __a${i} = ${cppInputLiteral(input[i], t)};`).join("\n  ");
  const args = sig.params.map((_, i) => `__a${i}`).join(", ");
  const main = `
int main(){
  Solution __s;
  ${decls}
  auto __r = __s.${fnName}(${args});
  ${cppPrintResult(sig.returns)}
  cout << endl;
  return 0;
}
`;
  return userCode + "\n" + main;
};

// ---------- Python harness ----------
const buildPyHarness = (userCode: string, fnName: string, input: any[]): string => {
  const argsJson = JSON.stringify(input);
  return `import json\n${userCode}\n\n_args = json.loads(r'''${argsJson}''')\n_res = ${fnName}(*_args)\nprint(json.dumps(_res))`;
};

export const CodeRunner = ({ problem }: { problem: Problem }) => {
  const { user } = useAuth();
  const [language, setLanguage] = useState<Language>("JavaScript");
  const [code, setCode] = useState(problem.starters.JavaScript);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [tab, setTab] = useState<"tests" | "console">("tests");
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    setCode(problem.starters[language]);
    setResults(null);
    setLogs([]);
  }, [language, problem.id]);

  const recordSolve = async () => {
    if (!user) return;
    await supabase.from("solved_problems").insert({
      user_id: user.id,
      problem_id: problem.id,
      problem_title: problem.title,
      difficulty: problem.difficulty,
      language,
      status: "Accepted",
    });
  };

  const buildSource = (lang: Language, testInput: any[]): string => {
    if (lang === "Python") return buildPyHarness(code, problem.fnName, testInput);
    if (lang === "Java") return buildJavaHarness(code, problem.fnName, problem.signature, testInput);
    if (lang === "C++") {
      // ensure includes; user starter already has them but be safe
      const hasInclude = /#include\s*<bits\/stdc\+\+\.h>/.test(code);
      const hasUsing = /using\s+namespace\s+std/.test(code);
      // Wrap user function in a Solution class if not present
      const hasSolutionClass = /\bclass\s+Solution\b/.test(code);
      let body = code;
      if (!hasInclude) body = `#include <bits/stdc++.h>\n` + body;
      if (!hasUsing) body = body.replace(/(#include[^\n]*\n)+/, (m) => m + "using namespace std;\n");
      if (!hasSolutionClass) {
        // wrap as struct
        body = body + `\nstruct Solution { /* no class found */ };`;
      }
      return buildCppHarness(body, problem.fnName, problem.signature, testInput);
    }
    if (lang === "JavaScript" || lang === "TypeScript") {
      // Use Node — strip TS types lightly for TS, then call function and print JSON
      const src = lang === "TypeScript"
        ? code.replace(/:\s*[A-Za-z_][\w<>\[\]\s,|&?]*(?=[,)=])/g, "").replace(/<[^<>]+>/g, "")
        : code;
      const argsJson = JSON.stringify(testInput);
      return `${src}\nconst __args = ${argsJson};\nconst __r = ${problem.fnName}(...__args);\nconsole.log(JSON.stringify(__r));`;
    }
    return code;
  };

  const runViaJudge0 = async (lang: Language, source: string): Promise<{ stdout: string; stderr: string; compile: string }> => {
    const r = await fetch(`${JUDGE0}/submissions?base64_encoded=false&wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language_id: JUDGE0_LANG_ID[lang],
        source_code: source,
      }),
    });
    if (!r.ok) throw new Error(`Judge0 HTTP ${r.status}`);
    const data = await r.json();
    return {
      stdout: (data.stdout || "").toString(),
      stderr: (data.stderr || "").toString(),
      compile: (data.compile_output || "").toString(),
    };
  };

  const runJSLocal = (testInput: any[]): { ok: boolean; got: string; err?: string } => {
    try {
      const src = language === "TypeScript"
        ? code.replace(/:\s*[A-Za-z_][\w<>\[\]\s,|&?]*(?=[,)=])/g, "").replace(/<[^<>]+>/g, "")
        : code;
      // eslint-disable-next-line no-new-func
      const fn = new Function(`${src}\nreturn ${problem.fnName};`)();
      const got = fn(...testInput.map((x) => Array.isArray(x) ? JSON.parse(JSON.stringify(x)) : x));
      return { ok: true, got: JSON.stringify(got) };
    } catch (e: any) { return { ok: false, got: "—", err: e.message }; }
  };

  const runCode = async (submit = false) => {
    setRunning(true);
    setResults(null);
    setLogs([]);
    setTab("tests");

    const res: TestResult[] = [];
    try {
      for (const t of problem.tests) {
        const inputStr = JSON.stringify(t.input).slice(1, -1);
        const expectedStr = JSON.stringify(t.expected);

        if (language === "JavaScript" || language === "TypeScript") {
          // Run locally for instant feedback
          const local = runJSLocal(t.input);
          if (!local.ok) {
            res.push({ passed: false, input: inputStr, expected: expectedStr, got: "—", error: local.err });
          } else {
            res.push({ passed: local.got === expectedStr, input: inputStr, expected: expectedStr, got: local.got });
          }
        } else {
          // Server execution via Judge0
          const source = buildSource(language, t.input);
          const out = await runViaJudge0(language, source);
          if (out.compile && out.compile.trim()) {
            res.push({ passed: false, input: inputStr, expected: expectedStr, got: "(compile error)", error: out.compile.trim().slice(0, 500) });
            continue;
          }
          if (out.stderr && out.stderr.trim()) {
            res.push({ passed: false, input: inputStr, expected: expectedStr, got: "(runtime error)", error: out.stderr.trim().slice(0, 500) });
            continue;
          }
          const stdout = out.stdout.trim();
          const passed = compareOutputs(stdout, t.expected);
          res.push({ passed, input: inputStr, expected: expectedStr, got: stdout || "(no output)" });
        }
      }
      setResults(res);
      const allPass = res.length > 0 && res.every((r) => r.passed);
      if (submit) {
        if (allPass) {
          confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, colors: ["#22c55e", "#10b981", "#a855f7"] });
          toast.success("Accepted! All test cases passed 🎉");
          await recordSolve();
        } else {
          toast.error(`Wrong Answer · ${res.filter((r) => !r.passed).length} test(s) failed`);
        }
      } else {
        toast(`${res.filter((r) => r.passed).length}/${res.length} tests passed`);
      }
    } catch (e: any) {
      setLogs([`Error: ${e.message}`]);
      setTab("console");
      toast.error("Execution failed: " + e.message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/60 bg-card/40 px-4 py-2">
        <div className="flex items-center gap-2 text-sm">
          <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
            <SelectTrigger className="h-8 w-[140px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGS.map((l) => <SelectItem key={l} value={l} className="text-xs">{l}</SelectItem>)}
            </SelectContent>
          </Select>
          <span className="text-muted-foreground">· auto-saved</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => runCode(false)} disabled={running}>
            {running ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Play className="mr-2 h-3.5 w-3.5" />}
            Run
          </Button>
          <Button size="sm" onClick={() => runCode(true)} disabled={running} className="bg-success text-background hover:bg-success/90">
            <Send className="mr-2 h-3.5 w-3.5" />Submit
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={MONACO_LANG[language]}
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{ fontSize: 14, minimap: { enabled: false }, fontFamily: "JetBrains Mono", padding: { top: 12 }, scrollBeyondLastLine: false }}
        />
      </div>
      <div className="h-64 border-t border-border/60 bg-card/40">
        <div className="flex border-b border-border/60 px-2">
          {(["tests", "console"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${tab === t ? "border-b-2 border-primary text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {t === "tests" ? "Test Cases" : "Console"}
            </button>
          ))}
        </div>
        <div className="h-[calc(100%-41px)] overflow-auto p-4 font-mono text-xs">
          {tab === "tests" && (
            results ? (
              <div className="space-y-2">
                {results.map((r, i) => (
                  <div key={i} className={`rounded-lg border p-3 ${r.passed ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}>
                    <div className="mb-1 flex items-center gap-2 font-sans text-xs font-semibold">
                      {r.passed ? <CheckCircle2 className="h-4 w-4 text-success" /> : <XCircle className="h-4 w-4 text-destructive" />}
                      Case {i + 1} · {r.passed ? "Passed" : "Failed"}
                    </div>
                    <div className="space-y-0.5 text-muted-foreground">
                      <div><span className="text-foreground">input:</span> {r.input}</div>
                      <div><span className="text-foreground">expected:</span> {r.expected}</div>
                      <div><span className="text-foreground">got:</span> {r.got}</div>
                      {r.error && <div className="whitespace-pre-wrap text-destructive">{r.error}</div>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2 text-muted-foreground">
                {problem.tests.map((t, i) => (
                  <div key={i} className="rounded-lg border border-border/50 bg-secondary/30 p-3">
                    <div className="font-sans text-xs font-semibold text-foreground">Case {i + 1}</div>
                    <div>input: {JSON.stringify(t.input).slice(1, -1)}</div>
                    <div>expected: {JSON.stringify(t.expected)}</div>
                  </div>
                ))}
              </div>
            )
          )}
          {tab === "console" && (
            <pre className="text-muted-foreground">{logs.length ? logs.join("\n") : "// Run your code to see output"}</pre>
          )}
        </div>
      </div>
    </div>
  );
};
