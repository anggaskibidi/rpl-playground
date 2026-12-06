import React from 'react';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { formatCppLiteral } from '@/features/variable-lab/variable-simulator';
import { VariableSlotId } from '@/types/learning';
import { Box, Cpu, Layers, Lock, ArrowRight } from 'lucide-react';

const SLOT_ORDER: VariableSlotId[] = ['score', 'speed', 'playerName', 'isPortalReady'];

export const TwoDimensionalView: React.FC<{
  onLockedPortalClick: (title: string) => void;
}> = ({ onLockedPortalClick }) => {
  const activeZone = usePlaygroundStore((s) => s.activeZone);
  const setActiveZone = usePlaygroundStore((s) => s.setActiveZone);
  const slots = usePlaygroundStore((s) => s.slots);
  const selectedSlotId = usePlaygroundStore((s) => s.selectedSlotId);
  const selectSlot = usePlaygroundStore((s) => s.selectSlot);

  if (activeZone === 'main-hub') {
    return (
      <div className="w-full h-full overflow-y-auto bg-[#A9C9BE] p-6 flex flex-col justify-center items-center">
        <div className="max-w-3xl w-full bg-[#FAF5EC] border-2 border-[#3D2E24] shadow-[5px_5px_0px_#3D2E24] rounded-2xl p-6 flex flex-col gap-5">
          {/* Park Banner with Reference Illustration */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b-2 border-[#E2D5C1] pb-4">
            <div className="md:col-span-7 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-xs text-[#D94E64] font-mono font-bold">
                <span>PETA TAMAN 2D</span>
                <span aria-hidden="true">·</span>
                <span>MAIN HUB</span>
              </div>
              <h1 className="text-2xl font-bold text-[#251D18]">
                Taman Bermain Pemrograman RPL
              </h1>
              <p className="text-xs text-[#5C4738] leading-relaxed">
                Pilih salah satu wahana rumah pohon di bawah ini untuk mempelajari konsep
                dasar C++ secara visual dan interaktif.
              </p>
            </div>
            <div className="md:col-span-5 overflow-hidden rounded-xl border-2 border-[#3D2E24]">
              <img
                src="/assets/aistudio/d-low-poly-isometric-illustration-colorful-kids-playground-slides-swings-482850060_ef646b53.webp"
                alt="Ilustrasi Taman Bermain Low-Poly RPL Playground"
                referrerPolicy="no-referrer"
                className="w-full h-32 object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Active MVP Zone: Variable Lab */}
            <div className="bg-[#FFFDF9] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-[#D94E64]">
                  <span>WAHANA 01</span>
                  <span>TERBUKA</span>
                </div>
                <h2 className="text-lg font-bold text-[#251D18]">Variable Lab</h2>
                <p className="text-xs text-[#5C4738] leading-relaxed">
                  Rumah pohon perosotan untuk mengenal variabel, tipe data (int, float,
                  string, bool), dan perubahan nilai C++.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveZone('variable-lab')}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-bold text-white bg-[#E85D75] border-2 border-[#3D2E24] rounded-lg hover:bg-[#d64b63] transition-colors cursor-pointer"
              >
                <span>Masuk Variable Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Roadmap Zone 02: Logic Lab */}
            <div className="bg-[#F2E9DC] border-2 border-[#C7B69E] rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-[#6B5344]">
                  <span>WAHANA 02</span>
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-lg font-bold text-[#251D18]">Logic Lab</h2>
                <p className="text-xs text-[#5C4738] leading-relaxed">
                  Jembatan kayu dua jalur perosotan untuk belajar logika boolean dan
                  percabangan if-else.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLockedPortalClick('02. LOGIC LAB')}
                className="w-full py-2 px-3 text-xs font-bold text-[#251D18] bg-[#EAE0D0] border-2 border-[#3D2E24] rounded-lg hover:bg-[#dfd2be] transition-colors cursor-pointer"
              >
                Info Roadmap
              </button>
            </div>

            {/* Roadmap Zone 03: Loop Factory */}
            <div className="bg-[#F2E9DC] border-2 border-[#C7B69E] rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-[#6B5344]">
                  <span>WAHANA 03</span>
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-lg font-bold text-[#251D18]">Loop Factory</h2>
                <p className="text-xs text-[#5C4738] leading-relaxed">
                  Wahana ayunan berulang untuk memahami iterasi for, while, dan penghitung
                  putaran.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLockedPortalClick('03. LOOP FACTORY')}
                className="w-full py-2 px-3 text-xs font-bold text-[#251D18] bg-[#EAE0D0] border-2 border-[#3D2E24] rounded-lg hover:bg-[#dfd2be] transition-colors cursor-pointer"
              >
                Info Roadmap
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto bg-[#A9C9BE] p-6 flex flex-col justify-center">
      <div className="max-w-4xl mx-auto w-full bg-[#FAF5EC] border-2 border-[#3D2E24] shadow-[5px_5px_0px_#3D2E24] rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between border-b-2 border-[#E2D5C1] pb-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#D94E64] font-mono font-bold">
              <span>PETA WAHANA 2D</span>
              <span aria-hidden="true">·</span>
              <span>WAHANA 01: VARIABLE LAB</span>
            </div>
            <h2 className="text-xl font-bold text-[#251D18] mt-0.5">
              4 Wahana Variabel C++ di Taman
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#6B5344] hidden sm:inline">
            Klik kartu wahana untuk memilih variabel
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SLOT_ORDER.map((slotId) => {
            const slot = slots[slotId];
            const isSelected = slotId === selectedSlotId;
            const intPercent =
              slot.type === 'int' ? Math.max(8, Math.min(100, Number(slot.value))) : 60;

            return (
              <button
                key={slotId}
                type="button"
                onClick={() => selectSlot(slotId)}
                className={`flex flex-col justify-between p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24]'
                    : 'bg-[#F2E9DC] border-[#C7B69E] hover:bg-[#FFFDF9]'
                }`}
              >
                <div className="w-full flex items-center justify-between text-xs font-mono border-b border-[#D8CBB8] pb-2">
                  <span className="font-bold text-[#D94E64]">{slot.type.toUpperCase()}</span>
                  <span className="text-[#6B5344]">{slot.memoryAddress}</span>
                </div>

                <div className="my-3 w-full h-32 bg-[#FAF5EC] border-2 border-[#3D2E24] rounded-lg p-3 flex flex-col justify-end relative overflow-hidden">
                  {slot.type === 'int' && (
                    <div
                      className="w-full bg-[#FFB703] border-t-2 border-[#3D2E24] rounded-b transition-all duration-300"
                      style={{ height: `${intPercent}%` }}
                    />
                  )}
                  {slot.type === 'float' && (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-[#2A9D8F]">
                      <Cpu className="w-7 h-7" />
                      <span className="text-[11px] font-mono font-bold">
                        Komidi: {slot.value}x
                      </span>
                    </div>
                  )}
                  {slot.type === 'string' && (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-[#B86B11]">
                      <Layers className="w-7 h-7" />
                      <span className="text-[11px] font-mono font-bold">
                        {String(slot.value).length} huruf
                      </span>
                    </div>
                  )}
                  {slot.type === 'bool' && (
                    <div
                      className={`w-full h-full flex flex-col items-center justify-center gap-1 ${
                        slot.value ? 'text-[#3A873E]' : 'text-[#D94E64]'
                      }`}
                    >
                      <Box className="w-7 h-7" />
                      <span className="text-xs font-mono font-bold">
                        {slot.value ? 'GERBANG BUKA' : 'GERBANG TUTUP'}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-x-0 top-1.5 text-center">
                    <span className="text-[11px] font-mono font-bold text-[#5C4738]">
                      {slot.name}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-[#231B16] border border-[#3D2E24] rounded-lg p-2 font-mono text-xs text-center truncate text-[#FDE68A]">
                  {slot.type} {slot.name} = {formatCppLiteral(slot.type, slot.value)};
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
