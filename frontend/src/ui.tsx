import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Orbit,
  Rocket,
  Bot,
  Cat,
  Ghost,
  Flame,
  Bird,
  Gem,
  Sun,
  Moon,
  RefreshCcw,
  X,
  Inbox,
} from "lucide-react";
import type { Socket } from "socket.io-client";
import { avatars, type Account, type Home } from "../../shared/src";
export async function api<T = unknown>(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
): Promise<T> {
  const r = await fetch("/api/" + path, {
    method,
    credentials: "include",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  if (r.status === 401 && !path.startsWith("auth/"))
    window.dispatchEvent(new Event("expired"));
  if (!r.ok || !data)
    throw Error(
      data?.error || "The API is unavailable. Check your connection and retry.",
    );
  return data;
}
export type Session = { user: Account | null; google: boolean; mail: boolean };
export const Context = createContext(
  {} as Session & {
    setUser: (u: Account | null) => void;
    light: boolean;
    toggle: () => void;
    notify: (m: string) => void;
    logout: () => void;
  },
);
export const Study = createContext(
  {} as {
    h: Home;
    user: Account;
    refresh: () => Promise<void>;
    socket: Socket;
  },
);
export const useApp = () => useContext(Context);
export const useStudy = () => useContext(Study);
export function useLoad<T>(path: string) {
  const [state, set] = useState<{ data?: T; error?: string; path?: string }>(
    {},
  );
  const [nonce, reload] = useState(0);
  useEffect(() => {
    let current = true;
    if (!path) return;
    set((old) => ({ ...old, error: "" }));
    api<T>(path)
      .then((data) => {
        if (current) set({ data, path });
      })
      .catch((e) => {
        if (current) set({ error: e.message, path });
      });
    return () => {
      current = false;
    };
  }, [path, nonce]);
  return {
    ...(state.path === path ? state : {}),
    retry: () => reload((x) => x + 1),
  };
}
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img width={39} height={39} src="/mark.svg" alt="" />
      AlgoVerse
    </Link>
  );
}
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const Icon =
    [Orbit, Rocket, Bot, Cat, Ghost, Flame, Bird, Gem][avatars.indexOf(name)] ||
    Orbit;
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <Icon size={size * 0.56} />
    </span>
  );
}
export function Theme() {
  const { toggle, light } = useApp();
  return (
    <button
      className="icon"
      onClick={toggle}
      aria-label={light ? "Dark mode" : "Light mode"}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
export function Loading({
  message = "Welcome to AlgoVerse",
}: {
  message?: string;
}) {
  return (
    <div className="loader">
      <img src="/mark.svg" alt="" width="52" />
      <b>{message}</b>
      <span />
    </div>
  );
}
export function Skeleton({
  error,
  retry,
}: {
  error?: string;
  retry?: () => void;
}) {
  return error ? (
    <div className="card stack">
      <p role="alert">{error}</p>
      <button className="btn" onClick={retry}>
        <RefreshCcw />
        Retry
      </button>
    </div>
  ) : (
    <div className="stack" aria-label="Loading">
      <div className="skeleton w-1/3" />
      <div className="grid3">
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
      <div className="skeleton large" />
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Inbox size={22} />
      {children}
    </div>
  );
}
export function Tabs({
  values,
  value,
  set,
}: {
  values: string[];
  value: string;
  set: (v: string) => void;
}) {
  return (
    <div className="tabs">
      {values.map((v) => (
        <button
          type="button"
          key={v}
          aria-pressed={value === v}
          className={value === v ? "selected" : ""}
          onClick={() => set(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="card stack"
      >
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
export function Title({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <div className="between wrap">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {children}
    </div>
  );
}
export function Select({
  value,
  onChange,
  items,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  items: readonly string[];
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {items.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <div className="meter">
      <motion.i
        initial={{ width: 0 }}
        animate={{ width: Math.min(100, (value * 100) / (max || 1)) + "%" }}
      />
    </div>
  );
}
export function useAction() {
  const { notify } = useApp();
  const [busy, set] = useState(false);
  async function act(run: () => Promise<unknown>, success = "") {
    if (busy) return;
    set(true);
    try {
      await run();
      if (success) notify(success);
    } catch (e) {
      notify((e as Error).message);
    } finally {
      set(false);
    }
  }
  return { busy, act };
}
export const dateText = (d: string) =>
  new Date(d).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
