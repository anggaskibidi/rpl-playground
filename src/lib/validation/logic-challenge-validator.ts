import {
  ChallengeValidationResult,
  LogicChallengeMission,
  LogicLabState,
} from '@/types/learning';
import { evaluateLogicState } from '@/features/logic-lab/logic-evaluator';

/**
 * Pure validator for Logic Lab's 3 progressive missions.
 * Returns detailed beginner-friendly Indonesian feedback explaining WHY
 * the current condition passes or fails.
 */
export function validateLogicChallengeMission(
  mission: LogicChallengeMission,
  state: LogicLabState
): ChallengeValidationResult {
  const evalResult = evaluateLogicState(state);
  const actualCpp = `if (${evalResult.cppCondition}) // -> ${evalResult.finalResult} (${evalResult.activeBranch.toUpperCase()})`;

  if (mission.id === 'logic-m1-and-gate') {
    const passed =
      state.comparisonOp === '>=' &&
      state.logicalOp === '&&' &&
      !state.negateTicket &&
      state.tinggiBadan >= state.batasTinggi &&
      state.punyaTiket &&
      evalResult.finalResult;

    return {
      missionId: mission.id,
      passed,
      headline: passed
        ? 'Misi 1 Lulus! Gerbang Ketat (&&) Terbuka'
        : 'Belum tepat — cek lagi syarat && (DAN)',
      explanation: passed
        ? mission.successExplanation
        : `Saat ini tinggiBadan = ${state.tinggiBadan}, operator = ${state.logicalOp}, punyaTiket = ${state.punyaTiket}${state.negateTicket ? ' (dinegasikan !)' : ''}. Pastikan tinggiBadan >= 120, operator &&, punyaTiket = true, dan tanpa negasi (!).`,
      expectedCpp: 'if (tinggiBadan >= 120 && punyaTiket) // -> true (IF)',
      actualCpp,
    };
  }

  if (mission.id === 'logic-m2-or-gate') {
    const passed =
      state.comparisonOp === '>=' &&
      state.logicalOp === '||' &&
      !state.negateTicket &&
      state.tinggiBadan < state.batasTinggi &&
      state.punyaTiket &&
      evalResult.finalResult;

    return {
      missionId: mission.id,
      passed,
      headline: passed
        ? 'Misi 2 Lulus! Operator || (ATAU) Berhasil Meloloskan!'
        : 'Belum tepat — perhatikan syarat tinggi < 120 dan operator ||',
      explanation: passed
        ? mission.successExplanation
        : `Di misi ini, biarkan tinggiBadan di bawah 120 cm (sekarang ${state.tinggiBadan} cm), gunakan perbandingan ">=" dan punyaTiket = true (tanpa !), lalu ubah operator logika ke || (ATAU) supaya salah satu syarat true sudah cukup!`,
      expectedCpp: 'if (tinggiBadan >= 120 || punyaTiket) // tinggi < 120 -> true (IF)',
      actualCpp,
    };
  }

  if (mission.id === 'logic-m3-else-branch') {
    const passed =
      state.comparisonOp === '>=' &&
      state.logicalOp === '&&' &&
      state.tinggiBadan >= state.batasTinggi &&
      state.punyaTiket &&
      state.negateTicket &&
      !evalResult.finalResult;

    return {
      missionId: mission.id,
      passed,
      headline: passed
        ? 'Misi 3 Lulus! Operator ! Membalik Kondisi ke Jalur ELSE'
        : 'Belum tepat — aktifkan negasi !punyaTiket dengan operator &&',
      explanation: passed
        ? mission.successExplanation
        : `Pastikan tinggiBadan >= 120 (sekarang ${state.tinggiBadan}), operator &&, punyaTiket = true, lalu aktifkan saklar Negasi (!punyaTiket) agar hasilnya berbalik menjadi false dan masuk ke blok ELSE.`,
      expectedCpp: 'if (tinggiBadan >= 120 && !punyaTiket) // -> false (ELSE)',
      actualCpp,
    };
  }

  return {
    missionId: mission.id,
    passed: false,
    headline: 'Misi tidak dikenal',
    explanation: 'Silakan pilih salah satu dari 3 misi Logic Lab yang tersedia.',
    expectedCpp: '',
    actualCpp,
  };
}
