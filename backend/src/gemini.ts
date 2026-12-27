import { lines } from "../../shared/src/lines";
export async function* gemini(
  key: string,
  payload: unknown,
  signal: AbortSignal,
) {
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":streamGenerateContent?alt=sse",
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      signal,
      body: JSON.stringify(payload),
    },
  );
  if (!response.ok || !response.body) throw Error("Provider unavailable.");
  for await (const line of lines(response.body)) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (data === "[DONE]") return;
    const packet = JSON.parse(data);
    if (packet.error) throw Error("Provider error");
    for (const part of packet.candidates?.[0]?.content?.parts || []) {
      if (!part.thought && typeof part.text === "string")
        yield part.text as string;
    }
  }
}
