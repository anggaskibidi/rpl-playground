import { LearningStage, LearningZoneId, ProgressRecordV1 } from '@/types/learning';

export const PROGRESS_STORAGE_KEY = 'rpl-playground:progress:v1';

export function createDefaultProgress(): ProgressRecordV1 {
  return {
    version: 1,
    lastZone: 'main-hub',
    lastStage: 'learn',
    learnCompleted: false,
    experimentCompleted: false,
    experimentMutationsCount: 0,
    completedChallengeIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function isValidZone(val: unknown): val is LearningZoneId {
  return val === 'main-hub' || val === 'variable-lab';
}

function isValidStage(val: unknown): val is LearningStage {
  return val === 'learn' || val === 'experiment' || val === 'challenge';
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
