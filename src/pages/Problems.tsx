import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { problems, Difficulty } from "@/data/problems";

const diffs: ("All" | Difficulty)[] = ["All", "Easy", "Medium", "Hard"];

const Problems = () => {
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState<"All" | Difficulty>("All");
  const list = useMemo(
    () =>
      problems.filter(
        (p) =>
          (diff === "All" || p.difficulty === diff) &&
          (p.title.toLowerCase().includes(q.toLowerCase()) ||
            p.tags.some((t) => t.toLowerCase().includes(q.toLowerCase())))
      ),
    [q, diff]
  );

  return (
    <div className="container py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Problems</h1>
        <p className="text-muted-foreground">Sharpen your skills with curated challenges.</p>
      </div>
      <Card className="card-glass mb-4 flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[260px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search problems or tags…" className="pl-9" />
        </div>
        <div className="flex gap-2">
          {diffs.map((d) => (
            <Button key={d} size="sm" variant={diff === d ? "default" : "outline"} onClick={() => setDiff(d)}>
              {d}
            </Button>
          ))}
        </div>
      </Card>

      <Card className="card-glass overflow-hidden">
        <div className="grid grid-cols-12 border-b border-border/60 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <div className="col-span-6">Title</div>
          <div className="col-span-2">Difficulty</div>
          <div className="col-span-3">Tags</div>
          <div className="col-span-1 text-right">Acc.</div>
        </div>
        {list.map((p, i) => (
          <Link
            key={p.id}
            to={`/practice/${p.id}`}
            className={`grid grid-cols-12 items-center px-5 py-4 text-sm transition-colors hover:bg-secondary/40 ${i % 2 === 0 ? "bg-transparent" : "bg-secondary/20"}`}
          >
            <div className="col-span-6 font-medium">{p.title}</div>
            <div className="col-span-2">
              <Badge variant="outline" className={
                p.difficulty === "Easy" ? "border-success/40 text-success" :
                p.difficulty === "Medium" ? "border-warning/40 text-warning" :
                "border-destructive/40 text-destructive"
              }>{p.difficulty}</Badge>
            </div>
            <div className="col-span-3 flex flex-wrap gap-1">
              {p.tags.map((t) => <span key={t} className="rounded bg-muted/60 px-1.5 py-0.5 text-xs text-muted-foreground">{t}</span>)}
            </div>
            <div className="col-span-1 text-right text-muted-foreground">{p.acceptance}%</div>
          </Link>
        ))}
        {list.length === 0 && <div className="p-8 text-center text-muted-foreground">No problems match your filters.</div>}
      </Card>
    </div>
  );
};

export default Problems;
