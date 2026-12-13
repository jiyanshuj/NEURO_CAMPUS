// src/components1/StudentPanel.jsx
import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useParams, useLocation, useNavigate, Navigate } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  CreditCard,
  FileText,
  Target,
  LayoutGrid,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  Utensils,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import "../teacher/teacher-dark.css";

import StudentProfile from "./StudentProfile";
import Accounts from "./Accounts";
import CanteenLink from "./CanteenLink";
import LibraryLink from "./LibraryLink";
import ResumeBuilderLink from "./ResumeBuilderLink";
import QuizApp from "./QuizApp";
import Foram from "./foram";

const APPS = [
  { to: "canteen", label: "E-Canteen", icon: Utensils },
  { to: "library", label: "E-Library", icon: BookOpen },
  { to: "accounts", label: "Accounts", icon: CreditCard },
];

const StudentPanel = () => {
  const { enrollmentNumber } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [appsOpen, setAppsOpen] = useState(false);
  const [liquid, setLiquid] = useState(false);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("nc-student-theme") !== "light";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const ua = navigator.userAgentData;
    setLiquid(Boolean(ua && ua.brands.some((b) => /Chromium/.test(b.brand))));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nc-student-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const hasValidStudentSession = (() => {
    try {
      if (!enrollmentNumber || !/^[A-Za-z0-9_-]{1,64}$/.test(enrollmentNumber)) return false;
      const raw = sessionStorage.getItem("student");
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed?.enrollment_number && parsed.enrollment_number === enrollmentNumber && !parsed.must_reset);
    } catch {
      return false;
    }
  })();

  if (!hasValidStudentSession) {
    return <Navigate to="/student" replace />;
  }

  const basePath = `/student/panel/${enrollmentNumber}`;
  const currentSubpath = location.pathname.replace(basePath, "").replace(/^\/+/, "").split("/")[0] || "profile";

  const tabs = [
    { id: "profile", label: "Dashboard", to: `${basePath}/profile`, icon: LayoutDashboard },
    { id: "aptitude", label: "Aptitude", to: `${basePath}/aptitude`, icon: Target },
    { id: "resume", label: "Resume", to: `${basePath}/resume`, icon: FileText },
    { id: "foram", label: "Forum", to: `${basePath}/foram`, icon: MessageSquare },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("student");
    navigate("/", { replace: true });
  };

  const TabButton = ({ t, mobile }) => {
    const active = currentSubpath === t.id;
    const cls = `flex items-center gap-2 rounded-full font-semibold transition ${
      mobile ? "flex-col px-3 py-2 text-[11px]" : "px-4 py-2 text-sm"
    } ${
      active
        ? "tp-pill text-[color:var(--tp-text)]"
        : "text-[color:var(--tp-muted)] hover:text-[color:var(--tp-text)]"
    }`;

    return (
      <Link to={t.to} aria-current={active ? "page" : undefined} className={cls}>
        <t.icon className={mobile ? "w-5 h-5" : "w-4 h-4"} />
        {t.label}
      </Link>
    );
  };

  return (
    <div className={`tp-root min-h-screen ${dark ? "nc-dark" : "tp-light"}${liquid ? " tp-liquid" : ""}`}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
        <filter id="tp-liquid" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.01" numOctaves={2} seed={11} result="noise" />
          <feGaussianBlur in="noise" stdDeviation={2.5} result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale={44} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {dark && <div className="tp-bg" aria-hidden="true" />}
      {!dark && (
        <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-28 md:pb-10">
        {/* Floating glass top bar */}
        <header className="tp-glass sticky top-3 z-30 flex items-center gap-3 rounded-full px-3 py-2">
          <Link to={`${basePath}/profile`} className="flex items-center gap-2.5 pr-1">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="hidden sm:block text-sm font-bold tracking-tight text-[color:var(--tp-text)]">
              Student Panel
            </span>
          </Link>

          <nav className="hidden md:flex mx-auto items-center gap-1 rounded-full p-1 tp-inset" aria-label="Student sections">
            {tabs.map((t) => (
              <TabButton key={t.id} t={t} />
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setAppsOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={appsOpen}
              className="tp-glass flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-[color:var(--tp-text)]"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Apps</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${appsOpen ? "rotate-180" : ""}`} />
            </button>
            {appsOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close apps menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setAppsOpen(false)}
                />
                <div role="menu" className="tp-glass tp-menu absolute right-0 top-12 z-50 w-56 rounded-2xl p-2">
                  {APPS.map((a) => (
                    <Link
                      key={a.to}
                      role="menuitem"
                      to={`${basePath}/${a.to}`}
                      onClick={() => setAppsOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[color:var(--tp-text)] transition tp-hover"
                    >
                      <a.icon className="w-4 h-4 text-[color:var(--tp-muted)]" />
                      {a.label}
                    </Link>
                  ))}
                </div>
              </>
            )}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              className="tp-glass grid h-10 w-10 place-items-center rounded-full text-[color:var(--tp-text)]"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="tp-glass grid h-10 w-10 place-items-center rounded-full text-red-500"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Glass stage */}
        <main className="tp-glass tp-stage mt-4 rounded-[2rem] p-3 sm:p-6">
          <Routes>
            <Route index element={<Navigate to="profile" replace />} />
            <Route
              path="profile"
              element={<StudentProfile enrollmentNumber={enrollmentNumber} dark={dark} />}
            />
            <Route path="canteen" element={<CanteenLink />} />
            <Route path="library" element={<LibraryLink />} />
            <Route path="resume" element={<ResumeBuilderLink />} />
            <Route path="accounts" element={<Accounts enrollmentNumber={enrollmentNumber} />} />
            <Route path="aptitude" element={<QuizApp />} />
            <Route path="foram" element={<Foram />} />
          </Routes>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <div className="tp-fixed md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]">
        <nav className="tp-glass tp-menu flex items-center gap-1 rounded-full p-1.5" aria-label="Student sections">
          {tabs.map((t) => (
            <TabButton key={t.id} t={t} mobile />
          ))}
        </nav>
      </div>
    </div>
  );
};

export default StudentPanel;
