import type { FinishLook, FinishProduct, FinishSurface } from './finish-catalog';

export interface FinishLookInput {
  readonly namePl?: string;
  readonly searchKeywords?: string;
  readonly look?: string;
  readonly surface?: string;
  readonly color?: string;
  readonly colorFamily?: string;
  readonly category?: string;
  readonly floorFinish?: string;
  readonly wallFinish?: string;
}

export interface FinishRender {
  readonly look: FinishLook;
  readonly surface: FinishSurface;
  readonly roughness: number;
  readonly metalness: number;
  readonly envMapIntensity: number;
  readonly grout: string;
  readonly wood: 'oak' | 'walnut' | 'ash' | 'pine' | null;
  readonly glazed: boolean;
  readonly dark: boolean;
  readonly derived: readonly string[];
}

const LOOKS: readonly FinishLook[] = ['marmur', 'beton', 'kamien', 'drewno', 'cegielka', 'mozaika', 'gladka'];
const SURFACES: readonly FinishSurface[] = ['mat', 'polysk', 'struktura', 'satyna', 'inna'];

function textOf(input: FinishLookInput): string {
  return `${input.namePl ?? ''} ${input.searchKeywords ?? ''}`.toLocaleLowerCase('pl-PL');
}

function knownLook(value: string | undefined): FinishLook | undefined {
  return LOOKS.includes(value as FinishLook) ? (value as FinishLook) : undefined;
}

function knownSurface(value: string | undefined): FinishSurface | undefined {
  return SURFACES.includes(value as FinishSurface) ? (value as FinishSurface) : undefined;
}

function deriveLook(text: string): FinishLook | undefined {
  if (/marmur|marble|calacatta|calacata|carrara|statuario/.test(text)) return 'marmur';
  if (/beton|concrete/.test(text)) return 'beton';
  if (/mozaik/.test(text)) return 'mozaika';
  if (/cegie|metro/.test(text)) return 'cegielka';
  if (/drew|dąb|dab|oak|orzech|walnut|jesion|ash|buk|sosna|panel/.test(text)) return 'drewno';
  if (/kamie|stone|łupek|lupek/.test(text)) return 'kamien';
  return undefined;
}

function deriveSurface(text: string): FinishSurface | undefined {
  if (/lappato|półpoler|polpoler|półmat|polmat|satyn/.test(text)) return 'satyna';
  if (/high glossy|połysk|polysk|poler|błysz|blysz|gloss/.test(text)) return 'polysk';
  if (/strukt|relief|carving/.test(text)) return 'struktura';
  if (/\bmat\b|matt|matow/.test(text)) return 'mat';
  return undefined;
}

function woodSpecies(text: string): FinishRender['wood'] {
  if (/orzech|walnut/.test(text)) return 'walnut';
  if (/jesion|ash/.test(text)) return 'ash';
  if (/sosna|świerk|swierk|pine/.test(text)) return 'pine';
  if (/dąb|dab|oak|drew/.test(text)) return 'oak';
  return null;
}

function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  if (!Number.isFinite(n)) return 180;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000;
}

function hexByte(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0').toUpperCase();
}

/** Dark-tile grout stays a mid grey, about 30% lighter than the face when that still reads, and never white. */
export function darkGroutColor(color: string): string {
  const value = color.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  if (!Number.isFinite(n)) return '#3A4048';
  // 30% lighter than the face. Mixing toward white made a near-black tile read as graph paper.
  const lift = (channel: number) => Math.min(255, channel * 1.3);
  let r = lift((n >> 16) & 255);
  let g = lift((n >> 8) & 255);
  let b = lift(n & 255);
  const luma = (r * 299 + g * 587 + b * 114) / 1000;
  // Near-black polish crushes a 30% lift into the face. Interior studio light then hides a 112-luma joint.
  // Keep those joints a mid grey, still far from the old white grid.
  if (luma < 146) {
    const scale = 146 / Math.max(luma, 1);
    r = Math.min(255, r * scale);
    g = Math.min(255, g * scale);
    b = Math.min(255, b * scale);
  }
  return `#${hexByte(r)}${hexByte(g)}${hexByte(b)}`;
}

function groutFor(color: string, look: FinishLook): string {
  if (look === 'drewno') return '#6B5344';
  // A white joint on a dark tile reads as graph paper. Keep a grey about 30% lighter than the face.
  if (luminance(color) < 90) return darkGroutColor(color);
  if (look === 'mozaika') return '#94A3B8';
  // White wall tile reads as a window grid when the joint is a mid grey. Keep a light grey near the face.
  return '#D5D1CB';
}

/** Rendering-only finish. Catalog rows stay read-only; missing sheen or pattern is read from the product name. */
export function resolveFinishRender(input: FinishLookInput | FinishProduct | undefined, fallbackColor = '#D6D3D1'): FinishRender {
  const text = input ? textOf(input) : '';
  const derived: string[] = [];
  let look = knownLook(input?.look);
  if (!look || look === 'gladka') {
    const guessed = deriveLook(text);
    if (guessed) {
      look = guessed;
      derived.push('look');
    }
  }
  look = look ?? 'gladka';

  let surface = knownSurface(input?.surface);
  if (!surface || surface === 'inna') {
    const guessed = deriveSurface(text);
    if (guessed) {
      surface = guessed;
      derived.push('surface');
    }
  }
  surface = surface ?? 'mat';

  const glazed = /szkliw|glazur|poler|połysk|polysk/.test(text) || surface === 'polysk' || surface === 'satyna';
  const paint = input?.category === 'farby' || input?.wallFinish === 'paint';
  const wood = look === 'drewno' ? woodSpecies(text) ?? 'oak' : null;
  const color = input?.color ?? fallbackColor;

  let roughness = 0.62;
  let metalness = 0.04;
  let envMapIntensity = 0.45;
  if (paint) {
    roughness = surface === 'satyna' || surface === 'polysk' ? 0.46 : 0.9;
    envMapIntensity = surface === 'mat' ? 0.18 : 0.42;
  } else if (surface === 'polysk') {
    roughness = 0.1;
    metalness = 0.08;
    envMapIntensity = 1.15;
  } else if (surface === 'satyna') {
    roughness = 0.26;
    metalness = 0.05;
    envMapIntensity = 0.78;
  } else if (surface === 'struktura') {
    roughness = 0.7;
    envMapIntensity = 0.28;
  } else if (glazed) {
    // Glazed matte gres still carries a soft highlight, unlike raw concrete.
    roughness = 0.4;
    envMapIntensity = 0.55;
  } else if (look === 'beton') {
    roughness = 0.86;
    envMapIntensity = 0.16;
  } else if (look === 'drewno') {
    roughness = surface === 'mat' ? 0.58 : 0.42;
    envMapIntensity = 0.32;
  }

  // Dark glazed faces pick up the studio lights and wash to grey.
  // A little metalness keeps the face dark and leaves a narrow highlight.
  if (!paint && luminance(color) < 90) {
    envMapIntensity = Math.min(envMapIntensity, surface === 'polysk' ? 0.55 : 0.28);
    if (surface === 'polysk') {
      roughness = Math.max(roughness, 0.18);
      metalness = Math.max(metalness, 0.42);
    }
  }

  // Stone is dielectric. Metalness and a strong studio reflection read as chrome.
  if (look === 'marmur') {
    metalness = 0;
    if (surface === 'polysk') {
      roughness = 0.2;
      envMapIntensity = 0.38;
    } else {
      roughness = 0.7;
      envMapIntensity = 0.2;
    }
  }

  return {
    look,
    surface,
    roughness,
    metalness,
    envMapIntensity,
    grout: groutFor(color, look),
    wood,
    glazed,
    dark: !paint && luminance(color) < 90,
    derived,
  };
}
