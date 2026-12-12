// src/pages/guest/GuestPanel.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, NavLink, Navigate, useNavigate, useLocation } from "react-router-dom";
import {
  Building2,
  Globe,
  Utensils,
  UserPlus,
  Sun,
  Moon,
  ArrowLeft,
  GraduationCap,
} from "lucide-react";
import "../../teacher/teacher-dark.css";
import AboutUniversity from "./AboutUniversity";
import EVisit from "./EVisit";
import CanteenLink from "./CanteenLink";
import GuestPage from "./GuestPage";

const TABS = [
  { to: "/guest/about-university", label: "About", fullLabel: "About University", icon: Building2 },
  { to: "/guest/e-visit", label: "E-Visit", fullLabel: "E-Visit", icon: Globe },
  { to: "/guest/e-canteen", label: "eCanteen", fullLabel: "eCanteen", icon: Utensils, externalHref: "https://project-alpha-roan.vercel.app/" },
  { to: "/guest/register", label: "Register", fullLabel: "Register", icon: UserPlus },
];

const GuestPanel = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [liquid, setLiquid] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("nc-guest-theme") !== "light";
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
      localStorage.setItem("nc-guest-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const NavItem = ({ tab, mobile = false }) => {
    const Icon = tab.icon;
    if (mobile && tab.externalHref) {
      return (
        <a
          href={tab.externalHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-2 rounded-full px-3 py-2 text-[11px] font-semibold text-[color:var(--tp-muted)] hover:text-[color:var(--tp-text)] transition"
        >
          <Icon className="w-5 h-5" />
          <span>{tab.label}</span>
        </a>
      );
    }
    return (
      <NavLink
        to={tab.to}
        className={({ isActive }) =>
          `flex items-center gap-2 rounded-full font-semibold transition ${
            mobile ? "flex-col px-3 py-2 text-[11px]" : "px-4 py-2 text-sm"
          } ${
            isActive
              ? "tp-pill text-[color:var(--tp-text)]"
              : "text-[color:var(--tp-muted)] hover:text-[color:var(--tp-text)]"
          }`
        }
      >
        <Icon className={mobile ? "w-5 h-5" : "w-4 h-4"} />
        <span>{mobile ? tab.label : tab.fullLabel}</span>
      </NavLink>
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

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-28 md:pb-10">
        {/* Floating glass top bar */}
        <header className="tp-glass sticky top-3 z-30 flex items-center gap-3 rounded-full px-3 py-2">
          <div className="flex items-center gap-2.5 pr-1">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="text-sm font-bold tracking-tight text-[color:var(--tp-text)]">
              Guest Portal
            </span>
          </div>

          <nav className="hidden md:flex mx-auto items-center gap-1 rounded-full p-1 tp-inset" aria-label="Guest sections">
            {TABS.map((tab) => (
              <NavItem key={tab.to} tab={tab} />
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
          </div>
        </header>

        {/* Glass stage (tp-iframe-stage disables backdrop-filter around embedded cross-origin iframes) */}
        <main className="tp-glass tp-stage tp-iframe-stage mt-3 sm:mt-4 rounded-3xl sm:rounded-[2rem] p-2.5 sm:p-6">
          <Routes>
            <Route path="/" element={<Navigate to="about-university" replace />} />
            <Route path="/about-university" element={<AboutUniversity />} />
            <Route path="/e-visit" element={<EVisit />} />
            <Route path="/e-canteen" element={<CanteenLink />} />
            <Route path="/register" element={<GuestPage dark={dark} />} />
            <Route path="*" element={<AboutUniversity />} />
          </Routes>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <div className="tp-fixed md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]">
        <nav className="tp-glass tp-menu flex items-center gap-1 rounded-full p-1.5" aria-label="Guest sections">
          {TABS.map((tab) => (
            <NavItem key={tab.to} tab={tab} mobile />
          ))}
        </nav>
      </div>
    </div>
  );
};

export default GuestPanel;
