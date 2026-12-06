import {
  ChallengeMission,
  ChallengeValidationResult,
  VariableSlot,
  VariableSlotId,
} from '@/types/learning';
import { formatCppLiteral } from '@/features/variable-lab/variable-simulator';

/**
 * Validates the current simulator state against a specific challenge mission.
 * Uses explicit rule evaluation without eval() or Function().
 */
export function validateChallengeMission(
  mission: ChallengeMission,
  slots: Record<VariableSlotId, VariableSlot>
): ChallengeValidationResult {
  const slot = slots[mission.targetSlotId];
  const actualLiteral = formatCppLiteral(slot.type, slot.value);
  const actualCpp = `${slot.type} ${slot.name} = ${actualLiteral};`;

  if (mission.id === 'mission-1-int-score') {
    const passed = slot.type === 'int' && Number(slot.value) === 100;
    return {
      missionId: mission.id,
      passed,
      headline: passed
        ? 'Misi 01 Berhasil: Kapsul int Mencapai 100!'
        : 'Nilai Variabel score Belum Tepat 100',
      explanation: passed
        ? mission.successExplanation
        : `Saat ini variabel ${slot.name} masih bernilai ${slot.value}. Di C++, agar target terpenuhi, kita perlu memberikan nilai bulat 100 ke dalam kapsul ${slot.name} (selisih ${100 - Number(slot.value)} poin lagi).`,
      expectedCpp: `int ${slot.name} = 100;`,
      actualCpp,
    };
  }

  if (mission.id === 'mission-2-string-identity') {
    const strVal = String(slot.value).trim();
    const isDifferentFromDefault =
      strVal.toLowerCase() !== 'kadet_rpl' && strVal.toLowerCase() !== 'tanpa_nama';
    const isLongEnough = strVal.length >= 3;
    const passed = slot.type === 'string' && isDifferentFromDefault && isLongEnough;

    let failReason = '';
    if (!isDifferentFromDefault) {
      failReason = `Nilai kapsul string masih menggunakan teks bawaan "${strVal}". Cobalah ganti dengan nama panggilanmu sendiri agar terjadi proses assignment nilai baru.`;
    } else if (!isLongEnough) {
      failReason = `Teks "${strVal}" terlalu pendek (${strVal.length} karakter). Masukkan minimal 3 karakter huruf atau angka.`;
    }

    return {
      missionId: mission.id,
      passed,
      headline: passed
        ? `Misi 02 Berhasil: Identitas "${strVal}" Terdaftar!`
        : 'Identitas String Belum Diperbarui',
      explanation: passed ? mission.successExplanation : failReason,
      expectedCpp: `string ${slot.name} = "NamaKamu";`,
      actualCpp,
    };
  }

  if (mission.id === 'mission-3-bool-portal') {
    const passed = slot.type === 'bool' && slot.value === true;
    return {
      missionId: mission.id,
      passed,
      headline: passed
        ? 'Misi 03 Berhasil: Saklar Boolean Aktif (true)!'
        : 'Saklar Boolean Masih Bernilai false',
      explanation: passed
        ? mission.successExplanation
        : `Saat ini ${slot.name} masih bernilai false (nonaktif). Di C++, kondisi gerbang hanya akan terbuka jika variabel boolean diubah menjadi true.`,
      expectedCpp: `bool ${slot.name} = true;`,
      actualCpp,
    };
  }

  return {
    missionId: mission.id,
    passed: false,
    headline: 'Misi Tidak Dikenali',
    explanation: 'Silakan pilih salah satu misi yang tersedia.',
    expectedCpp: '',
    actualCpp,
  };
}
