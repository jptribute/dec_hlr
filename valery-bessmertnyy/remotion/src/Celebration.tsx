import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {useDesign} from './design';

/** Val's reel (Canva A, "Champagne fireworks"): gold firework bursts in the upper corners and
 *  champagne bubbles rising from the bottom edges. Deterministic per frame. */
type Burst = {x: number; y: number; r: number; rays: number; offset: number; period: number};
const BURSTS: Burst[] = [
  {x: 120, y: 90, r: 230, rays: 56, offset: 0, period: 78},
  {x: 1790, y: 70, r: 260, rays: 60, offset: 22, period: 84},
  {x: 1500, y: 40, r: 150, rays: 40, offset: 50, period: 70},
  {x: 380, y: 30, r: 140, rays: 36, offset: 36, period: 74},
  {x: 1880, y: 330, r: 120, rays: 32, offset: 12, period: 66},
];

const FireBurst: React.FC<{b: Burst; f: number; color: string; hot: string; scale: number}> = ({b, f, color, hot, scale}) => {
  const t = ((f + b.offset) % b.period) / b.period; // 0..1 life of the current burst
  const cycle = Math.floor((f + b.offset) / b.period);
  const grow = 1 - Math.pow(1 - Math.min(1, t / 0.55), 3);
  const fade = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);
  const R = b.r * scale;
  return (
    <g opacity={fade} transform={`translate(${b.x} ${b.y + t * 18})`}>
      {Array.from({length: b.rays}).map((_, i) => {
        const a = (i / b.rays) * Math.PI * 2 + random(`a${b.x}${cycle}${i}`) * 0.12;
        const len = R * (0.55 + random(`l${b.x}${cycle}${i}`) * 0.45) * grow;
        const inner = len * 0.35;
        const x1 = Math.cos(a) * inner, y1 = Math.sin(a) * inner;
        const x2 = Math.cos(a) * len, y2 = Math.sin(a) * len + t * t * 30;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={`url(#ray)`} strokeWidth={2.6} strokeLinecap="round" />
            <circle cx={x2} cy={y2} r={2.8 * (1 - t * 0.6)} fill={hot} />
          </g>
        );
      })}
      <circle r={6 * (1 - t)} fill={hot} opacity={1 - t} />
      <defs>
        <radialGradient id="ray" cx="0" cy="0" r={R} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.6" stopColor={color} stopOpacity={0.85} />
          <stop offset="1" stopColor={hot} stopOpacity={1} />
        </radialGradient>
      </defs>
    </g>
  );
};

export const Fireworks: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: Math.min(1, 1.0 * intensity)}}>
      <svg width={1920} height={1080} style={{filter: 'drop-shadow(0 0 5px rgba(255,200,100,0.9)) drop-shadow(0 0 16px rgba(255,170,60,0.55))'}}>
        {BURSTS.map((b, i) => (
          <FireBurst key={i} b={b} f={f} color={C.accent} hot={C.highlight} scale={1} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const Bubbles: React.FC<{count?: number; intensity?: number}> = ({count = 46, intensity = 1}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  return (
    <AbsoluteFill style={{opacity: intensity}}>
      <svg width={1920} height={1080}>
        {Array.from({length: count}).map((_, i) => {
          const side = random(`s${i}`) < 0.5;
          const x0 = side ? random(`x${i}`) * 380 + 30 : 1920 - 30 - random(`x${i}`) * 380;
          const speed = 0.9 + random(`v${i}`) * 1.8;
          const span = 520 + random(`h${i}`) * 260;
          const y = 1100 - ((f * speed + random(`o${i}`) * span) % span);
          const life = (1100 - y) / span;
          const r = 2 + random(`r${i}`) * 5.5;
          const wob = Math.sin((f + i * 13) / (9 + random(`w${i}`) * 8)) * 6;
          const o = Math.min(1, life * 4) * (1 - life) * (0.45 + random(`a${i}`) * 0.55);
          return <circle key={i} cx={x0 + wob} cy={y} r={r} fill="none" stroke={C.highlight} strokeWidth={1.4} opacity={o} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Big thin gold "40" outline, drawn behind the text. */
export const Forty: React.FC<{x: number; y: number; size: number; opacity?: number; draw?: number}> = ({x, y, size, opacity = 0.55, draw = 1}) => {
  const {palette: C, fonts} = useDesign();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: `"${fonts.display}", sans-serif`, fontWeight: 400, fontSize: size, lineHeight: 1,
      color: 'transparent', WebkitTextStroke: `2px ${C.accent}`, opacity: opacity * draw, letterSpacing: '-0.04em',
      clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)`}}>40</div>
  );
};
