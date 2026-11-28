import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Short utterances avoid mobile browsers truncating long articles. */
export function speechChunks(text: string): string[] {
  const chunks: string[] = [];
  let chunk = "";
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    if (chunk && chunk.length + word.length > 220) {
      chunks.push(chunk);
      chunk = "";
    }
    chunk += `${chunk ? " " : ""}${word}`;
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

export function BlogAudio({ en, getText }: { en: boolean; getText: () => string }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState(false);
  const chunks = useRef<string[]>([]);
  const cursor = useRef(0);
  const offset = useRef(0);
  const speed = useRef(1);
  const generation = useRef(0);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);

  const cancel = () => {
    generation.current += 1;
    window.speechSynthesis.cancel();
    utterance.current = null;
  };

  useEffect(() => {
    const available = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    setSupported(available);
    return () => {
      generation.current += 1;
      if (available) window.speechSynthesis.cancel();
    };
  }, []);

  function speak() {
    const text = chunks.current[cursor.current];
    if (!text) {
      setPlaying(false);
      setProgress(100);
      return;
    }
    const engine = window.speechSynthesis;
    const currentGeneration = generation.current;
    const startOffset = offset.current;
    const speech = new SpeechSynthesisUtterance(text.slice(startOffset));
    speech.lang = en ? "en-US" : "es-ES";
    speech.rate = speed.current;
    const voices = engine.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(en ? "en" : "es"));
    const voice = voices.find((candidate) => candidate.default) ?? voices[0];
    if (voice) speech.voice = voice;
    speech.onboundary = (event) => {
      if (generation.current !== currentGeneration) return;
      offset.current = startOffset + event.charIndex;
      setProgress(Math.round((cursor.current + offset.current / text.length) / chunks.current.length * 100));
    };
    speech.onend = () => {
      if (generation.current !== currentGeneration) return;
      cursor.current += 1;
      offset.current = 0;
      setProgress(Math.round(cursor.current / chunks.current.length * 100));
      speak();
    };
    speech.onerror = (event) => {
      if (generation.current !== currentGeneration || event.error === "canceled" || event.error === "interrupted") return;
      setPlaying(false);
      setError(true);
    };
    utterance.current = speech;
    engine.speak(speech);
  }

  function toggle() {
    if (!supported) return;
    if (playing) {
      cancel();
      setPlaying(false);
      return;
    }
    if (!started || cursor.current >= chunks.current.length) {
      chunks.current = speechChunks(getText());
      cursor.current = 0;
      offset.current = 0;
      setProgress(0);
    }
    if (!chunks.current.length) return;
    cancel();
    setStarted(true);
    setError(false);
    setPlaying(true);
    speak();
  }

  function move(index: number) {
    cancel();
    cursor.current = Math.max(0, Math.min(index, chunks.current.length - 1));
    offset.current = 0;
    setProgress(Math.round(cursor.current / chunks.current.length * 100));
    if (playing) speak();
  }

  const label = playing ? (en ? "Pause" : "Pausar") : started && progress < 100 ? (en ? "Continue listening" : "Seguir escuchando") : (en ? "Listen to article" : "Escuchar artículo");
  return <section aria-label={en ? "Article audio" : "Audio del artículo"} className="mt-5 border-y border-border py-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button type="button" variant="ghost" disabled={!supported} onClick={toggle} className="min-h-11 px-2 text-primary">
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}{label}
      </Button>
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="sr-only">{en ? "Playback speed" : "Velocidad de lectura"}</span>
        <select aria-label={en ? "Playback speed" : "Velocidad de lectura"} disabled={!supported} value={rate} className="min-h-11 rounded-md border border-border bg-background px-2 text-foreground" onChange={(event) => {
          const value = Number(event.target.value);
          speed.current = value;
          setRate(value);
          if (playing) { cancel(); speak(); }
        }}>
          {[1, 1.25, 1.5].map((value) => <option key={value} value={value}>{value}x</option>)}
        </select>
      </label>
    </div>
    {started && <div className="flex items-center gap-1">
      <Button type="button" size="icon" variant="ghost" className="size-11 shrink-0" title={en ? "Previous passage" : "Pasaje anterior"} aria-label={en ? "Previous passage" : "Pasaje anterior"} onClick={() => move(cursor.current - 1)}><SkipBack aria-hidden /></Button>
      <input type="range" min={0} max={100} value={progress} aria-label={en ? "Reading progress" : "Progreso de lectura"} className="h-11 min-w-0 flex-1 accent-primary" onChange={(event) => move(Math.floor(Number(event.target.value) / 100 * (chunks.current.length - 1)))} />
      <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{progress}%</span>
      <Button type="button" size="icon" variant="ghost" className="size-11 shrink-0" title={en ? "Next passage" : "Pasaje siguiente"} aria-label={en ? "Next passage" : "Pasaje siguiente"} onClick={() => move(cursor.current + 1)}><SkipForward aria-hidden /></Button>
      <Button type="button" size="icon" variant="ghost" className="size-11 shrink-0" title={en ? "Restart" : "Volver al principio"} aria-label={en ? "Restart" : "Volver al principio"} onClick={() => move(0)}><RotateCcw aria-hidden /></Button>
    </div>}
    {(supported === false || error) && <p role="status" className="mt-1 text-xs text-muted-foreground">{supported === false ? (en ? "Audio is not available in this browser." : "El audio no está disponible en este navegador.") : (en ? "Audio could not start. Try again or use another browser." : "No se pudo iniciar el audio. Intenta de nuevo o usa otro navegador.")}</p>}
  </section>;
}