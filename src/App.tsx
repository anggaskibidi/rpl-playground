import React, { useEffect, useState } from 'react';
import { TopNavbar } from '@/components/layout/top-navbar';
import { PlaygroundCanvas } from '@/components/scene/playground-canvas';
import { TwoDimensionalView } from '@/components/scene/two-dimensional-view';
import { LearnStagePanel } from '@/features/variable-lab/components/learn-stage-panel';
import { ExperimentStagePanel } from '@/features/variable-lab/components/experiment-stage-panel';
import { ChallengeStagePanel } from '@/features/variable-lab/components/challenge-stage-panel';
import { LogicLearnPanel } from '@/features/logic-lab/components/logic-learn-panel';
import { LogicExperimentPanel } from '@/features/logic-lab/components/logic-experiment-panel';
import { LogicChallengePanel } from '@/features/logic-lab/components/logic-challenge-panel';
import { ProgressModal } from '@/features/progress/progress-modal';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { detectWebGLCapability } from '@/lib/webgl/webgl-detector';
import { playgroundSound } from '@/lib/audio/sound-engine';
import { LearningStage } from '@/types/learning';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  FlaskConical,
  Trophy,
  BookOpen,
} from 'lucide-react';

export function App() {
  const activeZone = usePlaygroundStore((s) => s.activeZone);
  const activeStage = usePlaygroundStore((s) => s.activeStage);
  const viewMode = usePlaygroundStore((s) => s.viewMode);
  const isHudCollapsed = usePlaygroundStore((s) => s.isHudCollapsed);
  const hydrateProgress = usePlaygroundStore((s) => s.hydrateProgress);
  const setActiveZone = usePlaygroundStore((s) => s.setActiveZone);
  const setActiveStage = usePlaygroundStore((s) => s.setActiveStage);
  const setViewMode = usePlaygroundStore((s) => s.setViewMode);
  const toggleHudCollapsed = usePlaygroundStore((s) => s.toggleHudCollapsed);

  const [roadmapNotice, setRoadmapNotice] = useState<string | null>(null);

  useEffect(() => {
    hydrateProgress();
    const cap = detectWebGLCapability();
    if (!cap.supported) {
      setViewMode('2d');
    }
  }, [hydrateProgress, setViewMode]);

  const handleLockedPortalClick = (portalTitle: string) => {
    playgroundSound.playLockedTap();
    setRoadmapNotice(
      `Wahana "${portalTitle}" adalah bagian dari pengembangan selanjutnya di RPL Playground. Yuk mulai petualanganmu di Rumah Pohon beratap merah: 01. VARIABLE LAB!`
    );
  };

  return (
    <div
      data-zone={activeZone}
      data-stage={activeStage}
      className="flex flex-col w-screen h-screen overflow-hidden bg-[#FAF5EC] text-[#251D18]"
    >
      {/* Top 3-Zone Navigation Bar */}
      <TopNavbar />

      {/* Main Two-Zone Educational Sandbox Layout */}
      <main className="relative flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left / Center Stage: 3D Low-Poly Park Viewport or 2D Equivalent Fallback */}
        <section className="relative flex-1 h-full min-h-[280px] overflow-hidden">
          {viewMode === '3d' ? (
            <PlaygroundCanvas onLockedPortalClick={handleLockedPortalClick} />
          ) : (
            <TwoDimensionalView onLockedPortalClick={handleLockedPortalClick} />
          )}

          {/* Roadmap Playhouse Notice Banner */}
          {roadmapNotice && (
            <div className="absolute top-20 left-4 z-20 max-w-md bg-[#FFF4D6] border-2 border-[#3D2E24] shadow-[4px_4px_0px_#3D2E24] rounded-xl p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#B86B11]">
                <span>Papan Informasi Taman</span>
                <button
                  type="button"
                  onClick={() => {
                    playgroundSound.playWoodClick();
                    setRoadmapNotice(null);
                  }}
                  className="text-[#5C4738] hover:text-[#251D18] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <p className="text-xs text-[#251D18] leading-relaxed">{roadmapNotice}</p>
            </div>
          )}

          {/* Collapsible Bottom Control Dock for Main Hub Park Exploration */}
          {activeZone === 'main-hub' && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-[min(920px,94vw)] flex flex-col items-center">
              <button
                type="button"
                onClick={toggleHudCollapsed}
                className="flex items-center gap-1.5 px-3.5 py-1 text-xs font-bold text-[#251D18] bg-[#FAF5EC] border-2 border-b-0 border-[#3D2E24] rounded-t-xl hover:bg-[#FFF4D6] transition-colors cursor-pointer"
              >
                {isHudCollapsed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Buka Papan Panduan Taman</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Lipat Papan (Lihat Taman Penuh)</span>
                  </>
                )}
              </button>

              {!isHudCollapsed && (
                <div className="w-full bg-[#FAF5EC] border-2 border-[#3D2E24] shadow-[5px_5px_0px_#3D2E24] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs text-[#D94E64] font-bold">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>Selamat Datang di RPL Playground!</span>
                    </div>
                    <p className="text-xs text-[#5C4738] max-w-xl leading-relaxed">
                      Geser untuk memutar taman 3D atau klik langsung{' '}
                      <strong className="text-[#251D18]">01. VARIABLE LAB</strong> (rumah pohon
                      merah) dan <strong className="text-[#251D18]">02. LOGIC LAB</strong>{' '}
                      (jembatan dua perosotan) untuk belajar C++ sambil bermain.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end flex-wrap">
                    <button
                      type="button"
                      onClick={() => setActiveZone('variable-lab')}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#d64b63] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>01. Variable Lab</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveZone('logic-lab')}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#f2ab00] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>02. Logic Lab</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right / Bottom Deck: Warm Tactile Playbook Panel for Variable Lab & Logic Lab */}
        {(activeZone === 'variable-lab' || activeZone === 'logic-lab') && (
          <aside
            className={`w-full lg:w-[470px] xl:w-[510px] bg-[#FAF5EC] border-t-2 lg:border-t-0 lg:border-l-2 border-[#3D2E24] flex flex-col shrink-0 transition-all ${
              isHudCollapsed ? 'h-12 lg:h-full' : 'h-[56vh] lg:h-full'
            }`}
          >
            {/* Stage Segmented Bar + Mobile Collapse Toggle */}
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#F2E9DC] border-b-2 border-[#3D2E24] shrink-0">
              <div className="flex items-center gap-1.5 flex-1">
                {(
                  [
                    { id: 'learn', label: '1. Learn', icon: BookOpen },
                    { id: 'experiment', label: '2. Experiment', icon: FlaskConical },
                    { id: 'challenge', label: '3. Challenge', icon: Trophy },
                  ] as { id: LearningStage; label: string; icon: React.ElementType }[]
                ).map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeStage === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveStage(tab.id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 text-xs font-bold rounded-lg border-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#FFB703] border-[#3D2E24] text-[#251D18] shadow-[2px_2px_0px_#3D2E24]'
                          : 'bg-[#FAF5EC] border-transparent text-[#6B5344] hover:text-[#251D18] hover:border-[#C7B69E]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={toggleHudCollapsed}
                className="lg:hidden p-1.5 text-[#251D18] bg-[#FAF5EC] rounded-lg border-2 border-[#3D2E24] cursor-pointer"
                aria-label="Lipat atau buka panel belajar"
              >
                {isHudCollapsed ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Active Stage Body */}
            {!isHudCollapsed && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                {activeZone === 'variable-lab' && (
                  <>
                    {activeStage === 'learn' && <LearnStagePanel />}
                    {activeStage === 'experiment' && <ExperimentStagePanel />}
                    {activeStage === 'challenge' && <ChallengeStagePanel />}
                  </>
                )}
                {activeZone === 'logic-lab' && (
                  <>
                    {activeStage === 'learn' && <LogicLearnPanel />}
                    {activeStage === 'experiment' && <LogicExperimentPanel />}
                    {activeStage === 'challenge' && <LogicChallengePanel />}
                  </>
                )}
              </div>
            )}
          </aside>
        )}
      </main>

      {/* LocalStorage Progress Overview Modal */}
      <ProgressModal />
    </div>
  );
}

export default App;
