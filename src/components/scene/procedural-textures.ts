import * as THREE from 'three';
import { VariableSlot } from '@/types/learning';
import { formatCppLiteral } from '@/features/variable-lab/variable-simulator';

/**
 * Generates a warm tactile wooden-and-cream signboard texture for a Variable Station
 * in the sunny low-poly park aesthetic.
 */
export function createCapsuleLabelTexture(
  slot: VariableSlot,
  isSelected: boolean,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm cream signboard background
    ctx.fillStyle = isSelected ? '#fffdf9' : '#f7f0e4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Tactile wooden frame border
    ctx.strokeStyle = isSelected ? slot.accentHex : '#5c3a28';
    ctx.lineWidth = isSelected ? 14 : 10;
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

    // Top header banner
    ctx.fillStyle = slot.accentHex;
    ctx.fillRect(14, 14, canvas.width - 28, 48);

    // Data type + memory tag
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`TIPE: ${slot.type.toUpperCase()}`, 28, 46);

    ctx.textAlign = 'right';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(slot.memoryAddress, canvas.width - 28, 45);

    // Variable identifier name
    ctx.fillStyle = '#6b5344';
    ctx.textAlign = 'center';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`variabel: ${slot.name}`, canvas.width / 2, 100);

    // Current C++ value literal
    const formattedValue = formatCppLiteral(slot.type, slot.value);
    ctx.fillStyle = '#251d18';
    ctx.font = 'bold 48px "JetBrains Mono", monospace';
    ctx.fillText(formattedValue, canvas.width / 2, 162);

    // Bottom C++ statement pill bar
    ctx.fillStyle = '#251d18';
    ctx.fillRect(28, 188, canvas.width - 56, 44);

    ctx.fillStyle = '#fde68a';
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillText(
      `${slot.type} ${slot.name} = ${formattedValue};`,
      canvas.width / 2,
      217
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a warm park signpost banner texture for playhouse zones inside the Main Hub.
 */
export function createHubPortalSignTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  isUnlocked: boolean,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm cream wooden signboard surface
    ctx.fillStyle = '#faf5ec';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Thick wood / accent border
    ctx.strokeStyle = isUnlocked ? accentHex : '#8c7365';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    // Header ribbon
    ctx.fillStyle = isUnlocked ? accentHex : '#8c7365';
    ctx.fillRect(12, 12, canvas.width - 24, 42);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      isUnlocked ? 'WAHANA AKTIF — KLIK UNTUK MASUK' : 'WAHANA SEGERA HADIR',
      canvas.width / 2,
      40
    );

    ctx.fillStyle = '#251d18';
    ctx.font = 'bold 40px "Outfit", sans-serif';
    ctx.fillText(title, canvas.width / 2, 108);

    ctx.fillStyle = '#5c4738';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 152);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
