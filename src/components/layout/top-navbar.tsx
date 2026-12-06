import React from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';

export const TopNavbar: React.FC = () => {
  const activeZone = usePlaygroundStore((s) => s.activeZone);
  const viewMode = usePlaygroundStore((s) => s.viewMode);
  const progress = usePlaygroundStore((s) => s.progress);
  const setActiveZone = usePlaygroundStore((s) => s.setActiveZone);
  const setViewMode = usePlaygroundStore((s) => s.setViewMode);
  const setProgressModalOpen = usePlaygroundStore((s) => s.setProgressModalOpen);

  const completedStepsCount =
    (progress.learnCompleted ? 1 : 0) +
    (progress.experimentCompleted ? 1 : 0) +
    progress.completedChallengeIds.length;

  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3 bg-[#FAF5EC] border-b-2 border-[#3D2E24] shrink-0 z-20">
      {/* Zone 1: Single text element wordmark */}
      <button
        type="button"
        onClick={() => setActiveZone('main-hub')}
        className="text-lg font-bold tracking-tight text-[#251D18] hover:text-[#D94E64] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        RPL Playground
      </button>

      {/* Zone 2: 4 clean single-line text navigation links */}
      <nav className="flex items-center gap-6 text-sm font-semibold text-[#6B5344] overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveZone('main-hub')}
          className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeZone === 'main-hub'
              ? 'text-[#D94E64] underline underline-offset-8 decoration-2'
              : 'hover:text-[#251D18]'
          }`}
        >
          00. Taman Utama
        </button>

        <button
          type="button"
          onClick={() => setActiveZone('variable-lab')}
          className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeZone === 'variable-lab'
              ? 'text-[#D94E64] underline underline-offset-8 decoration-2'
              : 'hover:text-[#251D18]'
          }`}
        >
          01. Variable Lab
        </button>

        <button
          type="button"
          onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
          className="hover:text-[#251D18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {viewMode === '3d' ? 'Peta 2D' : 'Taman 3D'}
        </button>

        <button
          type="button"
          onClick={() => setProgressModalOpen(true)}
          className="hover:text-[#251D18] transition-colors whitespace-nowrap shrink-0 font-mono cursor-pointer"
        >
          Progres ({completedStepsCount}/5)
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        {activeZone === 'main-hub' ? (
          <button
            type="button"
            onClick={() => setActiveZone('variable-lab')}
            className="px-4 py-1.5 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#d64b63] active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Masuk Variable Lab
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActiveZone('main-hub')}
            className="px-4 py-1.5 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#f2ab00] active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kembali ke Taman
          </button>
        )}
      </div>
    </header>
  );
};
