import { Link, useParams } from "react-router-dom";
import { problems } from "@/data/problems";
import { CodeRunner } from "@/components/dv/CodeRunner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Code2 } from "lucide-react";

const Practice = () => {
  const { id } = useParams();
  const problem = problems.find((p) => p.id === id) ?? problems[0];

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-14 items-center justify-between border-b border-border/60 bg-card/60 px-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/problems"><ArrowLeft className="mr-1.5 h-4 w-4" />Problems</Link>
          </Button>
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            <span className="font-semibold">{problem.title}</span>
            <Badge variant="outline" className={
              problem.difficulty === "Easy" ? "border-success/40 text-success" :
              problem.difficulty === "Medium" ? "border-warning/40 text-warning" :
              "border-destructive/40 text-destructive"
            }>{problem.difficulty}</Badge>
          </div>
        </div>
        <div className="text-xs text-muted-foreground font-mono">DreamVerse · Practice Mode</div>
      </header>
      <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-2">
        <aside className="overflow-auto border-r border-border/60 bg-card/30 p-6">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {problem.tags.map((t) => <span key={t} className="rounded bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground">{t}</span>)}
          </div>
          <h1 className="mb-3 text-2xl font-bold">{problem.title}</h1>
          <p className="mb-6 leading-relaxed text-muted-foreground">{problem.description}</p>
          <h3 className="mb-3 font-semibold">Examples</h3>
          <div className="space-y-3">
            {problem.examples.map((ex, i) => (
              <div key={i} className="rounded-lg border border-border/50 bg-secondary/40 p-4 font-mono text-sm">
                <div><span className="text-muted-foreground">Input:</span> {ex.input}</div>
                <div><span className="text-muted-foreground">Output:</span> {ex.output}</div>
                {ex.explanation && <div className="mt-1 text-xs text-muted-foreground">{ex.explanation}</div>}
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
            <div className="mb-1 font-semibold text-primary">💡 Hint</div>
            <p className="text-muted-foreground">Think about what data structure gives you O(1) lookup time.</p>
          </div>
        </aside>
        <main className="overflow-hidden bg-[#1e1e1e]">
          <CodeRunner problem={problem} />
        </main>
      </div>
    </div>
  );
};

export default Practice;
