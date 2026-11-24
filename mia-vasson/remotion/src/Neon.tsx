import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, random} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, ramp, clamp} from './common';

// "Emerald neon" (Canva A, DAHbTdOAOzo): a chartreuse neon "21" over a deep emerald room,
// reflected in a wet floor, with fine gold flecks drifting in the dark.

/** Neon brightness 0..1: an irregular flicker-on from `start`, then a steady low hum. */
export const neonLevel = (f: number, start: number) => {
  const t = f - start;
  if (t < 0) return 0;
  const pattern = [0, 0.9, 0.15, 0, 1, 0.3, 1, 0.75, 1];
  if (t < pattern.length * 2) return pattern[Math.floor(t / 2)];
  return 0.93 + 0.07 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
};

const glow = (c: string, k: number) =>
  [`drop-shadow(0 0 ${2 * k}px #fbffd6)`, `drop-shadow(0 0 ${10 * k}px ${c})`, `drop-shadow(0 0 ${28 * k}px ${c})`, `drop-shadow(0 0 ${60 * k}px ${c})`].join(' ');

/** The neon sign, with its reflection below. `size` is the cap height in px. */
export const Neon21: React.FC<{x: number; y: number; size: number; start: number; text?: string}> = ({x, y, size, start, text = '21'}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const lvl = neonLevel(f, start);
  const font = fontStack(fonts.display, 'sans-serif');
  const tube = (mirror: boolean) => (
    <div
      style={{
        position: 'absolute', left: 0, top: 0, fontFamily: font, fontSize: size, lineHeight: 1, letterSpacing: '0.02em',
        color: `color-mix(in srgb, #fbffd6 ${40 + 45 * lvl}%, ${C.accent})`,
        WebkitTextStroke: `${Math.max(2, size / 70)}px color-mix(in srgb, ${C.accent} ${30 + 70 * lvl}%, #3d4a12)`,
        filter: lvl > 0.05 ? glow(C.accent, 0.4 + 0.6 * lvl) : 'none',
        opacity: 0.18 + 0.82 * lvl,
        transform: mirror ? 'scaleY(-1)' : undefined,
        transformOrigin: '50% 100%',
      }}
    >
      {text}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {/* the light the sign throws on the wall behind it */}
      <div style={{position: 'absolute', left: -size * 0.6, top: -size * 0.4, width: size * 2.4, height: size * 1.8,
        background: `radial-gradient(50% 50% at 50% 50%, color-mix(in srgb, ${C.accent} ${22 * lvl}%, transparent) 0%, transparent 70%)`}} />
      <div style={{position: 'relative'}}>{tube(false)}</div>
      {/* reflection on the wet floor: mirrored about the baseline (Bebas Neue sits ~0.86 em down) */}
      <div style={{position: 'absolute', left: 0, top: size * 0.72, width: size * 1.4, height: size, opacity: 0.35, filter: 'blur(4px)',
        WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0.85) 16%, rgba(0,0,0,0) 62%)'}}>
        <div style={{position: 'relative', transform: 'scaleY(-1)', transformOrigin: '50% 50%', height: size}}>{tube(false)}</div>
      </div>
    </div>
  );
};

/** Fine gold flecks drifting slowly through the dark (deterministic). */
export const Flecks: React.FC<{count?: number; seed?: string; start?: number}> = ({count = 46, seed = 'mia', start = 0}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const o = ramp(f, start, start + 30);
  return (
    <AbsoluteFill style={{opacity: o}}>
      {Array.from({length: count}).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const s = 3 + r('s') * 7;
        const x = r('x') * 1920 + Math.sin(f / (40 + r('p') * 50) + i) * 14;
        const y = ((r('y') * 1180 - f * (0.25 + r('v') * 0.5)) % 1180 + 1180) % 1180 - 50;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (12 + r('t') * 20) + i));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, background: C.highlight,
          opacity: tw * (0.4 + r('o') * 0.6), transform: `rotate(${r('r') * 90 + f * (r('w') - 0.5)}deg)`, boxShadow: `0 0 ${s}px ${C.highlight}`}} />;
      })}
    </AbsoluteFill>
  );
};

/** The emerald room: the shared backdrop plus a darker wet floor with the neon's glow on it. */
export const Room: React.FC<{glowX?: number; neonStart?: number; horizon?: number}> = ({glowX = 1180, neonStart = 0, horizon = 760}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const lvl = neonLevel(f, neonStart);
  return (
    <AbsoluteFill>
      <Backdrop light={0.6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: horizon, bottom: 0,
        background: `linear-gradient(180deg, color-mix(in srgb, ${C.bgDeep} 55%, transparent) 0%, color-mix(in srgb, ${C.bgDeep} 92%, black) 100%)`}} />
      <div style={{position: 'absolute', left: glowX - 520, width: 1040, top: horizon - 40, height: 360,
        background: `radial-gradient(50% 40% at 50% 30%, color-mix(in srgb, ${C.accent} ${26 * lvl}%, transparent) 0%, transparent 75%)`, filter: 'blur(8px)'}} />
    </AbsoluteFill>
  );
};

export const useSlideDrift = () => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  return interpolate(f, [0, d], [1.0, 1.03], clamp);
};
