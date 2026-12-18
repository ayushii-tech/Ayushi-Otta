import { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Check, Clock } from 'lucide-react';
import {
  ChecklistItem,
  EXAM_MODES,
  EXAM_MODE_ORDER,
  ExamType,
  HERO_IMAGE,
} from '../data/checklists';
import { calculateCountdown } from '../utils/countdown';
import { ResilientImage } from './ResilientImage';

interface HomeViewProps {
  checkedIds: Record<ExamType, string[]>;
  customItems: Record<ExamType, ChecklistItem[]>;
  examDates: Record<ExamType, string>;
  examTimes: Record<ExamType, string>;
  onSelectExam: (type: ExamType) => void;
  onSetExamDate: (type: ExamType, date: string) => void;
  onSetExamTime: (type: ExamType, time: string) => void;
}

export function HomeView({
  checkedIds,
  customItems,
  examDates,
  examTimes,
  onSelectExam,
  onSetExamDate,
  onSetExamTime,
}: HomeViewProps) {
  const [quickExamType, setQuickExamType] = useState<ExamType>('theory');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const quickCountdown = calculateCountdown(
    examDates[quickExamType],
    examTimes[quickExamType],
    nowMs
  );

  const getProgressStats = (type: ExamType) => {
    const mode = EXAM_MODES[type];
    const baseItems = mode.categories.flatMap((c) => c.items);
    const total = baseItems.length + customItems[type].length;
    const validIds = new Set([
      ...baseItems.map((i) => i.id),
      ...customItems[type].map((i) => i.id),
    ]);
    const packed = checkedIds[type].filter((id) => validIds.has(id)).length;
    const pct = total > 0 ? Math.round((packed / total) * 100) : 0;
    return { total, packed, remaining: total - packed, pct };
  };

  return (
    <main>
      {/* Hero Split Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-3">
                Theory · Practical · Online Assessments
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] text-balance max-w-xl">
                Pack once. Walk into every exam hall ready.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Select your exam format to generate an interactive packing checklist with live
                progress tracking, required-item checks, and an exam-day countdown.
              </p>

              {/* Quick Exam Launch Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectExam('theory')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>Theory Checklist</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectExam('practical')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Practical Checklist</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectExam('online')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Online Checklist</span>
                </button>
              </div>
            </div>

            {/* Interactive Countdown Planner Strip */}
            <div className="mt-9 bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Calendar className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Exam Date &amp; Countdown</span>
                </div>
                <div
                  role="tablist"
                  aria-label="Preview exam countdown"
                  className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
                >
                  {EXAM_MODE_ORDER.map((type) => (
                    <button
                      key={type}
                      type="button"
                      role="tab"
                      aria-selected={quickExamType === type}
                      onClick={() => setQuickExamType(type)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        quickExamType === type
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {EXAM_MODES[type].title.replace(' Exam', '')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-6 flex items-center gap-2.5">
                  <label className="flex-1 block">
                    <span className="sr-only">Exam date</span>
                    <input
                      type="date"
                      value={examDates[quickExamType]}
                      onChange={(e) => onSetExamDate(quickExamType, e.target.value)}
                      className="w-full min-h-[40px] px-3 py-1.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                    />
                  </label>
                  <label className="w-28 block">
                    <span className="sr-only">Exam time</span>
                    <input
                      type="time"
                      value={examTimes[quickExamType]}
                      onChange={(e) => onSetExamTime(quickExamType, e.target.value)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                    />
                  </label>
                </div>

                <div className="sm:col-span-6 flex flex-col sm:items-end">
                  <div className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
                    {String(quickCountdown.days).padStart(2, '0')}d :{' '}
                    {String(quickCountdown.hours).padStart(2, '0')}h :{' '}
                    {String(quickCountdown.minutes).padStart(2, '0')}m :{' '}
                    {String(quickCountdown.seconds).padStart(2, '0')}s
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{quickCountdown.statusLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Editorial Visual */}
          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-white">
              <ResilientImage
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                fallbackTitle="Organized Exam Kit"
                className="w-full h-72 sm:h-80 lg:h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Exam Format Selection Grid */}
      <section
        id="exam-types"
        className="border-t border-slate-200 bg-white py-14 lg:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Choose your exam format
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Each checklist adapts to the rules, tools, and verification steps of your assessment.
              Your progress is saved automatically on this device.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXAM_MODE_ORDER.map((type) => {
              const mode = EXAM_MODES[type];
              const stats = getProgressStats(type);
              const isStarted = stats.packed > 0;
              const isComplete = stats.packed === stats.total && stats.total > 0;

              return (
                <article
                  key={type}
                  className="flex flex-col bg-slate-50 border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors"
                >
                  <div className="aspect-4/3 w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <ResilientImage
                      src={mode.image}
                      alt={mode.imageAlt}
                      fallbackTitle={mode.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span>{mode.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{stats.total} items</span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                      {mode.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {mode.shortDesc}
                    </p>

                    <ul className="mt-4 space-y-2 text-sm text-slate-700">
                      {mode.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-blue-700 shrink-0" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-6">
                      {/* Saved progress bar preview */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
                          <span>
                            {isComplete
                              ? 'All items packed'
                              : isStarted
                                ? `${stats.packed} of ${stats.total} packed`
                                : 'Not started yet'}
                          </span>
                          <span className="font-mono font-medium text-slate-900">
                            {stats.pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              isComplete ? 'bg-emerald-600' : 'bg-blue-700'
                            }`}
                            style={{ width: `${stats.pct}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectExam(type)}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                      >
                        <span>
                          {isStarted ? `Continue ${mode.title}` : `Open ${mode.title}`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Practical Exam-Day Guidelines */}
      <section id="guidelines" className="py-14 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Three habits before every exam
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-slate-200">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                01. Pack the night before
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Verify your admit card, photo ID, and calculator batteries the evening prior so
                exam-morning energy stays focused on rest and transit.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                02. Use transparent pouches
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Clear stationery bags, unlabelled water bottles, and plain clipboards clear
                invigilator desk inspections without delays.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                03. Arrive 30 minutes early
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Extra buffer time covers seating chart checks, lab coat verification, or webcam
                system tests in online proctored sessions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
