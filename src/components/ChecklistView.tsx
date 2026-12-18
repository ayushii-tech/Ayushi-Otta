import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChecklistItem,
  EXAM_MODES,
  EXAM_MODE_ORDER,
  ExamType,
} from '../data/checklists';
import { calculateCountdown, getOffsetDate } from '../utils/countdown';
import { ResilientImage } from './ResilientImage';

interface ChecklistViewProps {
  examType: ExamType;
  checkedIds: string[];
  customItems: ChecklistItem[];
  examDate: string;
  examTime: string;
  examName: string;
  onBack: () => void;
  onSelectExam: (type: ExamType) => void;
  onToggleItem: (itemId: string) => void;
  onReset: () => string[];
  onRestoreChecked: (ids: string[]) => void;
  onSetExamDate: (date: string) => void;
  onSetExamTime: (time: string) => void;
  onSetExamName: (name: string) => void;
  onAddCustomItem: (label: string, required: boolean) => void;
  onRemoveCustomItem: (itemId: string) => void;
}

type FilterMode = 'all' | 'remaining' | 'packed';

export function ChecklistView({
  examType,
  checkedIds,
  customItems,
  examDate,
  examTime,
  examName,
  onBack,
  onSelectExam,
  onToggleItem,
  onReset,
  onRestoreChecked,
  onSetExamDate,
  onSetExamTime,
  onSetExamName,
  onAddCustomItem,
  onRemoveCustomItem,
}: ChecklistViewProps) {
  const mode = EXAM_MODES[examType];
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newItemRequired, setNewItemRequired] = useState(true);
  const [undoSnapshot, setUndoSnapshot] = useState<string[] | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setUndoSnapshot(null);
    setFilterMode('all');
    setSearchQuery('');
  }, [examType]);

  useEffect(() => {
    if (!undoSnapshot) return;
    const timer = window.setTimeout(() => {
      setUndoSnapshot(null);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [undoSnapshot]);

  const countdown = calculateCountdown(examDate, examTime, nowMs);

  const allCategories = useMemo(() => {
    if (customItems.length === 0) return mode.categories;
    return [
      ...mode.categories,
      {
        id: `${examType}-custom`,
        title: 'Your Custom Items',
        items: customItems,
      },
    ];
  }, [mode.categories, customItems, examType]);

  const allItems = useMemo(
    () => allCategories.flatMap((cat) => cat.items),
    [allCategories]
  );

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const totalCount = allItems.length;
  const packedCount = allItems.filter((item) => checkedSet.has(item.id)).length;
  const remainingCount = totalCount - packedCount;
  const progressPct = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const requiredItems = allItems.filter((item) => item.required);
  const requiredPackedCount = requiredItems.filter((item) => checkedSet.has(item.id)).length;
  const allRequiredPacked =
    requiredItems.length > 0 && requiredPackedCount === requiredItems.length;
  const isAllPacked = totalCount > 0 && packedCount === totalCount;

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCategories
      .map((cat) => {
        const filtered = cat.items.filter((item) => {
          const isPacked = checkedSet.has(item.id);
          if (filterMode === 'remaining' && isPacked) return false;
          if (filterMode === 'packed' && !isPacked) return false;
          if (q) {
            const matchLabel = item.label.toLowerCase().includes(q);
            const matchNote = item.note.toLowerCase().includes(q);
            if (!matchLabel && !matchNote) return false;
          }
          return true;
        });
        return { ...cat, items: filtered };
      })
      .filter((cat) => cat.items.length > 0);
  }, [allCategories, checkedSet, filterMode, searchQuery]);

  const handleResetClick = () => {
    if (packedCount === 0) return;
    const prev = onReset();
    if (prev.length > 0) {
      setUndoSnapshot(prev);
    }
  };

  const handleUndoClick = () => {
    if (!undoSnapshot) return;
    onRestoreChecked(undoSnapshot);
    setUndoSnapshot(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemLabel.trim()) return;
    onAddCustomItem(newItemLabel, newItemRequired);
    setNewItemLabel('');
    setShowAddForm(false);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top Action Bar: Back, Exam Switcher, Reset */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {/* Segmented Exam Type Switcher */}
          <div
            role="tablist"
            aria-label="Switch exam checklist"
            className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg"
          >
            {EXAM_MODE_ORDER.map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={examType === type}
                onClick={() => onSelectExam(type)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  examType === type
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {EXAM_MODES[type].title.replace(' Exam', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetClick}
            disabled={packedCount === 0}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Undo Reset Notification */}
      {undoSnapshot && (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900 text-white rounded-lg text-sm"
        >
          <span>
            Checklist reset. {undoSnapshot.length} packed item
            {undoSnapshot.length === 1 ? '' : 's'} cleared.
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleUndoClick}
              className="font-semibold text-blue-300 hover:text-blue-200 underline underline-offset-2 cursor-pointer"
            >
              Undo Reset
            </button>
            <button
              type="button"
              onClick={() => setUndoSnapshot(null)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column Workspace Layout */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Exam Summary, Countdown & Progress */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Exam Header Card */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-16/9 w-full overflow-hidden bg-slate-100 border-b border-slate-200">
              <ResilientImage
                src={mode.image}
                alt={mode.imageAlt}
                fallbackTitle={mode.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">
                {mode.subtitle} · {totalCount} items
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {mode.title} Checklist
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {mode.shortDesc}
              </p>

              {/* Progress Bar & Counts */}
              <div className="mt-5 pt-5 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-semibold text-slate-900">
                    Packing Progress
                  </span>
                  <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                    {progressPct}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${mode.title} packing progress`}
                  className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden"
                >
                  <div
                    className={`h-full transition-all duration-200 ${
                      isAllPacked ? 'bg-emerald-600' : 'bg-blue-700'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Packed / Remaining / Required Counts */}
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="py-2.5 px-2 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                      {packedCount}
                    </div>
                    <div className="text-xs text-slate-600">Packed</div>
                  </div>
                  <div className="py-2.5 px-2 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                      {remainingCount}
                    </div>
                    <div className="text-xs text-slate-600">Remaining</div>
                  </div>
                  <div className="py-2.5 px-2 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                      {requiredPackedCount}/{requiredItems.length}
                    </div>
                    <div className="text-xs text-slate-600">Required</div>
                  </div>
                </div>

                {/* Explicit Readiness State Text */}
                <div className="mt-4 flex items-center gap-2 text-xs font-medium">
                  {isAllPacked ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-emerald-700">
                        Ready — Every item in this kit is packed
                      </span>
                    </>
                  ) : allRequiredPacked ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                      <span className="text-blue-800">
                        All required items packed · {remainingCount} optional remaining
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="text-slate-600">
                        {remainingCount} item{remainingCount === 1 ? '' : 's'} left to pack
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Exam Date & Live Countdown Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Calendar className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Exam Date &amp; Countdown</span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="exam-subject-input"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Subject or Paper Name (optional)
                </label>
                <input
                  id="exam-subject-input"
                  type="text"
                  value={examName}
                  onChange={(e) => onSetExamName(e.target.value)}
                  placeholder={`e.g. ${
                    examType === 'theory'
                      ? 'Discrete Mathematics Final'
                      : examType === 'practical'
                        ? 'Applied Chemistry Lab'
                        : 'Algorithms Online Assessment'
                  }`}
                  className="w-full min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="exam-date-input"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Exam Date
                  </label>
                  <input
                    id="exam-date-input"
                    type="date"
                    value={examDate}
                    onChange={(e) => onSetExamDate(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="exam-time-input"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Start Time
                  </label>
                  <input
                    id="exam-time-input"
                    type="time"
                    value={examTime}
                    onChange={(e) => onSetExamTime(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Quick Date Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onSetExamDate(getOffsetDate(0))}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => onSetExamDate(getOffsetDate(1))}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => onSetExamDate(getOffsetDate(3))}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  +3 Days
                </button>
                <button
                  type="button"
                  onClick={() => onSetExamDate(getOffsetDate(7))}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  +7 Days
                </button>
              </div>
            </div>

            {/* Live Countdown Display */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              {examName.trim() && (
                <p className="text-xs font-medium text-slate-500 mb-1 truncate">
                  {examName.trim()} · {countdown.formattedDate}
                </p>
              )}
              {!examName.trim() && (
                <p className="text-xs font-medium text-slate-500 mb-1">
                  {countdown.formattedDate}
                </p>
              )}

              <div className="grid grid-cols-4 gap-2 text-center mt-2">
                <div className="py-2 bg-slate-900 text-white rounded-lg">
                  <div className="font-mono tabular-nums text-lg font-bold leading-none">
                    {String(countdown.days).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">Days</div>
                </div>
                <div className="py-2 bg-slate-900 text-white rounded-lg">
                  <div className="font-mono tabular-nums text-lg font-bold leading-none">
                    {String(countdown.hours).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">Hours</div>
                </div>
                <div className="py-2 bg-slate-900 text-white rounded-lg">
                  <div className="font-mono tabular-nums text-lg font-bold leading-none">
                    {String(countdown.minutes).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">Mins</div>
                </div>
                <div className="py-2 bg-slate-900 text-white rounded-lg">
                  <div className="font-mono tabular-nums text-lg font-bold leading-none">
                    {String(countdown.seconds).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">Secs</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
                {countdown.status === 'urgent' || countdown.status === 'today' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="text-amber-700">{countdown.statusLabel}</span>
                  </>
                ) : countdown.status === 'passed' ? (
                  <>
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-slate-600">{countdown.statusLabel}</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    <span className="text-slate-700">{countdown.statusLabel}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Column: Interactive Checklist Items */}
        <section className="lg:col-span-8 space-y-6">
          {/* Completion Banner */}
          {isAllPacked && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-emerald-950">
                    All {totalCount} items packed for your {mode.title}
                  </h2>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Double-check your admit card and departure time before heading out.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Filter, Search, and Add Custom Item Controls */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter checklist items"
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start"
              >
                {(
                  [
                    { id: 'all', label: `All (${totalCount})` },
                    { id: 'remaining', label: `Remaining (${remainingCount})` },
                    { id: 'packed', label: `Packed (${packedCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filterMode === tab.id}
                    onClick={() => setFilterMode(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      filterMode === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-1 sm:max-w-xs">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter items..."
                    aria-label="Filter checklist items"
                    className="w-full min-h-[38px] pl-9 pr-3 py-1.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>
            </div>

            {/* Add Custom Item Form */}
            {showAddForm && (
              <form
                onSubmit={handleAddSubmit}
                className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <input
                  type="text"
                  value={newItemLabel}
                  onChange={(e) => setNewItemLabel(e.target.value)}
                  placeholder="Enter item name (e.g. Spare Glasses, Drawing Compass)"
                  aria-label="New checklist item name"
                  className="flex-1 min-h-[40px] px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  autoFocus
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setNewItemRequired((prev) => !prev)}
                    className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {newItemRequired ? 'Priority: Required' : 'Priority: Optional'}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    aria-label="Cancel adding item"
                    className="min-h-[40px] px-2.5 py-2 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Checklist Categories */}
          {filteredCategories.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                {searchQuery.trim()
                  ? 'No checklist items match your search'
                  : filterMode === 'remaining'
                    ? 'Nothing remaining — every item is packed'
                    : 'No packed items yet'}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {searchQuery.trim()
                  ? 'Try another keyword or clear your search filter.'
                  : filterMode === 'remaining'
                    ? 'Switch back to All to review your complete kit.'
                    : 'Check off items as you place them into your bag or desk.'}
              </p>
              {(searchQuery.trim() || filterMode !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterMode('all');
                  }}
                  className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                >
                  Show All Items
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredCategories.map((category) => {
                const catTotal = category.items.length;
                const catPacked = category.items.filter((i) =>
                  checkedSet.has(i.id)
                ).length;

                return (
                  <div
                    key={category.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between gap-4">
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        {category.title}
                      </h2>
                      <span className="font-mono tabular-nums text-xs font-medium text-slate-600">
                        {catPacked}/{catTotal} packed
                      </span>
                    </div>

                    <ul className="divide-y divide-slate-100">
                      {category.items.map((item) => {
                        const isChecked = checkedSet.has(item.id);
                        return (
                          <li key={item.id} className="group">
                            <div className="flex items-start gap-3.5 px-5 py-4 hover:bg-slate-50/70 transition-colors">
                              <label className="flex items-start gap-3.5 flex-1 cursor-pointer min-h-[44px]">
                                <span className="relative flex items-center justify-center mt-0.5 shrink-0">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => onToggleItem(item.id)}
                                    className="peer sr-only"
                                  />
                                  <span
                                    aria-hidden="true"
                                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                      isChecked
                                        ? 'bg-blue-700 border-blue-700 text-white'
                                        : 'bg-white border-slate-300 group-hover:border-slate-400'
                                    }`}
                                  >
                                    {isChecked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                                  </span>
                                </span>

                                <div className="flex-1 min-w-0">
                                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                                    <span
                                      className={`text-sm sm:text-[15px] font-medium transition-colors ${
                                        isChecked
                                          ? 'line-through text-slate-400'
                                          : 'text-slate-900'
                                      }`}
                                    >
                                      {item.label}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                      {item.required ? 'Required' : 'Optional'}
                                      {isChecked ? ' · Packed' : ''}
                                    </span>
                                  </div>
                                  <p
                                    className={`mt-1 text-xs sm:text-sm leading-relaxed ${
                                      isChecked ? 'text-slate-400' : 'text-slate-600'
                                    }`}
                                  >
                                    {item.note}
                                  </p>
                                </div>
                              </label>

                              {item.isCustom && (
                                <button
                                  type="button"
                                  onClick={() => onRemoveCustomItem(item.id)}
                                  aria-label={`Remove ${item.label}`}
                                  className="p-2 text-slate-400 hover:text-red-600 rounded-md transition-colors shrink-0 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {/* Prohibited Items Reminder */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Leave Out Before Entering
              </h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {mode.prohibitedNote}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
