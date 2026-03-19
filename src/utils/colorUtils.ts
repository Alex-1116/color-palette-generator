export interface HSLColor {
  h: number;
  s: number;
  l: number;
}

export interface ColorInfo {
  hex: string;
  hsl: HSLColor;
}

function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (0 <= h && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (60 <= h && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (120 <= h && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (180 <= h && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (240 <= h && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else if (300 <= h && h < 360) {
    r = c;
    g = 0;
    b = x;
  }

  const toHex = (n: number): string => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function getLuminance(h: number, s: number, l: number): number {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  const rLinear = (r + m) * 255;
  const gLinear = (g + m) * 255;
  const bLinear = (b + m) * 255;

  const toLinear = (c: number): number => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  return 0.2126 * toLinear(rLinear) + 0.7152 * toLinear(gLinear) + 0.0722 * toLinear(bLinear);
}

function getContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function generateColor(): ColorInfo {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(randomInRange(60, 85));
  const l = Math.floor(randomInRange(40, 85));

  const hex = hslToHex(h, s, l);

  return { hex, hsl: { h, s, l } };
}

export function generatePalette(count: number = 5): ColorInfo[] {
  return Array.from({ length: count }, () => generateColor());
}

export function getTextColor(bgHSL: HSLColor): string {
  const bgLuminance = getLuminance(bgHSL.h, bgHSL.s, bgHSL.l);
  const whiteLuminance = 1;
  const blackLuminance = 0;

  const contrastWithWhite = getContrastRatio(bgLuminance, whiteLuminance);
  const contrastWithBlack = getContrastRatio(bgLuminance, blackLuminance);

  return contrastWithWhite > contrastWithBlack ? '#FFFFFF' : '#000000';
}
