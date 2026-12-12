// src/pages/guest/CanteenLink.jsx
import React from "react";
import { Utensils, ExternalLink, Clock, Coffee, ShoppingBag } from "lucide-react";

const CANTEEN_URL = "https://project-alpha-roan.vercel.app/";

const CanteenLink = () => {
  return (
    <div className="space-y-4">
      {/* Mobile direct launch card (avoids cramped iframe on mobile screens) */}
      <section className="md:hidden tp-glass tp-card rounded-3xl p-5 space-y-5">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shrink-0">
            <Utensils className="w-6 h-6" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[color:var(--tp-muted)]">
              Campus Dining
            </p>
            <h2 className="text-xl font-bold text-[color:var(--tp-text)]">Campus eCanteen</h2>
          </div>
        </div>

        <p className="text-sm text-[color:var(--tp-muted)] leading-relaxed">
          Open the live eCanteen portal directly in your mobile browser for full-screen menus, quick ordering, and order tracking.
        </p>

        <div className="grid grid-cols-1 gap-2.5">
          {[
            { icon: Coffee, title: "Live Menu & Specials", desc: "Browse fresh snacks, meals, and beverages" },
            { icon: Clock, title: "Fast Pickup Slots", desc: "Skip queues between lectures" },
            { icon: ShoppingBag, title: "Order Status", desc: "Track preparation updates in real time" },
          ].map((item) => (
            <div key={item.title} className="tp-chip flex items-center gap-3 rounded-2xl p-3">
              <span className="tp-inset grid h-9 w-9 place-items-center rounded-xl text-[color:var(--tp-text)] shrink-0">
                <item.icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-[color:var(--tp-text)]">{item.title}</h3>
                <p className="text-[11px] text-[color:var(--tp-muted)]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <a
          href={CANTEEN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#338ced] hover:bg-[#4a9bf2] text-white text-sm font-semibold shadow-lg transition active:scale-95"
        >
          <Utensils className="w-4 h-4" />
          <span>Open Campus eCanteen</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* Desktop embedded view */}
      <div className="hidden md:block tp-glass tp-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="tp-chip grid h-9 w-9 place-items-center rounded-xl text-[color:var(--tp-text)] shrink-0">
              <Utensils className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[color:var(--tp-text)] truncate">
                Campus eCanteen
              </h2>
              <p className="text-xs text-[color:var(--tp-muted)]">
                Browse menus and canteen availability
              </p>
            </div>
          </div>
          <a
            href={CANTEEN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="tp-chip tp-hover inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[color:var(--tp-text)] transition shrink-0 whitespace-nowrap"
          >
            <span>Open in New Tab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="tp-inset w-full h-[75vh] rounded-2xl border border-[color:var(--tp-edge)]">
          <iframe
            src={CANTEEN_URL}
            title="E-Canteen"
            className="block w-full h-full border-0 rounded-2xl bg-white"
            style={{ width: "100%", height: "100%" }}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          >
            Your browser does not support iframes.
          </iframe>
        </div>
      </div>
    </div>
  );
};

export default CanteenLink;
