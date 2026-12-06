import React from 'react';
import { LOGIC_LESSON_CARDS } from '@/content/lessons/logic-lessons';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, GitBranch } from 'lucide-react';

export const LogicLearnPanel: React.FC = () => {
  const activeIndex = usePlaygroundStore((s) => s.activeLogicLessonIndex);
  const setActiveIndex = usePlaygroundStore((s) => s.setActiveLogicLessonIndex);
  const completeLogicLearnStage = usePlaygroundStore((s) => s.completeLogicLearnStage);
  const isCompleted = usePlaygroundStore((s) => s.progress.logicLearnCompleted);

  const card = LOGIC_LESSON_CARDS[activeIndex] || LOGIC_LESSON_CARDS[0];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === LOGIC_LESSON_CARDS.length - 1;

  return (
    <div className="flex flex-col gap-4 text-[#251D18]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#E2D5C1] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5344]">
            <span>Tahap 1 dari 3</span>
            <span aria-hidden="true">·</span>
            <span>Panduan Percabangan If-Else</span>
          </div>
          <h2 className="text-lg font-bold text-[#251D18] mt-0.5">{card.title}</h2>
        </div>

        <span className="font-mono text-xs font-bold text-[#D94E64] shrink-0">
          {activeIndex + 1}/{LOGIC_LESSON_CARDS.length}
        </span>
      </div>

      {/* Step selector buttons */}
      <div className="grid grid-cols-3 gap-2">
        {LOGIC_LESSON_CARDS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`py-1.5 px-2.5 text-xs font-bold rounded-lg border-2 transition-all cursor-pointer truncate ${
              idx === activeIndex
                ? 'bg-[#FFB703] border-[#3D2E24] text-[#251D18] shadow-[2px_2px_0px_#3D2E24]'
                : 'bg-[#F2E9DC] border-[#C7B69E] text-[#6B5344] hover:bg-[#FFFDF9]'
            }`}
          >
            Materi {item.order}
          </button>
        ))}
      </div>

      {/* Main Lesson Card */}
      <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col gap-3.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#B86B11]">
          <GitBranch className="w-4 h-4 shrink-0" />
          <span>{card.subtitle}</span>
        </div>

        <p className="text-sm text-[#251D18] leading-relaxed">{card.explanation}</p>

        {/* Playground Analogy Box */}
        <div className="bg-[#FFF4D6] border-2 border-[#E2C275] rounded-lg p-3">
          <p className="text-xs font-bold text-[#9A580A] mb-1">Analogi Taman Bermain</p>
          <p className="text-xs text-[#251D18] leading-relaxed">{card.analogy}</p>
        </div>

        {/* C++ Code Example */}
        <div className="bg-[#231B16] border-2 border-[#3D2E24] rounded-lg p-3">
          <div className="text-[11px] font-mono text-[#C2AE95] mb-1.5">Contoh Kode C++</div>
          <pre className="text-xs font-mono text-[#FDE68A] overflow-x-auto leading-relaxed">
            <code>{card.cppExample}</code>
          </pre>
        </div>

        {/* Key Takeaway */}
        <div className="bg-[#EAF6EC] border-2 border-[#8BC492] rounded-lg p-3 text-xs text-[#251D18]">
          <span className="font-bold text-[#2B6E30]">Inti Penting: </span>
          {card.keyTakeaway}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => setActiveIndex(Math.max(0, activeIndex - 1))}
          className="flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border-2 border-[#3D2E24] bg-[#EAE0D0] text-[#251D18] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Sebelumnya</span>
        </button>

        {!isLast ? (
          <button
            type="button"
            onClick={() => setActiveIndex(activeIndex + 1)}
            className="flex items-center gap-1 px-4 py-2 text-xs font-bold rounded-lg border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] bg-[#FFB703] text-[#251D18] hover:bg-[#f2ab00] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Materi Berikutnya</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={completeLogicLearnStage}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] bg-[#E85D75] text-white hover:bg-[#d64b63] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Mulai Eksperimen If-Else</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
