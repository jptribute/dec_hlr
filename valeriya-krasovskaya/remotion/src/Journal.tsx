import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, random} from 'remotion';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {useDesign, fontStack} from './design';
import {FadeEdges, Kicker, RiseLetters, RiseWords, ramp, clamp} from './common';

// Valeriya's reel: the travel-journal direction from Canva (DAHbm5Scytg), rebuilt.
// Cream paper, ink passport stamps that land one by one, navy Playfair name.
const {fontFamily: stampFont} = loadOswald('normal', {weights: ['500', '600'], subsets: ['latin']});

export const Paper: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const z = interpolate(f, [0, d], [1.0, 1.03], clamp);
  return (
    <AbsoluteFill style={{background: '#efdcb8'}}>
      <Img src={staticFile('paper.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
    </AbsoluteFill>
  );
};

/** One stamp landing on the paper: a quick drop with a slight over-press, then rest. */
const land = (f: number, at: number) => {
  const t = f - at;
  if (t < 0) return {o: 0, s: 1.22, r: 0};
  const drop = interpolate(t, [0, 5], [1.22, 0.985], {...clamp, easing: Easing.in(Easing.quad)});
  const settle = interpolate(t, [5, 10], [0.985, 1], clamp);
  return {o: interpolate(t, [0, 3], [0, 1], clamp), s: t < 5 ? drop : settle, r: interpolate(t, [0, 6], [-3, 0], clamp)};
};

export type Placed = {src: string; x: number; y: number; w: number; h: number; at: number};

export const Stamp: React.FC<{p: Placed; opacity?: number}> = ({p, opacity = 1}) => {
  const f = useCurrentFrame();
  const {o, s, r} = land(f, p.at);
  return (
    <Img
      src={staticFile(p.src)}
      style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, opacity: o * opacity, transform: `scale(${s}) rotate(${r}deg)`, mixBlendMode: 'multiply'}}
    />
  );
};

// Positions from the Canva comp, scaled to 1920x1080, in story order.
const STAMPS: Placed[] = [
  {src: 'stamp_norilsk.png', x: 0, y: 45, w: 495, h: 405, at: 6},
  {src: 'stamp_moscow.png', x: 1170, y: 0, w: 600, h: 382.5, at: 13},
  {src: 'stamp_paris.png', x: 37.5, y: 480, w: 322.5, h: 315, at: 20},
  {src: 'stamp_hongkong.png', x: 1575, y: 352.5, w: 345, h: 375, at: 27},
  {src: 'stamp_newyork.png', x: 22.5, y: 802.5, w: 682.5, h: 277.5, at: 34},
  {src: 'stamp_puerto.png', x: 1230, y: 787.5, w: 690, h: 292.5, at: 41},
];

/** A tiny camera jolt on each stamp impact. */
const jolt = (f: number, ats: number[]) =>
  ats.reduce((acc, at) => {
    const t = f - at - 5;
    return acc + (t >= 0 && t < 6 ? Math.sin(t * 2.4) * (6 - t) * 0.35 : 0);
  }, 0);

export type JournalTitleProps = {kicker: string; name_lines: string[]; subline: string};
export const JournalTitle: React.FC<JournalTitleProps> = ({kicker, name_lines, subline}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const display = fontStack(fonts.display, 'serif');
  const body = fontStack(fonts.body, 'sans-serif');
  const rule = ramp(f, 72, 96, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const sub = ramp(f, 80, 104);
  const dy = jolt(f, STAMPS.map((s) => s.at));
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: body, transform: `translateY(${dy}px)`}}>
        <Paper />
        {STAMPS.map((p) => <Stamp key={p.src} p={p} />)}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: 20}}>
          <Kicker text={kicker} start={44} color={C.text} size={46} />
          <div style={{fontFamily: display, fontWeight: 400, fontSize: 300, lineHeight: 1.0, color: C.text, marginTop: 10, letterSpacing: '-0.01em'}}>
            {name_lines.map((l, i) => <div key={i}><RiseLetters text={l} start={52 + i * 10} stagger={2} dur={26} /></div>)}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 6}}>
            <div style={{height: 2, width: 260 * rule, background: C.text}} />
            <div style={{width: 13, height: 13, background: C.text, transform: `rotate(45deg) scale(${rule})`}} />
            <div style={{height: 2, width: 260 * rule, background: C.text}} />
          </div>
          <div style={{fontFamily: display, fontSize: 54, color: C.text, marginTop: 30, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>
            {subline}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

/** An ink stamp drawn in SVG, matching the Canva stamps, for chapters Canva had no stamp for. */
export type DrawnStamp = {shape: 'rect' | 'circle'; top: string; main: string; bottom: string; color: string};
const InkStamp: React.FC<{s: DrawnStamp; seed: number}> = ({s, seed}) => {
  const id = `grunge${seed}`;
  const W = 900, H = s.shape === 'rect' ? 520 : 900;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.5" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="g" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed + 3} result="d" />
          <feDisplacementMap in="g" in2="d" scale="5" />
        </filter>
      </defs>
      <g filter={`url(#${id})`} fill="none" stroke={s.color} style={{fontFamily: `${stampFont}, sans-serif`}}>
        {s.shape === 'rect' ? (
          <>
            <rect x="30" y="30" width={W - 60} height={H - 60} rx="34" strokeWidth="16" />
            <rect x="62" y="62" width={W - 124} height={H - 124} rx="20" strokeWidth="5" />
            <text x={W / 2} y="150" textAnchor="middle" fill={s.color} stroke="none" fontSize="54" fontWeight="600" letterSpacing="14">{s.top}</text>
            <text x={W / 2} y="330" textAnchor="middle" fill={s.color} stroke="none" fontSize="170" fontWeight="600" letterSpacing="10">{s.main}</text>
            <text x={W / 2} y="425" textAnchor="middle" fill={s.color} stroke="none" fontSize="50" fontWeight="500" letterSpacing="16">{s.bottom}</text>
          </>
        ) : (
          <>
            <circle cx={W / 2} cy={H / 2} r={410} strokeWidth="16" />
            <circle cx={W / 2} cy={H / 2} r={360} strokeWidth="5" />
            <circle cx={W / 2} cy={H / 2} r={250} strokeWidth="4" />
            <path id={`top${seed}`} d={`M ${W / 2 - 300} ${H / 2} A 300 300 0 0 1 ${W / 2 + 300} ${H / 2}`} />
            <path id={`bot${seed}`} d={`M ${W / 2 - 320} ${H / 2} A 320 320 0 0 0 ${W / 2 + 320} ${H / 2}`} />
            <text fill={s.color} stroke="none" fontSize="74" fontWeight="600" letterSpacing="16"><textPath href={`#top${seed}`} startOffset="50%" textAnchor="middle">{s.top}</textPath></text>
            <text fill={s.color} stroke="none" fontSize="58" fontWeight="500" letterSpacing="14"><textPath href={`#bot${seed}`} startOffset="50%" textAnchor="middle">{s.bottom}</textPath></text>
            <text x={W / 2} y={H / 2 + 92} textAnchor="middle" fill={s.color} stroke="none" fontSize="260" fontWeight="600">{s.main}</text>
          </>
        )}
      </g>
    </svg>
  );
};

export type StampCardProps = {kicker: string; title: string; stamp?: string; drawn?: DrawnStamp; numeral?: string};
export const StampCard: React.FC<StampCardProps> = ({kicker, title, stamp, drawn}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const display = fontStack(fonts.display, 'serif');
  const body = fontStack(fonts.body, 'sans-serif');
  const {o, s, r} = land(f, 8);
  const dy = jolt(f, [8]);
  const tilt = (random(title) - 0.5) * 8;
  const t = ramp(f, 22, 44);
  return (
    <FadeEdges fade={10}>
      <AbsoluteFill style={{fontFamily: body, transform: `translateY(${dy}px)`}}>
        <Paper />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{marginBottom: 26}}><Kicker text={kicker} start={2} color={C.text} size={34} /></div>
          <div style={{height: 560, width: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${s}) rotate(${r + tilt}deg)`, mixBlendMode: 'multiply'}}>
            {stamp ? <Img src={staticFile(stamp)} style={{maxWidth: '100%', maxHeight: '100%', objectFit: 'contain'}} /> : null}
            {drawn ? <div style={{transform: `scale(${drawn.shape === 'circle' ? 0.6 : 0.95})`}}><InkStamp s={drawn} seed={Math.round(random(title) * 90) + 1} /></div> : null}
          </div>
          <div style={{fontFamily: display, fontStyle: 'italic', fontSize: 58, color: C.text, marginTop: 22, opacity: t, transform: `translateY(${(1 - t) * 10}px)`}}>
            {title}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type JournalEndProps = {line1: string; line2: string};
export const JournalEnd: React.FC<JournalEndProps> = ({line1, line2}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const display = fontStack(fonts.display, 'serif');
  const body = fontStack(fonts.body, 'sans-serif');
  const rule = ramp(f, 26, 50, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const all = STAMPS.map((p) => ({...p, at: -20}));
  return (
    <FadeEdges fade={12}>
      <AbsoluteFill style={{fontFamily: body}}>
        <Paper />
        {all.map((p) => <Stamp key={p.src} p={p} opacity={0.4} />)}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: display, fontWeight: 400, fontSize: 118, color: C.text}}>
            <RiseWords text={line1} start={4} stagger={6} dur={28} />
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, margin: '34px 0 30px'}}>
            <div style={{height: 2, width: 220 * rule, background: C.text}} />
            <div style={{width: 12, height: 12, background: C.accent, transform: `rotate(45deg) scale(${rule})`}} />
            <div style={{height: 2, width: 220 * rule, background: C.text}} />
          </div>
          <Kicker text={line2} start={30} color={C.accent} size={36} />
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};
