export interface ThemeSettingsData {
  primaryColor: string;
  secondaryColor: string;
  defaultMode: 'dark' | 'light';
}

export const DEFAULT_THEME_SETTINGS: ThemeSettingsData = {
  primaryColor: '#8b5cf6',
  secondaryColor: '#ec4899',
  defaultMode: 'dark',
};

export interface ThemePreset {
  name: string;
  primaryColor: string;
  secondaryColor: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  { name: 'Violet (Default)', primaryColor: '#8b5cf6', secondaryColor: '#ec4899' },
  { name: 'Indigo', primaryColor: '#6366f1', secondaryColor: '#06b6d4' },
  { name: 'Ocean Blue', primaryColor: '#3b82f6', secondaryColor: '#8b5cf6' },
  { name: 'Cyan', primaryColor: '#06b6d4', secondaryColor: '#3b82f6' },
  { name: 'Emerald', primaryColor: '#10b981', secondaryColor: '#06b6d4' },
  { name: 'Rose', primaryColor: '#f43f5e', secondaryColor: '#f59e0b' },
  { name: 'Amber', primaryColor: '#f59e0b', secondaryColor: '#ef4444' },
  { name: 'Orange', primaryColor: '#f97316', secondaryColor: '#ec4899' },
];

export function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixColors(hexA: string, hexB: string, weightA: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const wB = 1 - weightA;
  return rgbToHex(
    a.r * weightA + b.r * wB,
    a.g * weightA + b.g * wB,
    a.b * weightA + b.b * wB
  );
}

export function generateColorScale(baseHex: string): Record<string, string> {
  const safeHex = isValidHexColor(baseHex) ? baseHex : DEFAULT_THEME_SETTINGS.primaryColor;
  return {
    '50': mixColors('#ffffff', safeHex, 0.92),
    '100': mixColors('#ffffff', safeHex, 0.82),
    '200': mixColors('#ffffff', safeHex, 0.65),
    '300': mixColors('#ffffff', safeHex, 0.42),
    '400': mixColors('#ffffff', safeHex, 0.2),
    '500': safeHex,
    '600': mixColors('#000000', safeHex, 0.14),
    '700': mixColors('#000000', safeHex, 0.3),
    '800': mixColors('#000000', safeHex, 0.46),
    '900': mixColors('#000000', safeHex, 0.64),
    '950': mixColors('#000000', safeHex, 0.78),
  };
}

export function buildThemeCss(settings: ThemeSettingsData): string {
  const primary = isValidHexColor(settings.primaryColor)
    ? settings.primaryColor
    : DEFAULT_THEME_SETTINGS.primaryColor;
  const secondary = isValidHexColor(settings.secondaryColor)
    ? settings.secondaryColor
    : DEFAULT_THEME_SETTINGS.secondaryColor;
  const scale = generateColorScale(primary);

  return `
:root {
  --theme-50: ${scale['50']};
  --theme-100: ${scale['100']};
  --theme-200: ${scale['200']};
  --theme-300: ${scale['300']};
  --theme-400: ${scale['400']};
  --theme-500: ${scale['500']};
  --theme-600: ${scale['600']};
  --theme-700: ${scale['700']};
  --theme-800: ${scale['800']};
  --theme-900: ${scale['900']};
  --theme-950: ${scale['950']};
  --primary: ${scale['500']};
  --accent: ${scale['500']};
  --ring: ${scale['300']};
  --secondary-glow: ${secondary};
}
.light {
  --primary: ${scale['600']};
  --accent: ${scale['600']};
  --ring: ${scale['400']};
}
`.trim();
}
