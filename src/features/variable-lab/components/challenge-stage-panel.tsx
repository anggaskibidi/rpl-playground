import React, { useState } from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { VARIABLE_CHALLENGE_MISSIONS } from '@/content/challenges/variable-challenges';
import { formatCppLiteral } from '@/features/variable-lab/variable-simulator';
import { CheckCircle2, HelpCircle, Play, AlertTriangle, ArrowRight } from 'lucide-react';

export const ChallengeStagePanel: React.FC = () => {
  const slots = usePlaygroundStore((s) => s.slots);
  const activeMissionIndex = usePlaygroundStore((s) => s.activeMissionIndex);
  const setActiveMissionIndex = usePlaygroundStore((s) => s.setActiveMissionIndex);
  const mutateSlotValue = usePlaygroundStore((s) => s.mutateSlotValue);
  const verifyCurrentMission = usePlaygroundStore((s) => s.verifyCurrentMission);
  const lastValidationResult = usePlaygroundStore((s) => s.lastValidationResult);
  const progress = usePlaygroundStore((s) => s.progress);

  const [showHint, setShowHint] = useState(false);
  const currentMission =
    VARIABLE_CHALLENGE_MISSIONS[activeMissionIndex] || VARIABLE_CHALLENGE_MISSIONS[0];
  const targetSlot = slots[currentMission.targetSlotId];

  const [customStringInput, setCustomStringInput] = useState<string>(
    String(slots.playerName.value)
  );

  const isMissionCompleted = progress.completedChallengeIds.includes(currentMission.id);
  const hasNextMission = activeMissionIndex < VARIABLE_CHALLENGE_MISSIONS.length - 1;

  return (
    <div className="flex flex-col gap-4 text-[#251D18]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b-2 border-[#E2D5C1] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5344]">
            <span>Tahap 3 dari 3</span>
            <span aria-hidden="true">·</span>
            <span>
              Misi Selesai: {progress.completedChallengeIds.length}/
              {VARIABLE_CHALLENGE_MISSIONS.length}
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#251D18] mt-0.5">
            Tantangan Taman Variabel
          </h2>
        </div>

        {/* Mission Selector Buttons */}
        <div className="flex items-center gap-1 bg-[#EAE0D0] p-1 rounded-lg border-2 border-[#3D2E24] shrink-0">
          {VARIABLE_CHALLENGE_MISSIONS.map((m, idx) => {
            const done = progress.completedChallengeIds.includes(m.id);
            const active = idx === activeMissionIndex;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveMissionIndex(idx);
                  setShowHint(false);
                }}
                className={`px-2.5 py-1 text-xs font-mono font-bold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#E85D75] text-white'
                    : done
                    ? 'text-[#3A873E] hover:bg-[#dfd2be]'
                    : 'text-[#5C4738] hover:text-[#251D18]'
                }`}
              >
                Misi 0{m.order} {done ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mission Brief Card */}
      <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold text-[#D94E64]">
            {currentMission.title}
          </span>
          {isMissionCompleted && (
            <span className="text-xs font-bold text-[#3A873E] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Lulus
            </span>
          )}
        </div>

        <p className="text-xs text-[#5C4738] leading-relaxed">{currentMission.scenario}</p>

        <div className="bg-[#FFF4D6] border-2 border-[#D99B26] rounded-lg p-3">
          <span className="text-[11px] font-bold text-[#B86B11] block mb-0.5">
            Target Misi:
          </span>
          <p className="text-sm font-bold text-[#251D18]">{currentMission.prompt}</p>
        </div>

        {/* Direct Interactive Control for Target Variable */}
        <div className="bg-[#F5EDE0] border-2 border-[#C7B69E] rounded-lg p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#5C4738]">
              Wahana: <strong className="text-[#251D18]">{targetSlot.type} {targetSlot.name}</strong>
            </span>
            <span className="text-[#D94E64] font-bold">
              Nilai: {formatCppLiteral(targetSlot.type, targetSlot.value)}
            </span>
          </div>

          {currentMission.targetSlotId === 'score' && (
            <div className="flex flex-col gap-2">
              <input
                type="range"
                aria-label="Atur nilai score untuk tantangan"
                min={0}
                max={100}
                step={5}
                value={Number(targetSlot.value)}
                onChange={(e) => mutateSlotValue('score', Number(e.target.value))}
                className="w-full accent-[#E85D75] cursor-pointer"
              />
              <div className="flex items-center gap-2">
                {[25, 50, 75, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => mutateSlotValue('score', val)}
                    className="flex-1 py-1.5 text-xs font-mono font-bold bg-[#FFFDF9] border-2 border-[#3D2E24] rounded-lg hover:bg-[#FFB703] text-[#251D18] cursor-pointer"
                  >
                    score = {val};
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentMission.targetSlotId === 'playerName' && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={20}
                value={customStringInput}
                onChange={(e) => {
                  setCustomStringInput(e.target.value);
                  mutateSlotValue('playerName', e.target.value);
                }}
                placeholder="Ketik nama identitas baru..."
                className="flex-1 bg-[#FFFDF9] border-2 border-[#3D2E24] rounded-lg px-3 py-2 text-xs font-mono text-[#251D18] focus:outline-none focus:border-[#D94E64]"
              />
            </div>
          )}

          {currentMission.targetSlotId === 'isPortalReady' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => mutateSlotValue('isPortalReady', false)}
                className={`py-2 px-3 rounded-lg border-2 text-xs font-mono font-bold cursor-pointer ${
                  targetSlot.value === false
                    ? 'bg-[#E85D75] border-[#3D2E24] text-white'
                    : 'bg-[#FFFDF9] border-[#C7B69E] text-[#5C4738]'
                }`}
              >
                isPortalReady = false;
              </button>
              <button
                type="button"
                onClick={() => mutateSlotValue('isPortalReady', true)}
                className={`py-2 px-3 rounded-lg border-2 text-xs font-mono font-bold cursor-pointer ${
                  targetSlot.value === true
                    ? 'bg-[#3A873E] border-[#3D2E24] text-white'
                    : 'bg-[#FFFDF9] border-[#C7B69E] text-[#5C4738]'
                }`}
              >
                isPortalReady = true;
              </button>
            </div>
          )}
        </div>

        {/* Verify & Hint Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#251D18] bg-[#EAE0D0] border-2 border-[#3D2E24] rounded-lg hover:bg-[#dfd2be] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#D94E64]" />
            <span>{showHint ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
          </button>

          <button
            type="button"
            onClick={() => verifyCurrentMission()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#f2ab00] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Periksa Jawaban</span>
          </button>
        </div>

        {showHint && (
          <div className="bg-[#FFF4D6] border-2 border-[#D99B26] rounded-lg p-3 text-xs text-[#3D2E24]">
            <span className="font-bold">Petunjuk Mentor: </span>
            {currentMission.hint}
          </div>
        )}
      </div>

      {/* Validation Feedback Result Card */}
      {lastValidationResult && (
        <div
          className={`rounded-xl border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] p-4 flex flex-col gap-2.5 ${
            lastValidationResult.passed ? 'bg-[#E6F4EA]' : 'bg-[#FDE8EC]'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[#251D18]">
            {lastValidationResult.passed ? (
              <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#D94E64] shrink-0" />
            )}
            <span>{lastValidationResult.headline}</span>
          </div>

          <p className="text-xs leading-relaxed text-[#251D18]">
            {lastValidationResult.explanation}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs font-mono">
            <div className="bg-[#231B16] border border-[#3D2E24] rounded-lg p-2">
              <span className="text-[10px] text-[#C2AE95] block">Kode C++ Kamu:</span>
              <code className="text-[#FDE68A]">{lastValidationResult.actualCpp}</code>
            </div>
            <div className="bg-[#231B16] border border-[#3D2E24] rounded-lg p-2">
              <span className="text-[10px] text-[#C2AE95] block">Target Misi:</span>
              <code className="text-[#6EE7B7]">{lastValidationResult.expectedCpp}</code>
            </div>
          </div>

          {lastValidationResult.passed && hasNextMission && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveMissionIndex(activeMissionIndex + 1);
                  setShowHint(false);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#3A873E] border-2 border-[#3D2E24] rounded-lg hover:bg-[#2f7032] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Lanjut ke Misi 0{activeMissionIndex + 2}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
