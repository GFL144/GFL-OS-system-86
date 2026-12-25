import { create } from "zustand";
import { persist } from "zustand/middleware";
import { alienById, classify, respond, type Ping } from "@/lib/station/data";

export type Bubble = {
  id: string;
  from: "you" | "them" | "sys";
  text: string;
  tone: "plain" | "wink";
};

export type Thread = {
  resonance: number;
  winked: boolean;
  mutual: boolean;
  exchanges: number;
  hinted: boolean;
  log: Bubble[];
};

type View = "band" | "channel" | "log";

type Station = {
  booted: boolean;
  callsign: string;
  swept: boolean;
  activeId: string | null;
  view: View;
  muted: boolean;
  threads: Record<string, Thread>;
  confirmClear: boolean;
  boot: (callsign: string) => void;
  sweep: () => void;
  setView: (view: View) => void;
  toggleMute: () => void;
  open: (id: string) => void;
  sendText: (text: string) => void;
  sendPing: (ping: Ping) => void;
  requestClear: () => void;
  clearAll: () => void;
};

let seq = 0;
function nid() {
  seq += 1;
  return `m${Date.now().toString(36)}${seq}`;
}

function snippet(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 72 ? `${clean.slice(0, 72)}…` : clean;
}

export const useStation = create<Station>()(
  persist(
    (set, get) => ({
      booted: false,
      callsign: "OPERATOR",
      swept: false,
      activeId: null,
      view: "band",
      muted: false,
      threads: {},
      confirmClear: false,
      boot: (callsign) => {
        const clean = callsign.replace(/[^\w\s'-]/g, "").trim().slice(0, 16);
        set({ booted: true, callsign: clean || "OPERATOR", view: "band" });
      },
      sweep: () => set({ swept: true, view: "band" }),
      setView: (view) => set({ view }),
      toggleMute: () => set({ muted: !get().muted }),
      open: (id) => {
        const alien = alienById(id);
        if (!alien) return;
        const state = get();
        const existing = state.threads[id];
        if (existing) {
          set({ activeId: id, view: "channel" });
          return;
        }
        const opener = alien.opener.replaceAll("{{call}}", state.callsign);
        set({
          activeId: id,
          view: "channel",
          threads: {
            ...state.threads,
            [id]: {
              resonance: 12,
              winked: false,
              mutual: false,
              exchanges: 0,
              hinted: false,
              log: [{ id: nid(), from: "them", text: opener, tone: "plain" }],
            },
          },
        });
      },
      sendText: (text) => {
        const trimmed = text.trim().slice(0, 280);
        if (!trimmed) return;
        const kind = classify(trimmed);
        commit(set, get, kind, trimmed, snippet(trimmed));
      },
      sendPing: (ping) => {
        const labels: Record<Ping, string> = {
          wink: "Wink packet",
          poem: "Sent a short verse along the carrier.",
          joke: "Sent a dry human joke.",
          song: "Hummed a melody into the dish.",
          ask: "Asked what home is like.",
          honest: "Said the station feels lonely tonight.",
        };
        commit(set, get, ping, labels[ping], ping === "wink" ? "a wink" : labels[ping]);
      },
      requestClear: () => set({ confirmClear: !get().confirmClear }),
      clearAll: () =>
        set({
          threads: {},
          activeId: null,
          swept: false,
          view: "band",
          confirmClear: false,
        }),
    }),
    {
      name: "wink-station-v1",
      skipHydration: true,
      partialize: (state) => ({
        booted: state.booted,
        callsign: state.callsign,
        swept: state.swept,
        activeId: state.activeId,
        view: state.view,
        muted: state.muted,
        threads: state.threads,
      }),
    },
  ),
);

function commit(
  set: (partial: Partial<Station>) => void,
  get: () => Station,
  kind: Ping | "text",
  yourText: string,
  bit: string,
) {
  const state = get();
  const id = state.activeId;
  if (!id) return;
  const alien = alienById(id);
  const thread = state.threads[id];
  if (!alien || !thread) return;

  const reaction = respond(alien, kind, {
    exchanges: thread.exchanges,
    callsign: state.callsign,
    salt: thread.log.length,
    bit,
  });

  const yours: Bubble = {
    id: nid(),
    from: "you",
    text: yourText,
    tone: kind === "wink" ? "wink" : "plain",
  };
  const theirs: Bubble = {
    id: nid(),
    from: "them",
    text: reaction.text,
    tone: kind === "wink" ? "wink" : "plain",
  };

  const resonance = Math.min(100, thread.resonance + reaction.delta);
  const winked = thread.winked || kind === "wink";
  let mutual = thread.mutual;
  let hinted = thread.hinted;
  const extra: Bubble[] = [];

  if (!mutual && winked && resonance >= 70) {
    mutual = true;
    extra.push({
      id: nid(),
      from: "sys",
      text: "Mutual wink. SAT-7 folded your carriers together. Saved to the log.",
      tone: "wink",
    });
  } else if (!hinted && !winked && resonance >= 56) {
    hinted = true;
    extra.push({
      id: nid(),
      from: "sys",
      text: "Carrier is warm. A wink now would close the loop.",
      tone: "plain",
    });
  }

  set({
    threads: {
      ...state.threads,
      [id]: {
        resonance,
        winked,
        mutual,
        hinted,
        exchanges: thread.exchanges + 1,
        log: [...thread.log, yours, theirs, ...extra].slice(-60),
      },
    },
  });
}
