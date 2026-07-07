import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mic, MicOff, Video, VideoOff, ShieldCheck, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

type Props = {
  roomId: string;
  onJoin: (stream: MediaStream, opts: { mic: boolean; cam: boolean }) => void;
};

export const MediaCheck = ({ roomId, onJoin }: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"idle" | "requesting" | "granted" | "denied" | "unsupported">("idle");
  const [error, setError] = useState<string>("");
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const request = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      setError("Your browser doesn't support camera/microphone access.");
      return;
    }
    setStatus("requesting");
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play().catch(() => {});
      }
      setStatus("granted");
      toast.success("Camera & mic ready");
    } catch (e: any) {
      setStatus("denied");
      const name = e?.name || "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError")
        setError("Permission denied. Click the lock icon in your browser address bar to allow camera & microphone for this site, then retry.");
      else if (name === "NotFoundError" || name === "DevicesNotFoundError")
        setError("No camera or microphone was found on this device.");
      else if (name === "NotReadableError")
        setError("Camera/mic is being used by another app. Close it and try again.");
      else setError(e?.message || "Could not access devices.");
    }
  };

  useEffect(() => {
    request();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // toggle tracks live
  useEffect(() => {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = mic));
  }, [mic]);
  useEffect(() => {
    streamRef.current?.getVideoTracks().forEach((t) => (t.enabled = cam));
  }, [cam]);

  const join = () => {
    if (!streamRef.current) return;
    const s = streamRef.current;
    streamRef.current = null; // hand off ownership
    onJoin(s, { mic, cam });
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <div className="absolute inset-0 grid-bg opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <Card className="card-glass relative w-full max-w-3xl overflow-hidden p-0">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-video bg-black md:aspect-auto">
            <video ref={videoRef} playsInline autoPlay className="h-full w-full object-cover" />
            {(status === "requesting" || status === "idle") && (
              <div className="absolute inset-0 grid place-items-center bg-background/60 text-sm text-muted-foreground">
                <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Requesting devices…</div>
              </div>
            )}
            {(status === "denied" || status === "unsupported") && (
              <div className="absolute inset-0 grid place-items-center bg-background/70 p-4 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-destructive/15 text-destructive">
                  <VideoOff className="h-6 w-6" />
                </div>
              </div>
            )}
            {status === "granted" && !cam && (
              <div className="absolute inset-0 grid place-items-center bg-background/80 text-muted-foreground">
                <VideoOff className="h-8 w-8" />
              </div>
            )}
            <span className="absolute bottom-2 left-2 rounded bg-background/60 px-2 py-0.5 text-xs backdrop-blur">Preview · {roomId}</span>
          </div>

          <div className="flex flex-col justify-between gap-6 p-6">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-success" /> Permissions
              </div>
              <h2 className="text-2xl font-bold">Ready to join?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                DreamVerse needs access to your <b>microphone</b> and <b>camera</b> for the interview room.
                Your stream stays on your device — nothing is recorded.
              </p>
            </div>

            {status === "denied" || status === "unsupported" ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <span>{error}</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button variant={mic ? "secondary" : "destructive"} onClick={() => setMic(!mic)} disabled={status !== "granted"}>
                  {mic ? <Mic className="mr-2 h-4 w-4" /> : <MicOff className="mr-2 h-4 w-4" />}
                  {mic ? "Mic on" : "Mic off"}
                </Button>
                <Button variant={cam ? "secondary" : "destructive"} onClick={() => setCam(!cam)} disabled={status !== "granted"}>
                  {cam ? <Video className="mr-2 h-4 w-4" /> : <VideoOff className="mr-2 h-4 w-4" />}
                  {cam ? "Camera on" : "Camera off"}
                </Button>
              </div>
            )}

            <div className="flex gap-2">
              {(status === "denied" || status === "unsupported") && (
                <Button variant="outline" className="flex-1" onClick={request}>Retry permissions</Button>
              )}
              <Button className="flex-1 glow" disabled={status !== "granted"} onClick={join}>
                Join Room
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};