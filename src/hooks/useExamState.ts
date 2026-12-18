import { useEffect, useState, useCallback } from 'react';
import { ChecklistItem, ExamType } from '../data/checklists';
import { getDefaultExamDate } from '../utils/countdown';

interface PersistedExamState {
  checkedIds: Record<ExamType, string[]>;
  customItems: Record<ExamType, ChecklistItem[]>;
  examDates: Record<ExamType, string>;
  examTimes: Record<ExamType, string>;
  examNames: Record<ExamType, string>;
}

const STORAGE_KEY = 'examready_state_v1';

function createInitialState(): PersistedExamState {
  const defaultDate = getDefaultExamDate();
  return {
    checkedIds: {
      theory: [],
      practical: [],
      online: [],
    },
    customItems: {
      theory: [],
      practical: [],
      online: [],
    },
    examDates: {
      theory: defaultDate,
      practical: defaultDate,
      online: defaultDate,
    },
    examTimes: {
      theory: '09:00',
      practical: '10:00',
      online: '14:00',
    },
    examNames: {
      theory: '',
      practical: '',
      online: '',
    },
  };
}

function loadState(): PersistedExamState {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedExamState>;
    return {
      checkedIds: {
        theory: Array.isArray(parsed.checkedIds?.theory) ? parsed.checkedIds.theory : [],
        practical: Array.isArray(parsed.checkedIds?.practical) ? parsed.checkedIds.practical : [],
        online: Array.isArray(parsed.checkedIds?.online) ? parsed.checkedIds.online : [],
      },
      customItems: {
        theory: Array.isArray(parsed.customItems?.theory) ? parsed.customItems.theory : [],
        practical: Array.isArray(parsed.customItems?.practical) ? parsed.customItems.practical : [],
        online: Array.isArray(parsed.customItems?.online) ? parsed.customItems.online : [],
      },
      examDates: {
        theory: parsed.examDates?.theory || fallback.examDates.theory,
        practical: parsed.examDates?.practical || fallback.examDates.practical,
        online: parsed.examDates?.online || fallback.examDates.online,
      },
      examTimes: {
        theory: parsed.examTimes?.theory || fallback.examTimes.theory,
        practical: parsed.examTimes?.practical || fallback.examTimes.practical,
        online: parsed.examTimes?.online || fallback.examTimes.online,
      },
      examNames: {
        theory: typeof parsed.examNames?.theory === 'string' ? parsed.examNames.theory : '',
        practical: typeof parsed.examNames?.practical === 'string' ? parsed.examNames.practical : '',
        online: typeof parsed.examNames?.online === 'string' ? parsed.examNames.online : '',
      },
    };
  } catch {
    return fallback;
  }
}

export function useExamState() {
  const [state, setState] = useState<PersistedExamState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors in restricted contexts
    }
  }, [state]);

  const toggleItem = useCallback((examType: ExamType, itemId: string) => {
    setState((prev) => {
      const current = prev.checkedIds[examType];
      const exists = current.includes(itemId);
      const nextList = exists
        ? current.filter((id) => id !== itemId)
        : [...current, itemId];
      return {
        ...prev,
        checkedIds: {
          ...prev.checkedIds,
          [examType]: nextList,
        },
      };
    });
  }, []);

  const resetChecklist = useCallback(
    (examType: ExamType): string[] => {
      const previousChecked = state.checkedIds[examType];
      setState((prev) => ({
        ...prev,
        checkedIds: {
          ...prev.checkedIds,
          [examType]: [],
        },
      }));
      return previousChecked;
    },
    [state.checkedIds]
  );

  const restoreChecked = useCallback((examType: ExamType, ids: string[]) => {
    setState((prev) => ({
      ...prev,
      checkedIds: {
        ...prev.checkedIds,
        [examType]: ids,
      },
    }));
  }, []);

  const setExamDate = useCallback((examType: ExamType, date: string) => {
    setState((prev) => ({
      ...prev,
      examDates: {
        ...prev.examDates,
        [examType]: date,
      },
    }));
  }, []);

  const setExamTime = useCallback((examType: ExamType, time: string) => {
    setState((prev) => ({
      ...prev,
      examTimes: {
        ...prev.examTimes,
        [examType]: time,
      },
    }));
  }, []);

  const setExamName = useCallback((examType: ExamType, name: string) => {
    setState((prev) => ({
      ...prev,
      examNames: {
        ...prev.examNames,
        [examType]: name,
      },
    }));
  }, []);

  const addCustomItem = useCallback((examType: ExamType, label: string, required: boolean) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const newItem: ChecklistItem = {
      id: `custom-${examType}-${Date.now()}`,
      label: trimmed,
      note: 'Added by you to this exam kit.',
      required,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      customItems: {
        ...prev.customItems,
        [examType]: [...prev.customItems[examType], newItem],
      },
    }));
  }, []);

  const removeCustomItem = useCallback((examType: ExamType, itemId: string) => {
    setState((prev) => ({
      ...prev,
      customItems: {
        ...prev.customItems,
        [examType]: prev.customItems[examType].filter((item) => item.id !== itemId),
      },
      checkedIds: {
        ...prev.checkedIds,
        [examType]: prev.checkedIds[examType].filter((id) => id !== itemId),
      },
    }));
  }, []);

  return {
    state,
    toggleItem,
    resetChecklist,
    restoreChecked,
    setExamDate,
    setExamTime,
    setExamName,
    addCustomItem,
    removeCustomItem,
  };
}
