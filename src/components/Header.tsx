import { ExamType } from '../data/checklists';

interface HeaderProps {
  activeExam: ExamType | null;
  onGoHome: () => void;
  onSelectExam: (type: ExamType) => void;
  onScrollToGuidelines: () => void;
}

export function Header({
  activeExam,
  onGoHome,
  onSelectExam,
  onScrollToGuidelines,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="font-display text-xl font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1 -ml-1"
        >
          ExamReady
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Exam types"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onSelectExam('theory')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
              activeExam === 'theory'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Theory
          </button>
          <button
            type="button"
            onClick={() => onSelectExam('practical')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
              activeExam === 'practical'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Practical
          </button>
          <button
            type="button"
            onClick={() => onSelectExam('online')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
              activeExam === 'online'
                ? 'border-blue-700 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Online
          </button>
          <button
            type="button"
            onClick={onScrollToGuidelines}
            className="whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 border-transparent hover:text-slate-900 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Guidelines
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          {activeExam ? (
            <button
              type="button"
              onClick={onGoHome}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              All Exam Types
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectExam('theory')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Start Checklist
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
