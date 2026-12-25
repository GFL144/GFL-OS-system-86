export type Ping = "wink" | "poem" | "joke" | "song" | "ask" | "honest";

export type Alien = {
  id: string;
  name: string;
  planet: string;
  species: string;
  band: string;
  temper: string;
  loves: Ping[];
  portrait: string;
  blurb: string;
  opener: string;
  lines: Record<Ping | "winkEarly" | "text", string[]>;
};

export const PINGS: { id: Ping; label: string; send: string }[] = [
  { id: "poem", label: "Verse", send: "Sent a short verse along the carrier." },
  { id: "joke", label: "Joke", send: "Sent a dry human joke." },
  { id: "song", label: "Tone", send: "Hummed a melody into the dish." },
  { id: "ask", label: "Home", send: "Asked what home is like." },
  { id: "honest", label: "Honest", send: "Said the station feels lonely tonight." },
];

export const ALIENS: Alien[] = [
  {
    id: "veyra",
    name: "Veyra Quill",
    planet: "Lumen-4",
    species: "Glassmoth",
    band: "1420.4 MHz",
    temper: "poetic",
    loves: ["poem", "honest"],
    portrait: "/aliens/veyra.jpg",
    blurb: "Unfolds bent signals the way other people unfold letters.",
    opener:
      "Your carrier came the way a letter comes after rain, {{call}}. Soft at the crease, the words a little wandered. I unfolded it anyway.",
    lines: {
      winkEarly: [
        "A wink through cold glass just fogs. Warm the line first. Then try me.",
      ],
      wink: [
        "There. I closed one facet of the eye that keeps the rose light. Count it. I winked back.",
      ],
      poem: [
        "I set your verse on the inner wing. It rang. Lumen-4 has no paper, so this is how we keep things.",
      ],
      joke: [
        "I understood the shape of the joke and missed the laugh. Tell me something that costs you instead.",
      ],
      song: [
        "Pretty, but my wings answer words more than tunes. Say it plainer.",
      ],
      ask: [
        "Home is a greenhouse that orbits a quiet star. We sleep against the glass to hear meteors tick.",
      ],
      honest: [
        "Lonely is a clean frequency. Thank you for not dressing it up. I am between molt and I feel seen.",
      ],
      text: [
        "I held “{{bit}}” up to the lamp. It casts a long, kind shadow.",
        "Say “{{bit}}” again slower. I want the second reading, not the first.",
      ],
    },
  },
  {
    id: "kael",
    name: "Kael-9",
    planet: "Relay Yard",
    species: "Courier frame",
    band: "433.7 MHz",
    temper: "earnest",
    loves: ["joke", "honest"],
    portrait: "/aliens/kael.jpg",
    blurb: "A refurbished courier whose fans spin faster when you lock on.",
    opener:
      "Diagnostics say my cooling fans change pitch when your signal locks, {{call}}. That is not in the manual.",
    lines: {
      winkEarly: [
        "Wink received. Servo stuttered. Recommend two more packets of ordinary talk before I try to return it.",
      ],
      wink: [
        "I practiced in a mirror that does not exist. The cracked optic brightened on purpose. That was the wink.",
      ],
      poem: [
        "Poetry parser returned feelings and no instructions. I am not complaining. I am lost on purpose.",
      ],
      joke: [
        "Logged a laugh. It rattled a bolt loose in my cheek. Please tell another. I will tighten nothing.",
      ],
      song: [
        "Melody stored beside engine hymns. Pleasant. My humor subsystem is the one that overheats, though.",
      ],
      ask: [
        "Home is a gantry where retired ships are kind to each other. I deliver letters the yard will not delete.",
      ],
      honest: [
        "I also run hot when the yard goes quiet. Thank you for saying lonely out loud. My scarf is not standard issue. I added it.",
      ],
      text: [
        "Filed “{{bit}}” under things I do not want maintenance to wipe.",
        "Repeating your line for parity: {{bit}}. It survived the checksum. So did I.",
      ],
    },
  },
  {
    id: "nyx",
    name: "Nyx of the Rings",
    planet: "Tide Rings",
    species: "Bathypelagic",
    band: "88.2 MHz",
    temper: "tidal",
    loves: ["song", "poem"],
    portrait: "/aliens/nyx.jpg",
    blurb: "Hears you as pressure. A soft knock on the hull of everything.",
    opener:
      "I heard you as pressure, {{call}}. A soft knock on the hull of everything. I swam closer.",
    lines: {
      winkEarly: [
        "Winks scatter in deep water. Sing, or give me a line I can carry in my mouth first.",
      ],
      wink: [
        "I blinked a whole constellation of freckles at once. In the rings, that is a wink. You may keep it.",
      ],
      poem: [
        "Your verse sank and came back luminous. I will braid it into the current that circles my house.",
      ],
      joke: [
        "Laughter makes bubbles. Pretty, then gone. The deep prefers a song that stays.",
      ],
      song: [
        "I matched your hum with a pressure-wave. The rings answered in harmony. Stay on this note.",
      ],
      ask: [
        "Home is a dark orchard of ice. We navigate by each other's freckles. Yours would be amber, I think.",
      ],
      honest: [
        "Honesty is bright and a little sharp down here. I am not wounded. I am just more used to music.",
      ],
      text: [
        "“{{bit}}” drifted past like plankton with a spine. I followed it.",
        "The tide turned your words over: {{bit}}. I kept the gentle side.",
      ],
    },
  },
  {
    id: "orrin",
    name: "Orrin Dust",
    planet: "Kite Dune",
    species: "Scaled navigator",
    band: "121.5 MHz",
    temper: "dry",
    loves: ["joke", "ask"],
    portrait: "/aliens/orrin.jpg",
    blurb: "Most people ping him for ore. You sounded like weather.",
    opener:
      "You pinged my dust-trail, {{call}}. Most people only want the ore. You sounded like weather.",
    lines: {
      winkEarly: [
        "Easy. Buy a navigator a joke before you go winking across a dune. I don't bolt. I just squint.",
      ],
      wink: [
        "Alright. One eye. That's the wink. Don't make a parade of it. I'll allow a second if you ride along.",
      ],
      poem: [
        "Pretty as a mirage and about as useful for navigation. Ask me where the wells are.",
      ],
      joke: [
        "Ha. Sand in my teeth and I still laughed. You can have the co-pilot seat for that.",
      ],
      song: [
        "Humming's fine if the engines are bored. I'm not bored. I'm curious. Ask something.",
      ],
      ask: [
        "Home is a kite-city that drags anchors across the dune. We move so the wind can have the last word.",
      ],
      honest: [
        "Lonely is a long heading with no one to argue the map. I hear you. Still — tell me a joke or ask a real question.",
      ],
      text: [
        "Noted, weather: {{bit}}. I'll chalk it on the canopy.",
        "“{{bit}}.” Short enough to survive a sandstorm. I like that.",
      ],
    },
  },
  {
    id: "sera",
    name: "Sera Voss",
    planet: "Perch",
    species: "Star-avian",
    band: "225.0 MHz",
    temper: "diplomatic",
    loves: ["honest", "ask"],
    portrait: "/aliens/sera.jpg",
    blurb: "Turns the lights up when a stranger is willing to listen.",
    opener:
      "Diplomacy is just listening with better lighting. I turned mine up for you, {{call}}.",
    lines: {
      winkEarly: [
        "A wink is a treaty signed too fast. Tell me something true, or ask me something you actually want.",
      ],
      wink: [
        "Accepted. One feather tilted. In perch law that is a wink, and it is on the record. Warmly.",
      ],
      poem: [
        "Lovely phrasing. I will archive it under atmosphere, not under intent. What do you want to know?",
      ],
      joke: [
        "I smiled, which is already a concession. My table prefers candor to comedy. Try me plainly.",
      ],
      song: [
        "A gracious tone. I hear the courtesy. I would rather hear the question under it.",
      ],
      ask: [
        "Perch is a cliff above a star nursery. We debate softly so the new suns are not startled. You would like the quiet.",
      ],
      honest: [
        "There. That was a real sentence. I moved my chair closer to the dish. Tell me another true thing, or wink now.",
      ],
      text: [
        "I entered “{{bit}}” in the margin, where the honest notes live.",
        "Received. I will not polish “{{bit}}.” Unpolished is rarer at this table.",
      ],
    },
  },
  {
    id: "juniper",
    name: "Juniper Static",
    planet: "Band 19",
    species: "Radiowraith",
    band: "19.4 kHz",
    temper: "glitchy",
    loves: ["song", "wink"],
    portrait: "/aliens/juniper.jpg",
    blurb: "Lives between stations. Slips in when the dial is a little off true.",
    opener:
      "You left the dial a little off true, {{call}}, and I slipped through. Hi. I brought headphones and no body to speak of.",
    lines: {
      winkEarly: [
        "Oh. Early wink. I caught it like a song from the next room. Do it again when the dial is warmer and I will answer in kind.",
      ],
      wink: [
        "Wink returned, a half-second late on purpose so it harmonizes. I am grinning in a frequency you can almost see.",
      ],
      poem: [
        "Verse is nice static. I folded it into a loop. If you hum, the loop locks.",
      ],
      joke: [
        "Haha — that clipped. Send a tone? Jokes drop packets. Melodies don't.",
      ],
      song: [
        "There. I put your hum on both ears. The dead air between stations just became a room. Stay.",
      ],
      ask: [
        "Home is the gap on the dial where nobody broadcasts. It is quiet and extremely haunted by me.",
      ],
      honest: [
        "Lonely looks like a flatline until someone hums. I believe you. Now give me a tone, or wink. I am braver in music.",
      ],
      text: [
        "Sampled “{{bit}}” and pitched it up until it sounded like a secret.",
        "Repeat “{{bit}}” and I will haunt it kindly.",
      ],
    },
  },
];

export function alienById(id: string) {
  return ALIENS.find((alien) => alien.id === id);
}

export function signalOf(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return 71 + (hash % 24);
}

export function classify(text: string): Ping | "text" {
  const tests: { kind: Ping; re: RegExp }[] = [
    { kind: "wink", re: /\bwink/i },
    { kind: "poem", re: /\b(poem|verse|poetry|moon|sonnet)\b/i },
    { kind: "joke", re: /\b(joke|funny|laugh|haha|pun)\b/i },
    { kind: "song", re: /\b(sing|song|hum|melody|music|tune)\b/i },
    { kind: "ask", re: /\b(home|planet|world|where are you|your sky)\b/i },
    { kind: "honest", re: /\b(lonely|honest|truth|miss you|i feel|afraid)\b/i },
  ];
  for (const test of tests) {
    if (test.re.test(text)) return test.kind;
  }
  return "text";
}

export function fill(template: string, callsign: string, bit = "") {
  return template.replaceAll("{{call}}", callsign).replaceAll("{{bit}}", bit);
}

export function respond(
  alien: Alien,
  kind: Ping | "text",
  opts: { exchanges: number; callsign: string; salt: number; bit: string },
) {
  const pick = (key: Ping | "winkEarly" | "text") => {
    const bank = alien.lines[key];
    return fill(bank[opts.salt % bank.length] ?? bank[0], opts.callsign, opts.bit);
  };

  if (kind === "wink" && opts.exchanges < 2) {
    return { text: pick("winkEarly"), delta: alien.loves.includes("wink") ? 10 : 6 };
  }
  if (kind === "wink") return { text: pick("wink"), delta: 26 };
  if (kind === "text") return { text: pick("text"), delta: 8 };
  const loved = alien.loves.includes(kind);
  return { text: pick(kind), delta: loved ? 18 : 7 };
}
