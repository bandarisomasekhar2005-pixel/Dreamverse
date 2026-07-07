import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { problems } from "@/data/problems";
import { getMentor } from "@/data/mentors";
import { CodeRunner } from "@/components/dv/CodeRunner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mic, MicOff, Video, VideoOff, ScreenShare, PhoneOff, Send } from "lucide-react";
import { MediaCheck } from "@/components/dv/MediaCheck";
import { useAuth } from "@/components/dv/AuthProvider";

const Room = () => {
  const { id } = useParams();
  const [search] = useSearchParams();
  const mentor = useMemo(() => getMentor(search.get("mentor")), [search]);
  const problem = useMemo(() => {
    const pid = search.get("problem");
    return problems.find((p) => p.id === pid) || problems[0];
  }, [search]);
  const initial = useMemo(
    () => [
      { from: mentor.name, text: `Hey! Ready to start?`, me: false },
      { from: "You", text: "Yes, let's go 💪", me: true },
      {
        from: mentor.name,
        text: `Let's tackle ${problem.title} — walk me through your approach as you code.`,
        me: false,
      },
    ],
    [mentor, problem]
  );
  const { profile, user } = useAuth();
  const [joined, setJoined] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const meVideoRef = useRef<HTMLVideoElement | null>(null);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [msgs, setMsgs] = useState(initial);
  useEffect(() => setMsgs(initial), [initial]);
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim()) return;
    setMsgs([...msgs, { from: "You", text: draft, me: true }]);
    setDraft("");
  };

  useEffect(() => {
    if (joined && stream && meVideoRef.current) {
      meVideoRef.current.srcObject = stream;
      meVideoRef.current.muted = true;
      meVideoRef.current.play().catch(() => {});
    }
  }, [joined, stream]);

  useEffect(() => { stream?.getAudioTracks().forEach((t) => (t.enabled = mic)); }, [mic, stream]);
  useEffect(() => { stream?.getVideoTracks().forEach((t) => (t.enabled = cam)); }, [cam, stream]);
  useEffect(() => () => { stream?.getTracks().forEach((t) => t.stop()); }, [stream]);

  const leave = () => { stream?.getTracks().forEach((t) => t.stop()); setStream(null); };
  const myName = profile?.display_name || user?.email?.split("@")[0] || "You";
  const myInitials = myName.slice(0, 2).toUpperCase();

  if (!joined) {
    return (
      <MediaCheck
        roomId={id || "DV-0000"}
        onJoin={(s, opts) => { setStream(s); setMic(opts.mic); setCam(opts.cam); setJoined(true); }}
      />
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex h-14 items-center justify-between border-b border-border/60 bg-card/60 px-4">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
            <span className="font-mono">REC</span>
          </span>
          <span className="rounded-md bg-secondary px-2 py-1 font-mono text-xs">Room {id}</span>
          <span className="text-sm text-muted-foreground">· {problem.title}</span>
        </div>
        <Button variant="destructive" size="sm" asChild onClick={leave}>
          <Link to="/interview"><PhoneOff className="mr-2 h-4 w-4" />Leave</Link>
        </Button>
      </header>

      <div className="grid flex-1 grid-cols-12 overflow-hidden">
        <aside className="col-span-3 flex flex-col border-r border-border/60 bg-card/30">
          <div className="grid grid-cols-1 gap-2 p-3">
            <div className="relative aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-accent to-primary">
              <div className="absolute inset-0 grid place-items-center">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-background/30 text-2xl font-bold backdrop-blur">
                  {mentor.initials}
                </div>
              </div>
              <span className="absolute bottom-2 left-2 rounded bg-background/60 px-2 py-0.5 text-xs backdrop-blur">
                {mentor.name} (Interviewer)
              </span>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-primary to-success">
              <video ref={meVideoRef} playsInline autoPlay className={`h-full w-full object-cover ${cam ? "" : "hidden"}`} />
              {!cam && (
                <div className="absolute inset-0 grid place-items-center">
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-background/30 text-2xl font-bold backdrop-blur">{myInitials}</div>
                </div>
              )}
              <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-background/60 px-2 py-0.5 text-xs backdrop-blur">
                {myName} {!mic && <MicOff className="h-3 w-3" />}
              </span>
            </div>
          </div>
          <div className="flex justify-center gap-2 border-t border-border/60 p-3">
            <Button size="icon" variant={mic ? "secondary" : "destructive"} onClick={() => setMic(!mic)}>
              {mic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button size="icon" variant={cam ? "secondary" : "destructive"} onClick={() => setCam(!cam)}>
              {cam ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            </Button>
            <Button size="icon" variant="secondary"><ScreenShare className="h-4 w-4" /></Button>
          </div>

          <div className="flex flex-1 flex-col border-t border-border/60">
            <div className="border-b border-border/60 px-4 py-2 text-sm font-semibold">Chat</div>
            <div className="flex-1 space-y-2 overflow-auto p-3">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.me ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    {!m.me && <div className="mb-0.5 text-xs font-semibold opacity-70">{m.from}</div>}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 border-t border-border/60 p-2">
              <Input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type a message…" />
              <Button size="icon" onClick={send}><Send className="h-4 w-4" /></Button>
            </div>
          </div>
        </aside>

        <section className="col-span-4 overflow-auto border-r border-border/60 bg-card/20 p-6">
          <div className="mb-2 flex flex-wrap gap-1.5">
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
              </div>
            ))}
          </div>
        </section>

        <main className="col-span-5 overflow-hidden bg-[#1e1e1e]">
          <CodeRunner problem={problem} />
        </main>
      </div>
    </div>
  );
};

export default Room;
