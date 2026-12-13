// src/components/AdminPanel.jsx
import React, { useState, useEffect } from "react";
import TeachersTable from "./TeachersTable";
import StudentsTable from "./StudentsTable";
import SubjectsTable from "./SubjectsTable";
import TeacherSubjectsTable from "./TeacherSubjectsTable";
import AccountsAndPaymentsPanel from "./AccountsAndPaymentsPanel";
import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  DollarSign,
  Menu,
  X,
  ShieldCheck,
  Sun,
  Moon,
  Eye,
  Lock,
  LogIn,
} from "lucide-react";
import { SignIn, UserButton, useAuth, useUser } from "@clerk/clerk-react";
import "../teacher/teacher-dark.css";

const TABS = [
  { key: "teachers", label: "Teachers", desc: "Faculty profiles & logins", icon: Users },
  { key: "students", label: "Students", desc: "Enrollment & records", icon: GraduationCap },
  { key: "subjects", label: "Subjects", desc: "Courses & semesters", icon: BookOpen },
  { key: "teacher_subjects", label: "Teacher Subjects", desc: "Class assignments", icon: ClipboardList },
  { key: "accounts", label: "Accounts", desc: "Fees & transactions", icon: DollarSign },
];

const AdminPanel = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("teachers");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [liquid, setLiquid] = useState(false);
  const [isGuest, setIsGuest] = useState(() => {
    try {
      return sessionStorage.getItem("nc_admin_guest") === "1";
    } catch {
      return false;
    }
  });
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("nc-admin-theme") !== "light";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (isSignedIn && isGuest) {
      setIsGuest(false);
      try {
        sessionStorage.removeItem("nc_admin_guest");
      } catch {
        /* ignore */
      }
    }
  }, [isSignedIn, isGuest]);

  const enterGuestMode = () => {
    try {
      sessionStorage.setItem("nc_admin_guest", "1");
    } catch {
      /* ignore */
    }
    setIsGuest(true);
  };

  const exitGuestMode = () => {
    try {
      sessionStorage.removeItem("nc_admin_guest");
    } catch {
      /* ignore */
    }
    setIsGuest(false);
  };

  const allowedAdminEmails = (import.meta.env.VITE_ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const requireAdminRole = import.meta.env.VITE_REQUIRE_ADMIN_ROLE === "true";
  const userEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase() || "";
  const isAuthorizedAdmin =
    !isSignedIn ||
    ((!requireAdminRole || user?.publicMetadata?.role === "admin") &&
      (allowedAdminEmails.length === 0 || allowedAdminEmails.includes(userEmail)));

  const showDashboard = Boolean((isSignedIn && isAuthorizedAdmin) || isGuest);
  const readOnly = !isSignedIn && isGuest;

  useEffect(() => {
    const ua = navigator.userAgentData;
    setLiquid(Boolean(ua && ua.brands.some((b) => /Chromium/.test(b.brand))));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nc-admin-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const currentTab = TABS.find((tab) => tab.key === activeTab) || TABS[0];

  const clerkAppearance = dark
    ? {
        variables: {
          colorPrimary: "#338ced",
          colorText: "#f1f5f3",
          colorTextOnPrimaryBackground: "#ffffff",
          colorBackground: "transparent",
          colorInputBackground: "rgba(255,255,255,0.08)",
          colorInputText: "#f1f5f3",
          colorTextSecondary: "rgba(241,245,243,0.66)",
          borderRadius: "16px",
        },
        elements: {
          rootBox: "w-full",
          cardBox: "w-full shadow-none",
          card: "w-full bg-transparent shadow-none p-0 border-0",
          header: "hidden",
          footer: { background: "transparent", backgroundImage: "none" },
          footerAction: "hidden",
        },
      }
    : {
        variables: {
          colorPrimary: "#0f172a",
          colorBackground: "transparent",
          borderRadius: "16px",
        },
        elements: {
          rootBox: "w-full",
          cardBox: "w-full shadow-none",
          card: "w-full bg-transparent shadow-none p-0 border-0",
          header: "hidden",
          footer: { background: "transparent", backgroundImage: "none" },
          footerAction: "hidden",
        },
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

      {dark ? (
        <div className="tp-bg" aria-hidden="true" />
      ) : (
        <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
        </div>
      )}

      {/* Loading Clerk state before showing sign-in */}
      {!isLoaded && !isGuest && (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
          <div className="tp-glass tp-card flex flex-col items-center space-y-4 rounded-3xl px-10 py-10 text-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[color:var(--tp-edge)] border-t-[#338ced]" />
            <p className="text-sm font-medium text-[color:var(--tp-muted)]">Checking admin session…</p>
          </div>
        </div>
      )}

      {/* Clerk Sign-In + Guest Mode Entry */}
      {(isLoaded || isGuest) && !showDashboard && (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
          <div className="tp-glass tp-card w-full max-w-md rounded-3xl p-6 sm:p-8">
            <div className="text-center mb-6">
              <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow-lg">
                <ShieldCheck className="w-7 h-7" />
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--tp-text)]">
                Admin Portal
              </h2>
              <p className="mt-1 text-sm text-[color:var(--tp-muted)]">
                Secure access to administrative dashboard
              </p>
            </div>
            <SignIn routing="hash" appearance={clerkAppearance} />
            <div className="mt-5 pt-4 border-t border-[color:var(--tp-edge)] space-y-2">
              <button
                type="button"
                onClick={enterGuestMode}
                className="tp-chip tp-hover flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-[color:var(--tp-text)] transition active:scale-95"
              >
                <Eye className="w-4 h-4" />
                <span>Continue as Guest (View-Only)</span>
              </button>
              <p className="text-center text-xs text-[color:var(--tp-muted)]">
                Browse records &amp; tables without editing or resetting DB passwords.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Unauthorized Clerk User */}
      {isLoaded && isSignedIn && !isAuthorizedAdmin && !isGuest && (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
          <div className="tp-glass tp-card w-full max-w-md rounded-3xl p-6 sm:p-8 text-center space-y-4">
            <h2 className="text-xl font-bold text-[color:var(--tp-text)]">Admin Privileges Required</h2>
            <p className="text-sm text-[color:var(--tp-muted)]">
              This Clerk account is not authorized for write access on the Admin console.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={enterGuestMode}
                className="tp-chip tp-hover rounded-full px-4 py-2 text-xs font-semibold text-[color:var(--tp-text)]"
              >
                Continue as Guest (View-Only)
              </button>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      )}

      {/* Main Dashboard (left sidebar, no top navbar on desktop) */}
      {showDashboard && (
        <>
        {/* Mobile Drawer Trigger Bar (hidden on lg+ where left sidebar is always visible) */}
        <div className="tp-fixed lg:hidden fixed top-3 inset-x-3 z-30">
          <div className="tp-glass tp-menu flex items-center justify-between gap-2 rounded-full px-3 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                className="tp-chip grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)] shrink-0"
                aria-label="Toggle admin sidebar"
                aria-expanded={mobileNavOpen}
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <span className="font-bold text-sm text-[color:var(--tp-text)] truncate">
                {currentTab.label}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                className="tp-glass grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              {readOnly ? (
                <button
                  type="button"
                  onClick={exitGuestMode}
                  className="tp-chip flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[color:var(--tp-text)]"
                  title="Sign in as Admin"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Admin Login</span>
                </button>
              ) : (
                <UserButton afterSignOutUrl="/" />
              )}
            </div>
          </div>
        </div>

        {/* Mobile Backdrop */}
        {mobileNavOpen && (
          <div
            className="tp-fixed lg:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        {/* Left Glass Sidebar */}
        <aside
          className={`tp-fixed tp-glass tp-menu fixed inset-y-3 left-3 z-40 w-72 rounded-[2rem] flex flex-col justify-between overflow-y-auto p-4 transition-transform duration-300 lg:inset-y-4 lg:left-4 lg:translate-x-0 ${
            mobileNavOpen ? "translate-x-0" : "-translate-x-[calc(100%+1.5rem)] lg:translate-x-0"
          }`}
          aria-label="Admin sidebar"
        >
          <div>
            {/* Brand + Controls */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[color:var(--tp-edge)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold tracking-tight text-[color:var(--tp-text)] truncate">Admin Panel</p>
                  <p className="text-[11px] text-[color:var(--tp-muted)] truncate">Management Console</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDark((d) => !d)}
                  aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                  className="tp-chip grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
                >
                  {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                {readOnly ? (
                  <button
                    type="button"
                    onClick={exitGuestMode}
                    aria-label="Sign in as Admin"
                    title="Exit Guest & Sign in"
                    className="tp-chip grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
                  >
                    <LogIn className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="tp-chip rounded-full p-0.5 flex items-center">
                    <UserButton afterSignOutUrl="/" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="lg:hidden tp-chip grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
                  aria-label="Close admin sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sidebar Tabs */}
            <nav className="mt-4 tp-inset rounded-3xl p-2 space-y-1.5" aria-label="Admin sections">
              {TABS.map(({ key, label, desc, icon }) => {
                const active = activeTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setActiveTab(key);
                      setMobileNavOpen(false);
                    }}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 w-full px-3.5 py-3 text-left rounded-2xl transition ${
                      active
                        ? "tp-pill text-[color:var(--tp-text)]"
                        : "text-[color:var(--tp-muted)] hover:text-[color:var(--tp-text)] tp-hover"
                    }`}
                  >
                    <span className="tp-chip grid h-9 w-9 place-items-center rounded-xl shrink-0 text-[color:var(--tp-text)]">
                      {React.createElement(icon, { className: "w-4 h-4" })}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{label}</span>
                      <span className="block truncate text-[11px] opacity-70">{desc}</span>
                    </span>
                    {active && <span className="h-2 w-2 rounded-full bg-[#338ced] shrink-0" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* System Status Footer Card */}
          <div className="mt-4 tp-glass tp-card rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-semibold text-[color:var(--tp-text)]">System Status</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Online
              </span>
            </div>
            <p className="text-xs text-[color:var(--tp-muted)]">All campus services operational</p>
          </div>
        </aside>

        {/* Main Content Stage */}
        <div className="relative z-10 min-w-0 px-3 sm:px-6 pt-20 pb-8 lg:pt-4 lg:pb-8 lg:pl-[19.5rem] lg:pr-6">
          <main className="tp-glass tp-stage rounded-[2rem] p-3 sm:p-6 max-w-7xl mx-auto">
            {/* Hero Header Card */}
            <section className="tp-glass tp-card rounded-3xl p-5 sm:p-6 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)]">
                  NeuroCampus · Admin Console
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--tp-text)]">
                  {currentTab.label} Management
                </h1>
                <p className="mt-1 text-sm text-[color:var(--tp-muted)]">{currentTab.desc}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-medium">
                {readOnly ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-amber-500 font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    Guest Mode · View-Only
                  </span>
                ) : (
                  <span className="tp-chip rounded-full px-3 py-1 text-[color:var(--tp-text)]">Clerk Authenticated</span>
                )}
                <span className="tp-chip rounded-full px-3 py-1 text-[color:var(--tp-text)]">Academic Year 2024-25</span>
              </div>
            </section>

            {readOnly && (
              <div className="tp-chip mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm text-[color:var(--tp-muted)]">
                <span className="flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>
                    <strong className="text-[color:var(--tp-text)]">Guest access active:</strong> You can view all records and login details, while password-reset and database-edit buttons remain locked.
                  </span>
                </span>
                <button
                  type="button"
                  onClick={exitGuestMode}
                  className="tp-glass rounded-xl px-3 py-1.5 text-xs font-semibold text-[color:var(--tp-text)] hover:opacity-90"
                >
                  Admin Sign In
                </button>
              </div>
            )}

            {/* Active Table / Module Surface */}
            <div className="rounded-3xl overflow-hidden">
              {activeTab === "teachers" && <TeachersTable readOnly={readOnly} />}
              {activeTab === "students" && <StudentsTable readOnly={readOnly} />}
              {activeTab === "subjects" && <SubjectsTable readOnly={readOnly} />}
              {activeTab === "teacher_subjects" && <TeacherSubjectsTable readOnly={readOnly} />}
              {activeTab === "accounts" && <AccountsAndPaymentsPanel readOnly={readOnly} />}
            </div>
          </main>
        </div>
        </>
      )}
    </div>
  );
};

export default AdminPanel;
