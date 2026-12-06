import { create } from 'zustand';
import {
  ChallengeValidationResult,
  LearningStage,
  LearningZoneId,
  LogicLabState,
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
  clampHeight,
  createDefaultLogicState,
} from '@/features/logic-lab/logic-evaluator';
import { LOGIC_CHALLENGE_MISSIONS } from '@/content/challenges/logic-challenges';
import { validateLogicChallengeMission } from '@/lib/validation/logic-challenge-validator';
import {
  extractSlotSnapshots,
  loadProgressFromStorage,
  loadSessionFromStorage,
  resetProgressInStorage,
  resetSessionInStorage,
  restoreSlotsFromSession,
  saveProgressToStorage,
  saveSessionToStorage,
} from '@/lib/storage/progress-storage';
import { playgroundSound } from '@/lib/audio/sound-engine';

interface PlaygroundStoreState {
  // Navigation & View state
  activeZone: LearningZoneId;
  activeStage: LearningStage;
  viewMode: ViewMode;
  soundEnabled: boolean;
  isHudCollapsed: boolean;
  isProgressModalOpen: boolean;

  // Variable Lab state
  slots: Record<VariableSlotId, VariableSlot>;
  selectedSlotId: VariableSlotId;
  activeLessonCardIndex: number;
  mutationLog: VariableMutationEvent[];
  activeMissionIndex: number;
  lastValidationResult: ChallengeValidationResult | null;

  // Logic Lab state
  logicState: LogicLabState;
  logicLaunchTick: number;
  activeLogicLessonIndex: number;
  activeLogicMissionIndex: number;
  lastLogicValidationResult: ChallengeValidationResult | null;

  // Progress persistence state
  progress: ProgressRecordV1;

  // Actions
  hydrateProgress: () => void;
  setActiveZone: (zone: LearningZoneId) => void;
  setActiveStage: (stage: LearningStage) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleSound: () => void;
  toggleHudCollapsed: () => void;
  setProgressModalOpen: (open: boolean) => void;

  // Variable Lab actions
  selectSlot: (slotId: VariableSlotId) => void;
  setActiveLessonCardIndex: (index: number) => void;
  completeLearnStage: () => void;
  mutateSlotValue: (slotId: VariableSlotId, rawValue: number | string | boolean) => void;
  mutateSlotName: (slotId: VariableSlotId, newName: string) => void;
  resetSimulatorSlots: () => void;
  setActiveMissionIndex: (index: number) => void;
  verifyCurrentMission: () => ChallengeValidationResult;

  // Logic Lab actions
  updateLogicState: (patch: Partial<LogicLabState>) => void;
  resetLogicState: () => void;
  triggerLogicMarbleLaunch: () => void;
  setActiveLogicLessonIndex: (index: number) => void;
  completeLogicLearnStage: () => void;
  setActiveLogicMissionIndex: (index: number) => void;
  verifyCurrentLogicMission: () => ChallengeValidationResult;

  resetAllProgress: () => void;
}

const initialProgress = loadProgressFromStorage();
const initialSession = loadSessionFromStorage(initialProgress);
const initialSlots = restoreSlotsFromSession(cloneInitialSlots(), initialSession.slotSnapshots);
playgroundSound.setEnabled(initialSession.soundEnabled);

function persistCurrentSession(state: {
  activeZone: LearningZoneId;
  activeStage: LearningStage;
  viewMode: ViewMode;
  selectedSlotId: VariableSlotId;
  activeLessonCardIndex: number;
  activeMissionIndex: number;
  activeLogicLessonIndex: number;
  activeLogicMissionIndex: number;
  logicState: LogicLabState;
  soundEnabled: boolean;
  slots: Record<VariableSlotId, VariableSlot>;
}) {
  saveSessionToStorage({
    activeZone: state.activeZone,
    activeStage: state.activeStage,
    viewMode: state.viewMode,
    selectedSlotId: state.selectedSlotId,
    activeLessonCardIndex: state.activeLessonCardIndex,
    activeMissionIndex: state.activeMissionIndex,
    activeLogicLessonIndex: state.activeLogicLessonIndex,
    activeLogicMissionIndex: state.activeLogicMissionIndex,
    logicState: state.logicState,
    soundEnabled: state.soundEnabled,
    slotSnapshots: extractSlotSnapshots(state.slots),
  });
}

export const usePlaygroundStore = create<PlaygroundStoreState>((set, get) => ({
  activeZone: initialSession.activeZone,
  activeStage: initialSession.activeStage,
  viewMode: initialSession.viewMode,
  soundEnabled: initialSession.soundEnabled,
  isHudCollapsed: false,
  isProgressModalOpen: false,

  slots: initialSlots,
  selectedSlotId: initialSession.selectedSlotId,
  activeLessonCardIndex: initialSession.activeLessonCardIndex,
  mutationLog: [],
  activeMissionIndex: initialSession.activeMissionIndex,
  lastValidationResult: null,

  logicState: initialSession.logicState,
  logicLaunchTick: 0,
  activeLogicLessonIndex: initialSession.activeLogicLessonIndex,
  activeLogicMissionIndex: initialSession.activeLogicMissionIndex,
  lastLogicValidationResult: null,

  progress: initialProgress,

  hydrateProgress: () => {
    const storedProgress = loadProgressFromStorage();
    const storedSession = loadSessionFromStorage(storedProgress);
    const restoredSlots = restoreSlotsFromSession(cloneInitialSlots(), storedSession.slotSnapshots);
    playgroundSound.setEnabled(storedSession.soundEnabled);

    set({
      activeZone: storedSession.activeZone,
      activeStage: storedSession.activeStage,
      viewMode: storedSession.viewMode,
      soundEnabled: storedSession.soundEnabled,
      selectedSlotId: storedSession.selectedSlotId,
      activeLessonCardIndex: storedSession.activeLessonCardIndex,
      activeMissionIndex: storedSession.activeMissionIndex,
      activeLogicLessonIndex: storedSession.activeLogicLessonIndex,
      activeLogicMissionIndex: storedSession.activeLogicMissionIndex,
      logicState: storedSession.logicState,
      slots: restoredSlots,
      progress: storedProgress,
    });
  },

  setActiveZone: (zone) => {
    const state = get();
    if (state.activeZone !== zone) {
      playgroundSound.playPortalEnter(zone !== 'main-hub');
    } else {
      playgroundSound.playWoodClick();
    }

    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      lastZone: zone,
    });

    persistCurrentSession({ ...state, activeZone: zone });
    set({
      activeZone: zone,
      progress: updatedProgress,
    });
  },

  setActiveStage: (stage) => {
    const state = get();
    playgroundSound.playWoodClick();

    let nextLogicState = state.logicState;
    if (
      state.activeZone === 'logic-lab' &&
      stage === 'challenge' &&
      state.activeStage !== 'challenge'
    ) {
      const activeMission = LOGIC_CHALLENGE_MISSIONS[state.activeLogicMissionIndex];
      if (activeMission?.presetState) {
        nextLogicState = { ...state.logicState, ...activeMission.presetState };
      }
    }

    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      lastStage: stage,
    });

    persistCurrentSession({ ...state, activeStage: stage, logicState: nextLogicState });
    set({
      activeStage: stage,
      logicState: nextLogicState,
      lastValidationResult: null,
      lastLogicValidationResult: null,
      progress: updatedProgress,
    });
  },

  setViewMode: (mode) => {
    const state = get();
    if (state.viewMode !== mode) {
      playgroundSound.playWoodClick();
    }
    persistCurrentSession({ ...state, viewMode: mode });
    set({ viewMode: mode });
  },

  toggleSound: () => {
    const state = get();
    const nextEnabled = !state.soundEnabled;
    playgroundSound.setEnabled(nextEnabled);
    if (nextEnabled) {
      playgroundSound.playSoundEnabledChime();
    }
    persistCurrentSession({ ...state, soundEnabled: nextEnabled });
    set({ soundEnabled: nextEnabled });
  },

  toggleHudCollapsed: () => {
    playgroundSound.playWoodClick();
    set((state) => ({ isHudCollapsed: !state.isHudCollapsed }));
  },

  setProgressModalOpen: (open) => {
    playgroundSound.playWoodClick();
    set({ isProgressModalOpen: open });
  },

  selectSlot: (slotId) => {
    const state = get();
    playgroundSound.playStationSelect(slotId);
    persistCurrentSession({ ...state, selectedSlotId: slotId });
    set({ selectedSlotId: slotId });
  },

  setActiveLessonCardIndex: (index) => {
    const state = get();
    const cardsFocus: VariableSlotId[] = ['score', 'speed', 'isPortalReady'];
    const targetSlot = cardsFocus[index] || 'score';
    playgroundSound.playWoodClick();

    persistCurrentSession({
      ...state,
      activeLessonCardIndex: index,
      selectedSlotId: targetSlot,
    });
    set({
      activeLessonCardIndex: index,
      selectedSlotId: targetSlot,
    });
  },

  completeLearnStage: () => {
    const state = get();
    playgroundSound.playChallengeSuccess();

    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      learnCompleted: true,
      lastStage: 'experiment',
    });

    persistCurrentSession({ ...state, activeStage: 'experiment' });
    set({
      activeStage: 'experiment',
      progress: updatedProgress,
    });
  },

  mutateSlotValue: (slotId, rawValue) => {
    const state = get();
    const currentSlot = state.slots[slotId];
    const { updatedSlot, event } = updateVariableSlotValue(currentSlot, rawValue);

    if (updatedSlot.type === 'int' || updatedSlot.type === 'float') {
      const min = updatedSlot.min ?? 0;
      const max = updatedSlot.max ?? 100;
      const ratio = (Number(updatedSlot.value) - min) / Math.max(0.001, max - min);
      playgroundSound.playValueTick(ratio);
    } else if (updatedSlot.type === 'string') {
      playgroundSound.playStringPop();
    } else if (updatedSlot.type === 'bool') {
      playgroundSound.playSwitchToggle(Boolean(updatedSlot.value));
    }

    const nextSlots = {
      ...state.slots,
      [slotId]: updatedSlot,
    };

    const newMutationCount = state.progress.experimentMutationsCount + 1;
    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      experimentMutationsCount: newMutationCount,
      experimentCompleted: state.progress.experimentCompleted || newMutationCount >= 2,
    });

    persistCurrentSession({
      ...state,
      slots: nextSlots,
      selectedSlotId: slotId,
    });

    set({
      slots: nextSlots,
      selectedSlotId: slotId,
      mutationLog: [event, ...state.mutationLog].slice(0, 8),
      progress: updatedProgress,
    });
  },

  mutateSlotName: (slotId, newName) => {
    const state = get();
    const currentSlot = state.slots[slotId];
    const { updatedSlot, event } = updateVariableSlotName(currentSlot, newName);
    playgroundSound.playWoodClick();

    const nextSlots = {
      ...state.slots,
      [slotId]: updatedSlot,
    };

    persistCurrentSession({
      ...state,
      slots: nextSlots,
      selectedSlotId: slotId,
    });

    set({
      slots: nextSlots,
      selectedSlotId: slotId,
      mutationLog: [event, ...state.mutationLog].slice(0, 8),
    });
  },

  resetSimulatorSlots: () => {
    const state = get();
    playgroundSound.playResetWhoosh();
    const freshSlots = cloneInitialSlots();

    persistCurrentSession({
      ...state,
      slots: freshSlots,
    });

    set({
      slots: freshSlots,
      mutationLog: [],
      lastValidationResult: null,
    });
  },

  setActiveMissionIndex: (index) => {
    const state = get();
    const mission = VARIABLE_CHALLENGE_MISSIONS[index];
    const nextSlot = mission ? mission.targetSlotId : 'score';
    playgroundSound.playWoodClick();

    persistCurrentSession({
      ...state,
      activeMissionIndex: index,
      selectedSlotId: nextSlot,
    });

    set({
      activeMissionIndex: index,
      selectedSlotId: nextSlot,
      lastValidationResult: null,
    });
  },

  verifyCurrentMission: () => {
    const state = get();
    const mission = VARIABLE_CHALLENGE_MISSIONS[state.activeMissionIndex];
    const result = validateChallengeMission(mission, state.slots);

    if (result.passed) {
      playgroundSound.playChallengeSuccess();
    } else {
      playgroundSound.playChallengeFail();
    }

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

  // ============================================================================
  // LOGIC LAB ACTIONS
  // ============================================================================
  updateLogicState: (patch) => {
    const state = get();
    const nextLogicState: LogicLabState = {
      ...state.logicState,
      ...patch,
      tinggiBadan:
        patch.tinggiBadan !== undefined
          ? clampHeight(patch.tinggiBadan)
          : state.logicState.tinggiBadan,
    };

    if (patch.tinggiBadan !== undefined) {
      const ratio = (nextLogicState.tinggiBadan - 80) / 80;
      playgroundSound.playValueTick(ratio);
    } else if (patch.punyaTiket !== undefined) {
      playgroundSound.playSwitchToggle(patch.punyaTiket);
    } else if (patch.negateTicket !== undefined) {
      playgroundSound.playSwitchToggle(!patch.negateTicket);
    } else {
      playgroundSound.playWoodClick();
    }

    const newCount = state.progress.logicExperimentMutationsCount + 1;
    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      logicExperimentMutationsCount: newCount,
      logicExperimentCompleted: state.progress.logicExperimentCompleted || newCount >= 2,
    });

    persistCurrentSession({
      ...state,
      logicState: nextLogicState,
    });

    set({
      logicState: nextLogicState,
      lastLogicValidationResult: null,
      progress: updatedProgress,
    });
  },

  resetLogicState: () => {
    const state = get();
    playgroundSound.playResetWhoosh();
    const freshLogic = createDefaultLogicState();

    persistCurrentSession({
      ...state,
      logicState: freshLogic,
    });

    set({
      logicState: freshLogic,
      lastLogicValidationResult: null,
      logicLaunchTick: state.logicLaunchTick + 1,
    });
  },

  triggerLogicMarbleLaunch: () => {
    playgroundSound.playStationSelect('speed');
    set((state) => ({ logicLaunchTick: state.logicLaunchTick + 1 }));
  },

  setActiveLogicLessonIndex: (index) => {
    const state = get();
    playgroundSound.playWoodClick();
    persistCurrentSession({
      ...state,
      activeLogicLessonIndex: index,
    });
    set({ activeLogicLessonIndex: index });
  },

  completeLogicLearnStage: () => {
    const state = get();
    playgroundSound.playChallengeSuccess();

    const updatedProgress = saveProgressToStorage({
      ...state.progress,
      logicLearnCompleted: true,
      lastStage: 'experiment',
    });

    persistCurrentSession({
      ...state,
      activeStage: 'experiment',
    });

    set({
      activeStage: 'experiment',
      progress: updatedProgress,
    });
  },

  setActiveLogicMissionIndex: (index) => {
    const state = get();
    const mission = LOGIC_CHALLENGE_MISSIONS[index];
    playgroundSound.playWoodClick();

    const nextLogicState = mission?.presetState
      ? { ...state.logicState, ...mission.presetState }
      : state.logicState;

    persistCurrentSession({
      ...state,
      activeLogicMissionIndex: index,
      logicState: nextLogicState,
    });

    set({
      activeLogicMissionIndex: index,
      logicState: nextLogicState,
      lastLogicValidationResult: null,
    });
  },

  verifyCurrentLogicMission: () => {
    const state = get();
    const mission = LOGIC_CHALLENGE_MISSIONS[state.activeLogicMissionIndex];
    const result = validateLogicChallengeMission(mission, state.logicState);

    if (result.passed) {
      playgroundSound.playChallengeSuccess();
    } else {
      playgroundSound.playChallengeFail();
    }

    let updatedProgress = state.progress;
    if (result.passed) {
      const completedSet = new Set(state.progress.completedLogicChallengeIds);
      completedSet.add(mission.id);
      updatedProgress = saveProgressToStorage({
        ...state.progress,
        completedLogicChallengeIds: Array.from(completedSet),
      });
    }

    set({
      lastLogicValidationResult: result,
      logicLaunchTick: state.logicLaunchTick + 1,
      progress: updatedProgress,
    });

    return result;
  },

  resetAllProgress: () => {
    const state = get();
    playgroundSound.playResetWhoosh();
    const freshProgress = resetProgressInStorage();
    const freshSession = resetSessionInStorage({
      soundEnabled: state.soundEnabled,
      viewMode: state.viewMode,
    });
    const freshSlots = cloneInitialSlots();
    const freshLogic = createDefaultLogicState();

    set({
      activeZone: freshSession.activeZone,
      activeStage: freshSession.activeStage,
      slots: freshSlots,
      selectedSlotId: 'score',
      activeLessonCardIndex: 0,
      activeMissionIndex: 0,
      mutationLog: [],
      lastValidationResult: null,
      logicState: freshLogic,
      activeLogicLessonIndex: 0,
      activeLogicMissionIndex: 0,
      lastLogicValidationResult: null,
      progress: freshProgress,
    });
  },
}));


