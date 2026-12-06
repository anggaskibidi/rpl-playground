import React, { useState } from 'react';
import { LOGIC_CHALLENGE_MISSIONS } from '@/content/challenges/logic-challenges';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { evaluateLogicState } from '@/features/logic-lab/logic-evaluator';
import { CheckCircle2, HelpCircle, Trophy, XCircle } from 'lucide-react';

export const LogicChallengePanel: React.FC = () => {
  const activeMissionIndex = usePlaygroundStore((s) => s.activeLogicMissionIndex);
  const setActiveMissionIndex = usePlaygroundStore((s) => s.setActiveLogicMissionIndex);
  const logicState = usePlaygroundStore((s) => s.logicState);
  const updateLogicState = usePlaygroundStore((s) => s.updateLogicState);
  const verifyCurrentLogicMission = usePlaygroundStore((s) => s.verifyCurrentLogicMission);
  const lastResult = usePlaygroundStore((s) => s.lastLogicValidationResult);
  const completedIds = usePlaygroundStore((s) => s.progress.completedLogicChallengeIds);

  const [showHint, setShowHint] = useState(false);

  const mission = LOGIC_CHALLENGE_MISSIONS[activeMissionIndex] || LOGIC_CHALLENGE_MISSIONS[0];
  const isMissionDone = completedIds.includes(mission.id);
  const evalResult = evaluateLogicState(logicState);

  return (
    <div className="flex flex-col gap-4 text-[#251D18]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#E2D5C1] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5344]">
            <span>Tahap 3 dari 3</span>
            <span aria-hidden="true">·</span>
            <span>Tantangan Logika If-Else</span>
          </div>
          <h2 className="text-lg font-bold text-[#251D18] mt-0.5">{mission.title}</h2>
        </div>

        <span className="font-mono text-xs font-bold text-[#3A873E] shrink-0">
          {completedIds.length}/{LOGIC_CHALLENGE_MISSIONS.length} Lulus
        </span>
      </div>

      {/* Mission Switcher Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {LOGIC_CHALLENGE_MISSIONS.map((m, idx) => {
          const done = completedIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setShowHint(false);
                setActiveMissionIndex(idx);
              }}
              className={`flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-bold rounded-lg border-2 transition-all cursor-pointer whitespace-nowrap ${
                idx === activeMissionIndex
                  ? 'bg-[#FFB703] border-[#3D2E24] text-[#251D18] shadow-[2px_2px_0px_#3D2E24]'
                  : done
                  ? 'bg-[#EAF6EC] border-[#3A873E] text-[#2B6E30]'
                  : 'bg-[#F2E9DC] border-[#C7B69E] text-[#6B5344] hover:bg-[#FFFDF9]'
              }`}
            >
              {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              <span>Misi {m.order}</span>
            </button>
          );
        })}
      </div>

      {/* Mission Brief Card */}
      <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#D94E64]">
            <Trophy className="w-4 h-4 shrink-0" />
            <span>{isMissionDone ? 'Sudah Diselesaikan' : 'Tantangan Aktif'}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="flex items-center gap-1 text-xs font-bold text-[#2A9D8F] hover:text-[#251D18] cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHint ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
          </button>
        </div>

        <p className="text-sm font-semibold text-[#251D18] leading-relaxed">{mission.prompt}</p>
        <p className="text-xs text-[#5C4738] leading-relaxed">{mission.scenario}</p>

        {showHint && (
          <div className="bg-[#FFF4D6] border-2 border-[#E2C275] rounded-lg p-3 text-xs text-[#251D18]">
            <span className="font-bold text-[#9A580A]">Petunjuk Mentor: </span>
            {mission.hint}
          </div>
        )}

        {/* Quick In-Challenge Logic Controls */}
        <div className="bg-[#F5EDE0] border-2 border-[#C7B69E] rounded-xl p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-[#251D18]">
              tinggiBadan: {logicState.tinggiBadan} cm
            </span>
            <span
              className={`font-bold ${
                evalResult.finalResult ? 'text-[#2B6E30]' : 'text-[#C83750]'
              }`}
            >
              Saat ini: {evalResult.activeBranch.toUpperCase()} ({String(evalResult.finalResult)})
            </span>
          </div>

          <input
            type="range"
            aria-label="Atur tinggiBadan untuk tantangan"
            min={80}
            max={160}
            step={5}
            value={logicState.tinggiBadan}
            onChange={(e) => updateLogicState({ tinggiBadan: Number(e.target.value) })}
            className="w-full accent-[#F58A24] cursor-pointer"
          />

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#6B5344]">Pembanding:</span>
            {(['>=', '>', '<', '=='] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => updateLogicState({ comparisonOp: op })}
                className={`flex-1 py-1 text-xs font-mono font-bold rounded-lg border-2 cursor-pointer ${
                  logicState.comparisonOp === op
                    ? 'bg-[#FFB703] text-[#251D18] border-[#3D2E24]'
                    : 'bg-[#FFFDF9] text-[#5C4738] border-[#C7B69E]'
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateLogicState({ logicalOp: '&&' })}
              className={`py-1.5 px-2 text-xs font-mono font-bold rounded-lg border-2 cursor-pointer ${
                logicState.logicalOp === '&&'
                  ? 'bg-[#2A9D8F] text-white border-[#3D2E24]'
                  : 'bg-[#FFFDF9] text-[#5C4738] border-[#C7B69E]'
              }`}
            >
              Operator && (DAN)
            </button>
            <button
              type="button"
              onClick={() => updateLogicState({ logicalOp: '||' })}
              className={`py-1.5 px-2 text-xs font-mono font-bold rounded-lg border-2 cursor-pointer ${
                logicState.logicalOp === '||'
                  ? 'bg-[#2A9D8F] text-white border-[#3D2E24]'
                  : 'bg-[#FFFDF9] text-[#5C4738] border-[#C7B69E]'
              }`}
            >
              Operator || (ATAU)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateLogicState({ punyaTiket: !logicState.punyaTiket })}
              className={`py-1.5 px-2 text-xs font-mono font-bold rounded-lg border-2 cursor-pointer ${
                logicState.punyaTiket
                  ? 'bg-[#3A873E] text-white border-[#3D2E24]'
                  : 'bg-[#E85D75] text-white border-[#3D2E24]'
              }`}
            >
              punyaTiket = {String(logicState.punyaTiket)}
            </button>
            <button
              type="button"
              onClick={() => updateLogicState({ negateTicket: !logicState.negateTicket })}
              className={`py-1.5 px-2 text-xs font-mono font-bold rounded-lg border-2 cursor-pointer ${
                logicState.negateTicket
                  ? 'bg-[#FFB703] text-[#251D18] border-[#3D2E24]'
                  : 'bg-[#FFFDF9] text-[#5C4738] border-[#C7B69E]'
              }`}
            >
              Negasi (!): {logicState.negateTicket ? 'AKTIF' : 'MATI'}
            </button>
          </div>

          <div className="bg-[#231B16] rounded-lg p-2 font-mono text-[11px] text-[#FDE68A] text-center">
            if ({evalResult.cppCondition})
          </div>
        </div>

        {/* Verify Button */}
        <button
          type="button"
          onClick={() => verifyCurrentLogicMission()}
          className="w-full py-2.5 px-4 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#d64b63] active:translate-y-0.5 transition-all cursor-pointer"
        >
          Uji & Periksa Jawaban Misi {mission.order}
        </button>

        {/* Feedback Result */}
        {lastResult && lastResult.missionId === mission.id && (
          <div
            data-testid="logic-challenge-feedback"
            className={`rounded-xl border-2 p-3.5 flex flex-col gap-2 text-xs ${
              lastResult.passed
                ? 'bg-[#EAF6EC] border-[#3A873E] text-[#251D18]'
                : 'bg-[#FDECEF] border-[#E85D75] text-[#251D18]'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {lastResult.passed ? (
                <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-[#D94E64] shrink-0" />
              )}
              <span>{lastResult.headline}</span>
            </div>
            <p className="leading-relaxed">{lastResult.explanation}</p>
            <div className="bg-[#231B16] rounded-lg p-2 font-mono text-[11px] text-[#FDE68A] overflow-x-auto">
              <div>Kondisimu: {lastResult.actualCpp}</div>
              {!lastResult.passed && (
                <div className="text-[#86EFAC] mt-1">Target: {lastResult.expectedCpp}</div>
              )}
            </div>
            {lastResult.passed && activeMissionIndex < LOGIC_CHALLENGE_MISSIONS.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  setShowHint(false);
                  setActiveMissionIndex(activeMissionIndex + 1);
                }}
                className="self-end mt-1 px-3.5 py-1.5 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] rounded-lg hover:bg-[#f2ab00] cursor-pointer"
              >
                Lanjut ke Misi {activeMissionIndex + 2}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
