import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Trophy, Users } from "lucide-react";
import {
  api,
  useStudy,
  Title,
  Tabs,
  Modal,
  Empty,
  useLoad,
  Skeleton,
  Select,
  useAction,
  dateText,
} from "./ui";
import { ProblemList } from "./Learning";
import { recommendations, type EventInfo, type Place } from "../../shared/src";
export function Picker({
  selected,
  set,
}: {
  selected: string[];
  set: (v: string[]) => void;
}) {
  const { h } = useStudy();
  return (
    <div className="picker stack">
      {h.problems.map((p) => (
        <label key={p.slug} className="row">
          <input
            type="checkbox"
            checked={selected.includes(p.slug)}
            onChange={(e) =>
              set(
                e.target.checked
                  ? [...selected, p.slug]
                  : selected.filter((v) => v !== p.slug),
              )
            }
          />
          {p.title}
          <small>{p.difficulty}</small>
        </label>
      ))}
    </div>
  );
}
function Create({
  done,
  assessment,
}: {
  done: (id: string) => void;
  assessment: boolean;
}) {
  const { h, user } = useStudy(),
    { busy, act } = useAction();
  const [kind, change] = useState("Virtual"),
    [problems, set] = useState(
      assessment
        ? recommendations(h, user.prefs)
            .slice(0, 3)
            .map((p) => p.slug)
        : [],
    ),
    [name, title] = useState(assessment ? "Timed assessment" : ""),
    [minutes, time] = useState(45),
    [start, date] = useState("");
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        void act(async () => {
          const r = await api<{ id: string }>("arena", {
            kind,
            problems,
            name,
            minutes,
            start: start ? new Date(start).toISOString() : undefined,
          });
          done(r.id);
        });
      }}
    >
      <Select
        label="Contest type"
        items={[
          "Virtual",
          "Battle",
          ...(user.role === "admin" ? ["Open"] : []),
          ...(user.role !== "student" ? ["Class"] : []),
        ]}
        value={kind}
        onChange={change}
      />
      <p>
        {kind === "Virtual"
          ? "Practice solo on a timer."
          : kind === "Battle"
            ? "The first learner to join becomes your opponent."
            : kind === "Class"
              ? "Open to your institution."
              : "Public rated event."}
      </p>
      <label>
        Title
        <input
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(e) => title(e.target.value)}
        />
      </label>
      <div className="grid2">
        <label>
          Minutes
          <input
            type="number"
            value={minutes}
            onChange={(e) => time(+e.target.value)}
            min={5}
            max={300}
          />
        </label>
        <label>
          Start (blank for now)
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => date(e.target.value)}
          />
        </label>
      </div>
      <Picker selected={problems} set={set} />
      <button
        className="btn primary"
        disabled={busy || !problems.length || problems.length > 12}
      >
        Create contest · {problems.length} selected
      </button>
    </form>
  );
}
function Table({
  rows,
}: {
  rows: (Partial<Place> & {
    user: string;
    name: string;
    institution?: string;
  })[];
}) {
  return rows.length ? (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Learner</th>
            <th>{rows[0].points === undefined ? "Institution" : "Solves"}</th>
            <th>{rows[0].points === undefined ? "Rating" : "Penalty (s)"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.user}>
              <td>#{r.rank || i + 1}</td>
              <td>
                <Link className="purple" to={"/app/people/" + r.user}>
                  {r.name}
                </Link>
              </td>
              <td>{r.points ?? r.institution}</td>
              <td>{r.penalty ?? r.rating}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty>No competitors yet</Empty>
  );
}
function Board({
  event,
  reload,
  now,
}: {
  event: EventInfo;
  reload: () => void;
  now: number;
}) {
  const { user, h, socket } = useStudy(),
    { act } = useAction();
  const { data, error, retry } = useLoad<Place[]>("arena/" + event._id);
  useEffect(() => {
    socket.on("arena", retry);
    return () => {
      socket.off("arena", retry);
    };
  });
  const started = +new Date(event.start) <= now,
    ended = +new Date(event.end) <= now;
  const seconds = Math.max(
    0,
    Math.floor((+new Date(started ? event.end : event.start) - now) / 1000),
  );
  const [confirm, ask] = useState(false);
  const me = data?.find((r) => r.user === user.id);
  return (
    <div className="card stack">
      <div className="between wrap">
        <h2>{event.name}</h2>
        <span className="pill purple">
          {ended
            ? "Finished"
            : (started ? "Ends in " : "Starts in ") +
              Math.floor(seconds / 3600) +
              "h " +
              Math.floor((seconds / 60) % 60) +
              "m " +
              (seconds % 60) +
              "s"}
        </span>
      </div>
      <p>
        {dateText(event.start)} – {dateText(event.end)} · {event.kind}
      </p>
      {!event.joined && !ended && event.kind !== "Virtual" && (
        <button
          className="btn primary"
          onClick={() =>
            act(async () => {
              await api("arena/" + event._id + "/join", {});
              reload();
              retry();
            })
          }
        >
          Join contest
        </button>
      )}
      {started && (event.joined || ended) && (
        <>
          <h3>{ended ? "Upsolve in practice" : "Contest problems"}</h3>
          <ProblemList
            list={h.problems.filter((p) => event.problems.includes(p.slug))}
            event={ended ? undefined : event._id}
          />
        </>
      )}
      {me && (
        <p>
          You solved {me.points} / {event.problems.length} · Rank #{me.rank}{" "}
          {me.rating ? "· Rating " + me.previous + " → " + me.rating : ""}
        </p>
      )}
      <h3 className="row">
        <Trophy size={18} />
        Standings
      </h3>
      <small>
        Most solves wins. Each solved problem adds elapsed seconds and 20
        minutes for each prior failed submission.
      </small>
      {data ? <Table rows={data} /> : <Skeleton error={error} retry={retry} />}
      {user.role === "admin" && !started && event.kind !== "Weekly" && (
        <button className="btn" onClick={() => ask(true)}>
          Cancel contest
        </button>
      )}
      {confirm && (
        <Modal title="Cancel this contest?" close={() => ask(false)}>
          <button
            className="btn"
            onClick={() =>
              act(async () => {
                await api("arena/" + event._id, {}, "DELETE");
                reload();
                ask(false);
              })
            }
          >
            Confirm cancellation
          </button>
        </Modal>
      )}
    </div>
  );
}
function Rankings({ local }: { local: boolean }) {
  const { data, error, retry } = useLoad<Place[]>("rankings?local=" + local);
  return (
    <div className="card">
      {data ? <Table rows={data} /> : <Skeleton error={error} retry={retry} />}
    </div>
  );
}
export default function Arena() {
  const { user, socket } = useStudy(),
    [params, set] = useSearchParams();
  const { data, error, retry } = useLoad<EventInfo[]>("arena");
  const [modal, show] = useState(params.has("assessment")),
    [view, change] = useState("Contests"),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    socket.on("arena", retry);
    return () => {
      socket.off("arena", retry);
    };
  });
  const rounds = data?.filter((c) => c.kind !== "Virtual" || c.own);
  const visible = rounds
    ?.filter((c) =>
      view === "History" ? +new Date(c.end) <= now : +new Date(c.end) > now,
    )
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
  const current =
    visible?.find((c) => c._id === params.get("id")) || visible?.[0];
  const deadline = rounds
    ?.map((c) => +new Date(c.start))
    .filter((v) => v > now)
    .sort((a, b) => a - b)[0];
  useEffect(() => {
    if (!deadline) return;
    const t = setTimeout(
      retry,
      Math.min(2e9, Math.max(200, deadline - Date.now() + 300)),
    );
    return () => clearTimeout(t);
  }, [deadline, data]);
  useEffect(() => {
    if (rounds?.some((c) => +new Date(c.start) <= now && !c.problems.length))
      retry();
  }, [now]);
  return (
    <div className="stack">
      <Title
        title="Competition arena"
        sub="Join a weekly challenge, a solo round or a head-to-head battle."
      >
        <button className="btn primary" onClick={() => show(true)}>
          <Plus />
          New contest
        </button>
      </Title>
      <Tabs
        values={[
          "Contests",
          "History",
          "Global rankings",
          "Institution rankings",
        ]}
        value={view}
        set={change}
      />
      {view.endsWith("rankings") ? (
        view.startsWith("Institution") && !user.prefs.institution ? (
          <Empty>Set your institution in Settings to see its rankings.</Empty>
        ) : (
          <Rankings local={view.startsWith("Institution")} />
        )
      ) : !data ? (
        <Skeleton error={error} retry={retry} />
      ) : !current ? (
        <Empty>No contests in this view</Empty>
      ) : (
        <div className="roadmap">
          <div className="stack">
            {visible?.map((c) => (
              <button
                key={c._id}
                className={
                  "card text-left " + (c === current ? "selected" : "")
                }
                onClick={() => set({ id: c._id })}
              >
                <small>
                  {+new Date(c.end) <= now
                    ? "Ended"
                    : +new Date(c.start) > now
                      ? "Upcoming"
                      : "Live"}{" "}
                  · {c.kind}
                </small>
                <h3 className="my-2">{c.name}</h3>
                <small className="row">
                  <Users size={14} />
                  {c.participants} joined
                </small>
              </button>
            ))}
          </div>
          <Board key={current._id} event={current} now={now} reload={retry} />
        </div>
      )}
      {modal && (
        <Modal title="Create a contest" close={() => show(false)}>
          <Create
            assessment={params.has("assessment")}
            done={(id) => {
              show(false);
              change("Contests");
              set({ id });
              retry();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
