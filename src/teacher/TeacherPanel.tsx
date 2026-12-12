import React, { useState, useEffect } from 'react';
import './teacher-dark.css';
import QuickAccessPanel from './QuickAccessPanel';
import SubjectsList from './SubjectsList';
import NoticesCarousel from './NoticesCarousel';
import AcademicCalendar from './AcademicCalendar';
import AttendancePage from './AttendancePage';
import {
  testTeacherConnection,
  fetchTeacherDashboardData,
  fetchTeacherSubjects,
  computeTeacherStats,
} from './lib/supabase';
import type { Teacher, TeacherSubject, Notice, Holiday } from './types';
import { TrendingUp, FileText, Users, GraduationCap, ClipboardCheck, BookOpen, CreditCard, LayoutDashboard, LayoutGrid, Sun, Moon, LogOut, ChevronDown } from 'lucide-react';

const APPS = [
  { href: 'https://project-alpha-roan.vercel.app/', label: 'eCanteen', icon: Users },
  { href: 'https://eliberary.vercel.app/', label: 'eLibrary', icon: BookOpen },
];

// Experience is calculated from a joining date so it increments every year.
// Used when the teacher record has no `joining_date` column in Supabase.
const EXPERIENCE_START = '2023-12-12';
const FACULTY_JOINING_DATES: Record<string, string> = {
  T001: '2020-07-01',
  T002: '2016-07-15',
  T0003: '2022-08-01',
  T004: '2021-01-18',
  T005: '2017-07-10',
  T006: '2022-07-01',
  T007: '2023-01-15',
  TOO9: '2024-01-10',
};

interface TeacherPanelProps {
  teacherId?: string;
  onLogout?: () => void;
}

const TeacherPanel: React.FC<TeacherPanelProps> = ({ teacherId = "T001", onLogout }) => {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<TeacherSubject[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [attendanceSubjectId, setAttendanceSubjectId] = useState<string | undefined>(undefined);
  const [appsOpen, setAppsOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => {
    try { return localStorage.getItem('nc-teacher-theme') !== 'light'; } catch { return true; }
  });
  const [liquid, setLiquid] = useState(false);
  useEffect(() => {
    const ua = (navigator as any).userAgentData;
    setLiquid(!!(ua && ua.brands.some((b: { brand: string }) => /Chromium/.test(b.brand))));
  }, []);
  useEffect(() => {
    try { localStorage.setItem('nc-teacher-theme', dark ? 'dark' : 'light'); } catch { /* ignore */ }
  }, [dark]);
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'failed'>('checking');

  // Enhanced notices data
  const [notices] = useState<Notice[]>([
    {
      id: 1,
      title: "Faculty Development Program",
      content: "Join our upcoming faculty development program on modern teaching methodologies. Registration opens next week. This comprehensive program covers AI in education, interactive teaching methods, and student engagement strategies.",
      date: "2025-08-25",
      priority: "high",
      category: "Development",
      icon: "🎓",
      author: "Dean of Academic Affairs",
      readTime: "3 min read"
    },
    {
      id: 2,
      title: "Mid-Semester Exam Schedule",
      content: "The mid-semester examination schedule has been updated. Please check the revised timetable on the portal. All faculty members are requested to submit question papers by September 1st, 2025.",
      date: "2025-08-24",
      priority: "medium",
      category: "Academic",
      icon: "📋",
      author: "Controller of Examinations",
      readTime: "2 min read"
    },
    {
      id: 3,
      title: "Research Grant Applications",
      content: "Applications for research grants are now open. Deadline for submission is September 15th, 2025. Maximum funding available: ₹5,00,000 per project. Priority given to interdisciplinary research.",
      date: "2025-08-23",
      priority: "medium",
      category: "Research",
      icon: "💡",
      author: "Research & Development Cell",
      readTime: "4 min read"
    },
    {
      id: 4,
      title: "New Library Resources",
      content: "The library has acquired new digital resources including IEEE Xplore, ACM Digital Library, and Springer Nature journals. Access credentials will be shared via email.",
      date: "2025-08-22",
      priority: "low",
      category: "Resources",
      icon: "📚",
      author: "Chief Librarian",
      readTime: "2 min read"
    }
  ]);

  // Comprehensive holidays data for India
  const [holidays] = useState<Holiday[]>([
    // August 2025
    { date: "2025-08-15", name: "Independence Day", type: "national", description: "National Holiday" },
    { date: "2025-08-16", name: "Krishna Janmashtami", type: "festival", description: "Hindu Festival" },
    { date: "2025-08-27", name: "Ganesh Chaturthi", type: "festival", description: "Hindu Festival" },

    // September 2025
    { date: "2025-09-05", name: "Milad un-Nabi", type: "festival", description: "Islamic Festival" },
    { date: "2025-09-17", name: "Vishwakarma Puja", type: "festival", description: "Hindu Festival" },

    // October 2025
    { date: "2025-10-02", name: "Gandhi Jayanti", type: "national", description: "National Holiday" },
    { date: "2025-10-12", name: "Dussehra", type: "festival", description: "Hindu Festival" },
    { date: "2025-10-20", name: "Karva Chauth", type: "festival", description: "Hindu Festival" },
    { date: "2025-10-21", name: "Diwali", type: "festival", description: "Festival of Lights" },

    // November 2025
    { date: "2025-11-15", name: "Guru Nanak Jayanti", type: "festival", description: "Sikh Festival" },
    { date: "2025-11-24", name: "Guru Tegh Bahadur Martyrdom", type: "festival", description: "Sikh Festival" },

    // December 2025
    { date: "2025-12-25", name: "Christmas", type: "festival", description: "Christian Festival" },
  ]);

  // Verify live Supabase connection using endpoint helper
  useEffect(() => {
    const checkConnection = async () => {
      setConnectionStatus('checking');
      const isConnected = await testTeacherConnection();
      setConnectionStatus(isConnected ? 'connected' : 'failed');
      if (!isConnected) {
        setError("Failed to connect to database. Please check your configuration.");
      }
    };
    checkConnection();
  }, []);

  // Fetch teacher details and assigned subjects via shared endpoint helpers
  const fetchTeacher = async () => {
    setLoading(true);
    setError(null);

    try {
      const { teacher: teacherData, subjects: teacherSubjectsData } = await fetchTeacherDashboardData(teacherId);
      setTeacher(teacherData);
      setSubjects(teacherSubjectsData);
    } catch (error) {
      console.error("Error loading teacher profile:", error);
      setError((error as Error).message);
    }

    setLoading(false);
  };

  // Refresh only assigned subjects inside dashboard without unmounting dashboard
  const refreshSubjects = async () => {
    setSubjectsLoading(true);
    try {
      const teacherSubjectsData = await fetchTeacherSubjects(teacherId);
      setSubjects(teacherSubjectsData || []);
    } catch (tsError) {
      console.error("Teacher subjects fetch error:", tsError);
    } finally {
      setSubjectsLoading(false);
    }
  };

  useEffect(() => {
    if (teacherId && connectionStatus === 'connected') {
      fetchTeacher();
    } else if (!teacherId) {
      setError("No teacher ID provided");
      setLoading(false);
    }
  }, [teacherId, connectionStatus]);

  // Dashboard navigation (subjects live directly on the dashboard now)
  const handleNavigation = (path: string) => {
    const [target, param] = path.split('/'); // 'attendance/CS101' -> ['attendance', 'CS101']
    if (target === 'subjects') {
      setCurrentPage('dashboard');
      requestAnimationFrame(() => {
        document.getElementById('teaching-subjects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }
    if (target === 'attendance') {
      setAttendanceSubjectId(param || undefined);
    }
    setCurrentPage(target);
  };

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
      case 'failed': return 'bg-red-500/15 text-red-500 border-red-500/30';
      default: return 'tp-chip text-[color:var(--tp-muted)]';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected';
      case 'failed': return 'Connection Failed';
      default: return 'Connecting...';
    }
  };

  const primaryBtn = dark ? 'bg-[#338ced] text-white' : 'bg-slate-900 text-white';

  const StateShell = ({ children }: { children: React.ReactNode }) => (
    <div className={`tp-root min-h-screen flex items-center justify-center p-6 ${dark ? 'nc-dark' : 'tp-light'}${liquid ? ' tp-liquid' : ''}`}>
      {dark ? (
        <div className="tp-bg" aria-hidden="true" />
      ) : (
        <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
        </div>
      )}
      <div className="relative z-10 w-full flex justify-center">{children}</div>
    </div>
  );

  // Loading state
  if (loading) return (
    <StateShell>
      <div className="tp-glass tp-card flex flex-col items-center space-y-5 rounded-3xl px-8 sm:px-10 py-10 text-center">
        <div className="tp-chip relative flex size-16 items-center justify-center rounded-2xl">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[color:var(--tp-edge)] border-t-[#338ced]" />
        </div>
        <div>
          <p className="text-xl font-semibold tracking-tight text-[color:var(--tp-text)]">Loading Teacher Portal</p>
          <p className="mt-1 text-sm text-[color:var(--tp-muted)]">Fetching your profile and classes...</p>
        </div>
        <div className={`px-3.5 py-1 rounded-full text-xs font-medium border ${getConnectionStatusColor()}`}>
          {getConnectionStatusText()}
        </div>
      </div>
    </StateShell>
  );

  // Error state
  if (error) return (
    <StateShell>
      <div className="tp-glass tp-card text-center max-w-md w-full mx-auto p-8 rounded-3xl">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-[color:var(--tp-text)] mb-2">Connection Error</h2>
        <p className="text-[color:var(--tp-muted)] text-sm mb-4">{error}</p>
        <div className={`inline-block px-3.5 py-1 rounded-full text-xs font-medium border mb-6 ${getConnectionStatusColor()}`}>
          {getConnectionStatusText()}
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => window.location.reload()}
            className={`h-11 rounded-2xl px-5 text-sm font-semibold transition active:scale-95 ${primaryBtn}`}
          >
            Reload Page
          </button>
          <button
            onClick={fetchTeacher}
            className="tp-chip h-11 rounded-2xl px-5 text-sm font-semibold text-[color:var(--tp-text)] transition active:scale-95"
          >
            Retry
          </button>
        </div>
      </div>
    </StateShell>
  );

  // No teacher found
  if (!teacher) return (
    <StateShell>
      <div className="tp-glass tp-card text-center max-w-md w-full rounded-3xl p-8">
        <div className="text-5xl mb-4">👤</div>
        <h2 className="text-2xl font-bold text-[color:var(--tp-text)] mb-2">Teacher Not Found</h2>
        <p className="text-[color:var(--tp-muted)] text-sm mb-3">No profile found for Teacher ID:</p>
        <p className="tp-chip text-base font-mono px-3 py-1.5 rounded-xl text-[color:var(--tp-text)] mb-6 break-all">{teacherId}</p>
        <button
          onClick={fetchTeacher}
          className={`h-11 rounded-2xl px-6 text-sm font-semibold transition active:scale-95 ${primaryBtn}`}
        >
          Try Again
        </button>
      </div>
    </StateShell>
  );

  // Render different pages based on current route
  if (currentPage === 'attendance') {
    return (
      <AttendancePage
        teacherId={teacherId}
        subjects={subjects}
        initialSubjectId={attendanceSubjectId}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        onBack={handleBackToDashboard}
      />
    );
  }

  // Default dashboard view (glass layout, dark + light)
  const { subjectsCount, sectionsCount, semestersCount, experienceYears } = computeTeacherStats(
    subjects,
    (teacher as Teacher & { joining_date?: string }).joining_date,
    FACULTY_JOINING_DATES[teacher.teacher_id] || EXPERIENCE_START
  );
  const tiles = [
    { label: 'Subjects', value: subjectsCount, icon: BookOpen },
    { label: 'Sections', value: sectionsCount, icon: Users },
    { label: 'Semesters', value: semestersCount, icon: ClipboardCheck },
    { label: 'Experience', value: `${experienceYears} ${experienceYears === 1 ? 'yr' : 'yrs'}`, icon: GraduationCap },
  ];
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'autoslidex', label: 'AutoSlideX', icon: TrendingUp, href: 'https://auto-slide-x.vercel.app/' },
    { id: 'papervista', label: 'PaperVista', icon: FileText, href: 'https://paper-vista-five.vercel.app/' },
    { id: 'kardivo', label: 'Kardivo', icon: CreditCard, href: 'https://kardivo-zeta.vercel.app/' },
  ];
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.teacher_name || 'Teacher')}&background=${dark ? '338ced' : '2563eb'}&color=ffffff&size=160&font-size=0.4`;

  const TabButton = ({ t, mobile }: { t: { id: string; label: string; icon: React.ElementType; href?: string }; mobile?: boolean }) => {
    const active = t.id === 'dashboard';
    const cls = `flex items-center gap-2 rounded-full font-semibold transition ${mobile ? 'flex-col px-3 py-2 text-[11px]' : 'px-4 py-2 text-sm'} ${active ? 'tp-pill text-[color:var(--tp-text)]' : 'text-[color:var(--tp-muted)] hover:text-[color:var(--tp-text)]'}`;
    const inner = (<><t.icon className={mobile ? 'w-5 h-5' : 'w-4 h-4'} />{t.label}</>);
    return t.href ? (
      <a href={t.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
    ) : (
      <button type="button" aria-current={active ? 'page' : undefined} className={cls}>{inner}</button>
    );
  };

  return (
    <div className={`tp-root min-h-screen ${dark ? 'nc-dark' : 'tp-light'}${liquid ? ' tp-liquid' : ''}`}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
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
          <div className="flex items-center gap-2.5 pr-1">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-white shadow">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="hidden sm:block text-sm font-bold tracking-tight text-[color:var(--tp-text)]">Teacher Panel</span>
          </div>

          <nav className="hidden md:flex mx-auto items-center gap-1 rounded-full p-1 tp-inset" aria-label="Teacher tools">
            {tabs.map((t) => <TabButton key={t.id} t={t} />)}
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
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${appsOpen ? 'rotate-180' : ''}`} />
            </button>
            {appsOpen && (
              <>
                <button type="button" aria-label="Close apps menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setAppsOpen(false)} />
                <div role="menu" className="tp-glass tp-menu absolute right-0 top-12 z-50 w-60 rounded-2xl p-2">
                  {APPS.map((a) => (
                    <a
                      key={a.href}
                      role="menuitem"
                      href={a.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setAppsOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[color:var(--tp-text)] transition tp-hover"
                    >
                      <a.icon className="w-4 h-4 text-[color:var(--tp-muted)]" />
                      {a.label}
                    </a>
                  ))}
                </div>
              </>
            )}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="tp-glass grid h-10 w-10 place-items-center rounded-full text-[color:var(--tp-text)]"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Logout"
                className="tp-glass grid h-10 w-10 place-items-center rounded-full text-red-500"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* Glass stage */}
        <main className="tp-glass tp-stage mt-4 rounded-[2rem] p-3 sm:p-6">
          {/* Hero: profile + stat tiles */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
            <div className="tp-glass tp-card lg:col-span-7 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <img src={avatar} alt="" className="h-24 w-24 rounded-2xl border border-[color:var(--tp-edge)] object-cover shadow-lg shrink-0" />
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)]">Welcome back</p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--tp-text)] break-words">{teacher.teacher_name}</h2>
                <p className="mt-1 text-sm text-[color:var(--tp-muted)]">
                  {teacher.department ? `${teacher.department} Department` : 'Your classes, attendance and grades in one place.'}
                </p>
                <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2 text-xs font-medium">
                  {[teacher.qualification || 'Faculty Member', `ID ${teacher.teacher_id}`, 'Academic Year 2024-25'].map((t) => (
                    <span key={t} className="tp-chip rounded-full px-3 py-1 text-[color:var(--tp-text)]">{t}</span>
                  ))}
                </div>
                {(teacher.email || teacher.specialization) && (
                  <p className="mt-3 text-xs text-[color:var(--tp-muted)] break-words">
                    {[teacher.email, teacher.specialization].filter(Boolean).join(' · ')}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-2">
                  <button onClick={() => handleNavigation('attendance')} className={`h-11 rounded-2xl px-5 text-sm font-semibold transition active:scale-95 ${primaryBtn}`}>Take attendance</button>
                  <button onClick={() => handleNavigation('subjects')} className="tp-chip h-11 rounded-2xl px-5 text-sm font-semibold text-[color:var(--tp-text)] transition active:scale-95">My subjects</button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {tiles.map((t) => (
                <div key={t.label} className="tp-glass tp-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between min-h-[104px]">
                  <div className="flex items-center justify-between text-[color:var(--tp-muted)]">
                    <span className="text-xs font-semibold">{t.label}</span>
                    <t.icon className="w-4 h-4" />
                  </div>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-[color:var(--tp-text)]">{t.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Main grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-7 flex flex-col gap-4">
              <QuickAccessPanel subjectCount={subjects.length} onNavigate={handleNavigation} />
              <div id="teaching-subjects" className="scroll-mt-20">
                <SubjectsList subjects={subjects} onNavigate={handleNavigation} onRefresh={refreshSubjects} loading={subjectsLoading} />
              </div>
            </div>
            <div className="xl:col-span-5 flex flex-col gap-4">
              <NoticesCarousel notices={notices} />
              <AcademicCalendar holidays={holidays} />
            </div>
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <div className="tp-fixed md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]">
        <nav className="tp-glass tp-menu flex items-center gap-1 rounded-full p-1.5" aria-label="Teacher tools">
          {tabs.map((t) => <TabButton key={t.id} t={t} mobile />)}
        </nav>
      </div>
    </div>
  );
};

export default TeacherPanel;
