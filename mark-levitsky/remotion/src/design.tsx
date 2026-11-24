import React, {createContext, useContext, useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {getAvailableFonts} from '@remotion/google-fonts';

/**
 * One reel's design direction (timeline.json `design`). The design pass picks it from the
 * tribute's vibe; every slide, card and label reads it, so the reel looks designed as one.
 * Palette roles: bg / bgDeep (field), text (headlines), accent (rules, frame, quote mark),
 * highlight (kickers, numerals), muted (sublines, secondary kickers). In light mode bg/bgDeep
 * are light and text is dark.
 */
export type Design = {
  direction: string;
  /** 'dark' (default): a deep field with screen-blended light and a dark vignette.
   *  'light': a pale field (bg/bgDeep light, text dark) with soft light and a faint vignette. */
  mode?: 'dark' | 'light';
  palette: {bg: string; bgDeep: string; text: string; accent: string; highlight: string; muted: string};
  fonts: {display: string; body: string};
  /** Per-reel: a falling flat-confetti layer on every slide (Canva direction C). */
  confetti?: string[];
};

export const DEFAULT_DESIGN: Design = {
  direction: 'Deep forest green, cream and terracotta; Playfair Display + Montserrat; slow cinematic push',
  palette: {bg: '#11251c', bgDeep: '#0a1812', text: '#f3ead8', accent: '#c8734f', highlight: '#d9b26f', muted: '#a9b5a8'},
  fonts: {display: 'Playfair Display', body: 'Montserrat'},
};

const DesignContext = createContext<Design>(DEFAULT_DESIGN);
export const useDesign = () => useContext(DesignContext);
export const fontStack = (family: string, fallback: 'serif' | 'sans-serif') => `"${family}", ${fallback}`;

/** Load any Google Font by family name (normal, plus italic when the font has it). */
async function loadFamily(family: string): Promise<void> {
  const entry = getAvailableFonts().find((f) => f.fontFamily === family);
  if (!entry) throw new Error(`Not a Google Font: ${family}`);
  const font = await entry.load();
  const info = font.getInfo();
  const subsets = ['latin', 'latin-ext'].filter((x) => info.subsets.includes(x));
  const waits = (['normal', 'italic'] as const)
    .filter((style) => info.fonts[style])
    .map((style) => {
      // Only the weights the slides use, so a render makes a handful of font requests.
      const weights = ['400', '500', '600', '700'].filter((w) => info.fonts[style][w]);
      return font.loadFont(style as 'normal', {weights, subsets} as never).waitUntilDone();
    });
  // No italic in a family: the browser synthesizes one.
  await Promise.all(waits);
}

export const WithDesign: React.FC<{design?: Partial<Design>; children: React.ReactNode}> = ({design, children}) => {
  const d: Design = {
    ...DEFAULT_DESIGN,
    ...design,
    palette: {...DEFAULT_DESIGN.palette, ...(design?.palette || {})},
    fonts: {...DEFAULT_DESIGN.fonts, ...(design?.fonts || {})},
  };
  const [handle] = useState(() => delayRender(`fonts ${d.fonts.display} / ${d.fonts.body}`));
  useEffect(() => {
    Promise.all([loadFamily(d.fonts.display), loadFamily(d.fonts.body)])
      .catch((error) => console.warn('Font load failed; falling back:', error))
      .finally(() => continueRender(handle));
  }, [handle, d.fonts.display, d.fonts.body]);
  return <DesignContext.Provider value={d}>{children}</DesignContext.Provider>;
};
