// src/pages/guest/EVisit.jsx
import React from "react";
import { Globe, ExternalLink, Compass, Building2, MonitorPlay, Smartphone, MapPin } from "lucide-react";

const SVVV_TOUR_URL = "https://svvv.clickeffect.in/";
const SVVV_SITE_URL = "https://www.svvv.edu.in/";
const MAP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.402062871964!2d75.79411457516377!3d22.59857613184657!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3962fd177b600ffb%3A0x3f2ae89972c55d7d!2sShri%20Vaishnav%20Vidyapeeth%20Vishwavidyalaya!5e0!3m2!1sen!2sin!4v1691056625792!5m2!1sen!2sin";

const FEATURES = [
  { icon: Compass, title: "360° Panoramas", desc: "Walk through campus buildings interactively" },
  { icon: Building2, title: "Labs & Auditoriums", desc: "Inspect engineering blocks, library & halls" },
  { icon: MonitorPlay, title: "Full-Screen Tour", desc: "Smooth desktop & tablet viewing experience" },
  { icon: Smartphone, title: "Mobile Ready", desc: "Touch-drag & orientation controls on phones" },
];

const EVisit = () => {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Hero Launch Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[color:var(--tp-edge)] min-h-[260px] sm:min-h-[320px] flex items-end">
        <img
          src="https://www.svvv.edu.in/images/slider/slider-4.jpg"
          alt="SVVV Virtual Campus Tour"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />

        <div className="relative z-10 w-full p-5 sm:p-8 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/85">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            Interactive 360° Campus Tour
          </span>
          <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
            SVVV Virtual Visit
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-white/80 max-w-2xl">
            Explore Shri Vaishnav Vidyapeeth Vishwavidyalaya in interactive 360°. The external tour restricts embedded framing, so it launches cleanly in a full-screen tab.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={SVVV_TOUR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#338ced] hover:bg-[#4a9bf2] text-white px-5 py-2.5 text-sm font-semibold shadow-lg transition active:scale-95"
            >
              <Compass className="w-4 h-4" />
              <span>Launch 360° Virtual Tour</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={SVVV_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-4 py-2.5 text-sm font-semibold transition active:scale-95"
            >
              <Globe className="w-4 h-4" />
              <span>Official Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Tour Highlights */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {FEATURES.map((item) => (
          <div key={item.title} className="tp-glass tp-card rounded-2xl sm:rounded-3xl p-4 space-y-2">
            <span className="tp-chip grid h-9 w-9 place-items-center rounded-xl text-[color:var(--tp-text)]">
              <item.icon className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-[color:var(--tp-text)]">{item.title}</h3>
            <p className="text-xs text-[color:var(--tp-muted)] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Embedded Campus Map Preview */}
      <section className="tp-glass tp-card rounded-2xl sm:rounded-3xl p-3 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="tp-chip grid h-9 w-9 place-items-center rounded-xl text-[color:var(--tp-text)]">
              <MapPin className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[color:var(--tp-text)]">
                Campus Location Map
              </h2>
              <p className="text-xs text-[color:var(--tp-muted)]">
                Ujjain Road, Indore – 453111, Madhya Pradesh
              </p>
            </div>
          </div>
          <a
            href={SVVV_TOUR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="tp-chip tp-hover inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[color:var(--tp-text)] transition"
          >
            <span>Open 360° Tour</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="tp-inset w-full h-64 sm:h-80 rounded-xl sm:rounded-2xl border border-[color:var(--tp-edge)]">
          <iframe
            title="SVVV Campus Location Map"
            src={MAP_EMBED_URL}
            className="block w-full h-full rounded-xl sm:rounded-2xl border-0"
            style={{ width: "100%", height: "100%", border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
};

export default EVisit;
