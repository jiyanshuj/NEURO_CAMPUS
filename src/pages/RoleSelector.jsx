// src/pages/RoleSelector.jsx
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import campusBg from "../assets/campus-bg.png";
import RoleSignInDrawer from "../components/RoleSignInDrawer";

// Roles that sign in through the drawer; the rest open their route directly.
const DRAWER_ROLES = ["student", "teacher", "admin"];

const iconProps = { className: "ncn-i", viewBox: "0 0 24 24" };

// Routes match App.jsx exactly – do not change.
const ROLES = [
  {
    id: "student", label: "Student", cls: "a", y: -184, d: ".12s", path: "/student",
    icon: <svg {...iconProps}><path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zm-6.8 9.2V16c0 1.9 3 4 6.8 4s6.8-2.1 6.8-4v-3.8L12 16l-6.8-3.8z" /></svg>,
  },
  {
    id: "teacher", label: "Teacher", cls: "b", y: -92, d: ".06s", path: "/teacher",
    icon: <svg {...iconProps}><path d="M20 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h6l-2 4h2l2-4 2 4h2l-2-4h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 12H4V5h16v10zM6 8h8v2H6zm0 3h5v2H6z" /></svg>,
  },
  {
    id: "admin", label: "Admin", cls: "c", y: 0, d: "0s", path: "/admin",
    icon: <svg {...iconProps}><path d="M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4zm0 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14c-2.4-.8-4.4-2.6-5.5-4.9 1.2-1.3 3.3-2.1 5.5-2.1s4.3.8 5.5 2.1c-1.1 2.3-3.1 4.1-5.5 4.9z" /></svg>,
  },
  {
    id: "accounts", label: "Accounts", cls: "d", y: 92, d: ".06s", path: "/account-login",
    icon: <svg {...iconProps}><path d="M21 7H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1zm-9 9a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM4 4h16v2H4z" /></svg>,
  },
  {
    id: "guest", label: "Guest", cls: "e", y: 184, d: ".12s", path: "/guest",
    icon: <svg {...iconProps}><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z" /></svg>,
  },
];

export default function RoleSelector() {
  const navigate = useNavigate();
  const location = useLocation();
  const [split, setSplit] = useState(false);
  const [picked, setPicked] = useState(null);
  const [loading, setLoading] = useState(false);
  const [drawerRole, setDrawerRole] = useState(() => {
    const requested = location.state?.openRole;
    return DRAWER_ROLES.includes(requested) ? requested : null;
  });
  const timers = useRef([]);

  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clearAll, []);

  const toggle = (on) => { clearAll(); setPicked(null); setLoading(false); setSplit(on); };

  const pick = (i) => {
    if (picked !== null) return;
    setPicked(i);
    const role = ROLES[i];
    if (DRAWER_ROLES.includes(role.id)) {
      // short merge, then open the sign-in sheet
      timers.current.push(setTimeout(() => setDrawerRole(role.id), 1100));
      return;
    }
    timers.current.push(setTimeout(() => setLoading(true), 1900));
    timers.current.push(setTimeout(() => navigate(role.path), 2700));
  };

  const stageClass = ["ncn-stage", split && "split", picked !== null && "picked", loading && "loading"]
    .filter(Boolean).join(" ");
  const stageStyle = picked !== null ? { "--py": `${ROLES[picked].y}px` } : undefined;

  return (
    <div className="ncn" style={{ "--bg-img": `url(${campusBg})` }}>
      <style>{CSS}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id="ncn-goo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>
        </defs>
      </svg>

      <main className={split ? "splitted" : undefined}>
        <header className="brand">
          <h1>NeuroCampus</h1>
          <p>One cloud network for SVVV — classes, fees, library and canteen.</p>
        </header>

        <div className={stageClass} style={stageStyle}>
          <div className="goo">
            {ROLES.map((r, i) => (
              <div key={r.id} className={`blob ${r.cls}${picked === i ? " is-picked" : ""}`}
                   style={{ "--y": `${r.y}px`, "--d": r.d }} />
            ))}
            <div className="drip" />
          </div>
          <div className="spin" aria-hidden="true" />

          <button className="main" type="button" onClick={() => toggle(true)}>
            <svg {...iconProps}><path d="M12 2a7 7 0 0 0-7 7c0 2.4 1.2 4.5 3 5.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3c1.8-1.3 3-3.4 3-5.7a7 7 0 0 0-7-7zM9 20h6v2H9z" /></svg>
            Enter the Campus
          </button>

          {ROLES.map((r, i) => (
            <button key={r.id} className={`opt ${r.cls}`} type="button"
                    style={{ "--y": `${r.y}px`, "--d": r.d }}
                    aria-pressed={picked === i} onClick={() => pick(i)}>
              {r.icon}{r.label}
            </button>
          ))}
        </div>

        <div className="status" aria-live="polite">
          {picked !== null ? <>Opening <b>{ROLES[picked].label}</b>…</>
            : split ? "Who’s connecting today?"
            : "Tap to connect to the network"}
        </div>
        <button className="reset" type="button" onClick={() => toggle(false)}>Go back</button>
      </main>

      <RoleSignInDrawer
        role={drawerRole}
        open={drawerRole !== null}
        onOpenChange={(open) => {
          if (!open) { setDrawerRole(null); setPicked(null); } // closing returns to the role list
        }}
      />
    </div>
  );
}

const CSS = `
.ncn{--bg:#000;--ink:#fff;--muted:#b5b5b5;--a:#f2f2f2;--b:#bdbdbd;--hi:#fff;--on:#000;--on2:rgba(0,0,0,.25);--ease:cubic-bezier(.34,1.25,.64,1);
 box-sizing:border-box;position:fixed;inset:0;height:100dvh;overflow:hidden;display:grid;place-items:center;padding:16px;
 background:linear-gradient(rgba(0,0,0,.82),rgba(0,0,0,.92)),var(--bg-img) center/cover no-repeat,var(--bg);color:var(--ink);font-family:"Sora","Segoe UI",system-ui,sans-serif}
.ncn *{box-sizing:border-box}
.ncn main{text-align:center;width:100%;display:flex;flex-direction:column;align-items:center}
.ncn .brand h1{margin:0;font-size:clamp(28px,6vw,44px);font-weight:800;letter-spacing:-.03em}
.ncn .brand p{margin:6px 0 4px;color:var(--muted);font-size:15px;max-width:34ch}
.ncn-stage{position:relative;flex:none;width:min(300px,100%);height:440px;transform-origin:center top}
.ncn .goo{position:absolute;inset:0;filter:url(#ncn-goo) drop-shadow(0 10px 24px rgba(255,255,255,.12))}
.ncn .blob{position:absolute;top:50%;left:50%;width:240px;height:60px;margin:-30px 0 0 -120px;border-radius:30px;
 background:linear-gradient(160deg,var(--hi) -40%,var(--a) 30%,var(--b) 110%);
 box-shadow:inset 0 7px 10px rgba(255,255,255,.6),inset 0 -9px 14px rgba(0,0,0,.18);
 transition:transform 1.1s cubic-bezier(.65,0,.35,1),width .9s ease,margin-left .9s ease;transition-delay:calc(.12s - var(--d))}
.ncn-stage.split .blob{transform:translateY(var(--y));transition:transform .9s var(--ease),width .6s ease,margin-left .6s ease;transition-delay:var(--d)}
.ncn .drip{position:absolute;top:50%;left:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:var(--a);transform:scale(0)}
.ncn-stage.split .drip{animation:ncn-drip 1s ease-in-out}
@keyframes ncn-drip{0%{transform:scale(.2)}40%{transform:scale(1.7,1.2)}100%{transform:scale(0)}}
.ncn-stage button{font:inherit;cursor:pointer;border:0;color:var(--on);background:transparent;position:absolute;top:50%;left:50%;width:240px;height:60px;margin:-30px 0 0 -120px;border-radius:30px;font-weight:600;font-size:16px;display:flex;align-items:center;justify-content:center;gap:10px;-webkit-tap-highlight-color:transparent}
.ncn button:focus-visible{outline:3px solid var(--ink);outline-offset:4px}
.ncn-i{width:20px;height:20px;fill:currentColor;flex:none}
.ncn .main{transition:opacity .5s .6s,transform .15s}
.ncn .main:active{transform:scale(.95)}
.ncn-stage.split .main{opacity:0;pointer-events:none;transition:opacity .25s}
.ncn .opt{opacity:0;pointer-events:none;transition:transform 1.1s cubic-bezier(.65,0,.35,1),opacity .25s;transition-delay:calc(.12s - var(--d)),0s}
.ncn-stage.split .opt{opacity:1;pointer-events:auto;transform:translateY(var(--y));transition:transform .9s var(--ease),opacity .2s;transition-delay:var(--d),.4s}
.ncn .opt[aria-pressed="true"]{outline:none}
.ncn-stage.split.picked .blob:not(.is-picked){width:60px;margin-left:-30px;transform:translateY(var(--py));
 transition:width .45s,margin-left .45s;transition-delay:0s;animation:ncn-fall .95s cubic-bezier(.45,0,.25,1) calc(.3s + var(--d)) both}
@keyframes ncn-fall{0%{transform:translateY(var(--y))}18%{transform:translateY(var(--y)) scale(1.08,.9)}
 55%{transform:translateY(calc(var(--y) + (var(--py) - var(--y)) * .6)) scale(.82,1.28)}85%{transform:translateY(var(--py)) scale(.95,1.1)}100%{transform:translateY(var(--py))}}
.ncn-stage.split.picked .blob.is-picked{animation:ncn-absorb .7s ease-out 1s}
@keyframes ncn-absorb{30%{scale:1.05 1.25}60%{scale:.98 .94}}
.ncn-stage.split.picked .opt{pointer-events:none}
.ncn-stage.split.picked .opt:not([aria-pressed="true"]),.ncn-stage.loading .opt{opacity:0;transition:opacity .15s}
.ncn-stage.loading .blob{width:60px;margin-left:-30px}
.ncn .spin{position:absolute;left:50%;top:calc(50% + var(--py,0px));width:28px;height:28px;margin:-14px 0 0 -14px;border:3px solid var(--on2);border-top-color:var(--on);border-radius:50%;opacity:0;pointer-events:none}
.ncn-stage.loading .spin{opacity:1;transition:opacity .4s .25s;animation:ncn-spin .8s linear infinite}
@keyframes ncn-spin{to{transform:rotate(360deg)}}
.ncn .status{margin-top:8px;min-height:24px;color:var(--muted);font-size:15px}
.ncn .status b{color:var(--ink)}
.ncn .reset{font:inherit;cursor:pointer;border:0;background:none;margin-top:6px;color:var(--muted);text-decoration:underline;font-size:14px;opacity:0;pointer-events:none;transition:opacity .3s}
.ncn .splitted .reset{opacity:1;pointer-events:auto}
@media (max-height:680px){.ncn-stage{transform:scale(.75);margin-bottom:-110px}}
@media (max-height:520px){.ncn-stage{transform:scale(.55);margin-bottom:-198px}.ncn .brand p{display:none}}
@media (prefers-reduced-motion:reduce){.ncn *{transition-duration:.01s!important;animation-duration:.01s!important}.ncn-stage.loading .spin{animation-duration:1.6s!important}}
`;
