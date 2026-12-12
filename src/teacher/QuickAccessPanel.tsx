import React from 'react';
import { BookOpen, ClipboardCheck, BookMarked, FileText, Monitor, CreditCard, ArrowUpRight, ChevronRight } from 'lucide-react';

interface QuickAccessPanelProps {
  subjectCount?: number;
  onNavigate: (path: string) => void;
}

const QuickAccessPanel: React.FC<QuickAccessPanelProps> = ({ subjectCount = 0, onNavigate }) => {
  const features = [
    { to: 'subjects', icon: BookOpen, title: 'My Subjects', desc: 'Manage course content', meta: subjectCount > 0 ? `${subjectCount}` : undefined, isExternal: false },
    { to: 'attendance', icon: ClipboardCheck, title: 'Attendance', desc: 'Mark and track attendance', meta: undefined, isExternal: false },
    { to: 'https://project-alpha-roan.vercel.app/', icon: BookMarked, title: 'eCanteen', desc: 'Canteen services', meta: undefined, isExternal: true },
    { to: 'https://eliberary.vercel.app/', icon: BookOpen, title: 'eLibrary', desc: 'Digital library access', meta: undefined, isExternal: true },
    { to: 'https://paper-vista-five.vercel.app/', icon: FileText, title: 'PaperVista', desc: 'Past papers and resources', meta: undefined, isExternal: true },
    { to: 'https://auto-slide-x.vercel.app/', icon: Monitor, title: 'AutoSlideX', desc: 'Presentation maker', meta: undefined, isExternal: true },
    { to: 'https://kardivo-zeta.vercel.app/', icon: CreditCard, title: 'Kardivo ID Cards', desc: 'Generate student ID cards', meta: undefined, isExternal: true },
  ];

  const handleClick = (f: (typeof features)[0]) => {
    if (f.isExternal) window.open(f.to, '_blank', 'noopener,noreferrer');
    else onNavigate(f.to);
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg p-4 sm:p-5 border border-gray-100">
      <div className="mb-4">
        <h3 className="text-lg font-bold tracking-tight text-gray-800">Quick Access</h3>
        <p className="text-sm text-gray-600">Teaching tools and management</p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {features.map((f) => (
          <button
            key={f.title}
            onClick={() => handleClick(f)}
            className="tp-chip tp-hover group flex items-center gap-2 sm:gap-3 rounded-2xl px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left transition active:scale-[0.99] min-w-0"
          >
            <span className="grid h-8 w-8 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-xl border border-[color:var(--tp-edge)] text-[color:var(--tp-text)]">
              <f.icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs sm:text-sm font-semibold text-[color:var(--tp-text)]">{f.title}</span>
              <span className="block truncate text-[11px] sm:text-xs text-[color:var(--tp-muted)]">{f.desc}</span>
            </span>
            {f.meta && <span className="hidden sm:inline text-xs font-semibold tabular-nums text-[color:var(--tp-muted)]">{f.meta}</span>}
            {f.isExternal ? (
              <ArrowUpRight className="hidden sm:block h-4 w-4 shrink-0 text-[color:var(--tp-muted)] transition group-hover:text-[color:var(--tp-text)]" />
            ) : (
              <ChevronRight className="hidden sm:block h-4 w-4 shrink-0 text-[color:var(--tp-muted)] transition group-hover:text-[color:var(--tp-text)]" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickAccessPanel;
