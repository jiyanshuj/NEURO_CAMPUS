import React, { useState } from "react";
import {
  GraduationCap,
  Award,
  Users,
  MapPin,
  Phone,
  Mail,
  Globe,
  BookOpen,
  Building,
  Trophy,
  Star,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Calendar,
  TrendingUp,
  CheckCircle,
  Sparkles,
} from "lucide-react";

const AboutUniversity = () => {
  const [activeSection, setActiveSection] = useState("overview");

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const stats = [
    { icon: GraduationCap, number: "1,780+", label: "Programs Offered" },
    { icon: Users, number: "15,000+", label: "Students" },
    { icon: Award, number: "Grade A", label: "NAAC Rating" },
    { icon: Trophy, number: "90%", label: "Placement Rate" },
  ];

  const highlights = [
    "UGC Recognized University",
    "AICTE, COA, PCI Approved",
    "NBA Accredited Programs",
    "Research Centers of Excellence",
  ];

  const sections = [
    { id: "overview", title: "Overview & History", icon: BookOpen },
    { id: "programs", title: "Institutes & Programs", icon: GraduationCap },
    { id: "admissions", title: "Admissions & Fees", icon: Users },
    { id: "research", title: "Research & Innovation", icon: Sparkles },
    { id: "infrastructure", title: "Infrastructure", icon: Building },
    { id: "placements", title: "Placements", icon: TrendingUp },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[color:var(--tp-edge)] min-h-[260px] sm:min-h-[340px] flex items-end">
        <img
          src="https://www.svvv.edu.in/images/slider/slider-4.jpg"
          alt="SVVV Campus"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/30" />

        <div className="relative z-10 w-full p-5 sm:p-8 md:p-10 text-white">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/80">
            NeuroCampus · Guest Showcase
          </span>
          <h1 className="mt-3 text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            Shri Vaishnav Vidyapeeth Vishwavidyalaya
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/80 max-w-2xl">
            Excellence in Education Since 1995 · NAAC Grade A · UGC Recognized
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {highlights.map((text) => (
              <span
                key={text}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3 py-1 text-xs font-medium text-white"
              >
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{text}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="tp-glass tp-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between min-h-[108px]"
          >
            <div className="flex items-center justify-between text-[color:var(--tp-muted)]">
              <span className="text-xs font-semibold">{stat.label}</span>
              <stat.icon className="w-4 h-4" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--tp-text)]">
              {stat.number}
            </p>
          </div>
        ))}
      </section>

      {/* Accordions + Sidebar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3">
          {sections.map((section) => {
            const open = activeSection === section.id;
            const Icon = section.icon;
            return (
              <div key={section.id} className="tp-glass tp-card rounded-3xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={open}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 tp-hover transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="tp-chip grid h-10 w-10 place-items-center rounded-2xl text-[color:var(--tp-text)] shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-[color:var(--tp-text)] truncate">
                      {section.title}
                    </h2>
                  </div>
                  {open ? (
                    <ChevronDown className="w-5 h-5 text-[color:var(--tp-muted)] shrink-0" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[color:var(--tp-muted)] shrink-0" />
                  )}
                </button>

                {open && (
                  <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[color:var(--tp-edge)] space-y-4">
                    {section.id === "overview" && (
                      <div className="space-y-3">
                        <p className="text-sm text-[color:var(--tp-muted)] leading-relaxed">
                          SVVV is a <strong className="text-[color:var(--tp-text)]">private multidisciplinary university</strong> in Indore,
                          established in <strong className="text-[color:var(--tp-text)]">2015</strong>. It evolved from the Shri Vaishnav
                          Institute of Technology and Science (SVITS), founded in 1995, and is managed by the{" "}
                          <strong className="text-[color:var(--tp-text)]">Shri Vaishnav Trust</strong> (tracing back to 1884).
                        </p>
                        <div className="tp-chip rounded-2xl p-3.5 text-xs sm:text-sm text-[color:var(--tp-muted)]">
                          SVVV is <strong className="text-[color:var(--tp-text)]">UGC-recognized</strong> with approvals from{" "}
                          <strong className="text-[color:var(--tp-text)]">AICTE, COA, PCI</strong>, graded{" "}
                          <strong className="text-[color:var(--tp-text)]">&lsquo;A&rsquo; by NAAC</strong>, with{" "}
                          <strong className="text-[color:var(--tp-text)]">NBA-accredited</strong> programs.
                        </div>
                      </div>
                    )}

                    {section.id === "programs" && (
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {[
                          "Engineering (SVITS), Textile Tech, Forensic Science",
                          "Architecture, Planning, Design, Fine Arts",
                          "Management, Commerce, Law",
                          "Pharmacy, Home Science, Agriculture, Paramedical",
                          "Mass Communication, Education, Social Sciences",
                          "Research centers: Plasma, Gaming & Simulation, Sustainable Development",
                        ].map((program) => (
                          <div key={program} className="tp-chip flex items-start gap-2.5 p-3 rounded-2xl text-xs sm:text-sm text-[color:var(--tp-muted)]">
                            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                            <span>{program}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.id === "admissions" && (
                      <div className="space-y-3">
                        <div className="tp-chip rounded-2xl p-4 space-y-3">
                          <h3 className="text-sm sm:text-base font-bold text-[color:var(--tp-text)]">
                            Programs &amp; Entrance Exams
                          </h3>
                          <p className="text-xs sm:text-sm text-[color:var(--tp-muted)]">
                            SVVV offers <strong className="text-[color:var(--tp-text)]">1,780+ programs</strong> across UG, PG, diploma, and doctoral levels.
                          </p>
                          <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                            <div className="tp-inset rounded-xl p-3">
                              <h4 className="font-semibold text-[color:var(--tp-text)] mb-1">Programs</h4>
                              <p className="text-[color:var(--tp-muted)]">
                                B.Tech, M.Tech, B.Arch, BBA/MBA, M.Sc., BCA/MCA, M.Des, LL.M., Ph.D.
                              </p>
                            </div>
                            <div className="tp-inset rounded-xl p-3">
                              <h4 className="font-semibold text-[color:var(--tp-text)] mb-1">Entrance Exams</h4>
                              <p className="text-[color:var(--tp-muted)]">JEE, GATE, SVET, NATA, CAT / MAT / XAT</p>
                            </div>
                          </div>
                        </div>
                        <div className="tp-chip rounded-2xl p-3.5 text-xs sm:text-sm text-[color:var(--tp-muted)]">
                          <strong className="text-[color:var(--tp-text)]">Fee Structure:</strong> B.Tech: ₹85,000 – ₹1.6L | MBA: ₹1.1L (1st year)
                        </div>
                      </div>
                    )}

                    {section.id === "research" && (
                      <div className="space-y-3">
                        <p className="text-xs sm:text-sm text-[color:var(--tp-muted)]">
                          Research areas include <strong className="text-[color:var(--tp-text)]">plasma physics, polymer/green chemistry, forensic science</strong>, and sustainability, including the annual <strong className="text-[color:var(--tp-text)]">SHODH</strong> doctoral symposium.
                        </p>
                        <div className="grid sm:grid-cols-2 gap-2.5">
                          {[
                            "Centre of Excellence in Simulation & Gaming (COESAG)",
                            "Centers in Happiness Studies",
                            "Plasma Research Center",
                            "Sustainable Development Center",
                          ].map((center) => (
                            <div key={center} className="tp-chip flex items-center gap-2.5 p-3 rounded-2xl text-xs sm:text-sm text-[color:var(--tp-text)] font-medium">
                              <Sparkles className="w-4 h-4 text-[#338ced] shrink-0" />
                              <span>{center}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {section.id === "infrastructure" && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="tp-chip rounded-2xl p-4 space-y-2.5">
                          <h3 className="font-bold text-sm text-[color:var(--tp-text)]">Academic Facilities</h3>
                          {[
                            "Library: 48,000+ books, 11,000+ journals",
                            "Smart classrooms with modern tech",
                            "AC labs and seminar halls",
                            "Language and computer labs",
                          ].map((item) => (
                            <div key={item} className="flex items-start gap-2 text-xs text-[color:var(--tp-muted)]">
                              <Building className="w-4 h-4 text-[#338ced] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                        <div className="tp-chip rounded-2xl p-4 space-y-2.5">
                          <h3 className="font-bold text-sm text-[color:var(--tp-text)]">Campus Life</h3>
                          {[
                            "Modern hostels with amenities",
                            "Multi-cuisine cafeteria",
                            "Gymnasium and sports ground",
                            "Transportation facilities",
                          ].map((item) => (
                            <div key={item} className="flex items-start gap-2 text-xs text-[color:var(--tp-muted)]">
                              <Users className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {section.id === "placements" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="tp-chip rounded-2xl p-3 text-center">
                            <div className="text-lg sm:text-2xl font-bold text-[color:var(--tp-text)]">₹4–6L</div>
                            <div className="text-[11px] text-[color:var(--tp-muted)]">Average</div>
                          </div>
                          <div className="tp-chip rounded-2xl p-3 text-center">
                            <div className="text-lg sm:text-2xl font-bold text-emerald-500">₹47L</div>
                            <div className="text-[11px] text-[color:var(--tp-muted)]">Highest</div>
                          </div>
                          <div className="tp-chip rounded-2xl p-3 text-center">
                            <div className="text-lg sm:text-2xl font-bold text-[#338ced]">90%</div>
                            <div className="text-[11px] text-[color:var(--tp-muted)]">Placed</div>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-2">
                            Top Recruiters
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {["TCS", "Infosys", "Wipro", "Capgemini", "Cognizant", "Accenture", "Tech Mahindra"].map((company) => (
                              <span key={company} className="tp-chip px-3 py-1 rounded-full text-xs font-semibold text-[color:var(--tp-text)]">
                                {company}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="tp-glass tp-card rounded-3xl p-5">
            <h3 className="text-base font-bold text-[color:var(--tp-text)] mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              Quick Facts
            </h3>
            <div className="space-y-2.5 text-sm">
              {[
                { label: "Established", value: "2015" },
                { label: "University Type", value: "Private" },
                { label: "NAAC Grade", value: "A" },
                { label: "Students", value: "15,000+" },
                { label: "Faculty", value: "800+" },
              ].map((fact) => (
                <div key={fact.label} className="flex justify-between items-center py-1.5 border-b border-[color:var(--tp-edge)] last:border-b-0">
                  <span className="text-[color:var(--tp-muted)]">{fact.label}</span>
                  <span className="font-semibold text-[color:var(--tp-text)]">{fact.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="tp-glass tp-card rounded-3xl p-5">
            <h3 className="text-base font-bold text-[color:var(--tp-text)] mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#338ced]" />
              Rankings &amp; Recognition
            </h3>
            <div className="space-y-2">
              {[
                { rank: "Grade A", by: "NAAC" },
                { rank: "#46", by: "Outlook (Private Universities)" },
                { rank: "#90", by: "The Week" },
                { rank: "#166", by: "IIRF MBA Rankings" },
              ].map((r) => (
                <div key={r.by} className="tp-chip flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs">
                  <span className="font-bold text-[color:var(--tp-text)]">{r.rank}</span>
                  <span className="text-[color:var(--tp-muted)] text-right">{r.by}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="tp-glass tp-card rounded-3xl p-5">
            <h3 className="text-base font-bold text-[color:var(--tp-text)] mb-3">Student Life</h3>
            <div className="space-y-2.5">
              <div className="tp-chip p-3 rounded-xl">
                <h4 className="font-semibold text-xs text-[color:var(--tp-text)]">Annual Fest</h4>
                <p className="text-xs text-[color:var(--tp-muted)] mt-0.5">Spandan – Cultural Extravaganza</p>
              </div>
              <div className="tp-chip p-3 rounded-xl">
                <h4 className="font-semibold text-xs text-[color:var(--tp-text)]">Active Clubs</h4>
                <p className="text-xs text-[color:var(--tp-muted)] mt-0.5">Dance, Media, Music, Tech, Innovation, Gaming</p>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Contact + Map */}
      <section className="tp-glass tp-card rounded-3xl p-5 sm:p-6">
        <div className="grid lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[color:var(--tp-text)] flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#338ced]" />
              Get in Touch
            </h2>
            <div className="space-y-3 text-sm">
              <div className="tp-chip flex items-start gap-3 p-3 rounded-2xl">
                <MapPin className="w-4 h-4 text-[#338ced] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[color:var(--tp-text)]">Address</p>
                  <p className="text-xs text-[color:var(--tp-muted)]">Ujjain Road, Indore – 453111, Madhya Pradesh, India</p>
                </div>
              </div>
              <div className="tp-chip flex items-center gap-3 p-3 rounded-2xl">
                <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-semibold text-[color:var(--tp-text)]">Phone</p>
                  <p className="text-xs text-[color:var(--tp-muted)]">+91-731-4231000</p>
                </div>
              </div>
              <div className="tp-chip flex items-center gap-3 p-3 rounded-2xl">
                <Mail className="w-4 h-4 text-rose-400 shrink-0" />
                <div>
                  <p className="font-semibold text-[color:var(--tp-text)]">Email</p>
                  <p className="text-xs text-[color:var(--tp-muted)]">info@svvv.edu.in</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href="https://www.svvv.edu.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#338ced] hover:bg-[#4a9bf2] text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition"
              >
                <Globe className="w-4 h-4" />
                Official Website
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://admissions.svvv.edu.in"
                target="_blank"
                rel="noopener noreferrer"
                className="tp-chip tp-hover inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[color:var(--tp-text)] transition"
              >
                <GraduationCap className="w-4 h-4" />
                Admissions Portal
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[color:var(--tp-edge)] h-64 sm:h-80">
            <iframe
              title="SVVV Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.402062871964!2d75.79411457516377!3d22.59857613184657!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3962fd177b600ffb%3A0x3f2ae89972c55d7d!2sShri%20Vaishnav%20Vidyapeeth%20Vishwavidyalaya!5e0!3m2!1sen!2sin!4v1691056625792!5m2!1sen!2sin"
              className="block w-full h-full rounded-2xl border-0"
              style={{ width: "100%", height: "100%", border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-2 text-xs text-[color:var(--tp-muted)] flex items-center justify-center gap-2 flex-wrap">
        <Calendar className="w-3.5 h-3.5" />
        <span>
          Last Updated: {new Date().toLocaleDateString()} · Sources: Official SVVV Website, SHODH Portal, COESAG
        </span>
      </footer>
    </div>
  );
};

export default AboutUniversity;
