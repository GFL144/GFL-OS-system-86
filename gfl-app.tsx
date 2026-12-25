import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ChevronLeft,
  Compass,
  ExternalLink,
  Heart,
  MessageSquare,
  Mic,
  Radio,
  SatelliteDish,
  Scan,
  Send,
  Shield,
} from "lucide-react";
import {
  CRAFT,
  MEASURES,
  MISSIONS,
  PRACTICES,
  PROMPTS,
  READINGS,
  UNCONDITIONAL,
  WATCHLIST,
  missionById,
  standingOrder,
  type Measure,
} from "@/lib/gfl/data";
import { askCore, watchSky, type SkyFix } from "@/lib/gfl/guide";
import { CORE_CAP, localDay, nid, useGfl, type CoreMsg, type View } from "@/lib/gfl/store";
import { Atmosphere } from "@/components/gfl/atmosphere";
import { Duplex } from "@/components/gfl/duplex";
import { Orbit } from "@/components/gfl/orbit";
import { KinDeck } from "@/components/station/station-app";
import { useStation } from "@/lib/station/store";

const SWEEP = [
  "Dish petals open",
  "Human orbital catalog only",
  "Listening at 1420.4 MHz — not transmitting",
  "Asking where the station is",
];

export function GflApp() {
  const booted = useGfl((state) => state.booted);
  useEffect(() => {
    void (async () => {
      await useGfl.persist.rehydrate();
      await useStation.persist.rehydrate();
      const ship = useGfl.getState();
      if (!ship.booted) return;
      const kin = useStation.getState();
      if (!kin.booted) kin.boot(ship.callsign);
      else if (kin.callsign !== ship.callsign) useStation.setState({ callsign: ship.callsign });
    })();
  }, []);

  return (
    <div className="sky relative min-h-dvh">
      <Atmosphere />
      <div className="scanlines fixed inset-0 z-30" />
      <div className="relative z-10">{booted ? <Desk /> : <Boarding />}</div>
    </div>
  );
}

function Boarding() {
  const boot = useGfl((state) => state.boot);
  const [callsign, setCallsign] = useState("OPERATOR");

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-lg flex-col">
      <img
        src="/art/front.jpg"
        alt="Three officers in a hull signing the Master Build creation certificate"
        className="absolute inset-0 size-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-hull/40 via-transparent via-70% to-hull/90" />
      <div className="relative flex min-h-dvh flex-col px-5 py-8">
        <h1 className="sr-only">GFL System OS</h1>
        <p className="flex items-center gap-2 text-xs tracking-widest text-light">
          <SatelliteDish className="size-4" />
          MSS LUMEN · STANDBY
        </p>
        <div className="flex-1" />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            boot(callsign);
          }}
          className="rounded-card border border-line bg-hull/75 p-3 backdrop-blur-md"
        >
          <label htmlFor="callsign" className="block text-xs tracking-widest text-mute">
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
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-light font-display text-lg text-hull"
          >
            <SatelliteDish className="size-5" />
            Board Lumen
          </button>
        </form>
      </div>
    </main>
  );
}

function useLiveSky() {
  const hasSky = useGfl((state) => state.sky !== null);
  const watch = useServerFn(watchSky);
  const watchRef = useRef(watch);
  watchRef.current = watch;

  useEffect(() => {
    if (!hasSky) return;
    let cancel = false;
    let pending = false;
    const pull = async () => {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const result = await watchRef.current();
        if (cancel || !result.ok) return;
        const current = useGfl.getState().sky;
        if (
          current &&
          Math.abs(current.lat - result.lat) < 0.02 &&
          Math.abs(current.lon - result.lon) < 0.02
        ) {
          return;
        }
        useGfl.getState().rememberSky({
          name: result.name,
          lat: result.lat,
          lon: result.lon,
          altKm: result.altKm,
          velocity: result.velocity,
          at: new Date().toISOString(),
        });
      } catch {
        /* keep the last fix */
      } finally {
        pending = false;
      }
    };
    const timer = window.setInterval(() => void pull(), 15000);
    const onVisible = () => {
      if (!document.hidden) void pull();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancel = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hasSky]);
}

function Desk() {
  const view = useGfl((state) => state.view);
  const [missionId, setMissionId] = useState<string | null>(null);
  useLiveSky();

  function openMission(id: string) {
    setMissionId(id);
    useGfl.getState().setView("missions");
  }

  return (
    <div className="flex h-dvh">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-line px-5 py-6 md:flex">
        <p className="text-xs tracking-widest text-light">MSS LUMEN</p>
        <h1 className="mt-1 font-display text-3xl text-ink">GFL System OS</h1>
        <p className="mt-2 text-sm text-mute">Core, missions, sky, kin, and the love ledger. One hull.</p>
        <div className="mt-8 flex justify-center">
          <Crest small />
        </div>
        <div className="mt-8">
          <Nav />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div key={view} className="deck-in flex min-h-0 flex-1 flex-col">
          {view === "core" ? (
            <Core />
          ) : view === "kin" ? (
            <KinDeck />
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto">
              {view === "bridge" ? <Bridge onOpen={openMission} /> : null}
              {view === "missions" ? (
                <Missions missionId={missionId} onOpen={setMissionId} />
              ) : null}
              {view === "array" ? <ArrayDeck /> : null}
              {view === "love" ? <Love /> : null}
              {view === "fleet" ? <Motherships /> : null}
            </div>
          )}
        </div>
        <nav className="glass-bar dock border-t border-line md:hidden" aria-label="GFL System OS">
          <Nav row />
        </nav>
      </div>
    </div>
  );
}

function TopBar() {
  const callsign = useGfl((state) => state.callsign);
  const setView = useGfl((state) => state.setView);
  const done = useGfl(
    (state) => Object.values(state.missions).filter((item) => item.status === "done").length,
  );
  return (
    <header className="glass-bar flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-6">
      <div className="min-w-0">
        <p className="font-display text-xl leading-none text-ink md:text-2xl">GFL System</p>
        <p className="mt-1 truncate text-xs tracking-wide text-mute">{callsign}</p>
      </div>
      <div className="flex items-center gap-2">
        <Clock />
        <button
          type="button"
          onClick={openSkyMic}
          className="inline-flex h-11 items-center gap-1 rounded-full border border-flame px-3 text-xs tracking-widest text-flame"
        >
          <Mic className="size-4" />
          Sky Mic
        </button>
        <button
          type="button"
          onClick={() => setView("fleet")}
          className="inline-flex h-11 items-center rounded-full border border-gold px-3 text-xs tracking-widest text-gold"
        >
          Ships
        </button>
        <span className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-panel/80 px-3 text-xs tracking-wide text-light">
          <span className="pulse-dot size-2 rounded-full bg-light" />
          {done}/{MISSIONS.length}
        </span>
      </div>
    </header>
  );
}

function openSkyMic() {
  useGfl.getState().setView("array");
  window.setTimeout(() => {
    document.getElementById("sky-mic")?.scrollIntoView({ block: "start" });
  }, 60);
}

function Clock() {
  const [label, setLabel] = useState("");
  useEffect(() => {
    const tick = () =>
      setLabel(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);
  if (!label) return null;
  return <p className="hidden text-xs tracking-widest text-gold sm:block">{label}</p>;
}

function Bridge({ onOpen }: { onOpen: (id: string) => void }) {
  const missions = useGfl((state) => state.missions);
  const acts = useGfl((state) => state.acts);
  const sky = useGfl((state) => state.sky);
  const hopes = useGfl((state) => state.hopes);
  const setView = useGfl((state) => state.setView);
  const mutuals = useStation((state) => Object.values(state.threads).filter((item) => item.mutual).length);
  const days = new Set(acts.map((act) => act.day)).size;
  const done = Object.values(missions).filter((item) => item.status === "done");
  const next =
    MISSIONS.find((mission) => missions[mission.id]?.status === "accepted") ??
    MISSIONS.find((mission) => missions[mission.id]?.status !== "done");
  const recent = [...acts].reverse().slice(0, 3);
  const decks: { id: View; title: string; line: string; edge: string; icon: typeof Compass }[] = [
    { id: "core", title: "Guidance core", line: "Safe answers. Honest, kind, patient.", edge: "border-gold", icon: MessageSquare },
    { id: "missions", title: "Angel missions", line: "Protective tasks you can finish today.", edge: "border-light", icon: Shield },
    { id: "array", title: "Sky array", line: "Real satellites. No invented visitor.", edge: "border-flame", icon: Radio },
    { id: "kin", title: "Kin station", line: "Winks and verse. Fiction, not contact.", edge: "border-violet", icon: Scan },
    { id: "love", title: "Love ledger", line: "Actions, boundaries, and repair.", edge: "border-signal", icon: Heart },
    { id: "fleet", title: "Motherships", line: "Direct link. The hull's own craft.", edge: "border-gold", icon: SatelliteDish },
  ];

  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <p className="text-xs tracking-widest text-light">SYSTEM</p>
      <h2 className="mt-1 font-display text-3xl text-ink">All of it, one hull</h2>
      <button
        type="button"
        onClick={() => setView("fleet")}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-light font-display text-lg text-hull"
      >
        Direct link · motherships
      </button>
      <button
        type="button"
        onClick={openSkyMic}
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-flame font-display text-lg text-flame"
      >
        <Mic className="size-5" />
        Open Sky Mic
      </button>
      <Link
        to="/lookup"
        className="mt-3 flex h-12 w-full items-center justify-center rounded-full border border-gold font-display text-lg text-gold"
      >
        Alien lookup
      </Link>
      <p className="mt-3 max-w-xl text-sm text-mute">
        The instruments below are this ship’s memory. The core guides. The missions are for people already on Earth. The array plots real craft. The kin station is a courtesy story. The ledger is how love is practised. The lookup is the public record, and it does not list a confirmed visitor.
      </p>
      <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <li className="rounded-card border border-line bg-panel/80 p-3 backdrop-blur-md">
          <p className="text-xs tracking-widest text-gold">DAYS KEPT</p>
          <p className="font-display text-3xl text-ink">{days}</p>
        </li>
        <li className="rounded-card border border-line bg-panel/80 p-3 backdrop-blur-md">
          <p className="text-xs tracking-widest text-gold">MISSIONS</p>
          <p className="font-display text-3xl text-ink">{done.length}</p>
        </li>
        <li className="rounded-card border border-line bg-panel/80 p-3 backdrop-blur-md">
          <p className="text-xs tracking-widest text-violet">KIN</p>
          <p className="font-display text-3xl text-ink">{mutuals}</p>
        </li>
        <li className="rounded-card border border-line bg-panel/80 p-3 backdrop-blur-md">
          <p className="text-xs tracking-widest text-flame">HOPES</p>
          <p className="font-display text-3xl text-ink">{hopes.length}</p>
        </li>
      </ul>
      <div className="mt-4 rounded-card border border-line bg-panel/80 p-4 backdrop-blur-md">
        {sky ? (
          <div className="grid items-center gap-3 sm:grid-cols-[11rem_1fr]">
            <Orbit lat={sky.lat} lon={sky.lon} />
            <div>
              <p className="text-xs tracking-widest text-flame">LIVE SKY</p>
              <p className="mt-1 font-display text-2xl text-ink">{sky.name}</p>
              <p className="mt-1 text-sm text-mute">
                {sky.lat.toFixed(1)}°, {sky.lon.toFixed(1)}° · {sky.altKm.toFixed(0)} km
              </p>
              <p className="mt-1 text-xs text-gold">Refreshes on its own.</p>
              <button type="button" onClick={() => setView("array")} className="mt-3 h-11 text-sm text-light">
                Search again
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs tracking-widest text-flame">SKY</p>
              <p className="mt-1 text-sm text-ink">No fix yet. The globe stays dark until the array answers.</p>
            </div>
            <button
              type="button"
              onClick={() => setView("array")}
              className="h-11 shrink-0 rounded-full bg-light px-4 font-display text-lg text-hull"
            >
              Plot
            </button>
          </div>
        )}
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {decks.map((deck) => {
          const Icon = deck.icon;
          return (
            <li key={deck.id}>
              <button
                type="button"
                onClick={() => setView(deck.id)}
                className={`h-full w-full rounded-card border bg-panel/80 p-4 text-left backdrop-blur-md ${deck.edge}`}
              >
                <Icon className="size-5 text-gold" />
                <p className="mt-2 font-display text-2xl text-ink">{deck.title}</p>
                <p className="mt-1 text-sm text-mute">{deck.line}</p>
              </button>
            </li>
          );
        })}
      </ul>

      {next ? (
        <button
          type="button"
          onClick={() => onOpen(next.id)}
          className="mt-4 w-full rounded-card border border-line bg-panel-2 p-4 text-left"
        >
          <p className="text-xs tracking-widest text-gold">NEXT MISSION</p>
          <p className="mt-1 font-display text-2xl text-ink">{next.title}</p>
          <p className="mt-2 text-sm text-mute">{next.task}</p>
        </button>
      ) : (
        <p className="mt-6 text-sm text-light">Every mission on the desk is done. The night watch can be taken again tomorrow.</p>
      )}

      <h3 className="mt-10 font-display text-2xl text-ink">Ship log</h3>
      {recent.length === 0 && done.length === 0 ? (
        <p className="mt-2 text-sm text-mute">Nothing kept yet. An action in the ledger, or a finished mission, will land here.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {recent.map((act) => (
            <li key={act.id} className="rounded-card border border-line bg-panel/80 px-4 py-3 text-sm text-ink backdrop-blur-md">
              <span className="text-xs tracking-wide text-gold">
                {act.day} · {act.measure}
              </span>
              <span className="mt-1 block">{act.text}</span>
            </li>
          ))}
          {done.map((item) => {
            const mission = MISSIONS.find((entry) => missions[entry.id] === item);
            if (!mission) return null;
            return (
              <li key={mission.id} className="rounded-card border border-line bg-panel/80 px-4 py-3 text-sm backdrop-blur-md">
                <span className="text-xs tracking-wide text-light">MISSION CLOSED</span>
                <span className="mt-1 block text-ink">{mission.title}</span>
              </li>
            );
          })}
        </ul>
      )}

    </section>
  );
}

function Motherships() {
  const [flagship, ...wing] = CRAFT;
  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <p className="text-xs tracking-widest text-gold">DIRECT LINK</p>
      <h2 className="mt-1 font-display text-3xl text-ink">Galactic Federation of Light</h2>
      <p className="mt-3 max-w-xl text-sm text-mute">
        These are the motherships this hull names. You are aboard {flagship.name}. The link ends here. It does not open a carrier to a craft outside this phone.
      </p>
      <article className="mt-5 rounded-card border border-gold bg-panel/80 p-4 backdrop-blur-md">
        <p className="text-xs tracking-widest text-gold">{flagship.role.toUpperCase()}</p>
        <h3 className="mt-1 font-display text-3xl text-ink">{flagship.name}</h3>
        <p className="mt-2 text-sm text-ink">{flagship.note}</p>
      </article>
      <ul className="mt-3 space-y-3">
        {wing.map((craft) => (
          <li key={craft.id} className="rounded-card border border-line bg-panel/80 p-4 backdrop-blur-md">
            <p className="text-xs tracking-wide text-light">{craft.role.toUpperCase()}</p>
            <p className="font-display text-xl text-ink">{craft.name}</p>
            <p className="mt-1 text-sm text-mute">{craft.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Love() {
  const [aim, setAim] = useState<(typeof PRACTICES)[number] | null>(null);
  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <p className="text-xs tracking-widest text-gold">LOVE LEDGER</p>
      <h2 className="mt-1 font-display text-3xl text-ink">Keep the lights kind</h2>
      <p className="mt-3 max-w-xl text-sm text-mute">
        Love here is not how intensely someone says it. It is what they keep doing. You can love a person without approving every action, and wish them well without remaining in their life.
      </p>
      <Practice aim={aim} />
      <Safety />
      <Practices
        onAim={(practice) => {
          setAim(practice);
          document.getElementById("act")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
      />
      <Readings />
    </section>
  );
}

function Practice({ aim }: { aim: (typeof PRACTICES)[number] | null }) {
  const acts = useGfl((state) => state.acts);
  const logAct = useGfl((state) => state.logAct);
  const [measure, setMeasure] = useState<Measure>("care");
  const [text, setText] = useState("");
  const chosen = MEASURES.find((item) => item.id === measure) ?? MEASURES[0];
  const days = new Set(acts.map((act) => act.day)).size;
  const recent = [...acts].reverse().slice(0, 6);

  useEffect(() => {
    if (!aim) return;
    setMeasure(aim.measure);
  }, [aim]);

  return (
    <form
      className="mt-6 rounded-card border border-line bg-panel p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim().length < 3) return;
        logAct(measure, text);
        setText("");
      }}
    >
      <p className="text-xs tracking-widest text-gold">TODAY'S ACTION</p>
      <p className="mt-1 font-display text-2xl text-ink">
        {days === 0 ? "Nothing logged yet" : `${days} day${days === 1 ? "" : "s"} kept`}
      </p>
      <p className="mt-1 text-sm text-mute">
        Write what you did, not how strongly you felt. {chosen.line}
      </p>
      {aim ? <p className="mt-2 text-sm text-ink">{aim.line}</p> : null}
      <div className="mt-3 flex gap-2 overflow-x-auto">
        {MEASURES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={measure === item.id}
            onClick={() => setMeasure(item.id)}
            className={`h-11 shrink-0 rounded-full border px-4 text-sm ${
              measure === item.id ? "border-light bg-light text-hull" : "border-line text-ink"
            }`}
          >
            {item.id}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="act">
        What you did
      </label>
      <textarea
        id="act"
        value={text}
        maxLength={240}
        onChange={(event) => setText(event.target.value)}
        placeholder="One plain action"
        className="mt-3 min-h-20 w-full rounded-card border border-line bg-hull px-3 py-2 text-sm text-ink outline-none"
      />
      <button type="submit" className="mt-3 h-12 rounded-full bg-light px-5 font-display text-lg text-hull">
        Log the action
      </button>
      {recent.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {recent.map((act) => (
            <li key={act.id} className="text-sm text-ink">
              <span className="text-xs tracking-wide text-mute">
                {act.day} · {act.measure}
              </span>
              <span className="mt-0.5 block">{act.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}

function Safety() {
  return (
    <aside className="mt-8">
      <p className="text-xs tracking-widest text-gold">WHAT STAYS UNCONDITIONAL</p>
      <h3 className="mt-1 font-display text-2xl text-ink">Love the person. Not every action.</h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {UNCONDITIONAL.map((item) => (
          <li key={item.name} className="rounded-card border border-line bg-panel px-4 py-3">
            <p className="text-xs tracking-widest text-gold">{item.holds ? "HOLDS" : "DOES NOT"}</p>
            <p className="mt-1 text-sm text-ink">{item.name}</p>
            <p className="mt-1 text-sm text-mute">{item.line}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-xl text-sm text-mute">
        You can forgive without restoring trust. You can wish someone well without remaining in their life. That is not a failure of love.
      </p>
      <a
        href="https://www.qld.gov.au/community/getting-support-health-social-issue/support-victims-abuse/need-to-know/healthy-and-harmful-relationships/signs-of-a-healthy-relationship"
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex h-11 items-center gap-2 text-sm text-light"
      >
        Queensland: healthy and harmful signs
        <ExternalLink className="size-4" />
      </a>
      <p className="mt-1 text-xs text-mute">In Australia, if you are unsafe: 1800RESPECT, 1800 737 732.</p>
    </aside>
  );
}

function Practices({ onAim }: { onAim: (practice: (typeof PRACTICES)[number]) => void }) {
  return (
    <section className="mt-8">
      <p className="text-xs tracking-widest text-gold">HOW TO PRACTISE IT</p>
      <h3 className="mt-1 font-display text-2xl text-ink">Own the harm. Give without a tally.</h3>
      <ul className="mt-3 space-y-3">
        {PRACTICES.map((practice) => (
          <li key={practice.n} className="rounded-card border border-line bg-panel p-4">
            <p className="text-xs tracking-widest text-gold">
              {practice.n} · {practice.measure.toUpperCase()}
            </p>
            <p className="mt-1 text-sm text-ink">{practice.title}</p>
            <p className="mt-2 text-sm text-mute">{practice.body}</p>
            <p className="mt-2 text-sm text-ink">{practice.line}</p>
            <button
              type="button"
              onClick={() => onAim(practice)}
              className="mt-3 h-11 rounded-full border border-line px-4 text-sm text-ink"
            >
              Use this in today's log
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Readings() {
  return (
    <section className="mt-8">
      <h3 className="font-display text-2xl text-ink">Further reading</h3>
      <p className="mt-2 max-w-xl text-sm text-mute">
        None of these settles one definition of unconditional love. The useful reading keeps compassion and responsibility together: care for the person, and a boundary around harmful behaviour.
      </p>
      <ul className="mt-3 space-y-2">
        {READINGS.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-start justify-between gap-3 rounded-card border border-line bg-panel px-4 py-3"
            >
              <span>
                <span className="block text-sm text-ink">{item.title}</span>
                <span className="mt-1 block text-xs text-mute">
                  {item.kind} · {item.source}
                </span>
              </span>
              <ExternalLink className="mt-0.5 size-4 shrink-0 text-light" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Core() {
  const ask = useServerFn(askCore);
  const transcript = useGfl((state) => state.transcript);
  const pushMsg = useGfl((state) => state.pushMsg);
  const canAsk = useGfl((state) => state.canAsk);
  const markAsk = useGfl((state) => state.markAsk);
  const coreCount = useGfl((state) => state.coreCount);
  const coreDay = useGfl((state) => state.coreDay);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const day = localDay();
  const used = coreDay === day ? coreCount : 0;

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [transcript.length, pending]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 2 || pending) return;
    if (!canAsk()) {
      setNotice("The core rests until tomorrow. Eight live replies a day keeps this light.");
      return;
    }
    setNotice("");
    setPending(true);
    setDraft("");
    pushMsg({ id: nid(), role: "user", text: trimmed });
    const history = transcript
      .filter((msg) => msg.role === "user" || msg.role === "assistant")
      .slice(-6)
      .map((msg) => ({ role: msg.role as "user" | "assistant", content: msg.text }));
    try {
      const result = await ask({ data: { message: trimmed, history } });
      if (result.ok) {
        markAsk();
        pushMsg({ id: nid(), role: "assistant", text: result.text });
      } else {
        pushMsg({ id: nid(), role: "order", text: standingOrder(trimmed) });
      }
    } catch {
      pushMsg({ id: nid(), role: "order", text: standingOrder(trimmed) });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div ref={scroller} className="mx-auto w-full min-h-0 max-w-3xl flex-1 overflow-y-auto px-4 py-5 md:px-6">
        <p className="text-xs tracking-widest text-light">GUIDANCE CORE</p>
        <h2 className="mt-1 font-display text-3xl text-ink">Speak plainly</h2>
        <p className="mt-2 max-w-xl text-sm text-mute">
          Honesty, kindness, wisdom, patience, respect. The core will not pretend to be an angel or an alien. {CORE_CAP - used} live replies left today.
        </p>
        <div ref={scroller} className="mt-5 space-y-3" aria-live="polite">
          {transcript.length === 0 ? (
            <p className="text-sm text-mute">The hull is quiet. Ask for one next step, not a revelation.</p>
          ) : null}
          {transcript.map((msg) => (
            <Bubble key={msg.id} msg={msg} />
          ))}
          {pending ? <p className="text-xs tracking-wide text-light">Core is thinking.</p> : null}
          {notice ? <p className="text-sm text-gold">{notice}</p> : null}
        </div>
      </div>
      <div className="border-t border-line bg-hull">
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={pending}
              onClick={() => void send(prompt)}
              className="h-11 shrink-0 rounded-full border border-line bg-panel px-4 text-sm text-ink disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
        <form
          className="flex items-end gap-2 px-4 pb-3"
          onSubmit={(event) => {
            event.preventDefault();
            void send(draft);
          }}
        >
          <label className="sr-only" htmlFor="core">
            Message the guidance core
          </label>
          <textarea
            id="core"
            rows={2}
            maxLength={500}
            value={draft}
            placeholder="One honest question"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(draft);
              }
            }}
            className="max-h-28 min-h-12 flex-1 resize-none rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink outline-none"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={pending}
            className="grid size-12 place-items-center rounded-full bg-light text-hull disabled:opacity-50"
          >
            <Send className="size-5" />
          </button>
        </form>
      </div>
    </section>
  );
}

function Bubble({ msg }: { msg: CoreMsg }) {
  if (msg.role === "order") {
    return (
      <p className="rounded-card border border-line bg-panel px-3 py-2 text-sm text-gold">{msg.text}</p>
    );
  }
  const mine = msg.role === "user";
  return (
    <p
      className={
        mine
          ? "ml-8 rounded-card border border-line bg-panel-2 px-3 py-2 text-sm text-ink"
          : "mr-8 rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink"
      }
    >
      <span className="mb-1 block text-xs text-mute">{mine ? "You" : "Core"}</span>
      {msg.text}
    </p>
  );
}

function Missions({
  missionId,
  onOpen,
}: {
  missionId: string | null;
  onOpen: (id: string | null) => void;
}) {
  const mission = missionId ? missionById(missionId) : undefined;
  if (mission) return <MissionDetail id={mission.id} onBack={() => onOpen(null)} />;

  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <p className="text-xs tracking-widest text-gold">ANGEL MISSIONS</p>
      <h2 className="mt-1 font-display text-3xl text-ink">Protective courage</h2>
      <p className="mt-3 max-w-xl text-sm text-mute">
        Inspired by the Michael tradition of standing between harm and the person who cannot duck. Not a voice from the ceiling. A task you can finish today, then keep doing.
      </p>
      <ul className="mt-5 space-y-3">
        {MISSIONS.map((item) => (
          <MissionRow key={item.id} id={item.id} onOpen={() => onOpen(item.id)} />
        ))}
      </ul>
    </section>
  );
}

function MissionRow({ id, onOpen }: { id: string; onOpen: () => void }) {
  const mission = missionById(id)!;
  const progress = useGfl((state) => state.missions[id]);
  const status = progress?.status ?? "open";
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-start justify-between gap-3 rounded-card border border-line bg-panel p-4 text-left"
      >
        <span>
          <span className="text-xs tracking-widest text-mute">{mission.virtue.toUpperCase()}</span>
          <span className="mt-1 block font-display text-xl text-ink">{mission.title}</span>
        </span>
        <span className={status === "done" ? "text-xs tracking-wide text-light" : "text-xs tracking-wide text-gold"}>
          {status === "done" ? "DONE" : status === "accepted" ? "ACCEPTED" : "OPEN"}
        </span>
      </button>
    </li>
  );
}

function MissionDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const mission = missionById(id)!;
  const progress = useGfl((state) => state.missions[id]);
  const accept = useGfl((state) => state.accept);
  const complete = useGfl((state) => state.complete);
  const [note, setNote] = useState(progress?.note ?? "");
  const status = progress?.status ?? "open";

  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <button
        type="button"
        onClick={onBack}
        className="flex h-11 items-center gap-1 text-sm text-mute"
      >
        <ChevronLeft className="size-5" />
        All missions
      </button>
      <p className="mt-4 text-xs tracking-widest text-gold">{mission.virtue.toUpperCase()}</p>
      <h2 className="mt-1 font-display text-3xl text-ink">{mission.title}</h2>
      <p className="mt-4 text-sm text-ink">{mission.briefing}</p>
      <p className="mt-4 rounded-card border border-line bg-panel p-4 text-sm text-ink">{mission.task}</p>
      {status === "done" ? (
        <p className="mt-4 text-sm text-light">Logged: {progress?.note}</p>
      ) : (
        <>
          {status === "open" ? (
            <button
              type="button"
              onClick={() => accept(id)}
              className="mt-5 flex h-12 items-center gap-2 rounded-full bg-light px-5 font-display text-lg text-hull"
            >
              <Shield className="size-5" />
              Accept
            </button>
          ) : (
            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                complete(id, note);
              }}
            >
              <label htmlFor="note" className="text-xs tracking-widest text-mute">
                WHAT YOU ACTUALLY DID
              </label>
              <textarea
                id="note"
                value={note}
                maxLength={240}
                onChange={(event) => setNote(event.target.value)}
                placeholder="One plain sentence"
                className="mt-2 min-h-24 w-full rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink outline-none"
              />
              <button
                type="submit"
                className="mt-3 h-12 rounded-full bg-light px-5 font-display text-lg text-hull"
              >
                Mark done
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

function ArrayDeck() {
  const watch = useServerFn(watchSky);
  const watchRef = useRef(watch);
  watchRef.current = watch;
  const addHope = useGfl((state) => state.addHope);
  const hopes = useGfl((state) => state.hopes);
  const setView = useGfl((state) => state.setView);
  const sky = useGfl((state) => state.sky);
  const [phase, setPhase] = useState<"idle" | "sweep" | "done">("idle");
  const [step, setStep] = useState(0);
  const [fix, setFix] = useState<SkyFix | null>(null);
  const [skyError, setSkyError] = useState("");
  const [hope, setHope] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (phase !== "sweep") return;
    if (step >= SWEEP.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setStep((value) => value + 1), reduce ? 0 : 700);
    return () => window.clearTimeout(timer);
  }, [phase, step]);

  useEffect(() => {
    if (phase !== "sweep" || step < SWEEP.length) return;
    let cancel = false;
    void (async () => {
      try {
        const result = await watchRef.current();
        if (cancel) return;
        if (result.ok) {
          setFix(result);
          setSkyError("");
          useGfl.getState().rememberSky({
            name: result.name,
            lat: result.lat,
            lon: result.lon,
            altKm: result.altKm,
            velocity: result.velocity,
            at: new Date().toISOString(),
          });
        } else {
          setFix(null);
          setSkyError(result.error);
        }
      } catch {
        if (!cancel) {
          setFix(null);
          setSkyError("The station catalog did not answer.");
        }
      } finally {
        if (!cancel) setPhase("done");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [phase, step]);

  function begin() {
    setFix(null);
    setSkyError("");
    setStep(0);
    setPhase("sweep");
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-8">
      <p className="text-xs tracking-widest text-light">LISTENING ARRAY</p>
      <h2 className="mt-1 font-display text-3xl text-ink">Search the satellites</h2>
      <p className="mt-3 max-w-xl text-sm text-mute">
        This phone is not a radio telescope and it cannot transmit. It can ask where the International Space Station is, and it can sit quietly on the hydrogen line. It will not invent a higher being and call the silence an answer.
      </p>
      <Duplex />
      <div className="mt-6 flex justify-center">
        <Crest />
      </div>
      {phase === "idle" ? (
        <button
          type="button"
          onClick={begin}
          className="mx-auto mt-6 flex h-12 items-center gap-2 rounded-full bg-light px-6 font-display text-lg text-hull"
        >
          <Radio className="size-5" />
          Search the band
        </button>
      ) : null}
      {phase === "sweep" ? (
        <ol className="mx-auto mt-6 max-w-md space-y-2">
          {SWEEP.slice(0, step).map((line) => (
            <li key={line} className="lock-step flex items-center gap-3 text-sm text-ink">
              <SatelliteDish className="size-4 text-light" />
              {line}
            </li>
          ))}
        </ol>
      ) : null}
      {phase === "done" ? (
        <div className="mt-6 space-y-3">
          {fix ? (
            <article className="rounded-card border border-line bg-panel p-4">
              <p className="text-xs tracking-widest text-light">LIVE · HUMAN CREW</p>
              <Orbit lat={(sky ?? fix).lat} lon={(sky ?? fix).lon} />
              <h3 className="mt-1 font-display text-2xl text-ink">{(sky ?? fix).name}</h3>
              <p className="mt-2 text-sm text-ink">
                {(sky ?? fix).lat.toFixed(2)}°, {(sky ?? fix).lon.toFixed(2)}° · {(sky ?? fix).altKm.toFixed(0)} km ·{" "}
                {(sky ?? fix).velocity.toFixed(0)} km/h
              </p>
              <p className="mt-2 text-sm text-mute">
                Confirmed life aboard a spacecraft: people. The plot refreshes on its own. This is the only position the array will swear to.
              </p>
            </article>
          ) : (
            <p className="text-sm text-gold">{skyError}</p>
          )}
          <article className="rounded-card border border-line bg-panel-2 p-4">
            <p className="text-xs tracking-widest text-gold">BAND STATUS</p>
            <p className="mt-2 text-sm text-ink">
              Quiet. No verified carrier from another civilization, and nothing this dish can certify about higher dimensions. The longing can stay. The fiction cannot be filed as contact.
            </p>
            <button
              type="button"
              onClick={() => setView("core")}
              className="mt-4 h-11 rounded-full border border-line px-4 text-sm text-ink"
            >
              Ask the core what to do with the quiet
            </button>
          </article>
          <button type="button" onClick={begin} className="h-11 text-sm text-mute underline-offset-4 hover:underline">
            Search again
          </button>
        </div>
      ) : null}

      <h3 className="mt-10 font-display text-2xl text-ink">Known craft</h3>
      <ul className="mt-3 space-y-3">
        {WATCHLIST.map((craft) => (
          <li key={craft.name} className="rounded-card border border-line bg-panel px-4 py-3">
            <p className="font-display text-xl text-ink">{craft.name}</p>
            <p className="text-xs text-mute">NORAD {craft.id}</p>
            <p className="mt-1 text-sm text-mute">{craft.fact}</p>
          </li>
        ))}
      </ul>

      <form
        className="mt-10"
        onSubmit={(event) => {
          event.preventDefault();
          addHope(hope);
          if (hope.trim().length >= 3) {
            setHope("");
            setSaved(true);
          }
        }}
      >
        <label htmlFor="hope" className="text-xs tracking-widest text-mute">
          IF A CHANNEL EVER OPENED
        </label>
        <textarea
          id="hope"
          value={hope}
          maxLength={240}
          onChange={(event) => {
            setHope(event.target.value);
            setSaved(false);
          }}
          placeholder="What should a kinder world hear?"
          className="mt-2 min-h-24 w-full rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink outline-none"
        />
        <button type="submit" className="mt-3 h-12 rounded-full border border-line px-5 text-sm text-ink">
          Keep it in the log
        </button>
        <p className="mt-2 text-xs text-mute">
          {saved ? "Stored on this device. Not transmitted." : "Stored on this device only. A phone cannot light a transmitter."}
        </p>
      </form>
      {hopes.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {hopes.map((item) => (
            <li key={item.id} className="rounded-card border border-line bg-panel px-3 py-2 text-sm text-ink">
              {item.text}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Nav({ row = false }: { row?: boolean }) {
  const view = useGfl((state) => state.view);
  const setView = useGfl((state) => state.setView);
  const items: { id: View; label: string; icon: typeof Compass }[] = [
    { id: "bridge", label: "System", icon: Compass },
    { id: "core", label: "Core", icon: MessageSquare },
    { id: "missions", label: "Missions", icon: Shield },
    { id: "array", label: "Sky", icon: Radio },
    { id: "kin", label: "Kin", icon: Scan },
    { id: "love", label: "Love", icon: Heart },
  ];
  return (
    <ul className={row ? "grid grid-cols-6" : "space-y-1"}>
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
                  ? `flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] ${active ? "text-light" : "text-mute"}`
                  : `flex h-11 w-full items-center gap-3 rounded-full px-3 text-sm ${active ? "bg-panel text-ink" : "text-mute"}`
              }
            >
              <Icon className="size-5" />
              {item.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Crest({ small = false }: { small?: boolean }) {
  return (
    <div className={`relative mx-auto ${small ? "h-40 w-48" : "h-56 w-72"}`} aria-hidden>
      <img src="/art/michael-sword.jpg" alt="" className="sword sword-left" />
      <img src="/art/michael-sword.jpg" alt="" className="sword sword-right" />
      <div className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <Ring small={small} />
      </div>
    </div>
  );
}

function Ring({ small = false }: { small?: boolean }) {
  const id = useId().replace(/:/g, "");
  const box = small ? "size-36" : "size-52";
  return (
    <div className={`relative ${box}`} aria-hidden>
      <div className="flame-ring absolute inset-0 rounded-full" />
      <div className="ring-sweep absolute inset-0 rounded-full" />
      <div className="absolute inset-2 rounded-full bg-hull/80" />
      <svg viewBox="0 0 120 120" className="absolute inset-[12%]">
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="1" x2="0.35" y2="0">
            <stop offset="0%" stopColor="var(--color-flame-deep)" />
            <stop offset="55%" stopColor="var(--color-flame)" />
            <stop offset="100%" stopColor="var(--color-gold)" />
          </linearGradient>
          <linearGradient id={`${id}v`} x1="1" y1="1" x2="0.65" y2="0">
            <stop offset="0%" stopColor="var(--color-violet-deep)" />
            <stop offset="55%" stopColor="var(--color-violet)" />
            <stop offset="100%" stopColor="var(--color-gold)" />
          </linearGradient>
          <radialGradient id={`${id}j`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="var(--color-ink)" />
            <stop offset="45%" stopColor="var(--color-gold)" />
            <stop offset="100%" stopColor="var(--color-gold)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="flame-rise">
          <path
            fill={`url(#${id}b)`}
            d="M46 104C18 90 16 64 32 46C40 34 46 40 52 22C56 36 62 32 64 46C72 34 66 76 46 104Z"
          />
        </g>
        <g className="flame-rise flame-rise-late">
          <path
            fill={`url(#${id}v)`}
            d="M74 104C102 90 104 64 88 46C80 34 74 40 68 22C64 36 58 32 56 46C48 34 54 76 74 104Z"
          />
        </g>
        <ellipse className="flame-join" cx="60" cy="30" rx="9" ry="12" fill={`url(#${id}j)`} />
      </svg>
    </div>
  );
}
