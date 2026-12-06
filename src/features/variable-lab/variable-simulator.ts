import {
  CppDataType,
  VariableMutationEvent,
  VariableSlot,
  VariableSlotId,
} from '@/types/learning';

export const INITIAL_VARIABLE_SLOTS: Record<VariableSlotId, VariableSlot> = {
  score: {
    id: 'score',
    name: 'score',
    allowedNames: ['score', 'totalScore', 'xpPoints', 'energyLevel'],
    type: 'int',
    value: 25,
    previousValue: 10,
    initialValue: 25,
    min: 0,
    max: 100,
    step: 5,
    unitLabel: 'poin bulat',
    description:
      'Menyimpan bilangan bulat (tanpa koma) seperti skor permainan, jumlah nyawa, atau level.',
    memoryAddress: '0x7FF01A',
    historyCount: 1,
    lastExplanation:
      'Variabel int score baru saja diubah dari 10 menjadi 25. Nilai lama (10) digantikan di alamat memori 0x7FF01A.',
    accentHex: '#e85d75',
  },
  speed: {
    id: 'speed',
    name: 'thrusterSpeed',
    allowedNames: ['thrusterSpeed', 'gravityRatio', 'chargeRate', 'sensorScale'],
    type: 'float',
    value: 2.5,
    previousValue: 1.0,
    initialValue: 2.5,
    min: 0.5,
    max: 5.0,
    step: 0.25,
    unitLabel: 'putaran/detik',
    description:
      'Menyimpan angka pecahan/desimal untuk pengukuran presisi seperti kecepatan putar komidi putar taman.',
    memoryAddress: '0x7FF02B',
    historyCount: 1,
    lastExplanation:
      'Variabel float thrusterSpeed menyimpan angka desimal 2.5. Berbeda dengan int, tipe float mempertahankan nilai di belakang titik desimal.',
    accentHex: '#2a9d8f',
  },
  playerName: {
    id: 'playerName',
    name: 'pilotName',
    allowedNames: ['pilotName', 'studentHandle', 'capsuleTag', 'moduleCode'],
    type: 'string',
    value: 'Kadet_RPL',
    previousValue: null,
    initialValue: 'Kadet_RPL',
    unitLabel: 'teks karakter',
    description:
      'Menyimpan rangkaian karakter teks yang diapit tanda kutip ganda ("...").',
    memoryAddress: '0x7FF03C',
    historyCount: 0,
    lastExplanation:
      'Variabel string pilotName diinisialisasi dengan teks "Kadet_RPL". Di C++, nilai string wajib ditulis di dalam tanda kutip ganda.',
    accentHex: '#e08e26',
  },
  isPortalReady: {
    id: 'isPortalReady',
    name: 'isPortalReady',
    allowedNames: ['isPortalReady', 'isCoreLocked', 'hasAccessKey', 'isShieldActive'],
    type: 'bool',
    value: false,
    previousValue: null,
    initialValue: false,
    unitLabel: 'status logika',
    description:
      'Hanya memiliki dua kemungkinan nilai logika: true (gerbang terbuka) atau false (gerbang tertutup).',
    memoryAddress: '0x7FF04D',
    historyCount: 0,
    lastExplanation:
      'Variabel bool isPortalReady saat ini bernilai false (palang gerbang taman tertutup). Ubah ke true untuk membuka gerbang taman.',
    accentHex: '#3a873e',
  },
};

export function cloneInitialSlots(): Record<VariableSlotId, VariableSlot> {
  return {
    score: { ...INITIAL_VARIABLE_SLOTS.score },
    speed: { ...INITIAL_VARIABLE_SLOTS.speed },
    playerName: { ...INITIAL_VARIABLE_SLOTS.playerName },
    isPortalReady: { ...INITIAL_VARIABLE_SLOTS.isPortalReady },
  };
}

/**
 * Formats a variable's value into valid C++ literal syntax.
 */
export function formatCppLiteral(type: CppDataType, value: number | string | boolean): string {
  switch (type) {
    case 'int':
      return `${Math.round(Number(value))}`;
    case 'float': {
      const num = Number(value);
      const formatted = Number.isInteger(num) ? `${num}.0` : `${Number(num.toFixed(2))}`;
      return `${formatted}f`;
    }
    case 'string': {
      const safeStr = String(value).replace(/"/g, '').trim() || 'Tanpa_Nama';
      return `"${safeStr}"`;
    }
    case 'bool':
      return Boolean(value) ? 'true' : 'false';
  }
}

/**
 * Generates the C++ declaration + assignment snippet for a single variable slot.
 */
export function generateSlotCppSnippet(slot: VariableSlot): string {
  const initialLiteral = formatCppLiteral(slot.type, slot.initialValue);
  const currentLiteral = formatCppLiteral(slot.type, slot.value);

  if (slot.previousValue === null && slot.value === slot.initialValue) {
    return `${slot.type} ${slot.name} = ${currentLiteral};`;
  }

  const prevLiteral =
    slot.previousValue !== null
      ? formatCppLiteral(slot.type, slot.previousValue)
      : initialLiteral;

  return `${slot.type} ${slot.name} = ${prevLiteral};\n${slot.name} = ${currentLiteral};`;
}

/**
 * Generates a complete beginner-friendly C++ program reflecting all 4 active capsules.
 */
export function generateFullLabCppCode(slots: Record<VariableSlotId, VariableSlot>): string {
  return [
    '#include <iostream>',
    '#include <string>',
    'using namespace std;',
    '',
    'int main() {',
    `    int ${slots.score.name} = ${formatCppLiteral('int', slots.score.value)};`,
    `    float ${slots.speed.name} = ${formatCppLiteral('float', slots.speed.value)};`,
    `    string ${slots.playerName.name} = ${formatCppLiteral('string', slots.playerName.value)};`,
    `    bool ${slots.isPortalReady.name} = ${formatCppLiteral('bool', slots.isPortalReady.value)};`,
    '    return 0;',
    '}',
  ].join('\n');
}

/**
 * Pure function that sanitizes and applies a value update to a variable slot.
 * Never uses eval() or arbitrary code execution.
 */
export function updateVariableSlotValue(
  slot: VariableSlot,
  rawInput: number | string | boolean
): { updatedSlot: VariableSlot; event: VariableMutationEvent } {
  let sanitizedValue: number | string | boolean = slot.value;
  let explanation = '';

  if (slot.type === 'int') {
    const parsed = Number(rawInput);
    const bounded = Math.max(
      slot.min ?? 0,
      Math.min(slot.max ?? 100, Number.isNaN(parsed) ? 0 : Math.round(parsed))
    );
    sanitizedValue = bounded;
    const wasDecimal = !Number.isInteger(parsed) && !Number.isNaN(parsed);
    explanation = wasDecimal
      ? `Karena tipe datanya int (bilangan bulat), angka pecahan otomatis dibulatkan menjadi ${bounded}. Nilai sebelumnya (${slot.value}) digantikan di memori.`
      : `Assignment ${slot.name} = ${bounded}; mengganti nilai lama (${slot.value}) di alamat memori ${slot.memoryAddress} dengan bilangan bulat ${bounded}.`;
  } else if (slot.type === 'float') {
    const parsed = Number(rawInput);
    const bounded = Math.max(
      slot.min ?? 0.5,
      Math.min(slot.max ?? 5.0, Number.isNaN(parsed) ? 1.0 : Number(parsed.toFixed(2)))
    );
    sanitizedValue = bounded;
    explanation = `Variabel float ${slot.name} diperbarui dari ${slot.value} menjadi ${bounded}. Tipe float menyimpan presisi angka desimal di memori.`;
  } else if (slot.type === 'string') {
    const cleaned = String(rawInput)
      .replace(/["<>\\;]/g, '')
      .slice(0, 22)
      .trim();
    sanitizedValue = cleaned.length > 0 ? cleaned : 'Siswa_RPL';
    explanation = `Teks di dalam variabel string ${slot.name} diubah dari "${slot.value}" menjadi "${sanitizedValue}". Tanda kutip ganda memberi tahu C++ bahwa ini adalah data teks, bukan nama variabel lain.`;
  } else if (slot.type === 'bool') {
    sanitizedValue = Boolean(rawInput);
    explanation = sanitizedValue
      ? `Nilai bool ${slot.name} diubah menjadi true (1). Kapsul mendeteksi sinyal logika BENAR sehingga kunci energi terbuka!`
      : `Nilai bool ${slot.name} diubah menjadi false (0). Sinyal logika SALAH membuat kapsul kembali ke mode terkunci.`;
  }

  const cppStatement = `${slot.name} = ${formatCppLiteral(slot.type, sanitizedValue)};`;

  const updatedSlot: VariableSlot = {
    ...slot,
    previousValue: slot.value,
    value: sanitizedValue,
    historyCount: slot.historyCount + 1,
    lastExplanation: explanation,
  };

  const event: VariableMutationEvent = {
    slotId: slot.id,
    field: 'value',
    oldValue: slot.value,
    newValue: sanitizedValue,
    cppStatement,
    explanationId: explanation,
    timestamp: Date.now(),
  };

  return { updatedSlot, event };
}

/**
 * Pure function to rename a variable using one of the safe identifier options.
 */
export function updateVariableSlotName(
  slot: VariableSlot,
  requestedName: string
): { updatedSlot: VariableSlot; event: VariableMutationEvent } {
  const safeName = slot.allowedNames.includes(requestedName)
    ? requestedName
    : slot.allowedNames[0];

  const explanation = `Nama identifier variabel diubah dari "${slot.name}" menjadi "${safeName}". Perhatikan bahwa mengganti nama label variabel tidak mengubah isi datanya (${formatCppLiteral(slot.type, slot.value)}).`;

  const updatedSlot: VariableSlot = {
    ...slot,
    name: safeName,
    lastExplanation: explanation,
  };

  const event: VariableMutationEvent = {
    slotId: slot.id,
    field: 'name',
    oldValue: slot.name,
    newValue: safeName,
    cppStatement: `${slot.type} ${safeName} = ${formatCppLiteral(slot.type, slot.value)};`,
    explanationId: explanation,
    timestamp: Date.now(),
  };

  return { updatedSlot, event };
}
