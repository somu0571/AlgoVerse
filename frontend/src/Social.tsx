import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Flag, Trash2, ChevronRight, Users, MessageCircle } from "lucide-react";
import {
  api,
  Avatar,
  dateText,
  Empty,
  Modal,
  Select,
  Skeleton,
  Tabs,
  Theme,
  Title,
  useAction,
  useApp,
  useLoad,
  useStudy,
} from "./ui";
import { Picker } from "./Arena";
import {
  type Post,
  type Profile as Person,
  type Problem,
  type Account,
  topics,
} from "../../shared/src";
type Group = { id: string; name: string; count: number; joined: boolean };
export function Community() {
  const { user, h } = useStudy(),
    { act, busy } = useAction(),
    [params, set] = useSearchParams();
  const group = params.get("group") || undefined;
  const [view, tab] = useState("Everyone"),
    [page, go] = useState(1);
  const groups = useLoad<Group[]>("groups");
  const posts = useLoad<Post[]>(
    "posts?page=" +
      page +
      "&following=" +
      (view === "Following") +
      (group ? "&group=" + group : ""),
  );
  const [kind, choose] = useState("Discussion"),
    [body, write] = useState(""),
    [problem, pick] = useState(""),
    [name, label] = useState("");
  const [dialog, show] = useState<{ mode: string; id: string }>(),
    [text, value] = useState("");
  function display(p: Post) {
    return (
      <div className={"stack " + (p.parent ? "indentPost" : "")} key={p._id}>
        <div className="between wrap">
          <Link className="purple" to={"/app/people/" + p.author}>
            {p.name}
          </Link>
          <small>
            {p.kind} · {dateText(p.createdAt)}
          </small>
        </div>
        {p.problem && (
          <Link to={"/app/practice/" + p.problem} className="textLink">
            {p.problem}
            <ChevronRight />
          </Link>
        )}
        <div className="whitespace-pre-wrap">{p.body}</div>
        <div className="row">
          {!p.parent && (
            <button
              className="textLink"
              onClick={() => {
                value("");
                show({ mode: "Reply", id: p._id });
              }}
            >
              <MessageCircle />
              Reply
            </button>
          )}
          <button
            className="icon"
            aria-label="Report"
            onClick={() => {
              value("");
              show({ mode: "Report", id: p._id });
            }}
          >
            <Flag />
          </button>
          {(p.author === user.id || user.role === "admin") && (
            <button
              className="icon"
              aria-label="Delete"
              onClick={() => show({ mode: "Delete", id: p._id })}
            >
              <Trash2 />
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="stack">
      <Title
        title="Community"
        sub="Compare approaches, share challenges and find a study group."
      />
      <div className="roadmap">
        <div className="card stack">
          <h2 className="row">
            <Users />
            Study groups
          </h2>
          <button
            className="btn"
            onClick={() => {
              set({});
              go(1);
            }}
          >
            Public forum
          </button>
          {groups.data ? (
            groups.data.map((g) => (
              <div className="between wrap" key={g.id}>
                <button
                  className={g.id === group ? "purple" : ""}
                  disabled={!g.joined}
                  onClick={() => {
                    set({ group: g.id });
                    go(1);
                  }}
                >
                  {g.name} ({g.count})
                </button>
                <button
                  className="btn"
                  onClick={() =>
                    act(async () => {
                      await api("groups", { id: g.id, leave: g.joined });
                      set(g.joined ? {} : { group: g.id });
                      groups.retry();
                      posts.retry();
                    })
                  }
                >
                  {g.joined ? "Leave" : "Join"}
                </button>
              </div>
            ))
          ) : (
            <Skeleton error={groups.error} retry={groups.retry} />
          )}
          <input
            aria-label="Group name"
            value={name}
            placeholder="New group name"
            onChange={(e) => label(e.target.value)}
          />
          <button
            className="btn"
            onClick={() =>
              act(async () => {
                await api("groups", { name });
                label("");
                groups.retry();
              })
            }
          >
            Create group
          </button>
        </div>
        <div className="stack">
          <div className="card stack">
            <h2>
              {groups.data?.find((g) => g.id === group)?.name || "Public forum"}
            </h2>
            <div className="row wrap">
              <Select
                label="Post type"
                items={["Discussion", "Solution", "Challenge"]}
                value={kind}
                onChange={choose}
              />
              <select
                aria-label="Related problem"
                value={problem}
                onChange={(e) => pick(e.target.value)}
              >
                <option value="">Related problem</option>
                {h.problems.map((p) => (
                  <option value={p.slug} key={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              placeholder="Share your approach or ask a question…"
              maxLength={6000}
              value={body}
              onChange={(e) => write(e.target.value)}
            />
            <button
              className="btn primary"
              disabled={busy || !body.trim()}
              onClick={() =>
                act(async () => {
                  await api("posts", {
                    kind,
                    problem: problem || undefined,
                    body,
                    group,
                  });
                  write("");
                  go(1);
                  tab("Everyone");
                  posts.retry();
                })
              }
            >
              Post
            </button>
          </div>
          <Tabs
            values={["Everyone", "Following"]}
            value={view}
            set={(v) => {
              tab(v);
              go(1);
            }}
          />
          {!posts.data ? (
            <Skeleton error={posts.error} retry={posts.retry} />
          ) : posts.data.length ? (
            posts.data
              .filter((p) => !p.parent)
              .map((p) => (
                <article className="card stack" key={p._id}>
                  {display(p)}
                  {posts.data!.filter((x) => x.parent === p._id).map(display)}
                </article>
              ))
          ) : (
            <Empty>No discussions yet</Empty>
          )}
          <div className="between">
            <button
              className="btn"
              disabled={page === 1}
              onClick={() => go(page - 1)}
            >
              Previous
            </button>
            <button
              className="btn"
              disabled={(posts.data?.filter((p) => !p.parent).length || 0) < 15}
              onClick={() => go(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {dialog && (
        <Modal title={dialog.mode + " post"} close={() => show(undefined)}>
          {dialog.mode !== "Delete" && (
            <textarea
              aria-label={dialog.mode}
              maxLength={dialog.mode === "Report" ? 80 : 6000}
              value={text}
              onChange={(e) => value(e.target.value)}
            />
          )}
          <button
            className="btn primary"
            onClick={() =>
              act(async () => {
                if (dialog.mode === "Delete")
                  await api("posts/" + dialog.id, {}, "DELETE");
                if (dialog.mode === "Reply")
                  await api("posts", {
                    kind: "Reply",
                    body: text,
                    group,
                    parent: dialog.id,
                  });
                if (dialog.mode === "Report")
                  await api("report", { post: dialog.id, reason: text });
                show(undefined);
                posts.retry();
              }, "Done")
            }
          >
            Confirm {dialog.mode.toLowerCase()}
          </button>
        </Modal>
      )}
    </div>
  );
}
export function Profile() {
  const { user } = useStudy(),
    { act } = useAction(),
    { id } = useParams();
  const {
    data: p,
    retry,
    error,
  } = useLoad<Person>("people/" + (id || user.id));
  if (!p) return <Skeleton error={error} retry={retry} />;
  return (
    <div className="stack">
      <Title title="Learner profile" sub="Public profile and achievements." />
      <div className="card stack">
        <div className="row">
          <Avatar name={p.avatar} size={72} />
          <div>
            <h1>{p.displayName}</h1>
            <p>{p.institution}</p>
          </div>
        </div>
        <div className="row wrap">
          <span className="pill">{p.xp} XP</span>
          <span className="pill">{p.rating} rating</span>
          <span className="pill">{p.solved} solved</span>
          <span className="pill">{p.lessons} lessons</span>
        </div>
        <div className="row wrap">
          {p.badges.map((b) => (
            <span className="pill purple" key={b}>
              {b}
            </span>
          ))}
        </div>
        {p.id === user.id ? (
          <Link to="/preferences" className="btn">
            Edit preferences
          </Link>
        ) : (
          <button
            className="btn primary"
            onClick={() =>
              act(async () => {
                await api("follow", { id, follow: !p.following });
                retry();
              })
            }
          >
            {p.following ? "Unfollow" : "Follow"}
          </button>
        )}
      </div>
    </div>
  );
}
export function SettingsPage() {
  const { user } = useStudy(),
    { logout, mail } = useApp(),
    { act } = useAction();
  const teachers =
    useLoad<{ name: string; id: string; shared: boolean }[]>("teachers");
  return (
    <div className="stack">
      <Title
        title="Settings"
        sub="Manage your account and study preferences."
      />
      <div className="card stack">
        <div className="between">
          <h2>Appearance</h2>
          <Theme />
        </div>
        <p>
          {user.email} · {user.verified ? "Verified" : "Unverified"} ·{" "}
          {user.role}
        </p>
        {!user.verified && (
          <button
            className="btn"
            disabled={!mail}
            onClick={() =>
              act(() => api("auth/resend", {}), "Verification link requested")
            }
          >
            Resend verification link
          </button>
        )}
        <Link className="btn primary" to="/preferences">
          Edit learning preferences
        </Link>
        <Link to="/recover" className="btn">
          Reset password
        </Link>
        <button className="btn" onClick={logout}>
          Log out
        </button>
      </div>
      <div className="card stack">
        <h2>Share progress</h2>
        <p>
          Share completed lessons and solved problem names with an educator at
          your institution. You can withdraw access here.
        </p>
        {teachers.data ? (
          teachers.data.length ? (
            teachers.data.map((t) => (
              <div className="between" key={t.id}>
                {t.name}
                <button
                  className="btn"
                  onClick={() =>
                    act(async () => {
                      await api("teachers", { id: t.id, share: !t.shared });
                      teachers.retry();
                    })
                  }
                >
                  {t.shared ? "Stop sharing" : "Share progress"}
                </button>
              </div>
            ))
          ) : (
            <Empty>No educators at your institution</Empty>
          )
        ) : (
          <Skeleton error={teachers.error} retry={teachers.retry} />
        )}
      </div>
    </div>
  );
}
export function Educator() {
  const { h, user, refresh } = useStudy(),
    { act } = useAction();
  const { data, error, retry } =
    useLoad<(Person & { solves: string[]; completed: string[] })[]>("class");
  const [name, title] = useState(""),
    [problems, set] = useState<string[]>([]),
    [due, date] = useState("");
  return (
    <div className="stack">
      <Title
        title="Educator dashboard"
        sub={
          user.prefs.institution ||
          "An institution is required to publish assignments."
        }
      >
        <Link to="/app/arena" className="btn">
          Manage class contests
        </Link>
      </Title>
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          void act(async () => {
            await api("class", {
              name,
              problems,
              due: new Date(due).toISOString(),
            });
            set([]);
            title("");
            await refresh();
          }, "Assignment published");
        }}
      >
        <h2>New assignment</h2>
        <label>
          Title
          <input
            required
            value={name}
            onChange={(e) => title(e.target.value)}
          />
        </label>
        <label>
          Due date
          <input
            required
            type="datetime-local"
            value={due}
            onChange={(e) => date(e.target.value)}
          />
        </label>
        <Picker selected={problems} set={set} />
        <button className="btn primary" disabled={!problems.length}>
          Assign to institution
        </button>
      </form>
      <div className="card stack">
        <h2>Student reports</h2>
        {data ? (
          data.length ? (
            data.map((p) => (
              <details key={p.id}>
                <summary>
                  {p.displayName} · {p.solved} solved · {p.lessons} lessons
                </summary>
                <p>{p.completed.join(", ")}</p>
                {h.assignments.map((a) => (
                  <div key={a._id}>
                    {a.name} ·{" "}
                    {a.problems.filter((s) => p.solves.includes(s)).length} /{" "}
                    {a.problems.length}
                  </div>
                ))}
              </details>
            ))
          ) : (
            <Empty>No students have opted in yet</Empty>
          )
        ) : (
          <Skeleton error={error} retry={retry} />
        )}
      </div>
    </div>
  );
}
type Management = {
  students: number;
  submissions: number;
  events: number;
  users: (Account & { _id: string; disabled: boolean })[];
  reports: { _id: string; reason: string; post: Post }[];
  problems: (Problem & { archived?: boolean })[];
};
export function Admin() {
  const { user, h, refresh } = useStudy(),
    { act } = useAction();
  const [page, go] = useState(1),
    { data, error, retry } = useLoad<Management>("admin?page=" + page);
  const [tab, view] = useState("Users"),
    [json, write] = useState(""),
    [topic, select] = useState(topics[0]);
  const lesson = h.lessons.find((l) => l.topic === topic)!;
  const [pending, confirm] = useState<{ path: string; body: unknown }>();
  function save(path: string, body: unknown) {
    confirm({ path, body });
  }
  if (!data) return <Skeleton error={error} retry={retry} />;
  return (
    <div className="stack">
      <Title
        title="Administration"
        sub={
          data.students +
          " accounts · " +
          data.submissions +
          " submissions · " +
          data.events +
          " contests"
        }
      >
        <Link to="/app/arena" className="btn">
          Manage contests
        </Link>
      </Title>
      <Tabs
        values={["Users", "Problems", "Lessons", "Reports"]}
        value={tab}
        set={view}
      />
      <div className="card stack">
        {tab === "Users" && (
          <>
            {data.users.map((u) => (
              <div className="between wrap" key={u._id}>
                {u.email}
                {user.id !== u._id && (
                  <div className="row wrap">
                    <Select
                      label="Role"
                      items={["admin", "educator", "student"]}
                      value={u.role}
                      onChange={(role) =>
                        save("user", {
                          id: u._id,
                          role,
                          disabled: !!u.disabled,
                        })
                      }
                    />
                    <button
                      className="btn"
                      onClick={() =>
                        save("user", {
                          id: u._id,
                          role: u.role,
                          disabled: !u.disabled,
                        })
                      }
                    >
                      {u.disabled ? "Enable" : "Disable"}
                    </button>
                  </div>
                )}
              </div>
            ))}
            <div className="between">
              <button
                className="btn"
                disabled={page === 1}
                onClick={() => go(page - 1)}
              >
                Previous
              </button>
              <button
                className="btn"
                disabled={data.users.length < 30}
                onClick={() => go(page + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
        {tab === "Problems" && (
          <>
            <h2>Problem and test cases</h2>
            <p>
              Edit JSON and save by slug. A new slug creates a problem. Include
              at least one public and one hidden case.
            </p>
            <select
              aria-label="Choose problem"
              defaultValue=""
              onChange={(e) =>
                write(
                  JSON.stringify(
                    data.problems.find((p) => p.slug === e.target.value),
                    null,
                    2,
                  ) || "",
                )
              }
            >
              <option value="">Choose a problem to edit or duplicate</option>
              {data.problems.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title}
                  {p.archived ? " (archived)" : ""}
                </option>
              ))}
            </select>
            <textarea
              className="code"
              rows={19}
              value={json}
              onChange={(e) => write(e.target.value)}
            />
            <div className="row">
              <button
                className="btn"
                onClick={() =>
                  act(async () => save("problem", JSON.parse(json)))
                }
              >
                Save problem
              </button>
              <button
                className="btn"
                onClick={() =>
                  act(async () =>
                    save("archive", { slug: JSON.parse(json).slug }),
                  )
                }
              >
                Archive
              </button>
            </div>
          </>
        )}
        {tab === "Lessons" && (
          <>
            <Select
              label="Lesson"
              items={topics}
              value={topic}
              onChange={select}
            />
            <form
              className="stack"
              key={topic}
              onSubmit={(e) => {
                e.preventDefault();
                save("lesson", {
                  topic,
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                });
              }}
            >
              <label>
                Concept
                <textarea
                  rows={6}
                  name="concept"
                  defaultValue={lesson.concept}
                />
              </label>
              <label>
                Example
                <textarea rows={7} name="code" defaultValue={lesson.code} />
              </label>
              <button className="btn">Save lesson</button>
            </form>
          </>
        )}
        {tab === "Reports" &&
          (data.reports.length ? (
            data.reports.map((r) => (
              <div className="stack" key={r._id}>
                <b>{r.reason}</b>
                <pre>{r.post?.body}</pre>
                <div className="row">
                  <button
                    className="btn"
                    onClick={() => save("report", { id: r._id, remove: true })}
                  >
                    Remove post
                  </button>
                  <button
                    className="btn"
                    onClick={() => save("report", { id: r._id })}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          ) : (
            <Empty>No open reports</Empty>
          ))}
      </div>
      {pending && (
        <Modal
          title={"Confirm " + pending.path + " change?"}
          close={() => confirm(undefined)}
        >
          <button
            className="btn primary"
            onClick={() =>
              act(async () => {
                await api("admin/" + pending.path, pending.body);
                retry();
                await refresh();
                confirm(undefined);
              }, "Updated")
            }
          >
            Confirm
          </button>
        </Modal>
      )}
    </div>
  );
}
