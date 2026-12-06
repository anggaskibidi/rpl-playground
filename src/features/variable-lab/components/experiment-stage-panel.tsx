import React, { useState, useEffect } from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import {
  formatCppLiteral,
  generateFullLabCppCode,
  generateSlotCppSnippet,
} from '@/features/variable-lab/variable-simulator';
import { VariableSlotId } from '@/types/learning';
import { ArrowRight, RotateCcw, Sliders } from 'lucide-react';

const SLOT_ORDER: VariableSlotId[] = ['score', 'speed', 'playerName', 'isPortalReady'];

export const ExperimentStagePanel: React.FC = () => {
  const slots = usePlaygroundStore((s) => s.slots);
  const selectedSlotId = usePlaygroundStore((s) => s.selectedSlotId);
  const selectSlot = usePlaygroundStore((s) => s.selectSlot);
  const mutateSlotValue = usePlaygroundStore((s) => s.mutateSlotValue);
  const mutateSlotName = usePlaygroundStore((s) => s.mutateSlotName);
  const resetSimulatorSlots = usePlaygroundStore((s) => s.resetSimulatorSlots);
  const setActiveStage = usePlaygroundStore((s) => s.setActiveStage);

  const activeSlot = slots[selectedSlotId];
  const [stringDraft, setStringDraft] = useState<string>(String(slots.playerName.value));

  useEffect(() => {
    setStringDraft(String(slots.playerName.value));
  }, [slots.playerName.value]);

  const handleStringSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutateSlotValue('playerName', stringDraft);
  };

  return (
    <div className="flex flex-col gap-4 text-[#251D18]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b-2 border-[#E2D5C1] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5344]">
            <span>Tahap 2 dari 3</span>
            <span aria-hidden="true">·</span>
            <span>Simulator Wahana Interaktif</span>
          </div>
          <h2 className="text-lg font-bold text-[#251D18] mt-0.5">
            Eksperimen Wahana Variabel
          </h2>
        </div>

        <button
          type="button"
          onClick={resetSimulatorSlots}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#251D18] bg-[#EAE0D0] border-2 border-[#3D2E24] rounded-lg hover:bg-[#dfd2be] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Nilai</span>
        </button>
      </div>

      {/* 4 Playground Station Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SLOT_ORDER.map((slotId) => {
          const item = slots[slotId];
          const isSelected = slotId === selectedSlotId;
          return (
            <button
              key={slotId}
              type="button"
              onClick={() => selectSlot(slotId)}
              className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#FFFDF9] border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24]'
                  : 'bg-[#F2E9DC] border-[#C7B69E] text-[#6B5344] hover:bg-[#FFFDF9]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#D94E64] font-bold">{item.type}</span>
                <span className="text-[#6B5344]">{item.memoryAddress}</span>
              </div>
              <div className="text-xs font-bold text-[#251D18] truncate mt-0.5">
                {item.name}
              </div>
              <div className="text-xs font-mono font-semibold text-[#2A9D8F] truncate mt-0.5">
                = {formatCppLiteral(item.type, item.value)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Station Control Deck */}
      <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#251D18]">
            <Sliders className="w-4 h-4 text-[#D94E64] shrink-0" />
            <span className="font-bold">
              Wahana Aktif: {activeSlot.type} {activeSlot.name}
            </span>
          </div>
          <span className="text-xs font-mono font-semibold text-[#6B5344]">
            Memori: {activeSlot.memoryAddress}
          </span>
        </div>

        {/* Variable Identifier Name Selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#5C4738]">
            1. Ganti Papan Nama Variabel (Identifier):
          </label>
          <div className="flex flex-wrap gap-1.5">
            {activeSlot.allowedNames.map((candidateName) => (
              <button
                key={candidateName}
                type="button"
                onClick={() => mutateSlotName(activeSlot.id, candidateName)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeSlot.name === candidateName
                    ? 'bg-[#FFB703] border-[#3D2E24] text-[#251D18] font-bold'
                    : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
                }`}
              >
                {candidateName}
              </button>
            ))}
          </div>
        </div>

        {/* Type-Specific Value Mutator Control */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#5C4738]">
              2. Atur Nilai Wahana ({activeSlot.unitLabel}):
            </span>
            <span className="font-mono font-bold text-[#D94E64]">
              Nilai: {formatCppLiteral(activeSlot.type, activeSlot.value)}
            </span>
          </div>

          {activeSlot.type === 'int' && (
            <div className="flex flex-col gap-2.5">
              <input
                type="range"
                aria-label={`Pengatur nilai ${activeSlot.name}`}
                min={activeSlot.min ?? 0}
                max={activeSlot.max ?? 100}
                step={activeSlot.step ?? 5}
                value={Number(activeSlot.value)}
                onChange={(e) => mutateSlotValue(activeSlot.id, Number(e.target.value))}
                className="w-full accent-[#E85D75] cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2">
                {[0, 25, 50, 75, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => mutateSlotValue(activeSlot.id, preset)}
                    className={`flex-1 py-1.5 text-xs font-mono rounded-lg border-2 transition-colors cursor-pointer ${
                      Number(activeSlot.value) === preset
                        ? 'bg-[#E85D75] text-white border-[#3D2E24] font-bold'
                        : 'bg-[#F5EDE0] border-[#C7B69E] text-[#251D18] hover:border-[#3D2E24]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSlot.type === 'float' && (
            <div className="flex flex-col gap-2.5">
              <input
                type="range"
                aria-label={`Pengatur nilai desimal ${activeSlot.name}`}
                min={activeSlot.min ?? 0.5}
                max={activeSlot.max ?? 5.0}
                step={activeSlot.step ?? 0.25}
                value={Number(activeSlot.value)}
                onChange={(e) => mutateSlotValue(activeSlot.id, Number(e.target.value))}
                className="w-full accent-[#2A9D8F] cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2">
                {[0.75, 1.5, 2.5, 3.75, 5.0].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => mutateSlotValue(activeSlot.id, preset)}
                    className={`flex-1 py-1.5 text-xs font-mono rounded-lg border-2 transition-colors cursor-pointer ${
                      Number(activeSlot.value) === preset
                        ? 'bg-[#2A9D8F] text-white border-[#3D2E24] font-bold'
                        : 'bg-[#F5EDE0] border-[#C7B69E] text-[#251D18] hover:border-[#3D2E24]'
                    }`}
                  >
                    {preset}f
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSlot.type === 'string' && (
            <form onSubmit={handleStringSubmit} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={20}
                  value={stringDraft}
                  onChange={(e) => setStringDraft(e.target.value)}
                  placeholder="Ketik teks string..."
                  className="flex-1 bg-[#FAF5EC] border-2 border-[#3D2E24] rounded-lg px-3 py-2 text-xs font-mono text-[#251D18] focus:outline-none focus:border-[#D94E64]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-[#251D18] bg-[#FFB703] border-2 border-[#3D2E24] rounded-lg hover:bg-[#f2ab00] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Pasang Nama
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Budi_RPL', 'Siti_X1', 'Garuda_Dev', 'Taman_C++'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => mutateSlotValue('playerName', sample)}
                    className="px-2.5 py-1 text-[11px] font-mono font-semibold bg-[#F5EDE0] border border-[#C7B69E] rounded text-[#251D18] hover:border-[#3D2E24] cursor-pointer"
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </form>
          )}

          {activeSlot.type === 'bool' && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => mutateSlotValue('isPortalReady', true)}
                className={`py-2.5 px-3 rounded-lg border-2 text-xs font-mono font-bold transition-colors cursor-pointer ${
                  activeSlot.value === true
                    ? 'bg-[#3A873E] border-[#3D2E24] text-white'
                    : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
                }`}
              >
                true (1 — Gerbang Buka)
              </button>
              <button
                type="button"
                onClick={() => mutateSlotValue('isPortalReady', false)}
                className={`py-2.5 px-3 rounded-lg border-2 text-xs font-mono font-bold transition-colors cursor-pointer ${
                  activeSlot.value === false
                    ? 'bg-[#E85D75] border-[#3D2E24] text-white'
                    : 'bg-[#F5EDE0] border-[#C7B69E] text-[#5C4738] hover:border-[#3D2E24]'
                }`}
              >
                false (0 — Gerbang Tutup)
              </button>
            </div>
          )}
        </div>

        {/* Memory Inspector: Previous Value vs Current Value & Explanation */}
        <div className="bg-[#F5EDE0] border-2 border-[#C7B69E] rounded-lg p-3 flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2 text-xs font-mono border-b border-[#D8CBB8] pb-2">
            <div>
              <span className="text-[#6B5344] block text-[11px]">Nilai Sebelumnya:</span>
              <span className="text-[#251D18] font-semibold">
                {activeSlot.previousValue !== null
                  ? formatCppLiteral(activeSlot.type, activeSlot.previousValue)
                  : '(Belum diubah)'}
              </span>
            </div>
            <div>
              <span className="text-[#6B5344] block text-[11px]">Nilai Saat Ini:</span>
              <span className="text-[#D94E64] font-bold">
                {formatCppLiteral(activeSlot.type, activeSlot.value)}
              </span>
            </div>
          </div>

          <p className="text-xs text-[#251D18] leading-relaxed">
            <span className="font-bold text-[#2A9D8F]">Catatan Perubahan: </span>
            {activeSlot.lastExplanation}
          </p>
        </div>

        {/* Live C++ Statement Preview */}
        <div className="bg-[#231B16] border-2 border-[#3D2E24] rounded-lg p-3">
          <div className="flex items-center justify-between text-[11px] text-[#C2AE95] mb-1.5">
            <span>Kode C++ Wahana Aktif</span>
            <span className="font-mono">Diubah: {activeSlot.historyCount}x</span>
          </div>
          <pre className="text-xs font-mono text-[#6EE7B7] overflow-x-auto">
            <code>{generateSlotCppSnippet(activeSlot)}</code>
          </pre>
        </div>
      </div>

      {/* Full C++ Program Representation */}
      <details className="bg-[#F2E9DC] border-2 border-[#C7B69E] rounded-xl p-3 text-xs">
        <summary className="font-bold text-[#251D18] cursor-pointer select-none">
          Lihat Program C++ Lengkap (Keempat Wahana)
        </summary>
        <pre className="mt-2.5 p-3 bg-[#231B16] border-2 border-[#3D2E24] rounded-lg font-mono text-[11px] text-[#FDE68A] overflow-x-auto leading-relaxed">
          <code>{generateFullLabCppCode(slots)}</code>
        </pre>
      </details>

      {/* Next Stage Action */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => setActiveStage('challenge')}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] shadow-[2px_2px_0px_#3D2E24] rounded-lg hover:bg-[#d64b63] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Lanjut ke Tantangan Taman</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
