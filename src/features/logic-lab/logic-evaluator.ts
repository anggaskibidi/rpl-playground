import {
  ComparisonOperator,
  LogicEvaluationResult,
  LogicLabState,
  LogicalOperator,
} from '@/types/learning';

export function createDefaultLogicState(): LogicLabState {
  return {
    tinggiBadan: 135,
    batasTinggi: 120,
    comparisonOp: '>=',
    punyaTiket: true,
    logicalOp: '&&',
    negateTicket: false,
  };
}

export function clampHeight(rawHeight: number): number {
  if (!Number.isFinite(rawHeight)) return 135;
  return Math.max(80, Math.min(160, Math.round(rawHeight)));
}

export function evaluateComparison(
  left: number,
  op: ComparisonOperator,
  right: number
): boolean {
  switch (op) {
    case '>=':
      return left >= right;
    case '>':
      return left > right;
    case '<':
      return left < right;
    case '==':
      return left === right;
  }
}

export function combineBooleanConditions(
  left: boolean,
  op: LogicalOperator,
  right: boolean
): boolean {
  return op === '&&' ? left && right : left || right;
}

/**
 * Pure TypeScript C++ Boolean & If-Else Branch Evaluator.
 * Evaluates both sides of the condition independently so beginner students
 * can trace step-by-step WHY the computer picks the `if` or `else` slide.
 */
export function evaluateLogicState(state: LogicLabState): LogicEvaluationResult {
  const safeHeight = clampHeight(state.tinggiBadan);
  const leftResult = evaluateComparison(safeHeight, state.comparisonOp, state.batasTinggi);
  const rightResult = state.negateTicket ? !state.punyaTiket : state.punyaTiket;
  const finalResult = combineBooleanConditions(leftResult, state.logicalOp, rightResult);

  const leftExpression = `tinggiBadan ${state.comparisonOp} ${state.batasTinggi}`;
  const rightExpression = state.negateTicket ? '!punyaTiket' : 'punyaTiket';
  const cppCondition = `${leftExpression} ${state.logicalOp} ${rightExpression}`;
  const activeBranch = finalResult ? 'if' : 'else';

  const branchActionLabel = finalResult
    ? 'Jalur IF (TRUE) — Meluncur ke Perosotan Oranye!'
    : 'Jalur ELSE (FALSE) — Dialihkan ke Perosotan Toska!';

  const opWord = state.logicalOp === '&&' ? 'DAN (&&)' : 'ATAU (||)';
  const opRule =
    state.logicalOp === '&&'
      ? finalResult
        ? 'Karena memakai && (DAN), kedua syarat harus true — dan keduanya terpenuhi!'
        : 'Karena memakai && (DAN), cukup satu saja yang false maka hasil akhirnya langsung false.'
      : finalResult
      ? 'Karena memakai || (ATAU), cukup minimal satu syarat bernilai true agar hasilnya true!'
      : 'Karena memakai || (ATAU), hasil baru false jika kedua syarat sama-sama false.';

  const negateNote = state.negateTicket
    ? ` Operator ! membalik punyaTiket (${state.punyaTiket}) menjadi ${rightResult}.`
    : '';

  const stepByStepExplanation = `Syarat kiri (${safeHeight} ${state.comparisonOp} ${state.batasTinggi}) bernilai ${leftResult}, sedangkan syarat kanan (${rightExpression}) bernilai ${rightResult}.${negateNote} Digabung dengan ${opWord}: ${opRule} Jadi program mengeksekusi blok ${activeBranch.toUpperCase()}.`;

  return {
    leftExpression,
    leftResult,
    rightExpression,
    rightResult,
    cppCondition,
    finalResult,
    activeBranch,
    branchActionLabel,
    stepByStepExplanation,
  };
}

/**
 * Generates clean, readable C++ source code matching the current Logic Lab state.
 */
export function generateLogicCppProgram(state: LogicLabState): string {
  const evalResult = evaluateLogicState(state);
  return [
    '#include <iostream>',
    'using namespace std;',
    '',
    'int main() {',
    `    int tinggiBadan = ${clampHeight(state.tinggiBadan)};`,
    `    bool punyaTiket = ${state.punyaTiket ? 'true' : 'false'};`,
    '',
    `    if (${evalResult.cppCondition}) {`,
    '        cout << "Masuk Perosotan Oranye (Jalur IF)!" << endl;',
    '    } else {',
    '        cout << "Arahkan ke Area Tunggu Toska (Jalur ELSE)." << endl;',
    '    }',
    '',
    '    return 0;',
    '}',
  ].join('\n');
}
