import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  ChevronLeft,
  Heart,
  Lock,
  MessageSquare,
  Radio,
  SatelliteDish,
  Scan,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ALIENS,
  PINGS,
  alienById,
  signalOf,
  type Ping,
} from "@/lib/station/data";
import { blip } from "@/lib/station/tone";
import { useStation, type Thread } from "@/lib/station/store";

const STEPS = [
  "Dish petals open",
  "SAT-7 HEARTBEAT handshake",
  "Satellite connected",
  "Wink band listening",
];

export function KinDeck() {
  const view = useStation((state) => state.view);
  const activeId = useStation((state) => state.activeId);
  const setView = useStation((state) => state.setView);
  const muted = useStation((state) => state.muted);
  const toggleMute = useStation((state) => state.toggleMute);

  useEffect(() => {
    void useStation.persist.rehydrate();
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-4 py-3 md:px-6">
        <p className="text-xs text-mute">
          Courtesy band. These voices are fiction on Lumen. They are not a sky contact.
        </p>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("band")}
            className={`h-11 rounded-full px-4 text-sm ${view !== "log" ? "bg-panel text-ink" : "text-mute"}`}
          >
            Band
          </button>
          <button
            type="button"
            onClick={() => setView("log")}
            className={`h-11 rounded-full px-4 text-sm ${view === "log" ? "bg-panel text-ink" : "text-mute"}`}
          >
            Log
          </button>
          <button
            type="button"
            aria-label={muted ? "Unmute" : "Mute"}
            onClick={toggleMute}
            className="flex size-11 items-center justify-center rounded-full border border-line text-ink"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      </div>
      {view === "channel" ? (
        <Channel activeId={activeId} />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {view === "log" ? <LogView /> : <BandView />}
        </div>
      )}
    </div>
  );
}

export function StationApp() {
  const booted = useStation((state) => state.booted);
  useEffect(() => {
    void useStation.persist.rehydrate();
  }, []);

  return (
    <div className="sky relative min-h-dvh">
      <div className="scanlines fixed inset-0 z-30" />
      <div className="relative z-10">{booted ? <Desk /> : <LockScreen />}</div>
    </div>
  );
}

function LockScreen() {
  const boot = useStation((state) => state.boot);
  const [callsign, setCallsign] = useState("OPERATOR");
  const [locking, setLocking] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!locking) return;
    if (step > STEPS.length) {
      boot(callsign);
      return;
    }
    const timer = window.setTimeout(() => setStep((value) => value + 1), 520);
    return () => window.clearTimeout(timer);
  }, [boot, callsign, locking, step]);

  function start() {
    blip(520, false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      boot(callsign);
      return;
    }
    setLocking(true);
    setStep(1);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-8">
      <SatReadout live={locking && step >= 3} />
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <Radar size="lg" />
        <p className="mt-8 text-xs tracking-widest text-signal">COMMUNICATION STATION</p>
        <h1 className="mt-2 font-display text-5xl font-medium leading-none text-ink">
          Wink Station
        </h1>
        <p className="mt-4 max-w-sm text-sm text-mute">
          A retired survey bird, retuned for affection. Lock the satellite, sweep for alien voices, and wink when the carrier is warm.
        </p>
      </div>

      {locking ? (
        <ol className="mb-6 space-y-2">
          {STEPS.slice(0, step).map((line) => (
            <li key={line} className="lock-step flex items-center gap-3 text-sm text-ink">
              <Lock className="size-4 text-signal" />
              {line}
            </li>
          ))}
        </ol>
      ) : (
        <form
          className="mb-4"
          onSubmit={(event) => {
            event.preventDefault();
            start();
          }}
        >
          <label htmlFor="callsign" className="text-xs tracking-widest text-mute">
            YOUR CALLSIGN
          </label>
          <input
            id="callsign"
            value={callsign}
            maxLength={16}
            autoCapitalize="characters"
            onChange={(event) => setCallsign(event.target.value)}
            className="mt-2 h-12 w-full rounded-card border border-line bg-panel px-4 text-ink outline-none"
          />
          <button
            type="submit"
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-signal font-display text-lg text-station"
          >
            <SatelliteDish className="size-5" />
            Lock satellite
          </button>
        </form>
      )}
    </main>
  );
}

function Desk() {
  const view = useStation((state) => state.view);
  const activeId = useStation((state) => state.activeId);

  return (
    <div className="flex h-dvh">
      <Aside />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        {view === "channel" ? (
          <Channel activeId={activeId} />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto">
            {view === "log" ? <LogView /> : <BandView />}
          </div>
        )}
        <BottomNav />
      </div>
    </div>
  );
}

function Aside() {
  return (
    <aside className="hidden w-72 shrink-0 flex-col border-r border-line px-5 py-6 md:flex">
      <p className="text-xs tracking-widest text-signal">SAT-7</p>
      <h1 className="mt-1 font-display text-3xl text-ink">Wink Station</h1>
      <p className="mt-2 text-sm text-mute">Computer desk. One dish. Alien love on the band.</p>
      <div className="mt-8 flex justify-center">
        <Radar size="sm" />
      </div>
      <div className="mt-8">
        <NavList />
      </div>
      <div className="mt-auto">
        <SatReadout live />
      </div>
    </aside>
  );
}

function TopBar() {
  const callsign = useStation((state) => state.callsign);
  const muted = useStation((state) => state.muted);
  const toggleMute = useStation((state) => state.toggleMute);

  return (
    <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-6">
      <div className="min-w-0">
        <p className="font-display text-xl leading-none text-ink md:text-2xl">Wink Station</p>
        <p className="mt-1 truncate text-xs tracking-wide text-mute">{callsign}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? "Unmute station tones" : "Mute station tones"}
          onClick={toggleMute}
          className="grid size-11 place-items-center rounded-full border border-line bg-panel text-ink"
        >
          {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
        </button>
        <SatPill />
      </div>
    </header>
  );
}

function BandView() {
  const swept = useStation((state) => state.swept);
  const sweep = useStation((state) => state.sweep);
  const threads = useStation((state) => state.threads);
  const open = useStation((state) => state.open);
  const muted = useStation((state) => state.muted);
  const ranked = [...ALIENS].sort((a, b) => signalOf(b.id) - signalOf(a.id));
  const [lead, ...rest] = ranked;

  if (!swept || !lead) {
    return (
      <section className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
        <Scan className="size-8 text-signal" />
        <h2 className="mt-4 font-display text-4xl text-ink">The band is quiet</h2>
        <p className="mt-3 max-w-sm text-sm text-mute">
          SAT-7 is a courtesy simulator on this ship. Sweep to meet six fictional voices. Nothing here leaves the hull.
        </p>
        <button
          type="button"
          onClick={() => {
            blip(640, muted);
            sweep();
          }}
          className="mt-6 flex h-12 items-center gap-2 rounded-full bg-signal px-6 font-display text-lg text-station"
        >
          <Radio className="size-5" />
          Sweep the band
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-signal">LIVE BAND</p>
          <h2 className="mt-1 font-display text-3xl text-ink">Who is transmitting</h2>
        </div>
        <Snr />
      </div>
      <button
        type="button"
        onClick={() => open(lead.id)}
        className="relative mt-5 block aspect-[5/4] w-full overflow-hidden rounded-card border border-line text-left"
      >
        <img
          src={lead.portrait}
          alt=""
          className="kin-move absolute inset-0 size-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-station via-station/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-xs tracking-wide text-signal">{lead.band}</p>
          <p className="font-display text-4xl text-ink">{lead.name}</p>
          <p className="mt-1 text-sm text-ink">{lead.planet} · {lead.species}</p>
          <Meter value={threads[lead.id]?.resonance ?? signalOf(lead.id)} label={threads[lead.id] ? "Affinity" : "Signal"} />
        </div>
      </button>
      <ul className="mt-4 space-y-3">
        {rest.map((alien, index) => {
          const thread = threads[alien.id];
          return (
            <li key={alien.id}>
              <button
                type="button"
                onClick={() => open(alien.id)}
                className="flex w-full items-center gap-3 rounded-card border border-line bg-panel p-3 text-left"
              >
                <img
                  src={alien.portrait}
                  alt=""
                  loading="lazy"
                  className="kin-move size-16 shrink-0 rounded-full object-cover object-top"
                  style={{ animationDelay: `${index * 0.7}s` }}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-xl text-ink">{alien.name}</span>
                    {thread?.mutual ? (
                      <span className="shrink-0 text-xs tracking-wide text-wink">MUTUAL</span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-mute">
                    {alien.planet} · {alien.temper} · {alien.band}
                  </span>
                  <Meter value={thread?.resonance ?? signalOf(alien.id)} label={thread ? "Affinity" : "Signal"} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Channel({ activeId }: { activeId: string | null }) {
  const alien = activeId ? alienById(activeId) : undefined;
  const thread = useStation((state) => (activeId ? state.threads[activeId] : undefined));
  const setView = useStation((state) => state.setView);

  if (!alien || !thread) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <MessageSquare className="size-8 text-signal" />
        <h2 className="mt-4 font-display text-3xl text-ink">No channel open</h2>
        <p className="mt-2 max-w-xs text-sm text-mute">Sweep the band and choose a voice to answer.</p>
        <button
          type="button"
          onClick={() => setView("band")}
          className="mt-5 h-11 rounded-full border border-line px-5 text-sm text-ink"
        >
          Back to the band
        </button>
      </section>
    );
  }

  return <ChannelLive alienId={alien.id} thread={thread} />;
}

function ChannelLive({ alienId, thread }: { alienId: string; thread: Thread }) {
  const alien = alienById(alienId)!;
  const setView = useStation((state) => state.setView);
  const sendText = useStation((state) => state.sendText);
  const sendPing = useStation((state) => state.sendPing);
  const muted = useStation((state) => state.muted);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [thread.log.length]);

  function transmit(kind: Ping) {
    if (kind === "wink") {
      blip(880, muted);
      window.setTimeout(() => blip(1170, muted), 90);
    } else {
      blip(700, muted);
    }
    sendPing(kind);
  }

  function submit() {
    if (!draft.trim()) return;
    blip(620, muted);
    sendText(draft);
    setDraft("");
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-line px-3 py-2 md:px-5">
        <button
          type="button"
          aria-label="Back to the band"
          onClick={() => setView("band")}
          className="grid size-11 shrink-0 place-items-center rounded-full text-ink"
        >
          <ChevronLeft className="size-5" />
        </button>
        <img src={alien.portrait} alt="" className="kin-move size-11 rounded-full object-cover object-top" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-xl text-ink">{alien.name}</h2>
          <p className="truncate text-xs text-mute">
            {alien.species} · {alien.band} · {alien.temper}
          </p>
        </div>
        <div className="w-16 shrink-0 text-right">
          <p className="text-xs text-mute">Affinity</p>
          <p className="font-display text-2xl tabular-nums text-signal">{thread.resonance}</p>
        </div>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
        <p className="mb-4 text-sm text-mute">{alien.blurb}</p>
        <ul className="space-y-3" aria-live="polite">
          {thread.log.map((bubble) =>
            bubble.from === "sys" ? (
              <li key={bubble.id} className="text-center text-xs tracking-wide text-signal">
                {bubble.text}
              </li>
            ) : (
              <li
                key={bubble.id}
                className={
                  bubble.from === "you"
                    ? "ml-8 rounded-card border border-line bg-panel-2 px-3 py-2 text-sm text-ink"
                    : "mr-8 rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink"
                }
              >
                <span className="mb-1 flex items-center gap-1 text-xs text-mute">
                  {bubble.tone === "wink" ? <Heart className="size-3 text-wink" /> : null}
                  {bubble.from === "you" ? "You" : alien.name}
                </span>
                {bubble.text}
              </li>
            ),
          )}
        </ul>
        {thread.mutual ? (
          <p className="mt-4 text-center font-display text-lg text-wink">They winked back.</p>
        ) : null}
      </div>

      <div className="border-t border-line bg-station">
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {PINGS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => transmit(item.id)}
              className="h-11 shrink-0 rounded-full border border-line bg-panel px-4 text-sm text-ink"
            >
              {item.label}
            </button>
          ))}
        </div>
        <form
          className="flex items-end gap-2 px-4 pb-3"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label className="sr-only" htmlFor="carrier">
            Message along the carrier
          </label>
          <textarea
            id="carrier"
            rows={2}
            maxLength={280}
            value={draft}
            placeholder="Say something into the dish"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
            className="max-h-28 min-h-12 flex-1 resize-none rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink outline-none"
          />
          <button
            type="submit"
            aria-label="Send"
            className="grid size-12 place-items-center rounded-full border border-line bg-panel text-ink"
          >
            <Send className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => transmit("wink")}
            className="flex h-12 items-center gap-2 rounded-full bg-wink px-4 font-display text-lg text-station"
          >
            <Heart className="size-5" />
            Wink
          </button>
        </form>
      </div>
    </section>
  );
}

function LogView() {
  const threads = useStation((state) => state.threads);
  const open = useStation((state) => state.open);
  const confirmClear = useStation((state) => state.confirmClear);
  const requestClear = useStation((state) => state.requestClear);
  const clearAll = useStation((state) => state.clearAll);
  const entries = ALIENS.filter((alien) => threads[alien.id]).map((alien) => ({
    alien,
    thread: threads[alien.id],
  }));
  const mutuals = entries.filter((entry) => entry.thread.mutual);
  const warming = entries.filter((entry) => !entry.thread.mutual);

  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <p className="text-xs tracking-widest text-signal">STATION LOG</p>
      <h2 className="mt-1 font-display text-3xl text-ink">Mutual winks</h2>
      {mutuals.length === 0 ? (
        <p className="mt-4 max-w-md text-sm text-mute">
          Nobody has winked back yet. Talk twice so the carrier warms, then send the wink.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {mutuals.map(({ alien, thread }) => (
            <LogCard key={alien.id} alienId={alien.id} thread={thread} onOpen={() => open(alien.id)} />
          ))}
        </ul>
      )}

      {warming.length > 0 ? (
        <>
          <h3 className="mt-8 font-display text-2xl text-ink">Still warming</h3>
          <ul className="mt-4 space-y-3">
            {warming.map(({ alien, thread }) => (
              <LogCard key={alien.id} alienId={alien.id} thread={thread} onOpen={() => open(alien.id)} />
            ))}
          </ul>
        </>
      ) : null}

      <button
        type="button"
        onClick={() => (confirmClear ? clearAll() : requestClear())}
        className="mt-10 h-11 text-sm text-mute underline-offset-4 hover:text-ink hover:underline"
      >
        {confirmClear ? "Tap again to clear the log" : "Clear the station log"}
      </button>
    </section>
  );
}

function LogCard({
  alienId,
  thread,
  onOpen,
}: {
  alienId: string;
  thread: Thread;
  onOpen: () => void;
}) {
  const alien = alienById(alienId);
  if (!alien) return null;
  const last = [...thread.log].reverse().find((bubble) => bubble.from !== "sys");
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-3 rounded-card border border-line bg-panel p-3 text-left"
      >
        <img src={alien.portrait} alt="" className="kin-move size-14 rounded-full object-cover object-top" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="font-display text-xl text-ink">{alien.name}</span>
            <span className="tabular-nums text-sm text-signal">{thread.resonance}</span>
          </span>
          <span className="mt-1 block truncate text-xs text-mute">{last?.text}</span>
        </span>
      </button>
    </li>
  );
}

function BottomNav() {
  return (
    <nav className="dock border-t border-line bg-station md:hidden" aria-label="Station">
      <NavList row />
    </nav>
  );
}

function NavList({ row = false }: { row?: boolean }) {
  const view = useStation((state) => state.view);
  const setView = useStation((state) => state.setView);
  const mutuals = useStation((state) =>
    Object.values(state.threads).filter((thread) => thread.mutual).length,
  );
  const items = [
    { id: "band" as const, label: "Band", icon: Radio },
    { id: "channel" as const, label: "Channel", icon: MessageSquare },
    { id: "log" as const, label: "Log", icon: Bookmark },
  ];

  return (
    <ul className={row ? "grid grid-cols-3" : "space-y-1"}>
      {items.map((item) => {
        const Icon = item.icon;
        const active = view === item.id;
        return (
          <li key={item.id}>
            <button
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => setView(item.id)}
              className={
                row
                  ? `flex h-16 w-full flex-col items-center justify-center gap-1 text-xs ${active ? "text-signal" : "text-mute"}`
                  : `flex h-11 w-full items-center gap-3 rounded-full px-3 text-sm ${active ? "bg-panel text-ink" : "text-mute"}`
              }
            >
              <Icon className="size-5" />
              {item.id === "log" && mutuals > 0 ? `${item.label} ${mutuals}` : item.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Radar({ size }: { size: "lg" | "sm" }) {
  const box = size === "lg" ? "size-48" : "size-36";
  const mid = size === "lg" ? "inset-6" : "inset-4";
  const inner = size === "lg" ? "inset-12" : "inset-8";
  return (
    <div className={`relative ${box}`} aria-hidden>
      <div className="absolute inset-0 rounded-full border border-line bg-panel/60" />
      <div className={`absolute ${mid} rounded-full border border-line`} />
      <div className={`absolute ${inner} rounded-full border border-line`} />
      <div className="radar-spin absolute inset-0">
        <div className="absolute top-0 left-1/2 h-1/2 w-px -translate-x-1/2 bg-signal" />
      </div>
      <div className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-wink" />
    </div>
  );
}

function SatPill() {
  return (
    <span className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-3 text-xs tracking-wide text-signal">
      <span className="pulse-dot size-2 rounded-full bg-signal" />
      SAT-7
    </span>
  );
}

function SatReadout({ live }: { live: boolean }) {
  return (
    <div className="flex items-center justify-between text-xs tracking-wide text-mute">
      <span className="inline-flex items-center gap-2">
        <SatelliteDish className="size-4 text-signal" />
        {live ? "SATELLITE CONNECTED" : "SAT-7 STANDBY"}
      </span>
      <span className="tabular-nums">AZ 214 · EL 41</span>
    </div>
  );
}

function Snr() {
  return (
    <p className="text-right text-xs text-mute">
      SNR
      <span className="mt-1 block font-display text-2xl tabular-nums text-signal">18.6</span>
    </p>
  );
}

function Meter({ value, label }: { value: number; label: string }) {
  const width = Math.max(8, Math.min(100, value));
  return (
    <span className="mt-2 block">
      <span className="mb-1 flex justify-between text-xs text-mute">
        <span>{label}</span>
        <span className="tabular-nums">{Math.round(value)}</span>
      </span>
      <span className="block h-1.5 overflow-hidden rounded-full bg-track">
        <span className="block h-full bg-signal" style={{ width: `${width}%` }} />
      </span>
    </span>
  );
}
