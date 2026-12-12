// src/components/RoleSignInDrawer.jsx
// Bottom-sheet sign-in (UI from the "family sign-in drawer"), logic from StudentsLogin.jsx + teacher LoginPage.tsx.
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";
// eslint-disable-next-line no-unused-vars -- used via <motion.form> / <motion.div> JSX
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowLeft, PencilLine, Presentation, ShieldCheck, Eye, EyeOff, KeyRound } from "lucide-react";
import { SignIn, useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { teacherAuth } from "../teacher/lib/supabase";

const ALLOWED_DEMO_STUDENTS = ["22100BTAIMLM11253", "22100BTAIMLM11277"];

const ROLES = {
  student: {
    title: "Student sign in",
    hint: "Your notes, fees and attendance are waiting.",
    Icon: PencilLine,
    idLabel: "Enrollment number",
    demo: { id: "22100BTAIMLM11277", pw: "Yugyug@123" },
  },
  teacher: {
    title: "Teacher sign in",
    hint: "Your classes, attendance and grades in one place.",
    Icon: Presentation,
    idLabel: "Teacher ID",
    demo: { id: "T001", pw: "123@123" },
  },
  admin: {
    title: "Admin sign in",
    hint: "Manage students, staff and campus records.",
    Icon: ShieldCheck,
    clerk: true, // sign-in handled by Clerk, same as AdminLogin.jsx
  },
};

// Clerk's form restyled to match the black sheet + white buttons
const clerkAppearance = {
  variables: {
    colorPrimary: "#ffffff",
    colorText: "#ffffff",
    colorTextOnPrimaryBackground: "#000000",
    colorBackground: "transparent",
    colorInputBackground: "rgba(255,255,255,0.1)",
    colorInputText: "#ffffff",
    colorTextSecondary: "rgba(255,255,255,0.55)",
    borderRadius: "16px",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full bg-transparent shadow-none p-0 border-0",
    header: "hidden",
    formFieldInput: "h-12 border-0 ring-1 ring-transparent focus:ring-white/40",
    formButtonPrimary: "h-12 bg-white text-black text-base font-semibold normal-case shadow-none hover:bg-white/90",
    socialButtonsBlockButton: "h-12 border-white/15 bg-white/5 text-white hover:bg-white/10",
    dividerLine: "bg-white/15",
    footer: { background: "transparent", backgroundImage: "none", marginTop: 0, paddingTop: 8 },
    footerAction: "hidden", // no sign-up link for admins
    main: "gap-5",
    formFieldLabel: "text-white/80",
  },
};

const input =
  "h-12 w-full rounded-2xl bg-white/10 px-4 text-base text-white placeholder:text-white/40 outline-none ring-1 ring-transparent focus:ring-white/40 transition md:text-sm";
const primary =
  "inline-flex h-12 w-full items-center justify-center rounded-2xl bg-white text-base font-semibold text-black transition active:scale-95 disabled:opacity-50";
const round =
  "absolute top-5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-transform active:scale-75";
const spring = { type: "spring", bounce: 0, duration: 0.3 };

export default function RoleSignInDrawer({ role, open, onOpenChange }) {
  const navigate = useNavigate();
  const cfg = ROLES[role];
  const [step, setStep] = useState("form"); // form | reset | loading
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [liveDemo, setLiveDemo] = useState(null);
  const [authData, setAuthData] = useState(null);
  const { isSignedIn } = useAuth();

  // Admin already signed in with Clerk → clear guest flag and skip the sheet
  useEffect(() => {
    if (open && role === "admin" && isSignedIn) {
      sessionStorage.removeItem("nc_admin_guest");
      onOpenChange(false);
      navigate("/admin");
    }
  }, [open, role, isSignedIn, onOpenChange, navigate]);

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        if (role === "teacher" && step === "reset") teacherAuth.logout();
        setStep("form"); setId(""); setPw(""); setNewPw(""); setShowPw(false); setError(""); setAuthData(null); setLiveDemo(null);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open, role, step]);

  const fetchRandomDemoFromDb = async (targetRole) => {
    const fallback = ROLES[targetRole]?.demo;
    if (!fallback) return null;
    try {
      const lastKey = `nc_last_demo_${targetRole}`;
      let lastId = null;
      try { lastId = sessionStorage.getItem(lastKey); } catch { /* ignore */ }

      if (targetRole === "student") {
        const { data, error: fetchErr } = await supabase
          .from("student_auth")
          .select("enrollment_number, password")
          .in("enrollment_number", ALLOWED_DEMO_STUDENTS);
        if (!fetchErr && Array.isArray(data) && data.length > 0) {
          const filtered = data.length > 1 ? data.filter((r) => r.enrollment_number !== lastId) : data;
          const pool = filtered.length > 0 ? filtered : data;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          try { sessionStorage.setItem(lastKey, pick.enrollment_number); } catch { /* ignore */ }
          return { id: pick.enrollment_number, pw: pick.password };
        }
      } else if (targetRole === "teacher") {
        const { data, error: fetchErr } = await supabase
          .from("teacher_auth")
          .select("teacher_id, password");
        if (!fetchErr && Array.isArray(data) && data.length > 0) {
          const filtered = data.length > 1 ? data.filter((r) => r.teacher_id !== lastId) : data;
          const pool = filtered.length > 0 ? filtered : data;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          try { sessionStorage.setItem(lastKey, pick.teacher_id); } catch { /* ignore */ }
          return { id: pick.teacher_id, pw: pick.password };
        }
      }
    } catch {
      /* fallback below */
    }
    return fallback;
  };

  // Every drawer open / page refresh picks a fresh random DB credential
  useEffect(() => {
    if (!open || (role !== "student" && role !== "teacher")) return;
    let active = true;
    setDemoBusy(true);
    fetchRandomDemoFromDb(role).then((picked) => {
      if (!active) return;
      if (picked) setLiveDemo(picked);
      setDemoBusy(false);
    });
    return () => { active = false; };
  }, [open, role]);

  if (!cfg) return null;
  const { Icon } = cfg;

  const finish = (path) => {
    setStep("loading");
    setTimeout(() => navigate(path), 900);
  };

  // ---------- fill the randomly selected live DB demo credential ----------
  const handleDemoFill = async () => {
    if (!cfg?.demo || demoBusy) return;
    setError("");
    if (liveDemo?.id && liveDemo?.pw) {
      setId(liveDemo.id);
      setPw(liveDemo.pw);
      return;
    }
    setDemoBusy(true);
    const picked = await fetchRandomDemoFromDb(role);
    if (picked) {
      setLiveDemo(picked);
      setId(picked.id);
      setPw(picked.pw);
    } else {
      setId(cfg.demo.id);
      setPw(cfg.demo.pw);
    }
    setDemoBusy(false);
  };

  // ---------- login (same checks as the original pages) ----------
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!id.trim() || !pw.trim()) return setError(`Enter your ${cfg.idLabel.toLowerCase()} and password.`);
    setBusy(true);
    try {
      if (role === "student") {
        const { data, error } = await supabase
          .from("student_auth").select("*")
          .eq("enrollment_number", id.trim()).single();
        if (error || !data) return setError("Invalid enrollment number or password.");
        if (data.password !== pw.trim()) return setError("Incorrect password.");
        setAuthData(data);
        if (data.must_reset) return setStep("reset");
        const { password: _removed, ...safeStudent } = data;
        sessionStorage.setItem("student", JSON.stringify(safeStudent));
        finish(`/student/panel/${id.trim()}`);
      } else {
        const result = await teacherAuth.login(id.trim(), pw);
        if (!result.success) return setError(result.error || "Login failed. Check your credentials.");
        setAuthData(result.data);
        if (result.data.must_reset) return setStep("reset");
        finish("/teacher"); // TeachersLogin reads the saved session and opens the panel
      }
    } catch {
      setError("Connection error. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  };

  // ---------- forced password reset ----------
  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    const trimmedNew = newPw.trim();
    if (trimmedNew.length < 6) return setError("Password must be at least 6 characters.");
    if (trimmedNew === pw.trim()) return setError("New password must be different from the current one.");
    if (trimmedNew === "svvv@123") return setError("Please choose a new password other than the default password.");
    setBusy(true);
    try {
      if (role === "student") {
        const { error } = await supabase
          .from("student_auth")
          .update({ password: trimmedNew, must_reset: false })
          .eq("enrollment_number", authData.enrollment_number);
        if (error) return setError("Failed to reset password. Try again.");
        const { password: _removed, ...safeStudent } = authData;
        sessionStorage.setItem("student",
          JSON.stringify({ ...safeStudent, must_reset: false }));
        finish(`/student/panel/${authData.enrollment_number}`);
      } else {
        const r = await teacherAuth.changePassword(authData.teacher_id, pw, trimmedNew);
        if (!r.success) return setError(r.error || "Failed to change password.");
        finish("/teacher");
      }
    } catch {
      setError("Something went wrong during reset.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] max-w-md flex-col rounded-t-[28px] border border-white/10 bg-neutral-950 text-white outline-none">
          <div className="mx-auto mt-4 h-1.5 w-24 rounded-full bg-white/20" />
          <Drawer.Close className={`${round} right-6`} aria-label="Close">
            <X className="size-5 opacity-75" />
          </Drawer.Close>
          {step === "reset" && (
            <button type="button" onClick={() => { if (role === "teacher") teacherAuth.logout(); setStep("form"); }} className={`${round} left-6`} aria-label="Back">
              <ArrowLeft className="size-5" />
            </button>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Drawer.Title className="px-6 pt-6 text-center text-xl font-semibold tracking-tight">
            {step === "reset" ? "Set a new password" : step === "loading" ? "Signing in" : cfg.title}
          </Drawer.Title>
          <Drawer.Description className="px-6 pb-4 pt-1 text-center text-sm text-white/50">
            {step === "reset" ? "Required before your first visit." : cfg.hint}
          </Drawer.Description>

          <div className="px-6 pb-8">
            <AnimatePresence mode="popLayout" initial={false}>
              {step === "form" && cfg.clerk && (
                <motion.div key="clerk" className="flex flex-col items-center gap-4"
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }} transition={spring}>
                  <SignIn routing="virtual" forceRedirectUrl="/admin" signUpUrl={undefined}
                    appearance={clerkAppearance} />
                  <div className="w-full pt-2 border-t border-white/10 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.setItem("nc_admin_guest", "1");
                        onOpenChange(false);
                        navigate("/admin");
                      }}
                      className="h-11 w-full rounded-2xl border border-white/15 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-95"
                    >
                      Continue as Guest (View-Only)
                    </button>
                    <p className="text-center text-xs text-white/45">
                      Explore all admin tables without editing or resetting DB passwords.
                    </p>
                  </div>
                </motion.div>
              )}

              {step === "form" && !cfg.clerk && (
                <motion.form key="form" onSubmit={handleLogin} className="space-y-4"
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }} transition={spring}>
                  <div className="flex justify-center pb-1">
                    <motion.div className="rounded-2xl bg-white/10 p-3"
                      animate={{ rotate: [0, -8, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}>
                      <Icon className="size-9" />
                    </motion.div>
                  </div>
                  <label className="sr-only" htmlFor="rsd-id">{cfg.idLabel}</label>
                  <input id="rsd-id" className={input} placeholder={cfg.idLabel}
                    value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" />
                  <div className="relative">
                    <label className="sr-only" htmlFor="rsd-pw">Password</label>
                    <input id="rsd-pw" className={`${input} pr-12`} placeholder="Password"
                      type={showPw ? "text" : "password"} value={pw}
                      onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="absolute inset-y-0 right-4 text-white/50 hover:text-white"
                      aria-label={showPw ? "Hide password" : "Show password"}>
                      {showPw ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                    </button>
                  </div>
                  {error && <p className="text-center text-sm text-red-400">{error}</p>}
                  <button type="submit" disabled={busy} className={primary}>
                    {busy ? "Checking…" : "Sign in"}
                  </button>
                  <button type="button" onClick={handleDemoFill} disabled={demoBusy || busy}
                    className="w-full text-sm text-white/50 transition-colors hover:text-white disabled:opacity-50">
                    {demoBusy ? "Fetching demo login…" : `Use demo login (${liveDemo?.id || cfg.demo.id})`}
                  </button>
                </motion.form>
              )}

              {step === "reset" && (
                <motion.form key="reset" onSubmit={handleReset} className="space-y-4"
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }} transition={spring}>
                  <input className={input} type="password" placeholder="New password (min 6 characters)"
                    value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" />
                  {error && <p className="text-center text-sm text-red-400">{error}</p>}
                  <button type="submit" disabled={busy} className={primary}>
                    {busy ? "Saving…" : "Save and continue"}
                  </button>
                </motion.form>
              )}

              {step === "loading" && (
                <motion.div key="loading" className="flex justify-center py-8"
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
                  <div className="relative flex items-center justify-center overflow-hidden rounded-[22px] p-0.5">
                    <motion.div
                      className="absolute left-[-50%] top-[-50%] h-[200%] w-[200%] bg-[conic-gradient(from_0deg,transparent_0%,#fff_10%,#fff_25%,transparent_35%)]"
                      animate={{ rotate: 360 }} transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }} />
                    <div className="relative flex size-20 items-center justify-center rounded-[20px] bg-neutral-900">
                      <KeyRound className="size-8" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
