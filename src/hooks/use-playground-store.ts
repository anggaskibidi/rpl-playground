import { create } from 'zustand';
import {
  ChallengeValidationResult,
  LearningStage,
  LearningZoneId,
  ProgressRecordV1,
  VariableMutationEvent,
  VariableSlot,
  VariableSlotId,
  ViewMode,
} from '@/types/learning';
import {
  cloneInitialSlots,
  updateVariableSlotName,
  updateVariableSlotValue,
} from '@/features/variable-lab/variable-simulator';
import { VARIABLE_CHALLENGE_MISSIONS } from '@/content/challenges/variable-challenges';
import { validateChallengeMission } from '@/lib/validation/challenge-validator';
import {
  loadProgressFromStorage,
  resetProgressInStorage,
  saveProgressToStorage,
} from '@/lib/storage/progress-storage';

interface PlaygroundStoreState {
  // Navigation & View state
  activeZone: LearningZoneId;
  activeStage: LearningStage;
  viewMode: ViewMode;
  isHudCollapsed: boolean;
  isProgressModalOpen: boolean;

  // Variable Lab state
  slots: Record<VariableSlotId, VariableSlot>;
  selectedSlotId: VariableSlotId;
  activeLessonCardIndex: number;
  mutationLog: VariableMutationEvent[];

  // Challenge state
  activeMissionIndex: number;
  lastValidationResult: ChallengeValidationResult | null;

  // Progress persistence state
  progress: ProgressRecordV1;

  // Actions
  hydrateProgress: () => void;
  setActiveZone: (zone: LearningZoneId) => void;
  setActiveStage: (stage: LearningStage) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleHudCollapsed: () => void;
  setProgressModalOpen: (open: boolean) => void;

  selectSlot: (slotId: VariableSlotId) => void;
  setActiveLessonCardIndex: (index: number) => void;
  completeLearnStage: () => void;

  mutateSlotValue: (slotId: VariableSlotId, rawValue: number | string | boolean) => void;
  mutateSlotName: (slotId: VariableSlotId, newName: string) => void;
  resetSimulatorSlots: () => void;

  setActiveMissionIndex: (index: number) => void;
  verifyCurrentMission: () => ChallengeValidationResult;
  resetAllProgress: () => void;
}

export const usePlaygroundStore = create<PlaygroundStoreState>((set, get) => ({
  activeZone: 'main-hub',
  activeStage: 'learn',
  viewMode: '3d',
  isHudCollapsed: false,
  isProgressModalOpen: false,

  slots: cloneInitialSlots(),
  selectedSlotId: 'score',
  activeLessonCardIndex: 0,
  mutationLog: [],

  activeMissionIndex: 0,
  lastValidationResult: null,

  progress: loadProgressFromStorage(),

  hydrateProgress: () => {
    const stored = loadProgressFromStorage();
    set({
      progress: stored,
    });
  },

  setActiveZone: (zone) => {
    const currentProgress = get().progress;
    const updatedProgress = saveProgressToStorage({
      ...currentProgress,
      lastZone: zone,
    });
    set({
      activeZone: zone,
      progress: updatedProgress,
    });
  },

  setActiveStage: (stage) => {
    const currentProgress = get().progress;
    const updatedProgress = saveProgressToStorage({
      ...currentProgress,
      lastStage: stage,
    });
    set({
      activeStage: stage,
      lastValidationResult: null,
      progress: updatedProgress,
    });
  },

  setViewMode: (mode) => set({ viewMode: mode }),

  toggleHudCollapsed: () => set((state) => ({ isHudCollapsed: !state.isHudCollapsed })),

  setProgressModalOpen: (open) => set({ isProgressModalOpen: open }),

  selectSlot: (slotId) => set({ selectedSlotId: slotId }),

  setActiveLessonCardIndex: (index) => {
    const cardsFocus: VariableSlotId[] = ['score', 'speed', 'isPortalReady'];
    const targetSlot = cardsFocus[index] || 'score';
    set({
      activeLessonCardIndex: index,
      selectedSlotId: targetSlot,
    });
  },

  completeLearnStage: () => {
    const currentProgress = get().progress;
    const updatedProgress = saveProgressToStorage({
      ...currentProgress,
      learnCompleted: true,
      lastStage: 'experiment',
    });
    set({
      activeStage: 'experiment',
      progress: updatedProgress,
    });
  },

  mutateSlotValue: (slotId, rawValue) => {
    const state = get();
    const currentSlot = state.slots[slotId];
    const { updatedSlot, event } = updateVariableSlotValue(currentSlot, rawValue);

    const newMutationCount = state.progress.experimentMutationsCount + 1;
    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      experimentMutationsCount: newMutationCount,
      experimentCompleted: state.progress.experimentCompleted || newMutationCount >= 2,
    });

    set({
      slots: {
        ...state.slots,
        [slotId]: updatedSlot,
      },
      selectedSlotId: slotId,
      mutationLog: [event, ...state.mutationLog].slice(0, 8),
      progress: updatedProgress,
    });
  },

  mutateSlotName: (slotId, newName) => {
    const state = get();
    const currentSlot = state.slots[slotId];
    const { updatedSlot, event } = updateVariableSlotName(currentSlot, newName);

    set({
      slots: {
        ...state.slots,
        [slotId]: updatedSlot,
      },
      selectedSlotId: slotId,
      mutationLog: [event, ...state.mutationLog].slice(0, 8),
    });
  },

  resetSimulatorSlots: () =>
    set({
      slots: cloneInitialSlots(),
      mutationLog: [],
      lastValidationResult: null,
    }),

  setActiveMissionIndex: (index) => {
    const mission = VARIABLE_CHALLENGE_MISSIONS[index];
    set({
      activeMissionIndex: index,
      selectedSlotId: mission ? mission.targetSlotId : 'score',
      lastValidationResult: null,
    });
  },

  verifyCurrentMission: () => {
    const state = get();
    const mission = VARIABLE_CHALLENGE_MISSIONS[state.activeMissionIndex];
    const result = validateChallengeMission(mission, state.slots);

    let updatedProgress = state.progress;
    if (result.passed) {
      const completedSet = new Set(state.progress.completedChallengeIds);
      completedSet.add(mission.id);
      updatedProgress = saveProgressToStorage({
        ...state.progress,
        completedChallengeIds: Array.from(completedSet),
      });
    }

    set({
      lastValidationResult: result,
      progress: updatedProgress,
    });

    return result;
  },

  resetAllProgress: () => {
    const freshProgress = resetProgressInStorage();
    set({
      slots: cloneInitialSlots(),
      selectedSlotId: 'score',
      activeLessonCardIndex: 0,
      activeMissionIndex: 0,
      mutationLog: [],
      lastValidationResult: null,
      progress: freshProgress,
    });
  },
}));
