import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  CodeXml,
  Workflow,
  ChartSpline,
  Settings,
  MessageSquare,
  UserRound,
  LogOut,
  Menu,
  GraduationCap,
  Shield,
  Trophy,
  BrainCircuit,
  Bell,
  BriefcaseBusiness,
  BugPlay,
  X,
} from "lucide-react";
import { io } from "socket.io-client";
import {
  useApp,
  Avatar,
  Brand,
  Theme,
  Study,
  Skeleton,
  Modal,
  Empty,
  api,
} from "./ui";
import type { Account, Home } from "../../shared/src";
import { Dashboard, Learn, Analytics, Practice, Prep } from "./Learning";
import { Community, Profile, SettingsPage, Admin, Educator } from "./Social";
import Arena from "./Arena";
import Mentor from "./Mentor";
import "./workspace.css";
const Lab = lazy(() => import("./Lab")),
  Tracer = lazy(() => import("./Tracer")),
  Editor = lazy(() => import("./Editor"));
const links = [
  ["", "Dashboard", LayoutDashboard],
  ["learn", "Learn DSA", BookOpen],
  ["practice", "Practice problems", CodeXml],
  ["lab", "Visualizer", Workflow],
  ["trace", "Code tracer", BugPlay],
  ["arena", "Compete", Trophy],
  ["mentor", "AI mentor", BrainCircuit],
  ["prep", "Interview prep", BriefcaseBusiness],
  ["community", "Community", MessageSquare],
  ["analytics", "Analytics", ChartSpline],
  ["profile", "Profile", UserRound],
  ["settings", "Settings", Settings],
] as const;
export default function Workspace({ user }: { user: Account }) {
  const { logout, notify } = useApp(),
    { pathname } = useLocation();
  const [h, home] = useState<Home>(),
    [error, err] = useState(""),
    [open, show] = useState(false),
    [alerts, see] = useState(false);
  const socket = useMemo(
    () =>
      io({
        autoConnect: false,
        ...(import.meta.env.PROD ? { transports: ["polling"] } : {}),
      }),
    [],
  );
  async function refresh() {
    try {
      home(await api<Home>("home"));
      err("");
    } catch (e) {
      err((e as Error).message);
    }
  }
  useEffect(() => {
    if (pathname !== "/app" && pathname !== "/app/analytics") void refresh();
    socket.connect();
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      socket.disconnect();
      window.removeEventListener("focus", onFocus);
    };
  }, [socket]);
  useEffect(() => {
    show(false);
    if (pathname === "/app" || pathname === "/app/analytics") void refresh();
    if (!/^\/app\/(learn|practice|lab|trace|mentor|prep)/.test(pathname))
      return;
    function tick() {
      if (!document.hidden) void api("study", {}).catch(() => {});
    }
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, [pathname]);
  const admin = user.role === "admin",
    staff = admin || user.role === "educator";
  const section = pathname.split("/")[2] || "";
  return (
    <div className="workspace">
      {open && (
        <button
          className="overlay"
          aria-label="Close menu"
          onClick={() => show(false)}
        />
      )}
      <aside className={open ? "on" : ""}>
        <div className="between">
          <Brand />
          <button
            className="icon menu"
            onClick={() => show(false)}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        <nav>
          {links.map(([path, name, Icon], i) => (
            <NavLink
              key={path}
              to={"/app" + (path ? "/" + path : "")}
              end={!path}
              className={i === 10 ? "separate" : ""}
            >
              <Icon />
              {name}
            </NavLink>
          ))}
          {staff && (
            <NavLink to="/app/class">
              <GraduationCap />
              Educator
            </NavLink>
          )}
          {admin && (
            <NavLink to="/app/admin">
              <Shield />
              Administration
            </NavLink>
          )}
        </nav>
        <button className="row muted" onClick={logout}>
          <LogOut size={18} />
          Log out
        </button>
      </aside>
      <div className="workspaceBody">
        <header className="between">
          <div className="row">
            <button
              className="icon menu"
              aria-label="Menu"
              onClick={() => show(true)}
            >
              <Menu />
            </button>
            <b>
              {links.find(([path]) => section === path)?.[1] || "AlgoVerse"}
            </b>
          </div>
          <div className="row">
            <Theme />
            <button
              className="icon relative"
              aria-label="Notifications"
              onClick={() => see(true)}
            >
              <Bell />
              {h?.notifications.some((n) => !n.read) && <i className="dot" />}
            </button>
            <Link className="row" to="/app/profile">
              <Avatar name={user.prefs.avatar} size={37} />
              <b className="profileName">{user.prefs.displayName}</b>
            </Link>
          </div>
        </header>
        <main>
          {!h || error ? (
            <Skeleton error={error} retry={refresh} />
          ) : (
            <Study.Provider value={{ h, user, refresh, socket }}>
              <motion.div
                initial={{ opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                key={pathname}
              >
                <Suspense fallback={<Skeleton />}>
                  <Routes>
                    <Route index element={<Dashboard />} />
                    <Route path="learn" element={<Learn />} />
                    <Route path="practice" element={<Practice />} />
                    <Route path="practice/:slug" element={<Editor />} />
                    <Route path="lab" element={<Lab />} />
                    <Route path="trace" element={<Tracer />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="prep" element={<Prep />} />
                    <Route path="mentor" element={<Mentor />} />
                    <Route path="arena" element={<Arena />} />
                    <Route path="community" element={<Community />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="people/:id" element={<Profile />} />
                    <Route path="settings" element={<SettingsPage />} />
                    {admin && <Route path="admin" element={<Admin />} />}
                    {staff && <Route path="class" element={<Educator />} />}
                    <Route path="*" element={<Navigate to="/app" replace />} />
                  </Routes>
                </Suspense>
              </motion.div>
              {alerts && (
                <Modal title="Notifications" close={() => see(false)}>
                  {h.notifications.map((n) => (
                    <Link key={n._id} onClick={() => see(false)} to={n.url}>
                      {!n.read ? "• " : ""}
                      {n.body}
                    </Link>
                  ))}
                  {h.notifications.length ? (
                    <button
                      className="btn"
                      onClick={() =>
                        api("read", {})
                          .then(refresh)
                          .then(() => see(false))
                          .catch((e) => notify(e.message))
                      }
                    >
                      Mark all read
                    </button>
                  ) : (
                    <Empty>No notifications yet</Empty>
                  )}
                </Modal>
              )}
            </Study.Provider>
          )}
        </main>
      </div>
    </div>
  );
}
