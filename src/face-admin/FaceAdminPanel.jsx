// src/face-admin/FaceAdminPanel.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Users, Camera, Sun, Moon, ArrowLeft, ShieldCheck } from "lucide-react";
import { SignIn, UserButton, useAuth, useUser } from "@clerk/clerk-react";
import "../teacher/teacher-dark.css";
import StudentFaceAdmin from "./StudentFaceAdmin";
import TeacherFaceAdmin from "./TeacherFaceAdmin";

const TABS = [
  { id: "student", label: "Student", icon: GraduationCap },
  { id: "teacher", label: "Teacher", icon: Users },
];

export default function FaceAdminPanel() {
  const navigate = useNavigate();
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("student");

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
  const [liquid, setLiquid] = useState(false);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("nc-faceadmin-theme") !== "light";
    } catch {
      return true;
    }
  });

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

  useEffect(() => {
    const ua = navigator.userAgentData;
    setLiquid(Boolean(ua && ua.brands.some((b) => /Chromium/.test(b.brand))));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nc-faceadmin-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const TabButton = ({ tab, mobile = false }) => {
    const active = activeTab === tab.id;
    const Icon = tab.icon;
    return (
      <button
        type="button"
        onClick={() => setActiveTab(tab.id)}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2 rounded-full font-semibold transition ${
          mobile ? "flex-col px-4 py-2 text-[11px]" : "px-4 py-2 text-sm"
        } ${
          active
            ? "tp-pill text-[color:var(--tp-text)]"
            : "text-[color:var(--tp-muted)] hover:text-[color:var(--tp-text)]"
        }`}
      >
        <Icon className={mobile ? "w-5 h-5" : "w-4 h-4"} />
        <span>{tab.label}</span>
      </button>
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

      {dark ? (
        <div className="tp-bg" aria-hidden="true" />
      ) : (
        <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
        </div>
      )}

      {!isLoaded ? (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
          <div className="tp-glass tp-card flex flex-col items-center space-y-4 rounded-3xl px-10 py-10 text-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[color:var(--tp-edge)] border-t-[#338ced]" />
            <p className="text-sm font-medium text-[color:var(--tp-muted)]">Checking authentication…</p>
          </div>
        </div>
      ) : !isSignedIn ? (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
          <div className="tp-glass tp-card w-full max-w-md rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="tp-chip tp-hover inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[color:var(--tp-text)]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Switch Role</span>
              </button>
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                className="tp-glass grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
            <div className="text-center mb-6">
              <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow-lg">
                <ShieldCheck className="w-7 h-7" />
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--tp-text)]">
                Face Admin Portal
              </h2>
              <p className="mt-1 text-sm text-[color:var(--tp-muted)]">
                Sign in with Clerk to manage biometric enrollment &amp; training
              </p>
            </div>
            <SignIn routing="hash" appearance={clerkAppearance} />
          </div>
        </div>
      ) : !isAuthorizedAdmin ? (
        <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
          <div className="tp-glass tp-card w-full max-w-md rounded-3xl p-6 sm:p-8 text-center space-y-4">
            <h2 className="text-xl font-bold text-[color:var(--tp-text)]">Admin Role Required</h2>
            <p className="text-sm text-[color:var(--tp-muted)]">
              Your account is signed in, but does not have admin privileges for biometric enrollment.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="tp-chip tp-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[color:var(--tp-text)]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Switch Role</span>
              </button>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-28 md:pb-10">
            {/* Floating glass top bar */}
            <header className="tp-glass sticky top-3 z-30 flex items-center gap-3 rounded-full px-3 py-2">
              <div className="flex items-center gap-2.5 pr-1">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow">
                  <Camera className="w-5 h-5" />
                </span>
                <span className="text-sm font-bold tracking-tight text-[color:var(--tp-text)]">
                  Face Enrollment Panel
                </span>
              </div>

              <nav className="hidden md:flex mx-auto items-center gap-1 rounded-full p-1 tp-inset" aria-label="Enrollment sections">
                {TABS.map((tab) => (
                  <TabButton key={tab.id} tab={tab} />
                ))}
              </nav>

              <div className="ml-auto flex items-center gap-2">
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
                  onClick={() => navigate("/")}
                  className="tp-chip tp-hover flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs sm:text-sm font-semibold text-[color:var(--tp-text)] transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Switch Role</span>
                </button>
                <UserButton afterSignOutUrl="/" />
              </div>
            </header>

            {/* Glass stage */}
            <main className="tp-glass tp-stage mt-4 rounded-3xl sm:rounded-[2rem] p-3 sm:p-6">
              {activeTab === "student" ? (
                <StudentFaceAdmin dark={dark} getToken={getToken} />
              ) : (
                <TeacherFaceAdmin dark={dark} getToken={getToken} />
              )}
            </main>
          </div>

          {/* Mobile bottom nav */}
          <div className="tp-fixed md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]">
            <nav className="tp-glass tp-menu flex items-center gap-1 rounded-full p-1.5" aria-label="Enrollment sections">
              {TABS.map((tab) => (
                <TabButton key={tab.id} tab={tab} mobile />
              ))}
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
