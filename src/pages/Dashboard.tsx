import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Flame, CheckCircle2, Video, ArrowRight, Activity } from "lucide-react";
import { problems } from "@/data/problems";
import { useAuth } from "@/components/dv/AuthProvider";
import { supabase } from "@/integrations/supabase/client";

interface SolveRow {
  problem_id: string;
  problem_title: string;
  difficulty: string;
  language: string;
  status: string;
  solved_at: string;
}

const Dashboard = () => {
  const { profile, user } = useAuth();
  const name = profile?.display_name || user?.email?.split("@")[0] || "there";
  const [solves, setSolves] = useState<SolveRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("solved_problems")
      .select("*")
      .eq("user_id", user.id)
      .order("solved_at", { ascending: false })
      .then(({ data }) => {
        setSolves((data as SolveRow[]) ?? []);
        setLoading(false);
      });
  }, [user]);

  // Unique solved problem ids (Accepted only)
  const solvedIds = useMemo(
    () => new Set(solves.filter((s) => s.status === "Accepted").map((s) => s.problem_id)),
    [solves]
  );

  // Streak: consecutive days with at least one solve, ending today
  const streak = useMemo(() => {
    if (solves.length === 0) return 0;
    const days = new Set(solves.map((s) => new Date(s.solved_at).toDateString()));
    let count = 0;
    const d = new Date();
    while (days.has(d.toDateString())) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }, [solves]);

  const stats = [
    { label: "Problems Solved", value: solvedIds.size, icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
    { label: "Current Streak", value: `${streak} day${streak === 1 ? "" : "s"}`, icon: Flame, color: "text-warning", bg: "bg-warning/10" },
    { label: "Submissions", value: solves.length, icon: Video, color: "text-accent", bg: "bg-accent/10" },
    { label: "Global Rank", value: solvedIds.size === 0 ? "—" : `#${Math.max(1, 5000 - solvedIds.size * 50)}`, icon: Trophy, color: "text-primary", bg: "bg-primary/10" },
  ];

  // Skill progress: % of problems in each tag solved
  const skillProgress = useMemo(() => {
    const tagBuckets = ["Array", "Two Pointers", "Stack", "Binary Search", "DP"];
    return tagBuckets.map((tag) => {
      const inTag = problems.filter((p) => p.tags.includes(tag));
      if (inTag.length === 0) return { label: tag, val: 0 };
      const done = inTag.filter((p) => solvedIds.has(p.id)).length;
      return { label: tag === "DP" ? "Dynamic Programming" : tag, val: Math.round((done / inTag.length) * 100) };
    });
  }, [solvedIds]);

  const recent = solves.slice(0, 4);

  const recommended = problems.filter((p) => !solvedIds.has(p.id)).slice(0, 3);

  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back,</p>
          <h1 className="text-3xl font-bold capitalize">{name} 👋</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link to="/interview">New Interview Room</Link></Button>
          <Button asChild className="glow"><Link to="/problems">Practice now <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="card-glass p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <div className={`grid h-9 w-9 place-items-center rounded-lg ${s.bg} ${s.color}`}>
                <s.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-3xl font-bold">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="card-glass p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Skill Progress</h2>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-5">
            {skillProgress.map((row) => (
              <div key={row.label}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{row.label}</span>
                  <span className="text-muted-foreground">{row.val}%</span>
                </div>
                <Progress value={row.val} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-glass p-6">
          <h2 className="mb-4 text-lg font-semibold">Recent Submissions</h2>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No submissions yet. Solve your first problem!</p>
          ) : (
            <ul className="space-y-3">
              {recent.map((r, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/30 p-3">
                  <div>
                    <p className="text-sm font-medium">{r.problem_title}</p>
                    <p className="text-xs text-muted-foreground">{r.language} · {new Date(r.solved_at).toLocaleDateString()}</p>
                  </div>
                  <Badge variant={r.status === "Accepted" ? "default" : "destructive"} className={r.status === "Accepted" ? "bg-success/20 text-success hover:bg-success/30" : ""}>
                    {r.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="card-glass mt-6 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recommended for you</h2>
          <Button variant="ghost" size="sm" asChild><Link to="/problems">View all</Link></Button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {recommended.map((p) => (
            <Link key={p.id} to={`/practice/${p.id}`} className="group rounded-lg border border-border/50 bg-secondary/30 p-4 transition-all hover:border-primary/50">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-medium group-hover:text-primary">{p.title}</h3>
                <Badge variant="outline" className={
                  p.difficulty === "Easy" ? "border-success/40 text-success" :
                  p.difficulty === "Medium" ? "border-warning/40 text-warning" :
                  "border-destructive/40 text-destructive"
                }>{p.difficulty}</Badge>
              </div>
              <div className="flex flex-wrap gap-1">
                {p.tags.map((t) => <span key={t} className="rounded bg-muted/60 px-1.5 py-0.5 text-xs text-muted-foreground">{t}</span>)}
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
