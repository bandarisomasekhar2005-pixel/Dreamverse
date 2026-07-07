import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Code2, Video, MessageSquare, Trophy, Zap, Users } from "lucide-react";

const features = [
  { icon: Code2, title: "VS Code-like Editor", desc: "Monaco-powered editor with syntax highlighting and instant feedback." },
  { icon: Video, title: "1-on-1 Interview Rooms", desc: "Real-time video, screen share & chat for mock interviews." },
  { icon: Zap, title: "Auto Evaluation", desc: "Run code against test cases and get Pass/Fail instantly." },
  { icon: Trophy, title: "Progress Dashboard", desc: "Track problems solved, streaks and interview sessions." },
  { icon: MessageSquare, title: "Live Chat", desc: "Discuss approach with your interview partner in real time." },
  { icon: Users, title: "Practice Solo or Together", desc: "Solve alone or invite a friend to a room." },
];

const Landing = () => (
  <div className="relative">
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="container relative py-24 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Live · Built for CSE4004 Web Tech
          </div>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Code. Interview. <span className="gradient-text">Level up.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            DreamVerse is a real-time coding & interview platform. Practice problems like LeetCode,
            run mock 1-on-1 interviews like Pramp — all in one place.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" className="glow" asChild>
              <Link to="/dashboard">
                Launch Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/problems">Browse Problems</Link>
            </Button>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-5xl card-glass rounded-2xl p-2 shadow-2xl">
          <div className="rounded-xl bg-[#0d1117] p-6 font-mono text-sm">
            <div className="mb-3 flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-destructive/80" />
              <div className="h-3 w-3 rounded-full bg-warning/80" />
              <div className="h-3 w-3 rounded-full bg-success/80" />
              <span className="ml-3 text-xs text-muted-foreground">two-sum.js — DreamVerse</span>
            </div>
            <pre className="overflow-x-auto leading-relaxed">
<span className="text-accent">function</span> <span className="text-primary">twoSum</span>(nums, target) {`{`}
{"  "}<span className="text-accent">const</span> map = <span className="text-accent">new</span> Map();
{"  "}<span className="text-accent">for</span> (<span className="text-accent">let</span> i = 0; i &lt; nums.length; i++) {`{`}
{"    "}<span className="text-accent">const</span> diff = target - nums[i];
{"    "}<span className="text-accent">if</span> (map.has(diff)) <span className="text-accent">return</span> [map.get(diff), i];
{"    "}map.set(nums[i], i);
{"  "}{`}`}
{`}`}
            </pre>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="rounded-md bg-success/15 px-2 py-1 font-medium text-success">✓ All 3 tests passed</span>
              <span className="text-muted-foreground">· Runtime: 64ms</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="container py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold md:text-4xl">Everything you need to ace interviews</h2>
        <p className="mt-3 text-muted-foreground">A complete toolkit, built end-to-end.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card-glass group rounded-xl p-6 transition-all hover:border-primary/40 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)]">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="mb-1.5 text-lg font-semibold">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>

    <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
      Built by L. Sai Manogna (23BCE7132) & B. Somasekhar (23BCE7040) · CSE4004 Web Technologies
    </footer>
  </div>
);

export default Landing;
