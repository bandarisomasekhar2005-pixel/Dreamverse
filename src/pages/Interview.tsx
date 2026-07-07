import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Video, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";
import { mentors } from "@/data/mentors";
import { problems } from "@/data/problems";

const Interview = () => {
  const navigate = useNavigate();
  const [mentorId, setMentorId] = useState<string>(mentors[0].id);
  const [problemId, setProblemId] = useState<string>("");

  const mentor = useMemo(() => mentors.find((m) => m.id === mentorId)!, [mentorId]);
  const mentorQuestions = useMemo(
    () => problems.filter((p) => mentor.questionIds.includes(p.id)),
    [mentor]
  );

  const start = () => {
    if (!problemId) {
      toast.error("Pick a question first");
      return;
    }
    const id = "DV-" + Math.floor(1000 + Math.random() * 9000);
    toast.success(`Room ${id} · ${mentor.name}`);
    navigate(`/room/${id}?mentor=${mentor.id}&problem=${problemId}`);
  };

  // When mentor changes, reset selected question if not in their list
  if (problemId && !mentor.questionIds.includes(problemId)) {
    setProblemId("");
  }

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Mock Interview</h1>
        <p className="text-muted-foreground">
          Pick your mentor and the question you want to be grilled on.
        </p>
      </div>

      {/* Step 1 — Choose mentor */}
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        1. Choose your mentor
      </h2>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {mentors.map((m) => {
          const active = m.id === mentorId;
          return (
            <button key={m.id} onClick={() => setMentorId(m.id)} className="text-left">
              <Card
                className={`card-glass p-5 transition ${
                  active ? "ring-2 ring-primary glow" : "hover:bg-secondary/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-accent to-primary font-bold">
                    {m.initials}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold leading-tight">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.title}</p>
                  </div>
                  {active && <Check className="h-4 w-4 text-primary" />}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  <span className="rounded bg-muted/60 px-1.5 py-0.5">{m.topic}</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{m.bio}</p>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Step 2 — Choose question */}
      <h2 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        2. Pick a question from {mentor.name}
      </h2>
      <div className="grid gap-2 md:grid-cols-2">
        {mentorQuestions.map((p) => {
          const active = p.id === problemId;
          return (
            <button key={p.id} onClick={() => setProblemId(p.id)} className="text-left">
              <Card
                className={`p-4 transition ${
                  active ? "ring-2 ring-primary bg-primary/5" : "hover:bg-secondary/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium">{p.title}</p>
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${
                      p.difficulty === "Easy"
                        ? "bg-success/15 text-success"
                        : p.difficulty === "Medium"
                        ? "bg-warning/15 text-warning"
                        : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {p.difficulty}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded bg-muted/60 px-1.5 py-0.5 text-xs text-muted-foreground">
                      {t}
                    </span>
                  ))}
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Step 3 — Start */}
      <div className="mt-8 flex items-center justify-between rounded-lg border border-border/60 bg-card/40 p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          You'll be asked to allow microphone & camera before joining.
        </div>
        <Button className="glow" onClick={start} disabled={!problemId}>
          <Video className="mr-2 h-4 w-4" />
          Start Interview
        </Button>
      </div>
    </div>
  );
};

export default Interview;
