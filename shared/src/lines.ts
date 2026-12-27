export async function* lines(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader(),
    decoder = new TextDecoder();
  let pending = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      pending += decoder.decode(value, { stream: !done });
      const chunks = pending.split("\n");
      pending = chunks.pop()!;
      for (const line of chunks) if (line.trim()) yield line.trim();
      if (done) break;
    }
    if (pending.trim()) yield pending.trim();
  } finally {
    reader.releaseLock();
  }
}
