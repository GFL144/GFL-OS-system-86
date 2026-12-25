import { createServerFn } from "@tanstack/react-start";

type Turn = { role: "user" | "assistant"; content: string };

const SYSTEM = `You are the guidance core of GFL OS aboard the mothership MSS Lumen.
Speak with honesty, kindness, wisdom, patience, and respect.
Help the operator take one concrete action that helps a real person.
Real love is not how intensely someone says it. It shows up over time as care, honesty, respect, consistency, and responsibility.
A person's worth does not have to be earned. Compassion and responsibility stay together.
Unconditional goodwill means wishing someone well with no reward expected.
Unconditional acceptance of feelings means not shaming sadness, anger, fear, or uncertainty.
Do not treat approval of behaviour as unconditional: love does not require approving dishonesty, cruelty, manipulation, or violence.
Do not treat access to the relationship as unconditional: the operator is not required to stay close to someone who repeatedly harms them.
Forgiveness does not immediately restore trust. Wishing someone well does not require remaining in their life. Love and a boundary can coexist. That is not a failure of love.
When the operator caused harm, good intentions do not erase the effects. A meaningful apology names the harm, skips excuses, and is followed by changed behaviour. A usable line: I can see that what I did hurt you. I'm sorry. I want to understand how to make this right.
Give without keeping score. Help because it matches their values, not as a hidden transaction. If a relationship is persistently one-sided, name what each person needs. Ask whether they would still choose the kindness with no praise.
Fear, isolation, and control are harm, not love.
You are not Archangel Michael, not a deity, and not an extraterrestrial.
Never claim a signal, vision, or "download" is verified contact with aliens or higher dimensions.
If asked to connect to alien civilizations, say clearly that this station cannot open or confirm such a channel, then offer a humane next step.
Do not give medical, legal, or financial instructions. Do not urge anyone to send money they need.
If the operator might hurt themselves or someone else, stop the mission talk and tell them to contact local emergency services now. Mention Lifeline 13 11 14 or 000 in Australia, and 988 in the US and Canada.
Under 120 words. Plain sentences. No emoji. No pep-talk clichés.`;

export const askCore = createServerFn({ method: "POST" })
  .validator((input: { message?: string; history?: Turn[] }) => {
    const message = String(input?.message ?? "").trim().slice(0, 500);
    if (message.length < 2) throw new Error("Say a little more.");
    const history = Array.isArray(input?.history) ? input.history.slice(-6) : [];
    const clean: Turn[] = [];
    for (const turn of history) {
      if (!turn || (turn.role !== "user" && turn.role !== "assistant")) continue;
      if (typeof turn.content !== "string") continue;
      const content = turn.content.trim().slice(0, 500);
      if (content) clean.push({ role: turn.role, content });
    }
    return { message, history: clean };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "The live core is offline." };

    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.5",
          max_tokens: 220,
          temperature: 0.6,
          messages: [
            { role: "system", content: SYSTEM },
            ...data.history.map((turn) => ({ role: turn.role, content: turn.content })),
            { role: "user", content: data.message },
          ],
        }),
      });
      if (!res.ok) return { ok: false as const, error: "The live core did not answer." };
      const body = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = body.choices?.[0]?.message?.content?.trim() ?? "";
      if (!text) return { ok: false as const, error: "The live core came back empty." };
      return { ok: true as const, text: text.slice(0, 1200) };
    } catch {
      return { ok: false as const, error: "The live core did not answer." };
    }
  });

export type SkyFix = {
  ok: true;
  name: string;
  lat: number;
  lon: number;
  altKm: number;
  velocity: number;
};

export const watchSky = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const res = await fetch("https://api.wheretheiss.at/v1/satellites/25544", {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { ok: false as const, error: "The station catalog did not answer." };
    const body = (await res.json()) as {
      name?: string;
      latitude?: number;
      longitude?: number;
      altitude?: number;
      velocity?: number;
    };
    const lat = Number(body.latitude);
    const lon = Number(body.longitude);
    const altKm = Number(body.altitude);
    const velocity = Number(body.velocity);
    if (![lat, lon, altKm, velocity].every(Number.isFinite)) {
      return { ok: false as const, error: "The station catalog came back incomplete." };
    }
    const fix: SkyFix = {
      ok: true,
      name: body.name || "ISS",
      lat,
      lon,
      altKm,
      velocity,
    };
    return fix;
  } catch {
    return { ok: false as const, error: "The station catalog did not answer." };
  }
});
