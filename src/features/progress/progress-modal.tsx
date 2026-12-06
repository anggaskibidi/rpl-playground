import React from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { VARIABLE_CHALLENGE_MISSIONS } from '@/content/challenges/variable-challenges';
import { LOGIC_CHALLENGE_MISSIONS } from '@/content/challenges/logic-challenges';
import { CheckCircle2, Circle, RotateCcw, X } from 'lucide-react';

export const ProgressModal: React.FC = () => {
  const isOpen = usePlaygroundStore((s) => s.isProgressModalOpen);
  const setProgressModalOpen = usePlaygroundStore((s) => s.setProgressModalOpen);
  const progress = usePlaygroundStore((s) => s.progress);
  const resetAllProgress = usePlaygroundStore((s) => s.resetAllProgress);

  if (!isOpen) return null;

  const totalItems = 4 + VARIABLE_CHALLENGE_MISSIONS.length + LOGIC_CHALLENGE_MISSIONS.length;
  const completedItems =
    (progress.learnCompleted ? 1 : 0) +
    (progress.experimentCompleted ? 1 : 0) +
    progress.completedChallengeIds.length +
    (progress.logicLearnCompleted ? 1 : 0) +
    (progress.logicExperimentCompleted ? 1 : 0) +
    progress.completedLogicChallengeIds.length;
  const percentage = Math.round((completedItems / totalItems) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-[#FAF5EC] border-2 border-[#3D2E24] shadow-[6px_6px_0px_#3D2E24] rounded-2xl max-w-xl w-full max-h-[88vh] flex flex-col text-[#251D18] overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-[#E2D5C1] px-6 py-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#251D18]">
              Buku Stempel Progres Taman (LocalStorage)
            </h2>
            <p className="text-xs text-[#6B5344] font-mono mt-0.5">
              {completedItems} dari {totalItems} pencapaian selesai
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProgressModalOpen(false)}
            className="p-1.5 text-[#5C4738] hover:text-[#251D18] rounded-lg cursor-pointer"
            aria-label="Tutup jendela progres"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-4 flex flex-col gap-5">
          {/* Overall Completion Bar */}
          <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] rounded-xl p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#251D18]">Total Progres RPL Playground</span>
              <span className="font-mono font-bold text-[#D94E64]">{percentage}%</span>
            </div>
            <div className="w-full h-3 bg-[#EAE0D0] border border-[#3D2E24] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3A873E] transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6B5344] pt-1">
              <span>
                Eksperimen: {progress.experimentMutationsCount + progress.logicExperimentMutationsCount}x
              </span>
              <span>Terakhir di: {progress.lastZone}</span>
            </div>
          </div>

          {/* 01. Variable Lab Checklist */}
          <div className="flex flex-col gap-2 text-xs">
            <h3 className="font-bold text-[#D94E64] font-mono">01. VARIABLE LAB</h3>
            <div className="flex items-center justify-between p-2.5 bg-[#FFFDF9] border-2 border-[#C7B69E] rounded-xl">
              <div className="flex items-center gap-2.5">
                {progress.learnCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#C7B69E] shrink-0" />
                )}
                <span className="font-semibold text-[#251D18]">Tahap 1: Panduan Variabel (Learn)</span>
              </div>
              <span className="font-mono font-bold text-[#6B5344]">
                {progress.learnCompleted ? 'Selesai' : 'Belum'}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-[#FFFDF9] border-2 border-[#C7B69E] rounded-xl">
              <div className="flex items-center gap-2.5">
                {progress.experimentCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#C7B69E] shrink-0" />
                )}
                <span className="font-semibold text-[#251D18]">Tahap 2: Eksperimen Wahana (&gt;= 2x)</span>
              </div>
              <span className="font-mono font-bold text-[#6B5344]">
                {progress.experimentCompleted ? 'Selesai' : 'Belum'}
              </span>
            </div>

            {VARIABLE_CHALLENGE_MISSIONS.map((mission) => {
              const done = progress.completedChallengeIds.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  className="flex items-center justify-between p-2.5 bg-[#FFFDF9] border-2 border-[#C7B69E] rounded-xl"
                >
                  <div className="flex items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#C7B69E] shrink-0" />
                    )}
                    <span className="font-semibold text-[#251D18]">{mission.title}</span>
                  </div>
                  <span className="font-mono font-bold text-[#6B5344]">
                    {done ? 'Lulus' : 'Belum'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 02. Logic Lab Checklist */}
          <div className="flex flex-col gap-2 text-xs">
            <h3 className="font-bold text-[#D97706] font-mono">02. LOGIC LAB</h3>
            <div className="flex items-center justify-between p-2.5 bg-[#FFFDF9] border-2 border-[#C7B69E] rounded-xl">
              <div className="flex items-center gap-2.5">
                {progress.logicLearnCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#C7B69E] shrink-0" />
                )}
                <span className="font-semibold text-[#251D18]">Tahap 1: Panduan If-Else (Learn)</span>
              </div>
              <span className="font-mono font-bold text-[#6B5344]">
                {progress.logicLearnCompleted ? 'Selesai' : 'Belum'}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-[#FFFDF9] border-2 border-[#C7B69E] rounded-xl">
              <div className="flex items-center gap-2.5">
                {progress.logicExperimentCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#C7B69E] shrink-0" />
                )}
                <span className="font-semibold text-[#251D18]">Tahap 2: Eksperimen Logika (&gt;= 2x)</span>
              </div>
              <span className="font-mono font-bold text-[#6B5344]">
                {progress.logicExperimentCompleted ? 'Selesai' : 'Belum'}
              </span>
            </div>

            {LOGIC_CHALLENGE_MISSIONS.map((mission) => {
              const done = progress.completedLogicChallengeIds.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  className="flex items-center justify-between p-2.5 bg-[#FFFDF9] border-2 border-[#C7B69E] rounded-xl"
                >
                  <div className="flex items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#3A873E] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#C7B69E] shrink-0" />
                    )}
                    <span className="font-semibold text-[#251D18]">{mission.title}</span>
                  </div>
                  <span className="font-mono font-bold text-[#6B5344]">
                    {done ? 'Lulus' : 'Belum'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t-2 border-[#E2D5C1] shrink-0 bg-[#FAF5EC]">
          <button
            type="button"
            onClick={resetAllProgress}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] rounded-lg hover:bg-[#d64b63] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Semua Progres</span>
          </button>

          <button
            type="button"
            onClick={() => setProgressModalOpen(false)}
            className="px-4 py-2 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] rounded-lg hover:bg-[#f2ab00] transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

