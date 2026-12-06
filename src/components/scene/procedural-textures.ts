import * as THREE from 'three';
import { LogicEvaluationResult, VariableSlot } from '@/types/learning';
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
 * Generates the main overhead wooden condition board for 02. Logic Lab.
 */
export function createLogicGateSignTexture(
  evalResult: LogicEvaluationResult,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const isTrue = evalResult.finalResult;
    const bannerColor = isTrue ? '#3a873e' : '#e6586e';

    ctx.fillStyle = '#fffdf9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = bannerColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

    ctx.fillStyle = bannerColor;
    ctx.fillRect(14, 14, canvas.width - 28, 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      isTrue ? 'KONDISI: TRUE  ->  JALUR IF (ORANYE)' : 'KONDISI: FALSE  ->  JALUR ELSE (TOSKA)',
      canvas.width / 2,
      48
    );

    // Dark code strip showing live C++ condition
    ctx.fillStyle = '#231b16';
    ctx.fillRect(28, 86, canvas.width - 56, 64);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText(`if (${evalResult.cppCondition})`, canvas.width / 2, 128);

    // Sub-evaluations for Left & Right operands
    ctx.fillStyle = '#5c4738';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(
      `Kiri: ${evalResult.leftResult}   |   Kanan: ${evalResult.rightResult}   =>   ${evalResult.activeBranch.toUpperCase()}`,
      canvas.width / 2,
      194
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates compact tactile park pedestal signs for Logic Lab interactive stations & slide exits.
 */
export function createLogicPedestalSignTexture(
  kicker: string,
  valueText: string,
  subLabel: string,
  accentHex: string,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#faf5ec';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = accentHex;
    ctx.fillRect(12, 12, canvas.width - 24, 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(kicker, canvas.width / 2, 41);

    ctx.fillStyle = '#251d18';
    ctx.font = 'bold 46px "JetBrains Mono", monospace';
    ctx.fillText(valueText, canvas.width / 2, 124);

    ctx.fillStyle = '#5c4738';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subLabel, canvas.width / 2, 180);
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

/**
 * Generates the diagonal sage-teal to warm golden-peach sunlit sky/water backdrop
 * seen in the reference low-poly isometric illustration.
 */
export function createBackdropGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Diagonal base gradient: cool sage-teal bottom-left/right to sunlit sage-cream top-right
    const baseGrad = ctx.createLinearGradient(0, canvas.height, canvas.width, 0);
    baseGrad.addColorStop(0, '#7ea8a2');
    baseGrad.addColorStop(0.45, '#99c0b8');
    baseGrad.addColorStop(0.78, '#bdd6c4');
    baseGrad.addColorStop(1, '#e8dcc0');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Warm golden sunlight bloom in the top-right corner
    const sunGlow = ctx.createRadialGradient(
      canvas.width * 0.92,
      canvas.height * 0.1,
      20,
      canvas.width * 0.92,
      canvas.height * 0.1,
      canvas.width * 0.65
    );
    sunGlow.addColorStop(0, 'rgba(255, 232, 182, 0.72)');
    sunGlow.addColorStop(0.45, 'rgba(246, 218, 174, 0.28)');
    sunGlow.addColorStop(1, 'rgba(246, 218, 174, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a warm sunlit sandy courtyard texture with soft radial highlight,
 * subtle peach-tan shading, and tiny scattered sand pebbles.
 */
export function createCourtyardSandTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm sandy-peach base
    ctx.fillStyle = '#e7c5a4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Sunny warm highlight pool across the middle courtyard
    const sunPool = ctx.createRadialGradient(
      canvas.width * 0.48,
      canvas.height * 0.56,
      40,
      canvas.width * 0.48,
      canvas.height * 0.56,
      canvas.width * 0.46
    );
    sunPool.addColorStop(0, '#faebd3');
    sunPool.addColorStop(0.55, '#f4ddc0');
    sunPool.addColorStop(1, 'rgba(231, 197, 164, 0)');
    ctx.fillStyle = sunPool;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle warmer tan edge shading
    const edgeShade = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.3,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.72
    );
    edgeShade.addColorStop(0, 'rgba(214, 173, 141, 0)');
    edgeShade.addColorStop(1, 'rgba(205, 159, 127, 0.25)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Deterministic organic sand specks & tiny pebbles (no flickering randomness)
    let seed = 42;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 420; i++) {
      const px = nextRand() * canvas.width;
      const py = nextRand() * canvas.height;
      const r = 1.2 + nextRand() * 2.8;
      ctx.fillStyle =
        nextRand() > 0.45 ? 'rgba(179, 134, 98, 0.24)' : 'rgba(255, 246, 232, 0.35)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an organic low-poly grass mottling texture for park lawn zones.
 */
export function createGrassLawnTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#5da942';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let seed = 109;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 65; i++) {
      const cx = nextRand() * canvas.width;
      const cy = nextRand() * canvas.height;
      const radius = 24 + nextRand() * 58;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
      const isWarm = nextRand() > 0.45;
      grad.addColorStop(0, isWarm ? 'rgba(148, 212, 72, 0.36)' : 'rgba(65, 134, 52, 0.3)');
      grad.addColorStop(1, 'rgba(93, 169, 66, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
