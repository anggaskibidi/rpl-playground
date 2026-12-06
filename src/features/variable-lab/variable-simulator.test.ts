import { describe, expect, it } from 'vitest';
import {
  cloneInitialSlots,
  formatCppLiteral,
  updateVariableSlotName,
  updateVariableSlotValue,
} from '@/features/variable-lab/variable-simulator';
import { VARIABLE_CHALLENGE_MISSIONS } from '@/content/challenges/variable-challenges';
import { validateChallengeMission } from '@/lib/validation/challenge-validator';

describe('Variable Lab Simulator & Challenge Validator', () => {
  it('rounds float values when assigned to an int slot and preserves previousValue', () => {
    const slots = cloneInitialSlots();
    const { updatedSlot } = updateVariableSlotValue(slots.score, 74.6);

    expect(updatedSlot.value).toBe(75);
    expect(updatedSlot.previousValue).toBe(25);
    expect(updatedSlot.historyCount).toBe(2);
  });

  it('formats C++ literals accurately across int, float, string, and bool', () => {
    expect(formatCppLiteral('int', 100)).toBe('100');
    expect(formatCppLiteral('float', 2.5)).toBe('2.5f');
    expect(formatCppLiteral('string', 'Budi_RPL')).toBe('"Budi_RPL"');
    expect(formatCppLiteral('bool', true)).toBe('true');
  });

  it('only allows whitelisted safe variable identifiers when renaming', () => {
    const slots = cloneInitialSlots();
    const { updatedSlot: validRename } = updateVariableSlotName(slots.score, 'xpPoints');
    expect(validRename.name).toBe('xpPoints');

    const { updatedSlot: invalidRename } = updateVariableSlotName(
      slots.score,
      'invalid; drop table'
    );
    expect(invalidRename.name).toBe('score');
  });

  it('validates Mission 1 (int score == 100), Mission 2 (string), and Mission 3 (bool)', () => {
    const slots = cloneInitialSlots();

    // Mission 1 fails initially (score is 25)
    const m1Initial = validateChallengeMission(VARIABLE_CHALLENGE_MISSIONS[0], slots);
    expect(m1Initial.passed).toBe(false);

    // Update score to 100 -> Mission 1 passes
    slots.score = updateVariableSlotValue(slots.score, 100).updatedSlot;
    const m1Passed = validateChallengeMission(VARIABLE_CHALLENGE_MISSIONS[0], slots);
    expect(m1Passed.passed).toBe(true);

    // Update string to "Raka_RPL" -> Mission 2 passes
    slots.playerName = updateVariableSlotValue(slots.playerName, 'Raka_RPL').updatedSlot;
    const m2Passed = validateChallengeMission(VARIABLE_CHALLENGE_MISSIONS[1], slots);
    expect(m2Passed.passed).toBe(true);

    // Update bool to true -> Mission 3 passes
    slots.isPortalReady = updateVariableSlotValue(slots.isPortalReady, true).updatedSlot;
    const m3Passed = validateChallengeMission(VARIABLE_CHALLENGE_MISSIONS[2], slots);
    expect(m3Passed.passed).toBe(true);
  });
});
