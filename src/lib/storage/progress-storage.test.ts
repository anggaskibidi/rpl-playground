import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  extractSlotSnapshots,
  loadSessionFromStorage,
  resetSessionInStorage,
  restoreSlotsFromSession,
  saveSessionToStorage,
  SESSION_STORAGE_KEY,
} from '@/lib/storage/progress-storage';
import {
  cloneInitialSlots,
  updateVariableSlotName,
  updateVariableSlotValue,
} from '@/features/variable-lab/variable-simulator';
import { playgroundSound } from '@/lib/audio/sound-engine';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('Session Persistence & Sound Engine Safety', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves and restores active zone, stage, sound preference, and variable values across reloads', () => {
    const mockStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: mockStorage });

    const slots = cloneInitialSlots();
    slots.score = updateVariableSlotValue(slots.score, 75).updatedSlot;
    slots.score = updateVariableSlotName(slots.score, 'xpPoints').updatedSlot;
    slots.playerName = updateVariableSlotValue(slots.playerName, 'Siti_RPL').updatedSlot;
    slots.isPortalReady = updateVariableSlotValue(slots.isPortalReady, true).updatedSlot;

    saveSessionToStorage({
      activeZone: 'variable-lab',
      activeStage: 'experiment',
      viewMode: '3d',
      selectedSlotId: 'playerName',
      activeLessonCardIndex: 2,
      activeMissionIndex: 1,
      activeLogicLessonIndex: 1,
      activeLogicMissionIndex: 2,
      logicState: {
        tinggiBadan: 135,
        batasTinggi: 120,
        comparisonOp: '>=',
        punyaTiket: false,
        logicalOp: '||',
        negateTicket: true,
      },
      soundEnabled: false,
      slotSnapshots: extractSlotSnapshots(slots),
    });

    const loaded = loadSessionFromStorage();
    expect(loaded.activeZone).toBe('variable-lab');
    expect(loaded.activeStage).toBe('experiment');
    expect(loaded.selectedSlotId).toBe('playerName');
    expect(loaded.activeLessonCardIndex).toBe(2);
    expect(loaded.activeMissionIndex).toBe(1);
    expect(loaded.activeLogicLessonIndex).toBe(1);
    expect(loaded.activeLogicMissionIndex).toBe(2);
    expect(loaded.logicState.tinggiBadan).toBe(135);
    expect(loaded.logicState.logicalOp).toBe('||');
    expect(loaded.logicState.punyaTiket).toBe(false);
    expect(loaded.logicState.negateTicket).toBe(true);
    expect(loaded.soundEnabled).toBe(false);

    const restoredSlots = restoreSlotsFromSession(cloneInitialSlots(), loaded.slotSnapshots);
    expect(restoredSlots.score.value).toBe(75);
    expect(restoredSlots.score.name).toBe('xpPoints');
    expect(restoredSlots.playerName.value).toBe('Siti_RPL');
    expect(restoredSlots.isPortalReady.value).toBe(true);
  });

  it('safely falls back to defaults on corrupted storage and clamps invalid slot values', () => {
    const mockStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: mockStorage });

    mockStorage.setItem(SESSION_STORAGE_KEY, '{broken-json');
    const fallback = loadSessionFromStorage();
    expect(fallback.activeZone).toBe('main-hub');
    expect(fallback.soundEnabled).toBe(true);
    expect(fallback.logicState.tinggiBadan).toBe(135);
    expect(fallback.logicState.logicalOp).toBe('&&');

    const restored = restoreSlotsFromSession(cloneInitialSlots(), {
      score: {
        name: 'hacked;drop',
        value: 9999,
        previousValue: 10,
        historyCount: 3,
      },
      speed: {
        name: 'speed',
        value: -50,
        previousValue: 1.5,
        historyCount: 2,
      },
    });
    expect(restored.score.name).toBe('score');
    expect(restored.score.value).toBe(100);
    expect(restored.speed.value).toBe(0.5);
  });

  it('preserves user soundEnabled choice when resetting session progress', () => {
    const mockStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: mockStorage });

    const reset = resetSessionInStorage({ soundEnabled: false, viewMode: '2d' });
    expect(reset.activeZone).toBe('main-hub');
    expect(reset.soundEnabled).toBe(false);
    expect(reset.viewMode).toBe('2d');
  });

  it('keeps procedural sound engine safely callable in headless/Node environments', () => {
    playgroundSound.setEnabled(true);
    expect(playgroundSound.isEnabled()).toBe(true);
    expect(() => {
      playgroundSound.playWoodClick();
      playgroundSound.playPortalEnter(true);
      playgroundSound.playStationSelect('score');
      playgroundSound.playValueTick(0.6);
      playgroundSound.playStringPop();
      playgroundSound.playSwitchToggle(true);
      playgroundSound.playChallengeSuccess();
      playgroundSound.playChallengeFail();
      playgroundSound.playLockedTap();
      playgroundSound.playResetWhoosh();
    }).not.toThrow();
  });
});
