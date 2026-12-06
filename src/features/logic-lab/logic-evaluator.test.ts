import { describe, expect, it } from 'vitest';
import {
  createDefaultLogicState,
  evaluateLogicState,
  generateLogicCppProgram,
} from '@/features/logic-lab/logic-evaluator';
import { LOGIC_CHALLENGE_MISSIONS } from '@/content/challenges/logic-challenges';
import { validateLogicChallengeMission } from '@/lib/validation/logic-challenge-validator';

describe('Logic Lab Boolean Evaluator & Challenge Validator', () => {
  it('evaluates && (AND) accurately for both true and false branches', () => {
    const state = createDefaultLogicState(); // 135 >= 120 && true
    const passRes = evaluateLogicState(state);
    expect(passRes.leftResult).toBe(true);
    expect(passRes.rightResult).toBe(true);
    expect(passRes.finalResult).toBe(true);
    expect(passRes.activeBranch).toBe('if');

    const failRes = evaluateLogicState({ ...state, punyaTiket: false });
    expect(failRes.finalResult).toBe(false);
    expect(failRes.activeBranch).toBe('else');
  });

  it('evaluates || (OR) and ! (NOT) negation properly', () => {
    const base = createDefaultLogicState();
    const orPass = evaluateLogicState({
      ...base,
      tinggiBadan: 100,
      logicalOp: '||',
      punyaTiket: true,
    });
    expect(orPass.leftResult).toBe(false);
    expect(orPass.rightResult).toBe(true);
    expect(orPass.finalResult).toBe(true);

    const negatedFail = evaluateLogicState({
      ...base,
      tinggiBadan: 140,
      logicalOp: '&&',
      punyaTiket: true,
      negateTicket: true,
    });
    expect(negatedFail.rightExpression).toBe('!punyaTiket');
    expect(negatedFail.rightResult).toBe(false);
    expect(negatedFail.finalResult).toBe(false);
    expect(negatedFail.activeBranch).toBe('else');
  });

  it('validates all 3 progressive Logic Lab missions cleanly', () => {
    const m1Fail = validateLogicChallengeMission(LOGIC_CHALLENGE_MISSIONS[0], {
      ...createDefaultLogicState(),
      tinggiBadan: 105,
      punyaTiket: false,
    });
    expect(m1Fail.passed).toBe(false);

    const m1Pass = validateLogicChallengeMission(LOGIC_CHALLENGE_MISSIONS[0], {
      ...createDefaultLogicState(),
      tinggiBadan: 130,
      punyaTiket: true,
    });
    expect(m1Pass.passed).toBe(true);

    const m2Pass = validateLogicChallengeMission(LOGIC_CHALLENGE_MISSIONS[1], {
      ...createDefaultLogicState(),
      tinggiBadan: 100,
      logicalOp: '||',
      punyaTiket: true,
    });
    expect(m2Pass.passed).toBe(true);

    const m3Pass = validateLogicChallengeMission(LOGIC_CHALLENGE_MISSIONS[2], {
      ...createDefaultLogicState(),
      tinggiBadan: 140,
      logicalOp: '&&',
      punyaTiket: true,
      negateTicket: true,
    });
    expect(m3Pass.passed).toBe(true);
  });

  it('generates valid C++ if-else code snippet reflecting current state', () => {
    const code = generateLogicCppProgram({
      ...createDefaultLogicState(),
      tinggiBadan: 110,
      logicalOp: '||',
      punyaTiket: true,
      negateTicket: false,
    });
    expect(code).toContain('int tinggiBadan = 110;');
    expect(code).toContain('if (tinggiBadan >= 120 || punyaTiket)');
  });
});
