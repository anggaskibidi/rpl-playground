import {
  ComparisonOperator,
  LearningStage,
  LearningZoneId,
  LogicLabState,
  LogicalOperator,
  PersistedSlotSnapshot,
  ProgressRecordV1,
  SessionStateV1,
  VariableSlot,
  VariableSlotId,
  ViewMode,
} from '@/types/learning';
import { clampHeight, createDefaultLogicState } from '@/features/logic-lab/logic-evaluator';

export const PROGRESS_STORAGE_KEY = 'rpl-playground:progress:v1';
export const SESSION_STORAGE_KEY = 'rpl-playground:session:v1';

const VALID_SLOT_IDS: VariableSlotId[] = ['score', 'speed', 'playerName', 'isPortalReady'];
const VALID_COMP_OPS: ComparisonOperator[] = ['>=', '>', '<', '=='];
const VALID_LOGIC_OPS: LogicalOperator[] = ['&&', '||'];

export function createDefaultProgress(): ProgressRecordV1 {
  return {
    version: 1,
    lastZone: 'main-hub',
    lastStage: 'learn',
    learnCompleted: false,
    experimentCompleted: false,
    experimentMutationsCount: 0,
    completedChallengeIds: [],
    logicLearnCompleted: false,
    logicExperimentCompleted: false,
    logicExperimentMutationsCount: 0,
    completedLogicChallengeIds: [],
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultSession(): SessionStateV1 {
  return {
    version: 1,
    activeZone: 'main-hub',
    activeStage: 'learn',
    viewMode: '3d',
    selectedSlotId: 'score',
    activeLessonCardIndex: 0,
    activeMissionIndex: 0,
    activeLogicLessonIndex: 0,
    activeLogicMissionIndex: 0,
    logicState: createDefaultLogicState(),
    soundEnabled: true,
    slotSnapshots: {},
    updatedAt: new Date().toISOString(),
  };
}

function isValidZone(val: unknown): val is LearningZoneId {
  return val === 'main-hub' || val === 'variable-lab' || val === 'logic-lab';
}

function isValidStage(val: unknown): val is LearningStage {
  return val === 'learn' || val === 'experiment' || val === 'challenge';
}

function isValidViewMode(val: unknown): val is ViewMode {
  return val === '3d' || val === '2d';
}

function isValidSlotId(val: unknown): val is VariableSlotId {
  return typeof val === 'string' && VALID_SLOT_IDS.includes(val as VariableSlotId);
}

function sanitizeLogicState(raw: unknown): LogicLabState {
  const defaults = createDefaultLogicState();
  if (!raw || typeof raw !== 'object') return defaults;
  const candidate = raw as Partial<LogicLabState>;

  return {
    tinggiBadan:
      typeof candidate.tinggiBadan === 'number'
        ? clampHeight(candidate.tinggiBadan)
        : defaults.tinggiBadan,
    batasTinggi:
      typeof candidate.batasTinggi === 'number' && Number.isFinite(candidate.batasTinggi)
        ? Math.max(90, Math.min(150, Math.round(candidate.batasTinggi)))
        : defaults.batasTinggi,
    comparisonOp: VALID_COMP_OPS.includes(candidate.comparisonOp as ComparisonOperator)
      ? (candidate.comparisonOp as ComparisonOperator)
      : defaults.comparisonOp,
    punyaTiket:
      typeof candidate.punyaTiket === 'boolean' ? candidate.punyaTiket : defaults.punyaTiket,
    logicalOp: VALID_LOGIC_OPS.includes(candidate.logicalOp as LogicalOperator)
      ? (candidate.logicalOp as LogicalOperator)
      : defaults.logicalOp,
    negateTicket:
      typeof candidate.negateTicket === 'boolean'
        ? candidate.negateTicket
        : defaults.negateTicket,
  };
}

/**
 * Safely loads and validates progress from LocalStorage.
 * Returns default progress if storage is unavailable or data is corrupted.
 */
export function loadProgressFromStorage(): ProgressRecordV1 {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultProgress();
  }

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }

    const parsed = JSON.parse(raw) as Partial<ProgressRecordV1>;
    if (parsed.version !== 1) {
      return createDefaultProgress();
    }

    return {
      version: 1,
      lastZone: isValidZone(parsed.lastZone) ? parsed.lastZone : 'main-hub',
      lastStage: isValidStage(parsed.lastStage) ? parsed.lastStage : 'learn',
      learnCompleted: Boolean(parsed.learnCompleted),
      experimentCompleted: Boolean(parsed.experimentCompleted),
      experimentMutationsCount:
        typeof parsed.experimentMutationsCount === 'number' &&
        parsed.experimentMutationsCount >= 0
          ? parsed.experimentMutationsCount
          : 0,
      completedChallengeIds: Array.isArray(parsed.completedChallengeIds)
        ? parsed.completedChallengeIds.filter((item): item is string => typeof item === 'string')
        : [],
      logicLearnCompleted: Boolean(parsed.logicLearnCompleted),
      logicExperimentCompleted: Boolean(parsed.logicExperimentCompleted),
      logicExperimentMutationsCount:
        typeof parsed.logicExperimentMutationsCount === 'number' &&
        parsed.logicExperimentMutationsCount >= 0
          ? parsed.logicExperimentMutationsCount
          : 0,
      completedLogicChallengeIds: Array.isArray(parsed.completedLogicChallengeIds)
        ? parsed.completedLogicChallengeIds.filter(
            (item): item is string => typeof item === 'string'
          )
        : [],
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return createDefaultProgress();
  }
}

/**
 * Saves the validated progress record to LocalStorage.
 */
export function saveProgressToStorage(record: ProgressRecordV1): ProgressRecordV1 {
  const updated: ProgressRecordV1 = {
    ...record,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota or private-browsing storage errors gracefully
    }
  }

  return updated;
}

/**
 * Clears stored progress and returns a fresh default record.
 */
export function resetProgressInStorage(): ProgressRecordV1 {
  const fresh = createDefaultProgress();
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
  }
  return fresh;
}

function sanitizeSlotSnapshots(
  rawSnapshots: unknown
): Partial<Record<VariableSlotId, PersistedSlotSnapshot>> {
  if (!rawSnapshots || typeof rawSnapshots !== 'object') {
    return {};
  }

  const result: Partial<Record<VariableSlotId, PersistedSlotSnapshot>> = {};
  const record = rawSnapshots as Record<string, unknown>;

  for (const slotId of VALID_SLOT_IDS) {
    const entry = record[slotId];
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as Partial<PersistedSlotSnapshot>;
    if (typeof candidate.name !== 'string') continue;

    const valType = typeof candidate.value;
    if (valType !== 'number' && valType !== 'string' && valType !== 'boolean') continue;

    const prevType = typeof candidate.previousValue;
    const previousValue =
      candidate.previousValue === null ||
      prevType === 'number' ||
      prevType === 'string' ||
      prevType === 'boolean'
        ? (candidate.previousValue ?? null)
        : null;

    const historyCount =
      typeof candidate.historyCount === 'number' &&
      Number.isFinite(candidate.historyCount) &&
      candidate.historyCount >= 1
        ? Math.floor(candidate.historyCount)
        : 1;

    result[slotId] = {
      name: candidate.name,
      value: candidate.value as number | string | boolean,
      previousValue,
      historyCount,
      lastExplanation:
        typeof candidate.lastExplanation === 'string'
          ? candidate.lastExplanation.slice(0, 260)
          : undefined,
    };
  }

  return result;
}

/**
 * Safely loads the active UI & simulator session from LocalStorage so
 * browser tab discards, mobile sleep, or page reloads resume exactly where
 * the student left off instead of jumping back to Main Hub.
 */
export function loadSessionFromStorage(fallbackProgress?: ProgressRecordV1): SessionStateV1 {
  const defaults = createDefaultSession();
  if (fallbackProgress) {
    defaults.activeZone = fallbackProgress.lastZone;
    defaults.activeStage = fallbackProgress.lastStage;
  }

  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }

    const parsed = JSON.parse(raw) as Partial<SessionStateV1>;
    if (parsed.version !== 1) {
      return defaults;
    }

    return {
      version: 1,
      activeZone: isValidZone(parsed.activeZone) ? parsed.activeZone : defaults.activeZone,
      activeStage: isValidStage(parsed.activeStage) ? parsed.activeStage : defaults.activeStage,
      viewMode: isValidViewMode(parsed.viewMode) ? parsed.viewMode : '3d',
      selectedSlotId: isValidSlotId(parsed.selectedSlotId) ? parsed.selectedSlotId : 'score',
      activeLessonCardIndex:
        typeof parsed.activeLessonCardIndex === 'number' &&
        parsed.activeLessonCardIndex >= 0 &&
        parsed.activeLessonCardIndex <= 2
          ? Math.floor(parsed.activeLessonCardIndex)
          : 0,
      activeMissionIndex:
        typeof parsed.activeMissionIndex === 'number' &&
        parsed.activeMissionIndex >= 0 &&
        parsed.activeMissionIndex <= 2
          ? Math.floor(parsed.activeMissionIndex)
          : 0,
      activeLogicLessonIndex:
        typeof parsed.activeLogicLessonIndex === 'number' &&
        parsed.activeLogicLessonIndex >= 0 &&
        parsed.activeLogicLessonIndex <= 2
          ? Math.floor(parsed.activeLogicLessonIndex)
          : 0,
      activeLogicMissionIndex:
        typeof parsed.activeLogicMissionIndex === 'number' &&
        parsed.activeLogicMissionIndex >= 0 &&
        parsed.activeLogicMissionIndex <= 2
          ? Math.floor(parsed.activeLogicMissionIndex)
          : 0,
      logicState: sanitizeLogicState(parsed.logicState),
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      slotSnapshots: sanitizeSlotSnapshots(parsed.slotSnapshots),
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return defaults;
  }
}

export function extractSlotSnapshots(
  slots: Record<VariableSlotId, VariableSlot>
): Partial<Record<VariableSlotId, PersistedSlotSnapshot>> {
  const snapshots: Partial<Record<VariableSlotId, PersistedSlotSnapshot>> = {};
  for (const slotId of VALID_SLOT_IDS) {
    const slot = slots[slotId];
    if (!slot) continue;
    snapshots[slotId] = {
      name: slot.name,
      value: slot.value,
      previousValue: slot.previousValue,
      historyCount: slot.historyCount,
      lastExplanation: slot.lastExplanation,
    };
  }
  return snapshots;
}

/**
 * Merges persisted slot values back onto fresh base slot definitions,
 * enforcing C++ data type safety and whitelisted variable names.
 */
export function restoreSlotsFromSession(
  baseSlots: Record<VariableSlotId, VariableSlot>,
  snapshots: Partial<Record<VariableSlotId, PersistedSlotSnapshot>>
): Record<VariableSlotId, VariableSlot> {
  const restored: Record<VariableSlotId, VariableSlot> = {
    score: { ...baseSlots.score },
    speed: { ...baseSlots.speed },
    playerName: { ...baseSlots.playerName },
    isPortalReady: { ...baseSlots.isPortalReady },
  };

  for (const slotId of VALID_SLOT_IDS) {
    const snap = snapshots[slotId];
    if (!snap) continue;
    const base = restored[slotId];

    const safeName = base.allowedNames.includes(snap.name) ? snap.name : base.name;
    let safeValue: number | string | boolean = base.value;

    if (base.type === 'int' && typeof snap.value === 'number' && Number.isFinite(snap.value)) {
      const min = base.min ?? 0;
      const max = base.max ?? 100;
      safeValue = Math.max(min, Math.min(max, Math.round(snap.value)));
    } else if (
      base.type === 'float' &&
      typeof snap.value === 'number' &&
      Number.isFinite(snap.value)
    ) {
      const min = base.min ?? 0.5;
      const max = base.max ?? 5.0;
      safeValue = Math.round(Math.max(min, Math.min(max, snap.value)) * 10) / 10;
    } else if (base.type === 'string' && typeof snap.value === 'string') {
      safeValue = snap.value.replace(/["\\]/g, '').slice(0, 18);
    } else if (base.type === 'bool' && typeof snap.value === 'boolean') {
      safeValue = snap.value;
    }

    restored[slotId] = {
      ...base,
      name: safeName,
      value: safeValue,
      previousValue: snap.previousValue,
      historyCount: snap.historyCount,
      lastExplanation: snap.lastExplanation ?? base.lastExplanation,
    };
  }

  return restored;
}

export function saveSessionToStorage(
  session: Omit<SessionStateV1, 'version' | 'updatedAt'>
): SessionStateV1 {
  const updated: SessionStateV1 = {
    ...session,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota or private-browsing storage errors gracefully
    }
  }

  return updated;
}

export function resetSessionInStorage(preserve?: {
  soundEnabled?: boolean;
  viewMode?: ViewMode;
}): SessionStateV1 {
  const fresh = createDefaultSession();
  if (preserve?.soundEnabled !== undefined) {
    fresh.soundEnabled = preserve.soundEnabled;
  }
  if (preserve?.viewMode !== undefined) {
    fresh.viewMode = preserve.viewMode;
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors gracefully
    }
  }

  return fresh;
}


