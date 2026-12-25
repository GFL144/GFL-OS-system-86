import { useEffect, useRef, useState, type RefObject } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff } from "lucide-react";
import { HEAR_AS, TRANSLATE_TO, hearLanguage, spokenLanguage, translateLive } from "@/lib/gfl/translate";

const BINS = 22;
const ROWS = 12;
const CELLS = BINS * ROWS;

function level(analyser: AnalyserNode, data: Uint8Array<ArrayBuffer>) {
  analyser.getByteTimeDomainData(data);
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const sample = (data[i] - 128) / 128;
    sum += sample * sample;
  }
  return Math.min(1, Math.sqrt(sum / data.length) * 3.4);
}

function binsOf(analyser: AnalyserNode, data: Uint8Array<ArrayBuffer>) {
  analyser.getByteFrequencyData(data);
  const take = Math.min(data.length, 48);
  const step = take / BINS;
  const row = new Array<number>(BINS);
  for (let i = 0; i < BINS; i++) {
    const from = Math.floor(i * step);
    const to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let k = from; k < to; k++) sum += data[k];
    row[i] = sum / (to - from) / 255;
  }
  return row;
}

function paintFall(grid: HTMLDivElement | null, rows: number[][], hue: string) {
  if (!grid) return;
  const cells = grid.children;
  for (let r = 0; r < ROWS; r++) {
    const row = rows[r];
    for (let c = 0; c < BINS; c++) {
      const cell = cells[r * BINS + c] as HTMLElement | undefined;
      if (!cell) return;
      const value = row?.[c] ?? 0;
      const prev = Number(cell.dataset.v ?? -1);
      if (Math.abs(value - prev) < 0.05) continue;
      cell.dataset.v = value.toFixed(2);
      cell.style.background =
        value > 0.08 ? `color-mix(in oklab, ${hue} ${Math.round(value * 80)}%, var(--color-gold))` : "transparent";
    }
  }
}

type SpeechResult = { isFinal: boolean; 0: { transcript: string } };
type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<SpeechResult> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function hearEngine() {
  const host = window as Window & {
    SpeechRecognition?: new () => SpeechRec;
    webkitSpeechRecognition?: new () => SpeechRec;
  };
  const Ctor = host.SpeechRecognition ?? host.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function Duplex() {
  const translate = useServerFn(translateLive);
  const translateRef = useRef(translate);
  translateRef.current = translate;
  const [phase, setPhase] = useState<"off" | "live" | "denied">("off");
  const [target, setTarget] = useState("en");
  const [hearAs, setHearAs] = useState("auto");
  const [heard, setHeard] = useState("");
  const [said, setSaid] = useState("");
  const [src, setSrc] = useState("");
  const [note, setNote] = useState("");
  const outBar = useRef<HTMLSpanElement>(null);
  const inBar = useRef<HTMLSpanElement>(null);
  const outGrid = useRef<HTMLDivElement>(null);
  const inGrid = useRef<HTMLDivElement>(null);
  const hzRef = useRef<HTMLParagraphElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const targetRef = useRef(target);
  const hearRef = useRef(hearAs);
  const lastLine = useRef("");
  const gen = useRef(0);
  targetRef.current = target;
  hearRef.current = hearAs;

  useEffect(() => {
    return () => {
      gen.current += 1;
      stopRef.current?.();
      stopRef.current = null;
    };
  }, []);

  async function renderLine(text: string) {
    const mine = gen.current;
    setNote("");
    try {
      const result = await translateRef.current({ data: { text, target: targetRef.current } });
      if (gen.current !== mine) return;
      if (result.ok) {
        setSaid(result.line);
        setSrc(result.src);
      } else {
        setSaid("");
        setNote(result.error);
      }
    } catch {
      if (gen.current === mine) setNote("Google Translate did not answer.");
    }
  }

  function paint(bar: HTMLSpanElement | null, value: number) {
    if (bar) bar.style.transform = `scaleX(${value})`;
  }

  function clearFalls() {
    paintFall(outGrid.current, [], "var(--color-flame)");
    paintFall(inGrid.current, [], "var(--color-violet)");
  }

  async function toggle() {
    if (phase === "live") {
      gen.current += 1;
      stopRef.current?.();
      stopRef.current = null;
      paint(outBar.current, 0);
      paint(inBar.current, 0);
      clearFalls();
      setPhase("off");
      return;
    }

    const mine = ++gen.current;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch {
      if (gen.current === mine) setPhase("denied");
      return;
    }
    if (gen.current !== mine) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    const ctx = new AudioContext();
    if (ctx.state === "suspended") await ctx.resume();
    const outbound = ctx.createAnalyser();
    const inbound = ctx.createAnalyser();
    outbound.fftSize = 256;
    inbound.fftSize = 256;
    outbound.smoothingTimeConstant = 0.72;
    inbound.smoothingTimeConstant = 0.72;
    const mic = ctx.createMediaStreamSource(stream);
    mic.connect(outbound);

    const pcOut = new RTCPeerConnection();
    const pcIn = new RTCPeerConnection();
    stream.getTracks().forEach((track) => pcOut.addTrack(track, stream));

    const gain = ctx.createGain();
    gain.gain.value = 0.4;
    let wired = false;
    pcIn.ontrack = (event) => {
      if (wired) return;
      wired = true;
      const returned = ctx.createMediaStreamSource(event.streams[0]);
      returned.connect(inbound);
      inbound.connect(gain);
      gain.connect(ctx.destination);
    };
    pcOut.onicecandidate = (event) => {
      if (event.candidate) void pcIn.addIceCandidate(event.candidate);
    };
    pcIn.onicecandidate = (event) => {
      if (event.candidate) void pcOut.addIceCandidate(event.candidate);
    };

    const offer = await pcOut.createOffer();
    await pcOut.setLocalDescription(offer);
    await pcIn.setRemoteDescription(offer);
    const answer = await pcIn.createAnswer();
    await pcIn.setLocalDescription(answer);
    await pcOut.setRemoteDescription(answer);

    if (gen.current !== mine) {
      stream.getTracks().forEach((track) => track.stop());
      pcOut.close();
      pcIn.close();
      void ctx.close();
      return;
    }

    const topHz = (48 / outbound.frequencyBinCount) * (ctx.sampleRate / 2);
    if (hzRef.current) hzRef.current.textContent = `0–${(topHz / 1000).toFixed(1)} kHz · audio, not radio`;

    const outData = new Uint8Array(outbound.fftSize);
    const inData = new Uint8Array(inbound.fftSize);
    const outFreq = new Uint8Array(outbound.frequencyBinCount);
    const inFreq = new Uint8Array(inbound.frequencyBinCount);
    const outHist: number[][] = [];
    const inHist: number[][] = [];
    let frame = 0;
    let alive = true;
    let painted = 0;
    const tick = (now: number) => {
      if (!alive) return;
      if (now - painted > 100) {
        painted = now;
        paint(outBar.current, level(outbound, outData));
        paint(inBar.current, level(inbound, inData));
        outHist.unshift(binsOf(outbound, outFreq));
        inHist.unshift(binsOf(inbound, inFreq));
        if (outHist.length > ROWS) outHist.pop();
        if (inHist.length > ROWS) inHist.pop();
        paintFall(outGrid.current, outHist, "var(--color-flame)");
        paintFall(inGrid.current, inHist, "var(--color-violet)");
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    const rec = hearEngine();
    let earFatal = false;
    if (!rec) {
      setNote("This browser cannot hear speech. The scanner still shows the sound.");
    } else {
      const spoken = spokenLanguage(hearRef.current);
      rec.lang = spoken || navigator.language || "en-AU";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        const text = last?.[0]?.transcript?.trim() ?? "";
        if (!text) return;
        setHeard(text);
        if (last.isFinal && text.length > 1 && text !== lastLine.current) {
          lastLine.current = text;
          void renderLine(text);
        }
      };
      rec.onerror = (event) => {
        if (event.error === "no-speech" || event.error === "aborted") return;
        earFatal = true;
        setNote(
          event.error === "not-allowed" || event.error === "audio-capture"
            ? "The translator could not share the microphone. The scanner is still live."
            : "The speech listener stopped. The scanner is still live.",
        );
      };
      rec.onend = () => {
        if (!alive || earFatal || gen.current !== mine) return;
        try {
          rec.start();
        } catch {
          earFatal = true;
        }
      };
      try {
        rec.start();
      } catch {
        setNote("This browser cannot hear speech. The scanner still shows the sound.");
      }
    }

    stopRef.current = () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      try {
        rec?.stop();
      } catch {
        /* already stopped */
      }
      stream.getTracks().forEach((track) => track.stop());
      pcOut.close();
      pcIn.close();
      void ctx.close();
    };
    setHeard("");
    setSaid("");
    setSrc("");
    setNote("");
    lastLine.current = "";
    setPhase("live");
  }

  return (
    <section id="sky-mic" className="mt-6 scroll-mt-24 rounded-card border border-line bg-panel/80 p-4 backdrop-blur-md">
      <p className="text-xs tracking-widest text-flame">SKY MIC</p>
      <h3 className="mt-1 font-display text-2xl text-ink">Sky Mic</h3>
      <p className="mt-2 text-sm text-mute">
        Hearing Auto uses this phone's language. Google detects the source of a finished line. Latin and Sanskrit are the ancient languages it will translate. Hebrew and Greek here are the modern ones. Ancient Hebrew, Ancient Greek, Aramaic, and Coptic are not offered. This is audio on the phone, not a radio.
      </p>
      <button
        type="button"
        onClick={() => void toggle()}
        aria-pressed={phase === "live"}
        aria-label={phase === "live" ? "Close Sky Mic" : "Open Sky Mic"}
        className="mt-4 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-light font-display text-lg text-hull"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-hull text-light">
          {phase === "live" ? <MicOff className="size-5" /> : <Mic className="size-5" />}
        </span>
        {phase === "live" ? "Close Sky Mic" : "Open Sky Mic"}
      </button>
      {phase === "denied" ? (
        <p className="mt-3 text-sm text-gold">The microphone stayed closed. Allow it in the browser if you want both sides open.</p>
      ) : null}
      {note ? <p className="mt-3 text-sm text-gold">{note}</p> : null}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Fall label="OUT · YOU" grid={outGrid} />
        <Fall label="IN · RETURN" grid={inGrid} />
      </div>
      <p ref={hzRef} className="mt-2 text-xs tracking-wide text-mute">
        0–8 kHz · audio, not radio
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Meter label="OUT" tone="bg-flame" bar={outBar} live={phase === "live"} />
        <Meter label="IN" tone="bg-violet" bar={inBar} live={phase === "live"} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-xs tracking-widest text-mute">
          HEARING
          <select
            value={hearAs}
            onChange={(event) => setHearAs(hearLanguage(event.target.value))}
            className="mt-1 h-11 w-full rounded-card border border-line bg-hull px-2 text-sm text-ink"
          >
            {HEAR_AS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs tracking-widest text-mute">
          GOOGLE TRANSLATE
          <select
            value={target}
            onChange={(event) => {
              const next = event.target.value;
              targetRef.current = next;
              setTarget(next);
              if (lastLine.current) void renderLine(lastLine.current);
            }}
            className="mt-1 h-11 w-full rounded-card border border-line bg-hull px-2 text-sm text-ink"
          >
            {TRANSLATE_TO.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 rounded-card border border-line bg-hull/70 p-3">
        <p className="text-xs tracking-widest text-gold">HEARD · {src ? `detected ${src}` : "auto"}</p>
        <p className="mt-1 text-sm text-ink">{heard || "Speak once Sky Mic is open."}</p>
        <p className="mt-3 text-xs tracking-widest text-violet">TRANSLATED</p>
        <p className="mt-1 text-sm text-ink">{said || "A finished line is sent to Google Translate."}</p>
      </div>
    </section>
  );
}

function Fall({ label, grid }: { label: string; grid: RefObject<HTMLDivElement | null> }) {
  return (
    <div>
      <p className="text-xs tracking-widest text-gold">{label}</p>
      <div
        ref={grid}
        className="mt-2 grid gap-px"
        style={{ gridTemplateColumns: `repeat(${BINS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: CELLS }, (_, index) => (
          <span key={index} className="h-1.5 rounded-[1px] bg-hull" />
        ))}
      </div>
    </div>
  );
}

function Meter({
  label,
  tone,
  bar,
  live,
}: {
  label: string;
  tone: string;
  bar: RefObject<HTMLSpanElement | null>;
  live: boolean;
}) {
  return (
    <div>
      <p className="flex items-center gap-2 text-xs tracking-widest text-gold">
        <span className={`size-2 rounded-full ${live ? "pulse-dot bg-light" : "bg-line"}`} />
        {label}
      </p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-hull">
        <span ref={bar} className={`block h-full w-full origin-left ${tone}`} style={{ transform: "scaleX(0)" }} />
      </div>
    </div>
  );
}
