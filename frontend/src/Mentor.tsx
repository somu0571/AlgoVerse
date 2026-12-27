import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { lines } from "../../shared/src/lines";
import Markdown from "react-markdown";
import { BrainCircuit, Send } from "lucide-react";
import { useStudy, useLoad, Select, Title, Skeleton } from "./ui";
import { weakTopics } from "../../shared/src";
export default function Mentor({
  room = "general",
  code,
}: {
  room?: string;
  code?: string;
}) {
  const { h, user } = useStudy(),
    [params] = useSearchParams();
  const { data, error, retry } = useLoad<
    { question: string; answer: string; _id: string }[]
  >("mentor?thread=" + encodeURIComponent(room));
  const [mode, choose] = useState(
      user.prefs.experienceLevel.replace("Complete ", ""),
    ),
    [q, set] = useState(params.get("q") || ""),
    [busy, wait] = useState(false),
    [issue, err] = useState(""),
    [include, share] = useState(false);
  const [partial, update] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [data, busy, partial]);
  async function send() {
    if (!q.trim() || busy) return;
    wait(true);
    err("");
    try {
      update("");
      const r = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          mode,
          room,
          code: include ? code : undefined,
        }),
      });
      if (!r.body) throw Error("No mentor response.");
      let done = false;
      for await (const line of lines(r.body)) {
        const event = JSON.parse(line);
        if (event.error) throw Error(event.error);
        if (event.text) update((current) => current + event.text);
        if (event.done) done = true;
      }
      if (!done) throw Error("The response was interrupted.");
      set("");
      update("");
      retry();
    } catch (e) {
      err((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const topic = weakTopics(h)[0] || user.prefs.interestedTopics[0];
  return (
    <div className="stack">
      {!code && (
        <Title
          title="AI mentor"
          sub="Work through a problem one hint at a time."
        />
      )}
      <div className={(code ? "" : "card ") + "stack"}>
        <div className="between wrap">
          <b className="kicker">
            <BrainCircuit />
            Gemini
          </b>
          <Select
            label="Teaching mode"
            value={mode}
            onChange={choose}
            items={["Beginner", "Intermediate", "Advanced"]}
          />
        </div>
        {!data ? (
          <Skeleton error={error} retry={retry} />
        ) : (
          <div className="conversation stack" ref={ref}>
            {data.map((item) => (
              <div key={item._id} className="stack">
                <div className="bubble">{item.question}</div>
                <div className="answer">
                  <Markdown skipHtml disallowedElements={["img"]}>
                    {item.answer}
                  </Markdown>
                </div>
              </div>
            ))}
            {partial && (
              <div className="answer whitespace-pre-wrap">{partial}</div>
            )}
            {busy && !partial && (
              <div className="typing">
                Thinking <b>•••</b>
              </div>
            )}
          </div>
        )}
        <div className="row wrap">
          {(code
            ? [
                "Give me a first hint",
                "Dry run the sample",
                "Review my code",
                "Analyze complexity",
              ]
            : [
                "Teach me " + topic,
                "Help me plan today’s practice",
                "Interview me on " + topic,
              ]
          ).map((prompt) => (
            <button
              key={prompt}
              className="btn"
              onClick={() => {
                set(prompt);
                if (prompt === "Review my code") share(true);
              }}
            >
              {prompt}
            </button>
          ))}
        </div>
        <textarea
          aria-label="Ask the mentor"
          maxLength={3000}
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="Ask for a hint, explanation or dry run…"
        />
        {code !== undefined && (
          <label className="row">
            <input
              type="checkbox"
              checked={include}
              onChange={(e) => share(e.target.checked)}
            />
            Include editor code
          </label>
        )}
        <small>
          Questions, recent chat, learning preferences and selected context go
          to Gemini. Check responses before relying on them.
        </small>
        {issue && (
          <p className="error" role="alert">
            {issue}
          </p>
        )}
        <button
          className="btn primary"
          disabled={busy || !q.trim()}
          onClick={send}
        >
          <Send />
          {issue ? "Retry" : "Send"}
        </button>
      </div>
    </div>
  );
}
