import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./styles.css";
import Homepage from "./Homepage";
import { Auth, Onboarding } from "./Auth";
import { Context, type Session, api, Loading } from "./ui";
const Workspace = lazy(() => import("./Workspace"));
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="gateBody">
        <div className="card stack">
          <h2>This view could not load.</h2>
          <button className="btn" onClick={() => location.reload()}>
            Retry
          </button>
          <a href="/">Return home</a>
        </div>
      </div>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const [session, set] = useState<Session>({
      user: null,
      google: false,
      mail: false,
    }),
    [status, ready] = useState("loading"),
    [light, theme] = useState(localStorage.theme === "light"),
    [message, notify] = useState("");
  const { pathname } = useLocation();
  const user = session.user;
  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
    localStorage.theme = light ? "light" : "dark";
  }, [light]);
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => notify(""), 5000);
    return () => clearTimeout(t);
  }, [message]);
  function setUser(u: Session["user"]) {
    set((prev) => ({ ...prev, user: u }));
  }
  useEffect(() => {
    api<Session>("auth/me")
      .then((data) => {
        set(data);
        ready("ok");
      })
      .catch(() => ready("failed"));
    const expire = () => {
      setUser(null);
      notify("Your session expired. Log in again.");
    };
    window.addEventListener("expired", expire);
    return () => window.removeEventListener("expired", expire);
  }, []);
  async function logout() {
    try {
      await api("auth/logout", {});
      setUser(null);
      location.assign("/");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  if (status !== "ok" && pathname !== "/")
    return status === "loading" ? (
      <Loading />
    ) : (
      <div className="gateBody">
        <div className="card stack">
          Cannot reach the API.
          <button className="btn" onClick={() => location.reload()}>
            Retry
          </button>
          <a href="/">Home</a>
        </div>
      </div>
    );
  return (
    <Context.Provider
      value={{
        ...session,
        setUser,
        light,
        toggle: () => theme(!light),
        notify,
        logout,
      }}
    >
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Homepage />} />
          {(["login", "signup", "recover", "reset", "verify"] as const).map(
            (p) => (
              <Route
                key={p}
                path={"/" + p}
                element={<Auth key={p} page={p} />}
              />
            ),
          )}
          <Route
            path="/onboarding"
            element={
              !user ? (
                <Navigate to="/login" replace />
              ) : user.onboardingCompleted ? (
                <Navigate to="/app" replace />
              ) : (
                <Onboarding />
              )
            }
          />
          <Route
            path="/preferences"
            element={
              user?.onboardingCompleted ? (
                <Onboarding edit />
              ) : (
                <Navigate to="/onboarding" replace />
              )
            }
          />
          <Route
            path="/app/*"
            element={
              !user ? (
                <Navigate to="/login" replace />
              ) : !user.onboardingCompleted ? (
                <Navigate to="/onboarding" replace />
              ) : (
                <Workspace key={user.id} user={user} />
              )
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {message && (
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          role="status"
          className="toast"
          onClick={() => notify("")}
        >
          {message}
        </motion.button>
      )}
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <Boundary>
        <App />
      </Boundary>
    </BrowserRouter>
  </MotionConfig>,
);
