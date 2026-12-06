import React from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { VARIABLE_LESSON_CARDS, DATA_TYPE_REFERENCE } from '@/content/lessons/variable-lesson';
import { CppDataType } from '@/types/learning';
import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';

export const LearnStagePanel: React.FC = () => {
  const activeLessonCardIndex = usePlaygroundStore((s) => s.activeLessonCardIndex);
  const setActiveLessonCardIndex = usePlaygroundStore((s) => s.setActiveLessonCardIndex);
  const completeLearnStage = usePlaygroundStore((s) => s.completeLearnStage);
  const progress = usePlaygroundStore((s) => s.progress);

  const currentCard = VARIABLE_LESSON_CARDS[activeLessonCardIndex] || VARIABLE_LESSON_CARDS[0];
  const isLastCard = activeLessonCardIndex === VARIABLE_LESSON_CARDS.length - 1;

  return (
    <div className="flex flex-col gap-5 text-[#251D18]">
      {/* Stage Header & Progress Step Selector */}
      <div className="flex items-center justify-between gap-4 border-b-2 border-[#E2D5C1] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5344]">
            <span>Tahap 1 dari 3</span>
            <span aria-hidden="true">·</span>
            <span>Buku Panduan Taman Variabel</span>
            {progress.learnCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#3A873E] font-bold">Selesai Dibaca</span>
              </>
            )}
          </div>
          <h2 className="text-lg font-bold text-[#251D18] mt-0.5">{currentCard.title}</h2>
        </div>

        {/* Interactive Step Switcher Buttons */}
        <div className="flex items-center gap-1 bg-[#EAE0D0] p-1 rounded-lg border-2 border-[#3D2E24] shrink-0">
          {VARIABLE_LESSON_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveLessonCardIndex(idx)}
              className={`px-2.5 py-1 text-xs font-mono font-bold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                idx === activeLessonCardIndex
                  ? 'bg-[#E85D75] text-white'
                  : 'text-[#5C4738] hover:text-[#251D18]'
              }`}
            >
              {card.stepNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Main Explanation Card */}
      <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col gap-3.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#D94E64]">
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>{currentCard.subtitle}</span>
        </div>

        <p className="text-sm text-[#251D18] leading-relaxed">{currentCard.explanation}</p>

        <div className="bg-[#FFF4D6] border-2 border-[#D99B26] rounded-lg p-3 text-xs text-[#3D2E24]">
          <span className="font-bold text-[#B86B11]">Analogi Wahana 3D: </span>
          {currentCard.analogy}
        </div>

        {/* C++ Code Block */}
        <div className="bg-[#231B16] border-2 border-[#3D2E24] rounded-lg p-3">
          <div className="flex items-center justify-between text-xs text-[#C2AE95] mb-1.5">
            <span>Contoh Sintaks C++</span>
            <span className="font-mono">taman_variabel.cpp</span>
          </div>
          <pre className="text-xs font-mono text-[#FDE68A] overflow-x-auto leading-relaxed">
            <code>{currentCard.cppCode}</code>
          </pre>
        </div>

        <p className="text-xs text-[#251D18]">
          <span className="font-bold text-[#3A873E]">Inti Konsep: </span>
          {currentCard.keyTakeaway}
        </p>
      </div>

      {/* Quick Reference Grid for the 4 Park Stations */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold text-[#5C4738]">
          4 Wahana Tipe Data di Variable Lab
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(Object.keys(DATA_TYPE_REFERENCE) as CppDataType[]).map((typeKey) => {
            const info = DATA_TYPE_REFERENCE[typeKey];
            return (
              <div
                key={typeKey}
                className="bg-[#F5EDE0] border-2 border-[#C7B69E] rounded-xl p-3 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#D94E64]">{info.badge}</span>
                  <code className="text-[11px] font-mono text-[#5C4738]">
                    {info.syntaxExample}
                  </code>
                </div>
                <p className="text-xs text-[#251D18] font-medium">{info.summary}</p>
                <p className="text-[11px] text-[#6B5344]">{info.visualRule}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={activeLessonCardIndex === 0}
          onClick={() => setActiveLessonCardIndex(Math.max(0, activeLessonCardIndex - 1))}
          className="px-3.5 py-2 text-xs font-bold text-[#251D18] bg-[#EAE0D0] border-2 border-[#3D2E24] rounded-lg hover:bg-[#dfd2be] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Sebelumnya
        </button>

        {!isLastCard ? (
          <button
            type="button"
            onClick={() => setActiveLessonCardIndex(activeLessonCardIndex + 1)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#f2ab00] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Materi Berikutnya</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={completeLearnStage}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#3A873E] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#2f7032] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mulai Eksperimen Wahana</span>
          </button>
        )}
      </div>
    </div>
  );
};
