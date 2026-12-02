import { useState, useEffect } from "react";
import {
  Bell, Calendar, Car, ClipboardList, IndianRupee, LayoutDashboard, LogOut, Star, Users, Wrench,
} from "lucide-react";
import { clearSession, getSession, saveSession } from "./api";
import Auth from "./Auth";
import Home from "./Home";
import { AdminPortal, CustomerPortal, MechanicPortal } from "./portals";
import { Brand, CloseMenu, FeedbackProvider, MobileBar } from "./ui";

const MENUS = {
  ADMIN: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "booking", label: "Bookings", icon: ClipboardList },
    { id: "team", label: "Mechanics", icon: Users },
    { id: "service", label: "Services", icon: Wrench },
    { id: "payment", label: "Payments", icon: IndianRupee },
    { id: "review", label: "Reviews", icon: Star },
  ],
  CUSTOMER: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "vehicle", label: "My Vehicles", icon: Car },
    { id: "booking", label: "Book Service", icon: Calendar },
    { id: "payment", label: "Payments", icon: IndianRupee },
    { id: "review", label: "Reviews", icon: Star },
  ],
  MECHANIC: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "jobs", label: "My Jobs", icon: Wrench },
    { id: "booking", label: "Schedule", icon: Calendar },
    { id: "bell", label: "Notifications", icon: Bell },
  ],
};

function getRoute() {
  const path = window.location.pathname;
  const search = window.location.search;

  if (path === "/forgot-password") return { view: "auth", mode: "forgot" };
  if (path === "/reset-password") return { view: "auth", mode: "reset", search };
  if (path === "/register") return { view: "auth", mode: "register" };
  if (path === "/mechanic-login") return { view: "auth", mode: "mechanic" };
  if (path === "/login") return { view: "auth", mode: "login" };
  if (path === "/home") return { view: "home", mode: "login" };
  return { view: "home", mode: "login" };
}

function routeForPortal(role, page) {
  const prefix = role === "ADMIN" ? "/admin" : role === "MECHANIC" ? "/mechanic" : "/customer";
  return `${prefix}/${page || "dashboard"}`;
}

function pageFromPath(path) {
  const parts = path.split("/").filter(Boolean);
  if (parts.length >= 2 && ["admin", "customer", "mechanic"].includes(parts[0])) {
    return parts[1] || "dashboard";
  }
  return "dashboard";
}

function AppShell() {
  const [session, setSession] = useState(getSession());
  const initialRoute = getRoute();
  const [view, setView] = useState(initialRoute.view === "home" ? "home" : session ? "portal" : initialRoute.view);
  const [authMode, setAuthMode] = useState(session ? "login" : initialRoute.mode);
  const [afterAuth, setAfterAuth] = useState("dashboard");
  const [page, setPage] = useState(pageFromPath(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!session && window.location.pathname === "/") {
      window.history.replaceState({}, "", "/home");
    }
  }, [session]);

  // Load the saved theme, or use light mode by default.
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("drivecare-theme");
    return savedTheme === "dark" ? "dark" : "light";
  });

  // Apply the selected theme to the whole application and save it.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("drivecare-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      const route = getRoute();
      if (route.view === "auth") {
        setView("auth");
        setAuthMode(route.mode);
      } else if (getSession() && window.location.pathname.startsWith("/" + getSession().role.toLowerCase())) {
        setView("portal");
        setPage(pageFromPath(window.location.pathname));
      } else if (!getSession()) {
        setView("home");
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (path) => {
    if (window.location.pathname + window.location.search !== path) {
      window.history.pushState({}, "", path);
    }
  };

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === "light" ? "dark" : "light");
  };

  const logout = () => {
    clearSession();
    setSession(null);
    setView("home");
    setPage("dashboard");
    navigate("/home");
  };

  const onSuccess = (data, nextPage = "dashboard") => {
    saveSession(data);
    setSession(data);
    const next = data.role === "CUSTOMER" ? nextPage : "dashboard";
    setPage(next);
    setView("portal");
    navigate(routeForPortal(data.role, next));
  };

  const openAuth = (mode = "login", next = "dashboard") => {
    setAuthMode(mode);
    setAfterAuth(next);
    setView("auth");
    const path = mode === "register" ? "/register" : mode === "mechanic" ? "/mechanic-login" : mode === "forgot" ? "/forgot-password" : "/login";
    navigate(path);
  };

  const book = () => {
    if (session?.role === "CUSTOMER") {
      setPage("booking");
      setView("portal");
      navigate(routeForPortal(session.role, "booking"));
      return;
    }
    if (session) {
      setView("portal");
      return;
    }
    openAuth("register", "booking");
  };

  if (view === "home" || (!session && view !== "auth")) {
    return (
      <Home
        session={session}
        onBook={book}
        onAuth={(mode) => openAuth(mode)}
        onDashboard={() => { setView("portal"); navigate(routeForPortal(session.role, page)); }}
        onExplore={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (!session) {
    return (
      <Auth
        mode={authMode}
        setMode={setAuthMode}
        onSuccess={onSuccess}
        onHome={() => { setView("home"); navigate("/home"); }}
        afterAuth={afterAuth}
        onNavigate={(mode) => {
          const path = mode === "register" ? "/register" : mode === "mechanic" ? "/mechanic-login" : mode === "forgot" ? "/forgot-password" : mode === "reset" ? `/reset-password${window.location.search}` : "/login";
          navigate(path);
        }}
      />
    );
  }

  const menus = MENUS[session.role] || MENUS.CUSTOMER;
  const title = page === "dashboard"
    ? `Hello, ${session.name}`
    : menus.find((item) => item.id === page)?.label || page;

  return (
    <div className="app-shell">
      <MobileBar title="DriveCare" onMenu={() => setMenuOpen(true)} onLogout={logout} />
      {menuOpen && (
        <button
          type="button"
          className="nav-scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Brand light onClick={() => { setView("home"); navigate("/home"); setMenuOpen(false); }} />
          <CloseMenu onClick={() => setMenuOpen(false)} />
        </div>

        <div className="role-label">{session.role} PORTAL</div>

        <nav>
          {menus.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={page === item.id ? "nav-active" : ""}
                onClick={() => { setPage(item.id); navigate(routeForPortal(session.role, item.id)); setMenuOpen(false); }}
              >
                <i><Icon size={16} /></i>
                {item.label}
              </button>
            );
          })}
        </nav>

        <button type="button" className="logout" onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>

      <main className="content">
        <header>
          <div>
            <p className="eyebrow">DRIVECARE / {session.role}</p>
            <h1>{title}</h1>
          </div>

          <div className="header-actions">
            <button type="button" className="ghost theme-toggle" onClick={toggleTheme}>
              {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
            </button>
            <button type="button" className="ghost" onClick={() => { setView("home"); navigate("/home"); }}>
              Homepage
            </button>
            <div className="profile">
              <span>{session.name?.[0]?.toUpperCase()}</span>
              <div>
                <b>{session.name}</b>
                <small>{session.role}</small>
              </div>
            </div>
          </div>
        </header>

        {session.role === "ADMIN" && <AdminPortal token={session.token} page={page} />}
        {session.role === "MECHANIC" && <MechanicPortal token={session.token} page={page} />}
        {session.role === "CUSTOMER" && (
          <CustomerPortal
            token={session.token}
            page={page}
            go={(nextPage) => {
              setPage(nextPage);
              navigate(routeForPortal(session.role, nextPage));
            }}
          />
        )}
      </main>
    </div>
  );
}

function SplashScreen() {
  return (
    <div className="splash-screen">
      <div className="splash-content">
        <div className="splash-logo">
          <img src="/drivecare-mark.svg" alt="DriveCare Logo" />
        </div>

        <h1>
          Drive<span>Care</span>
        </h1>

        <p className="splash-tagline">Your Journey, Our Responsibility</p>

        <div className="splash-loader">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <p className="splash-loading">Preparing your experience...</p>
      </div>

      <div className="splash-footer">PREMIUM VEHICLE CARE</div>
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showSplash ? (
        <SplashScreen />
      ) : (
        <FeedbackProvider>
          <AppShell />
        </FeedbackProvider>
      )}
    </>
  );
}
