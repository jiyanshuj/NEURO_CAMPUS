// src/components1/StudentProfile.jsx
import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";
import { BookOpen, GraduationCap, Users, CreditCard, Utensils, FileText, Target, Globe, ChevronRight } from "lucide-react";

const StudentProfile = ({ enrollmentNumber, dark = true }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Notices data
  const [notices] = useState([
    {
      id: 1,
      title: "Mid-Term Examination Schedule",
      date: "2025-08-25",
      priority: "high",
      category: "Academic",
      content: "Mid-term examinations will commence from September 15th, 2025. Please check your respective department notice boards for detailed schedules.",
      icon: "📝"
    },
    {
      id: 2,
      title: "Library Hours Extended",
      date: "2025-08-24",
      priority: "medium",
      category: "Facility",
      content: "Library hours have been extended till 11 PM on weekdays to support exam preparation.",
      icon: "📚"
    },
    {
      id: 3,
      title: "Campus Fest Registration Open",
      date: "2025-08-23",
      priority: "low",
      category: "Event",
      content: "Annual campus fest 'TechFiesta 2025' registration is now open. Visit the student portal to register.",
      icon: "🎉"
    },
    {
      id: 4,
      title: "Fee Payment Deadline",
      date: "2025-08-22",
      priority: "high",
      category: "Financial",
      content: "Semester fee payment deadline is September 5th, 2025. Late fees will be applicable after the deadline.",
      icon: "💳"
    },
    {
      id: 5,
      title: "Sports Day Event",
      date: "2025-08-21",
      priority: "medium",
      category: "Sports",
      content: "Annual sports day will be held on October 20th, 2025. Register for your favorite sports events.",
      icon: "🏆"
    },
    {
      id: 6,
      title: "Workshop on AI & ML",
      date: "2025-08-20",
      priority: "low",
      category: "Workshop",
      content: "Free workshop on Artificial Intelligence and Machine Learning this Saturday. Limited seats available.",
      icon: "🤖"
    },
  ]);

  // India 2025-2026 holidays
  const [holidays] = useState([
    { date: "2025-01-01", name: "New Year's Day", type: "observance" },
    { date: "2025-01-06", name: "Guru Gobind Singh Jayanti", type: "festival" },
    { date: "2025-01-13", name: "Lohri", type: "regional" },
    { date: "2025-01-14", name: "Makar Sankranti", type: "festival" },
    { date: "2025-01-15", name: "Pongal", type: "regional" },
    { date: "2025-01-26", name: "Republic Day", type: "national" },
    { date: "2025-02-02", name: "Vasant Panchami", type: "festival" },
    { date: "2025-02-26", name: "Maha Shivratri", type: "festival" },
    { date: "2025-03-14", name: "Holi (Dhulandi)", type: "festival" },
    { date: "2025-03-31", name: "Eid al-Fitr (Ramzan Eid)*", type: "festival" },
    { date: "2025-04-06", name: "Ram Navami", type: "festival" },
    { date: "2025-04-10", name: "Mahavir Jayanti", type: "festival" },
    { date: "2025-04-14", name: "Tamil Puthandu / Bengali Nobo Borsho / Bohag Bihu", type: "regional" },
    { date: "2025-04-18", name: "Good Friday", type: "festival" },
    { date: "2025-05-12", name: "Buddha Purnima", type: "festival" },
    { date: "2025-06-07", name: "Eid al-Adha (Bakrid)*", type: "festival" },
    { date: "2025-08-09", name: "Raksha Bandhan", type: "festival" },
    { date: "2025-08-15", name: "Independence Day", type: "national" },
    { date: "2025-08-16", name: "Krishna Janmashtami", type: "festival" },
    { date: "2025-08-27", name: "Ganesh Chaturthi", type: "festival" },
    { date: "2025-09-05", name: "Milad un-Nabi", type: "festival" },
    { date: "2025-10-02", name: "Gandhi Jayanti / Dussehra", type: "national" },
    { date: "2025-10-21", name: "Diwali (Deepavali)", type: "festival" },
    { date: "2025-11-24", name: "Guru Nanak Jayanti", type: "festival" },
    { date: "2025-12-25", name: "Christmas", type: "festival" },
    { date: "2026-01-01", name: "New Year's Day", type: "observance" },
    { date: "2026-01-14", name: "Makar Sankranti / Pongal", type: "festival" },
    { date: "2026-01-23", name: "Vasant Panchami", type: "festival" },
    { date: "2026-01-26", name: "Republic Day", type: "national" },
    { date: "2026-02-15", name: "Maha Shivratri", type: "festival" },
    { date: "2026-03-04", name: "Holi", type: "festival" },
    { date: "2026-03-26", name: "Ram Navami", type: "festival" },
    { date: "2026-03-31", name: "Mahavir Jayanti", type: "festival" },
    { date: "2026-04-03", name: "Good Friday", type: "festival" },
    { date: "2026-04-14", name: "Baisakhi / Ambedkar Jayanti", type: "festival" },
    { date: "2026-05-01", name: "Buddha Purnima", type: "festival" },
    { date: "2026-08-15", name: "Independence Day", type: "national" },
    { date: "2026-08-28", name: "Raksha Bandhan", type: "festival" },
    { date: "2026-09-04", name: "Krishna Janmashtami", type: "festival" },
    { date: "2026-09-14", name: "Ganesh Chaturthi", type: "festival" },
    { date: "2026-10-02", name: "Gandhi Jayanti", type: "national" },
    { date: "2026-10-20", name: "Dussehra / Vijayadashami", type: "festival" },
    { date: "2026-11-08", name: "Diwali (Deepavali)", type: "festival" },
    { date: "2026-11-24", name: "Guru Nanak Jayanti", type: "festival" },
    { date: "2026-12-25", name: "Christmas", type: "festival" },
  ]);

  // Auto-slide notices every 5 seconds
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentNoticeIndex((prevIndex) =>
        prevIndex === notices.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(slideInterval);
  }, [notices.length]);

  // Fetch student details
  const fetchStudent = useCallback(async () => {
    setLoading(true);
    try {
      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .select("*")
        .eq("enrollment_number", enrollmentNumber)
        .single();

      if (studentError) throw studentError;
      setStudent(studentData);
    } catch (error) {
      console.error("Error loading profile:", error.message);
    }
    setLoading(false);
  }, [enrollmentNumber]);

  useEffect(() => {
    if (enrollmentNumber) fetchStudent();
  }, [enrollmentNumber, fetchStudent]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "border-l-red-500 bg-gradient-to-r from-red-50 to-red-100";
      case "medium": return "border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-yellow-100";
      case "low": return "border-l-green-500 bg-gradient-to-r from-green-50 to-green-100";
      default: return "border-l-blue-500 bg-gradient-to-r from-blue-50 to-blue-100";
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      Academic: "bg-blue-100 text-blue-800",
      Facility: "bg-green-100 text-green-800",
      Event: "bg-purple-100 text-purple-800",
      Financial: "bg-red-100 text-red-800",
      Sports: "bg-orange-100 text-orange-800",
      Workshop: "bg-indigo-100 text-indigo-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const isHoliday = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const holiday = holidays.find((h) => h.date === dateStr);
    if (holiday) return holiday;

    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    if (checkDate.getDay() === 0) return { date: dateStr, name: "Sunday", type: "weekend" };
    if (checkDate.getDay() === 6) return { date: dateStr, name: "Saturday", type: "weekend" };
    return null;
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === currentDate.getMonth() &&
      today.getFullYear() === currentDate.getFullYear()
    );
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-6">
        <div className="tp-glass tp-card flex flex-col items-center space-y-5 rounded-3xl px-8 sm:px-10 py-10 text-center">
          <div className="tp-chip relative flex size-16 items-center justify-center rounded-2xl">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[color:var(--tp-edge)] border-t-[#338ced]" />
          </div>
          <div>
            <p className="text-xl font-semibold tracking-tight text-[color:var(--tp-text)]">Loading Student Portal</p>
            <p className="mt-1 text-sm text-[color:var(--tp-muted)]">Fetching your profile and campus details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-6">
        <div className="tp-glass tp-card text-center max-w-md w-full rounded-3xl p-8">
          <div className="text-5xl mb-4">👤</div>
          <p className="text-2xl text-[color:var(--tp-text)] font-bold mb-2">No Profile Found</p>
          <p className="text-sm text-[color:var(--tp-muted)] mb-4">No student record matched enrollment:</p>
          <p className="tp-chip text-base font-mono px-3 py-1.5 rounded-xl text-[color:var(--tp-text)] break-all">
            {enrollmentNumber}
          </p>
        </div>
      </div>
    );
  }

  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || "Student")}&background=${dark ? "338ced" : "2563eb"}&color=ffffff&size=160&font-size=0.4`;
  const primaryBtn = dark ? "bg-[#338ced] text-white" : "bg-slate-900 text-white";

  const tiles = [
    { label: "Branch", value: student.branch || "—", icon: BookOpen },
    { label: "Semester", value: student.semester ? `Sem ${student.semester}` : "—", icon: GraduationCap },
    { label: "Section", value: student.section || "—", icon: Users },
    {
      label: "Fees",
      value: student.fees && student.fees > 0 ? `₹${Number(student.fees).toLocaleString("en-IN")}` : "Pending",
      icon: CreditCard
    },
  ];

  return (
    <div className="space-y-4">
      {/* Hero: profile + stat tiles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="tp-glass tp-card lg:col-span-7 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <img
            src={avatar}
            alt=""
            className="h-24 w-24 rounded-2xl border border-[color:var(--tp-edge)] object-cover shadow-lg shrink-0"
          />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)]">Welcome back</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--tp-text)] break-words">
              {student.name}
            </h2>
            <p className="mt-1 text-sm text-[color:var(--tp-muted)]">
              {student.branch
                ? `${student.branch} · Semester ${student.semester || "—"}`
                : "Your campus tools and fee records in one place."}
            </p>
            <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2 text-xs font-medium">
              {["Active Student", `ID ${student.enrollment_number}`, "Academic Year 2024-25"].map((tag) => (
                <span key={tag} className="tp-chip rounded-full px-3 py-1 text-[color:var(--tp-text)] break-all">
                  {tag}
                </span>
              ))}
            </div>
            {(student.email || student.section) && (
              <p className="mt-3 text-xs text-[color:var(--tp-muted)] break-words">
                {[student.email, student.section ? `Section ${student.section}` : ""].filter(Boolean).join(" · ")}
              </p>
            )}
            <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
              <Link
                to={`/student/panel/${enrollmentNumber}/accounts`}
                className={`inline-flex h-11 items-center rounded-2xl px-5 text-sm font-semibold transition active:scale-95 ${primaryBtn}`}
              >
                Fees &amp; accounts
              </Link>
              <Link
                to={`/student/panel/${enrollmentNumber}/library`}
                className="tp-chip inline-flex h-11 items-center rounded-2xl px-5 text-sm font-semibold text-[color:var(--tp-text)] transition active:scale-95"
              >
                E-Library
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {tiles.map((t) => (
            <div
              key={t.label}
              className="tp-glass tp-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between min-h-[104px]"
            >
              <div className="flex items-center justify-between text-[color:var(--tp-muted)]">
                <span className="text-xs font-semibold">{t.label}</span>
                <t.icon className="w-4 h-4" />
              </div>
              <p className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-[color:var(--tp-text)] break-words">
                {t.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Quick Access */}
        <div className="xl:col-span-7 flex flex-col gap-4">
          <div className="bg-white rounded-3xl shadow-lg p-4 sm:p-5 border border-gray-100">
            <div className="mb-4">
              <h3 className="text-lg font-bold tracking-tight text-gray-800">Quick Access</h3>
              <p className="text-sm text-gray-600">Access your academic tools and services</p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {[
                { to: "canteen", icon: Utensils, title: "E-Canteen", desc: "Order meals" },
                { to: "library", icon: BookOpen, title: "E-Library", desc: "Digital resources" },
                { to: "resume", icon: FileText, title: "Resume", desc: "Create resume" },
                { to: "accounts", icon: CreditCard, title: "Accounts", desc: "Fees and payments" },
                { to: "aptitude", icon: Target, title: "Aptitude", desc: "Career quiz" },
                { to: "foram", icon: Globe, title: "Forum", desc: "Community hub" },
              ].map((feature) => {
                const FeatureIcon = feature.icon;
                return (
                  <Link
                    key={feature.to}
                    to={`/student/panel/${enrollmentNumber}/${feature.to}`}
                    className="tp-chip tp-hover group flex items-center gap-2 sm:gap-3 rounded-2xl px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left transition active:scale-[0.99] min-w-0"
                  >
                    <span className="grid h-8 w-8 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-xl border border-[color:var(--tp-edge)] text-[color:var(--tp-text)]">
                      <FeatureIcon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs sm:text-sm font-semibold text-[color:var(--tp-text)]">{feature.title}</span>
                      <span className="block truncate text-[11px] sm:text-xs text-[color:var(--tp-muted)]">{feature.desc}</span>
                    </span>
                    <ChevronRight className="hidden sm:block h-4 w-4 shrink-0 text-[color:var(--tp-muted)] transition group-hover:text-[color:var(--tp-text)]" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Notice Board & Calendar */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          {/* Notice Board */}
          <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-3">
                  <div className="tp-chip w-10 h-10 rounded-xl flex items-center justify-center">
                    <span className="text-lg">📢</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Notice Board</h3>
                    <p className="text-blue-200 text-xs">{notices.length} active notices</p>
                  </div>
                </div>
                <div className="flex space-x-1.5">
                  {notices.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`Notice ${index + 1}`}
                      onClick={() => setCurrentNoticeIndex(index)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index === currentNoticeIndex
                          ? "w-5 bg-[#338ced]"
                          : "w-2 bg-gray-400/50 hover:bg-gray-400"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="min-h-[17rem] sm:h-64 overflow-hidden">
              <div
                className="flex transition-transform duration-700 ease-in-out h-full"
                style={{ transform: `translateX(-${currentNoticeIndex * 100}%)` }}
              >
                {notices.map((notice) => (
                  <div key={notice.id} className="w-full flex-shrink-0 h-full p-3 sm:p-4">
                    <div className={`${getPriorityColor(notice.priority)} border-l-4 p-3 sm:p-4 rounded-r-xl h-full flex flex-col justify-between`}>
                      <div className="flex items-start gap-3 mb-2">
                        <div className="tp-chip w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <span className="text-base sm:text-lg">{notice.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap justify-between items-start gap-2 mb-1.5">
                            <h4 className="font-bold text-gray-800 text-sm leading-tight break-words">
                              {notice.title}
                            </h4>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(notice.category)} flex-shrink-0`}>
                              {notice.category}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mb-2">
                            {formatDate(notice.date)}
                          </p>
                        </div>
                      </div>

                      <p className="text-gray-700 text-xs sm:text-sm leading-relaxed flex-1 mb-3 line-clamp-4">
                        {notice.content}
                      </p>

                      <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          notice.priority === "high"
                            ? "bg-red-100 text-red-800 border border-red-200"
                            : notice.priority === "medium"
                            ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                            : "bg-green-100 text-green-800 border border-green-200"
                        }`}>
                          {notice.priority.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 bg-gray-50 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentNoticeIndex(currentNoticeIndex > 0 ? currentNoticeIndex - 1 : notices.length - 1)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50 text-sm"
                >
                  <span>←</span>
                  <span className="hidden sm:inline">Previous</span>
                </button>
                <span className="text-xs text-gray-500">
                  {currentNoticeIndex + 1} of {notices.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentNoticeIndex(currentNoticeIndex < notices.length - 1 ? currentNoticeIndex + 1 : 0)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50 text-sm"
                >
                  <span className="hidden sm:inline">Next</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>

          {/* Academic Calendar */}
          <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className="tp-chip w-10 h-10 rounded-xl flex items-center justify-center">
                    <span className="text-lg">🗓️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Academic Calendar</h3>
                    <p className="text-blue-200 text-xs">Track important dates</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={goToPreviousMonth}
                    className="tp-chip w-8 h-8 rounded-lg transition-colors flex items-center justify-center text-[color:var(--tp-text)]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={goToNextMonth}
                    className="tp-chip w-8 h-8 rounded-lg transition-colors flex items-center justify-center text-[color:var(--tp-text)]"
                  >
                    →
                  </button>
                </div>
              </div>
              <div className="text-center">
                <h4 className="text-base font-bold text-white">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h4>
              </div>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-7 gap-1 mb-3">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-center text-xs font-bold text-gray-600 py-2 bg-gray-50 rounded-lg">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 mb-4">
                {Array.from({ length: getFirstDayOfMonth(currentDate) }, (_, index) => (
                  <div key={`empty-${index}`} className="h-8"></div>
                ))}

                {Array.from({ length: getDaysInMonth(currentDate) }, (_, index) => {
                  const day = index + 1;
                  const holiday = isHoliday(day);
                  const today = isToday(day);

                  return (
                    <div
                      key={day}
                      className={`h-8 flex items-center justify-center text-xs relative cursor-pointer rounded-lg transition-all duration-200 font-medium ${
                        today
                          ? "bg-blue-600 text-white font-bold shadow-lg scale-105"
                          : holiday
                          ? "bg-red-100 text-red-800 font-semibold hover:bg-red-200 border border-red-200"
                          : "hover:bg-gray-100 text-gray-700"
                      }`}
                      title={holiday ? holiday.name : ""}
                    >
                      {day}
                      {holiday && (
                        <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white"></div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="w-3 h-3 bg-blue-600 rounded"></div>
                  <span className="text-gray-700 font-medium">Today</span>
                </div>
                <div className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg border border-red-200">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span className="text-gray-700 font-medium">Holiday</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
