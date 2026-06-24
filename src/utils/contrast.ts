// Global Contrast & Accessibility Validation System
// Ensures pristine gameplay readability by preventing low-contrast combinations.

import { ArrowSkin } from '../types';

export interface ContrastAnalysis {
  pass: boolean;
  score: number; // 0 (impossible to see) to 10 (perfect contrast)
  warning?: string;
  warningRu?: string;
  suggestedSkinFallback?: ArrowSkin;
}

// Map each Arrow Skin to an approximate relative luminance (0 to 1)
// 0 is pitch black, 1 is pure white/glowing bright.
export const getSkinLuminance = (skin: ArrowSkin): number => {
  switch (skin) {
    case 'obsidian':
    case 'prestige_void':
      return 0.05; // extremely dark
    case 'wood':
    case 'steampunk_gear':
      return 0.22; // very dark/brown
    case 'default':
      return 0.35; // medium indigo
    case 'prestige_cosmic':
      return 0.45; // medium slate-blue
    case 'prestige_plasma':
    case 'laser':
      return 0.50; // medium red/orange
    case 'metal':
      return 0.55; // medium gray
    case 'rainbow':
      return 0.65; // shifting prism, medium-high
    case 'runestone':
    case 'neon':
      return 0.75; // high glow neon cyan/pink
    case 'cyber':
    case 'feather':
      return 0.80; // light glowing green/blue
    case 'golden':
    case 'prestige_gold':
      return 0.85; // bright warm gold
    case 'crystal':
    case 'prestige_diamond':
    case 'paper':
    case 'ghost':
      return 0.95; // glowing near-white ice/paper
    default:
      return 0.40;
  }
};

// Map each background to an approximate relative luminance (0 to 1)
export const getBackgroundLuminance = (bgId: string): number => {
  const cleanId = bgId || 'bg_slate';
  switch (cleanId) {
    case 'bg_matrix':
      return 0.02; // absolute pitch black terminal
    case 'bg_cosmos':
    case 'bg_aurora':
      return 0.05; // deep galactic navy
    case 'bg_slate':
    case 'bg_grid':
    case 'bg_bamboo':
      return 0.10; // very dark blue-grey/slate/teal
    case 'bg_lava_ash':
    case 'bg_cafe':
      return 0.15; // deep warm wood / black basalt
    case 'bg_meadow':
      return 0.88; // bright pastel spring green
    case 'bg_parchment':
      return 0.94; // bright vintage textured paper
    default:
      return 0.12;
  }
};

// Analyze overall readability contrast threshold between a selected arrow skin and the screen background.
// Perfect readability wants high-contrast combinations.
export const checkGameplayContrast = (
  skin: ArrowSkin,
  backgroundId: string
): ContrastAnalysis => {
  const skinLum = getSkinLuminance(skin);
  const bgLum = getBackgroundLuminance(backgroundId);

  // We use the simplified relative contrast ratio: (L1 + 0.05) / (L2 + 0.05)
  const l1 = Math.max(skinLum, bgLum);
  const l2 = Math.min(skinLum, bgLum);
  const contrastRatio = (l1 + 0.05) / (l2 + 0.05);

  // Safe contrast ratio is at least 2.2 for gameplay readability.
  // Below 1.7 is a critical warning (completely unreadable!).
  if (contrastRatio < 1.7) {
    const isBgVeryDark = bgLum < 0.2;
    // If background is dark, recommend a light/glowing skin. If background is light, recommend a dark skin.
    const fallback: ArrowSkin = isBgVeryDark ? 'neon' : 'obsidian';

    return {
      pass: false,
      score: Math.round(contrastRatio * 2), // scaled score
      warning: isBgVeryDark
        ? '⚠️ Hidden in shadows! Arrow skin is too dark on this background.'
        : '⚠️ Blanked out! White/light arrow skin causes severe eyestrain on this light background.',
      warningRu: isBgVeryDark
        ? '⚠️ Сливается в темноте! Цвет стрелок слишком темный на этом фоне.'
        : '⚠️ Сливается со светом! Белые/светлые стрелки не видны на этом светлом фоне.',
      suggestedSkinFallback: fallback,
    };
  }

  if (contrastRatio < 2.5) {
    const isBgVeryDark = bgLum < 0.2;
    const fallback: ArrowSkin = isBgVeryDark ? 'laser' : 'wood';

    return {
      pass: true, // marginal pass
      score: Math.round(contrastRatio * 2.5),
      warning: '⚠️ Limited visibility. Readability is slightly compromised.',
      warningRu: '⚠️ Ограниченная видимость. Читаемость стрелок снижена.',
      suggestedSkinFallback: fallback,
    };
  }

  return {
    pass: true,
    score: Math.min(10, Math.round(contrastRatio * 3)),
  };
};

/**
 * Automatically calculates and enforces a safe, high-contrast style adjustment.
 * If the combination is low contrast, we override the fill and stroke of the arrow
 * to ensure gameplay stays crisp and readable! Fulfills: Gameplay > Cosmetics
 */
export const getAccessibilityAdjustments = (
  skin: ArrowSkin,
  backgroundId: string
): {
  strokeClass: string;
  fillClass: string;
  glowOpacity: number;
  useCorrection: boolean;
} => {
  const analysis = checkGameplayContrast(skin, backgroundId);
  const bgLum = getBackgroundLuminance(backgroundId);
  const isBgLight = bgLum > 0.5;

  if (!analysis.pass) {
    // Determine high-contrast color fallbacks dynamically!
    // Dark background -> force vibrant neon pink or luminous cyan
    // Light background -> force deep obsidian dark or bold dark indigo
    if (!isBgLight) {
      return {
        strokeClass: 'stroke-fuchsia-400 [filter:drop-shadow(0_0_6px_rgba(236,72,153,0.9))]',
        fillClass: 'fill-fuchsia-400 [filter:drop-shadow(0_0_6px_rgba(236,72,153,0.9))]',
        glowOpacity: 0.8,
        useCorrection: true,
      };
    } else {
      return {
        strokeClass: 'stroke-neutral-900',
        fillClass: 'fill-neutral-900',
        glowOpacity: 0,
        useCorrection: true,
      };
    }
  }

  return {
    strokeClass: '',
    fillClass: '',
    glowOpacity: 1,
    useCorrection: false,
  };
};
