import React from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import {
  evaluateLogicState,
  generateLogicCppProgram,
} from '@/features/logic-lab/logic-evaluator';
import { ComparisonOperator, LogicalOperator } from '@/types/learning';
import { ArrowRight, GitBranch, Play, RotateCcw } from 'lucide-react';

const COMP_OPS: { op: ComparisonOperator; label: string }[] = [
  { op: '>=', label: '>=' },
  { op: '>', label: '>' },
  { op: '<', label: '<' },
  { op: '==', label: '==' },
];

export const LogicExperimentPanel: React.FC = () => {
  const logicState = usePlaygroundStore((s) => s.logicState);
  const updateLogicState = usePlaygroundStore((s) => s.updateLogicState);
  const resetLogicState = usePlaygroundStore((s) => s.resetLogicState);
  const triggerLogicMarbleLaunch = usePlaygroundStore((s) => s.triggerLogicMarbleLaunch);
  const setActiveStage = usePlaygroundStore((s) => s.setActiveStage);

  const evalResult = evaluateLogicState(logicState);

  return (
    <div className="flex flex-col gap-4 text-[#251D18]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#E2D5C1] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5344]">
            <span>Tahap 2 dari 3</span>
            <span aria-hidden="true">·</span>
            <span>Simulator Jembatan If-Else</span>
          </div>
          <h2 className="text-lg font-bold text-[#251D18] mt-0.5">
            Eksperimen Logika Boolean
          </h2>
        </div>

        <button
          type="button"
          onClick={resetLogicState}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#251D18] bg-[#EAE0D0] border-2 border-[#3D2E24] rounded-lg hover:bg-[#dfd2be] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Live Evaluation Banner */}
      <div
        data-testid="logic-result-banner"
        className={`rounded-xl border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] p-3.5 flex flex-col gap-2 ${
          evalResult.finalResult ? 'bg-[#EAF6EC]' : 'bg-[#FDECEF]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
          <span className={evalResult.finalResult ? 'text-[#2B6E30]' : 'text-[#C83750]'}>
            HASIL: {evalResult.finalResult ? 'TRUE -> JALUR IF' : 'FALSE -> JALUR ELSE'}
          </span>
          <button
            type="button"
            onClick={triggerLogicMarbleLaunch}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-sans font-bold bg-[#FFFDF9] text-[#251D18] border-2 border-[#3D2E24] rounded-lg hover:bg-[#FFB703] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3 h-3" />
            <span>Luncurkan Bola</span>
          </button>
        </div>

        {/* Truth Breakdown Step-by-Step */}
        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs pt-1">
          <div className="bg-[#FFFDF9] border border-[#C7B69E] rounded-lg p-2">
            <div className="text-[10px] text-[#6B5344]">Syarat Kiri</div>
            <div className="font-bold text-[#251D18] whitespace-nowrap">
              {logicState.tinggiBadan} {logicState.comparisonOp} {logicState.batasTinggi}
            </div>
            <div
              className={`font-bold mt-0.5 ${
                evalResult.leftResult ? 'text-[#2B6E30]' : 'text-[#C83750]'
              }`}
            >
              {String(evalResult.leftResult)}
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#C7B69E] rounded-lg p-2 flex flex-col justify-center">
            <div className="text-[10px] text-[#6B5344]">Operator</div>
            <div className="text-base font-bold text-[#2A9D8F]">{logicState.logicalOp}</div>
            <div className="text-[10px] font-sans text-[#6B5344]">
              {logicState.logicalOp === '&&' ? 'DAN' : 'ATAU'}
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#C7B69E] rounded-lg p-2">
            <div className="text-[10px] text-[#6B5344]">Syarat Kanan</div>
            <div className="font-bold text-[#251D18] truncate">{evalResult.rightExpression}</div>
            <div
              className={`font-bold mt-0.5 ${
                evalResult.rightResult ? 'text-[#2B6E30]' : 'text-[#C83750]'
              }`}
            >
              {String(evalResult.rightResult)}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Card */}
      <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col gap-4">
        {/* Control 1: Height Slider + Comparison Operator */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#5C4738]">1. Syarat Kiri (int tinggiBadan):</span>
            <span className="font-mono font-bold text-[#D94E64]">
              {logicState.tinggiBadan} cm (batas {logicState.batasTinggi} cm)
            </span>
          </div>

          <input
            type="range"
            aria-label="Pengatur tinggiBadan"
            min={80}
            max={160}
            step={5}
            value={logicState.tinggiBadan}
            onChange={(e) => updateLogicState({ tinggiBadan: Number(e.target.value) })}
            className="w-full accent-[#F58A24] cursor-pointer"
          />

          <div className="flex items-center gap-1.5">
            {[95, 110, 120, 135, 150].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => updateLogicState({ tinggiBadan: preset })}
                className={`flex-1 py-1 text-xs font-mono rounded-lg border-2 transition-colors cursor-pointer ${
                  logicState.tinggiBadan === preset
                    ? 'bg-[#F58A24] text-white border-[#3D2E24] font-bold'
                    : 'bg-[#F5EDE0] border-[#C7B69E] text-[#251D18] hover:border-[#3D2E24]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-[#6B5344] mr-1">Pembanding:</span>
            {COMP_OPS.map(({ op, label }) => (
              <button
                key={op}
                type="button"
                onClick={() => updateLogicState({ comparisonOp: op })}
                className={`flex-1 py-1 text-xs font-mono font-bold rounded-lg border-2 transition-colors cursor-pointer ${
                  logicState.comparisonOp === op
                    ? 'bg-[#FFB703] border-[#3D2E24] text-[#251D18]'
                    : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Control 2: Logical Operator (&& vs ||) */}
        <div className="flex flex-col gap-1.5 border-t border-[#E2D5C1] pt-3">
          <span className="text-xs font-bold text-[#5C4738]">2. Operator Penggabung Logika:</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { op: '&&', label: '&& (DAN — keduanya true)' },
                { op: '||', label: '|| (ATAU — salah satu true)' },
              ] as { op: LogicalOperator; label: string }[]
            ).map((item) => (
              <button
                key={item.op}
                type="button"
                onClick={() => updateLogicState({ logicalOp: item.op })}
                className={`py-2 px-2.5 text-xs font-mono font-bold rounded-lg border-2 transition-colors cursor-pointer ${
                  logicState.logicalOp === item.op
                    ? 'bg-[#2A9D8F] border-[#3D2E24] text-white'
                    : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Control 3: Ticket Boolean + Negation (!) */}
        <div className="flex flex-col gap-2 border-t border-[#E2D5C1] pt-3">
          <span className="text-xs font-bold text-[#5C4738]">
            3. Syarat Kanan (bool punyaTiket) & Operator Negasi (!):
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateLogicState({ punyaTiket: true })}
              className={`py-2 px-3 rounded-lg border-2 text-xs font-mono font-bold transition-colors cursor-pointer ${
                logicState.punyaTiket
                  ? 'bg-[#3A873E] border-[#3D2E24] text-white'
                  : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
              }`}
            >
              punyaTiket = true
            </button>
            <button
              type="button"
              onClick={() => updateLogicState({ punyaTiket: false })}
              className={`py-2 px-3 rounded-lg border-2 text-xs font-mono font-bold transition-colors cursor-pointer ${
                !logicState.punyaTiket
                  ? 'bg-[#E85D75] border-[#3D2E24] text-white'
                  : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
              }`}
            >
              punyaTiket = false
            </button>
          </div>

          <button
            type="button"
            aria-pressed={logicState.negateTicket}
            onClick={() => updateLogicState({ negateTicket: !logicState.negateTicket })}
            className={`w-full py-2 px-3 rounded-lg border-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between ${
              logicState.negateTicket
                ? 'bg-[#FFB703] border-[#3D2E24] text-[#251D18]'
                : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
            }`}
          >
            <span>Pakai Operator Negasi (!punyaTiket)</span>
            <span className="font-mono">{logicState.negateTicket ? 'AKTIF (!)' : 'MATI'}</span>
          </button>
        </div>

        {/* Step-by-step Mentor Explanation */}
        <div className="bg-[#F5EDE0] border-2 border-[#C7B69E] rounded-lg p-3 text-xs leading-relaxed">
          <div className="flex items-center gap-1.5 font-bold text-[#2A9D8F] mb-1">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Penelusuran Logika Komputer:</span>
          </div>
          <p className="text-[#251D18]">{evalResult.stepByStepExplanation}</p>
        </div>

        {/* Live Highlighted C++ If-Else Block */}
        <div className="bg-[#231B16] border-2 border-[#3D2E24] rounded-lg p-3 font-mono text-xs leading-relaxed">
          <div className="text-[#FDE68A]">
            if ({evalResult.cppCondition}) {'{'}
          </div>
          <div
            className={`pl-4 py-0.5 rounded ${
              evalResult.activeBranch === 'if'
                ? 'bg-[#3A873E]/35 text-[#86EFAC] font-bold'
                : 'text-[#8C7A6B]'
            }`}
          >
            naikPerosotanOranye(); // {evalResult.activeBranch === 'if' ? '<-- DIJALANKAN' : 'dilewati'}
          </div>
          <div className="text-[#FDE68A]">{'}'} else {'{'}</div>
          <div
            className={`pl-4 py-0.5 rounded ${
              evalResult.activeBranch === 'else'
                ? 'bg-[#E85D75]/35 text-[#FDA4AF] font-bold'
                : 'text-[#8C7A6B]'
            }`}
          >
            keAreaTungguToska(); // {evalResult.activeBranch === 'else' ? '<-- DIJALANKAN' : 'dilewati'}
          </div>
          <div className="text-[#FDE68A]">{'}'}</div>
        </div>
      </div>

      {/* Full C++ Program Drawer */}
      <details className="bg-[#F2E9DC] border-2 border-[#C7B69E] rounded-xl p-3 text-xs">
        <summary className="font-bold text-[#251D18] cursor-pointer select-none">
          Lihat Program C++ Lengkap (main)
        </summary>
        <pre className="mt-2.5 p-3 bg-[#231B16] border-2 border-[#3D2E24] rounded-lg font-mono text-[11px] text-[#FDE68A] overflow-x-auto leading-relaxed">
          <code>{generateLogicCppProgram(logicState)}</code>
        </pre>
      </details>

      {/* Next Stage Action */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => setActiveStage('challenge')}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#d64b63] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Lanjut ke Tantangan If-Else</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
