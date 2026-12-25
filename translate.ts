import { createServerFn } from "@tanstack/react-start";

export const TRANSLATE_TO = [
  { id: "en", label: "English" },
  { id: "es", label: "Spanish" },
  { id: "fr", label: "French" },
  { id: "de", label: "German" },
  { id: "pt", label: "Portuguese" },
  { id: "it", label: "Italian" },
  { id: "nl", label: "Dutch" },
  { id: "pl", label: "Polish" },
  { id: "ru", label: "Russian" },
  { id: "uk", label: "Ukrainian" },
  { id: "el", label: "Greek" },
  { id: "la", label: "Latin" },
  { id: "sa", label: "Sanskrit" },
  { id: "he", label: "Hebrew" },
  { id: "yi", label: "Yiddish" },
  { id: "ar", label: "Arabic" },
  { id: "fa", label: "Persian" },
  { id: "hi", label: "Hindi" },
  { id: "zh-CN", label: "Chinese" },
  { id: "ja", label: "Japanese" },
  { id: "ko", label: "Korean" },
  { id: "th", label: "Thai" },
  { id: "vi", label: "Vietnamese" },
  { id: "id", label: "Indonesian" },
  { id: "tr", label: "Turkish" },
  { id: "sw", label: "Swahili" },
  { id: "am", label: "Amharic" },
] as const;

const TARGETS = new Set<string>(TRANSLATE_TO.map((item) => item.id));

export const HEAR_AS = [
  { id: "auto", label: "Auto" },
  { id: "en-AU", label: "English" },
  { id: "es-ES", label: "Spanish" },
  { id: "fr-FR", label: "French" },
  { id: "de-DE", label: "German" },
  { id: "pt-BR", label: "Portuguese" },
  { id: "it-IT", label: "Italian" },
  { id: "nl-NL", label: "Dutch" },
  { id: "pl-PL", label: "Polish" },
  { id: "ru-RU", label: "Russian" },
  { id: "uk-UA", label: "Ukrainian" },
  { id: "el-GR", label: "Greek" },
  { id: "he-IL", label: "Hebrew" },
  { id: "ar-SA", label: "Arabic" },
  { id: "fa-IR", label: "Persian" },
  { id: "hi-IN", label: "Hindi" },
  { id: "zh-CN", label: "Chinese" },
  { id: "ja-JP", label: "Japanese" },
  { id: "ko-KR", label: "Korean" },
  { id: "th-TH", label: "Thai" },
  { id: "vi-VN", label: "Vietnamese" },
  { id: "id-ID", label: "Indonesian" },
  { id: "tr-TR", label: "Turkish" },
  { id: "sw-KE", label: "Swahili" },
  { id: "am-ET", label: "Amharic" },
] as const;

const HEARD = new Set<string>(HEAR_AS.map((item) => item.id));

export const translateLive = createServerFn({ method: "POST" })
  .validator((input: { text?: string; target?: string }) => {
    const text = String(input?.text ?? "").trim().slice(0, 280);
    if (text.length < 1) throw new Error("Nothing to translate.");
    const target = TARGETS.has(String(input?.target)) ? String(input?.target) : "en";
    return { text, target };
  })
  .handler(async ({ data }) => {
    try {
      const url = new URL("https://translate.googleapis.com/translate_a/single");
      url.searchParams.set("client", "gtx");
      url.searchParams.set("sl", "auto");
      url.searchParams.set("tl", data.target);
      url.searchParams.set("dt", "t");
      url.searchParams.set("dj", "1");
      url.searchParams.set("q", data.text);
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) return { ok: false as const, error: "Google Translate did not answer." };
      const body = (await res.json()) as { sentences?: { trans?: string }[]; src?: string };
      const line = (body.sentences ?? [])
        .map((sentence) => sentence.trans ?? "")
        .join("")
        .trim();
      if (!line) return { ok: false as const, error: "Google Translate came back empty." };
      return { ok: true as const, line, src: body.src || "" };
    } catch {
      return { ok: false as const, error: "Google Translate did not answer." };
    }
  });

export function hearLanguage(id: string) {
  return HEARD.has(id) ? id : "auto";
}

export function spokenLanguage(id: string) {
  if (id === "auto") return "";
  return HEARD.has(id) ? id : "";
}
