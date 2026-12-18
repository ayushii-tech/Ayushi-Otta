import { useState } from 'react';
import { ExamType } from './data/checklists';
import { useExamState } from './hooks/useExamState';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ChecklistView } from './components/ChecklistView';

export default function App() {
  const [activeExam, setActiveExam] = useState<ExamType | null>(null);
  const {
    state,
    toggleItem,
    resetChecklist,
    restoreChecked,
    setExamDate,
    setExamTime,
    setExamName,
    addCustomItem,
    removeCustomItem,
  } = useExamState();

  const handleSelectExam = (type: ExamType) => {
    setActiveExam(type);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setActiveExam(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToGuidelines = () => {
    if (activeExam !== null) {
      setActiveExam(null);
      window.setTimeout(() => {
        document.getElementById('guidelines')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('guidelines')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeExam={activeExam}
        onGoHome={handleGoHome}
        onSelectExam={handleSelectExam}
        onScrollToGuidelines={handleScrollToGuidelines}
      />

      <div className="flex-1">
        {activeExam === null ? (
          <HomeView
            checkedIds={state.checkedIds}
            customItems={state.customItems}
            examDates={state.examDates}
            examTimes={state.examTimes}
            onSelectExam={handleSelectExam}
            onSetExamDate={setExamDate}
            onSetExamTime={setExamTime}
          />
        ) : (
          <ChecklistView
            examType={activeExam}
            checkedIds={state.checkedIds[activeExam]}
            customItems={state.customItems[activeExam]}
            examDate={state.examDates[activeExam]}
            examTime={state.examTimes[activeExam]}
            examName={state.examNames[activeExam]}
            onBack={handleGoHome}
            onSelectExam={handleSelectExam}
            onToggleItem={(itemId) => toggleItem(activeExam, itemId)}
            onReset={() => resetChecklist(activeExam)}
            onRestoreChecked={(ids) => restoreChecked(activeExam, ids)}
            onSetExamDate={(date) => setExamDate(activeExam, date)}
            onSetExamTime={(time) => setExamTime(activeExam, time)}
            onSetExamName={(name) => setExamName(activeExam, name)}
            onAddCustomItem={(label, required) =>
              addCustomItem(activeExam, label, required)
            }
            onRemoveCustomItem={(itemId) => removeCustomItem(activeExam, itemId)}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>ExamReady · Practical packing checklists for Theory, Practical, and Online exams</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectExam('theory')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Theory
            </button>
            <button
              type="button"
              onClick={() => handleSelectExam('practical')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Practical
            </button>
            <button
              type="button"
              onClick={() => handleSelectExam('online')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Online
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
