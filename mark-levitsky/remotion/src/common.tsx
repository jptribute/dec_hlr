import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';
import {useDesign, fontStack} from './design';

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e = ease) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing: e});

/** Fade from and to black over `fade` frames at each end. */
export const FadeEdges: React.FC<{fade?: number; children: React.ReactNode}> = ({fade = 11, children}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const o = Math.min(ramp(f, 0, fade, 0, 1, Easing.linear), ramp(f, d - fade, d - 1, 1, 0, Easing.linear));
  return (
    <AbsoluteFill style={{background: '#000', fontVariantNumeric: 'lining-nums'}}>
      <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The field: a radial gradient in the palette, drifting light, vignette and fine grain.
 *  Dark mode screens warm light onto a deep field; light mode uses soft, low-contrast light
 *  and a faint vignette so a pale field stays clean. */
export const Backdrop: React.FC<{light?: number}> = ({light = 1}) => {
  const f = useCurrentFrame();
  const {palette: C, mode} = useDesign();
  const isLight = mode === 'light';
  const lx = 72 + Math.sin(f / 90) * 6;
  const ly = 18 + Math.cos(f / 110) * 5;
  const seed = Math.floor(f / 2);
  const blend = isLight ? 'soft-light' : 'screen';
  const k = isLight ? 0.6 : 1;
  const edge = isLight ? `color-mix(in srgb, ${C.bgDeep} 85%, ${C.text})` : `color-mix(in srgb, ${C.bgDeep} 55%, black)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 45%, ${C.bg} 0%, ${C.bgDeep} 78%, ${edge} 100%)`}} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(38% 46% at ${lx}% ${ly}%, color-mix(in srgb, ${C.highlight} ${16 * light * k}%, transparent) 0%, color-mix(in srgb, ${C.accent} ${7 * light * k}%, transparent) 45%, rgba(0,0,0,0) 75%)`,
          mixBlendMode: blend,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(30% 40% at ${18 - Math.sin(f / 120) * 4}% ${88}%, color-mix(in srgb, ${C.accent} ${8 * light * k}%, transparent) 0%, rgba(0,0,0,0) 70%)`,
          mixBlendMode: blend,
        }}
      />
      <Grain seed={seed} opacity={isLight ? 0.035 : 0.07} />
      <AbsoluteFill style={{boxShadow: isLight ? 'inset 0 0 240px 40px rgba(0,0,0,0.10)' : 'inset 0 0 260px 60px rgba(0,0,0,0.55)'}} />
    </AbsoluteFill>
  );
};

/** A full-frame graphics layer from the design pass (a transparent PNG exported from Canva:
 *  balloons, confetti, a botanical frame…). Sits above the field and below the text; fades in
 *  and drifts slowly so it feels alive without pulling focus. */
export const ArtLayer: React.FC<{src: string; start?: number}> = ({src, start = 2}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const o = ramp(f, start, start + 24);
  const y = interpolate(f, [0, d], [10, -10], clamp);
  const z = interpolate(f, [0, d], [1.0, 1.025], clamp);
  return (
    <AbsoluteFill style={{opacity: o, transform: `translateY(${y}px) scale(${z})`}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{seed: number; opacity?: number}> = ({seed, opacity = 0.07}) => (
  <AbsoluteFill style={{opacity, mixBlendMode: 'overlay'}}>
    <svg width="1920" height="1080">
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(random(seed) * 1000)} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#g${seed})`} />
    </svg>
  </AbsoluteFill>
);

/** Letters rise into place from behind a mask, staggered. */
export const RiseLetters: React.FC<{text: string; start: number; stagger?: number; dur?: number; style?: React.CSSProperties}> = ({
  text, start, stagger = 1.6, dur = 24, style,
}) => {
  const f = useCurrentFrame();
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', ...style}}>
      {[...text].map((ch, i) => {
        const a = start + i * stagger;
        const p = ramp(f, a, a + dur);
        return (
          <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 105}%)`, opacity: ramp(f, a, a + dur * 0.6), whiteSpace: 'pre'}}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

/** Words fade and rise, staggered. */
export const RiseWords: React.FC<{text: string; start: number; stagger?: number; dur?: number; style?: React.CSSProperties}> = ({
  text, start, stagger = 4, dur = 26, style,
}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <span style={style}>
      {words.map((w, i) => {
        const a = start + i * stagger;
        const p = ramp(f, a, a + dur);
        return (
          <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 22}px)`, opacity: p, filter: `blur(${(1 - p) * 6}px)`, whiteSpace: 'pre'}}>
            {w}{i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
};

export const Kicker: React.FC<{text: string; start: number; color?: string; size?: number}> = ({text, start, color, size = 26}) => {
  const f = useCurrentFrame();
  const {palette, fonts} = useDesign();
  color = color ?? palette.highlight;
  const p = ramp(f, start, start + 30);
  return (
    <div style={{fontFamily: fontStack(fonts.body, 'sans-serif'), fontSize: size, letterSpacing: `${0.46 - 0.14 * p}em`, textTransform: 'uppercase', color, opacity: p, fontWeight: 500}}>
      {text}
    </div>
  );
};

/** A fine gold botanical sprig (line art) that draws itself on: a memorial ornament. */
export const Sprig: React.FC<{start: number; width?: number; color?: string}> = ({start, width = 220, color}) => {
  const f = useCurrentFrame();
  const {palette} = useDesign();
  const c = color ?? palette.accent;
  const p = ramp(f, start, start + 46, 0, 1, Easing.bezier(0.45, 0, 0.25, 1));
  const L = 420; // generous dash length for every path
  const stroke = {fill: 'none', stroke: c, strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeDasharray: L, strokeDashoffset: L * (1 - p)};
  const leaf = (x: number, y: number, r: number, s = 1) => (
    <path d={`M0 0 C ${8 * s} ${-10 * s}, ${26 * s} ${-12 * s}, ${36 * s} ${-4 * s} C ${26 * s} ${4 * s}, ${10 * s} ${6 * s}, 0 0 Z`} transform={`translate(${x} ${y}) rotate(${r})`} style={stroke} />
  );
  const bud = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`} style={{opacity: ramp(f, start + 24, start + 50)}}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-5} rx={3.2} ry={5.2} transform={`rotate(${a})`} style={{...stroke, strokeDasharray: 'none'}} />
      ))}
      <circle r={1.6} fill={c} />
    </g>
  );
  return (
    <svg width={width} height={width * 0.32} viewBox="0 0 240 76" style={{overflow: 'visible'}}>
      <path d="M8 58 C 60 50, 120 40, 232 44" style={stroke} />
      {leaf(150, 43, -28)}{leaf(176, 44, 18, 0.9)}{leaf(118, 46, -40, 0.85)}{leaf(196, 44, -20, 0.8)}{leaf(92, 49, 16, 0.8)}
      <path d="M60 52 C 52 40, 44 32, 34 26" style={stroke} />
      <path d="M44 55 C 34 50, 26 46, 16 44" style={stroke} />
      <path d="M78 50 C 76 38, 70 28, 64 18" style={stroke} />
      {bud(34, 24)}{bud(16, 43)}{bud(64, 16)}{bud(50, 34)}
    </svg>
  );
};

/** Flat confetti that drifts down, kept mostly to the sides so the text stays clean.
 *  Seeded, so every render of a frame is identical. Colors come from design.confetti. */
export const Confetti: React.FC<{count?: number; seed?: string; start?: number}> = ({count = 110, seed = 'c', start = 0}) => {
  const f = useCurrentFrame();
  const {confetti} = useDesign();
  if (!confetti || !confetti.length) return null;
  const W = 1920, H = 1080;
  const pieces: React.ReactNode[] = [];
  let i = 0, tries = 0;
  while (pieces.length < count && tries < count * 20) {
    tries++;
    const r = (k: string) => random(`${seed}-${tries}-${k}`);
    let x = r('x');
    // keep the centre band sparse
    if (x > 0.24 && x < 0.76 && r('keep') > 0.04) continue;
    const speed = 0.7 + r('s') * 1.5; // px per frame
    const y0 = r('y') * (H + 80) - 40;
    const y = ((y0 + (f - start) * speed) % (H + 80) + (H + 80)) % (H + 80) - 40;
    const sway = Math.sin(f / (18 + r('w') * 20) + r('p') * 6.28) * (6 + r('a') * 10);
    const rot = r('r') * 360 + f * (r('rd') - 0.5) * 6;
    const flip = Math.abs(Math.cos(f / (10 + r('fl') * 14) + r('fp') * 6.28)); // 3D flutter
    const sq = r('shape') > 0.55;
    const w = sq ? 12 + r('sz') * 6 : 9 + r('sz') * 5;
    const h = sq ? w : w * 2.1;
    const col = confetti[Math.floor(r('c') * confetti.length)];
    const o = ramp(f, start + r('d') * 14, start + 14 + r('d') * 14) * (0.75 + r('o') * 0.25);
    pieces.push(
      <div key={i++} style={{position: 'absolute', left: x * W + sway, top: y, width: w, height: h, background: col, borderRadius: 2, opacity: o,
        transform: `rotate(${rot}deg) scaleY(${0.35 + flip * 0.65})`}} />,
    );
  }
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{pieces}</AbsoluteFill>;
};
