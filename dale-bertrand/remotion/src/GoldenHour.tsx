// Dale Bertrand reel, version A: Canva direction "Golden hour court" (DAHat87xUmI), rebuilt.
// Deep evening navy field with a sunset-orange glow along the bottom edge, gold high-contrast
// serif, thin gold rules, and a single tennis ball arcing across on a fine gold trail.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, FadeEdges, RiseLetters, RiseWords, ramp, clamp} from './common';

const draw = Easing.bezier(0.65, 0, 0.35, 1);
const SUNSET = '#e8641e';

/** Navy field plus the sunset glow on the horizon. */
const SunsetField: React.FC = () => {
  const f = useCurrentFrame();
  const g = ramp(f, 0, 40);
  const breathe = 1 + Math.sin(f / 40) * 0.04;
  return (
    <AbsoluteFill>
      <Backdrop light={0.55} />
      <AbsoluteFill style={{opacity: g, background: `linear-gradient(180deg, rgba(0,0,0,0) 72%, color-mix(in srgb, ${SUNSET} 22%, transparent) 90%, color-mix(in srgb, ${SUNSET} 55%, transparent) 100%)`}} />
      <AbsoluteFill style={{opacity: g, background: `radial-gradient(${55 * breathe}% 9% at 50% 100%, color-mix(in srgb, #ffb347 85%, transparent) 0%, color-mix(in srgb, ${SUNSET} 45%, transparent) 45%, rgba(0,0,0,0) 100%)`, mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, opacity: g * 0.9, background: `linear-gradient(90deg, rgba(0,0,0,0), #ffcf7a 50%, rgba(0,0,0,0))`}} />
    </AbsoluteFill>
  );
};

/** A tennis ball travelling along a cubic curve, leaving a fine gold trail. */
const BallArc: React.FC<{p0: number[]; p1: number[]; p2: number[]; p3: number[]; start?: number; dur?: number; r?: number}> = ({
  p0, p1, p2, p3, start = 4, dur = 46, r = 24,
}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const t = ramp(f, start, start + dur, 0, 1, Easing.bezier(0.3, 0.1, 0.2, 1));
  const pt = (u: number) => [0, 1].map((k) =>
    (1 - u) ** 3 * p0[k] + 3 * (1 - u) ** 2 * u * p1[k] + 3 * (1 - u) * u ** 2 * p2[k] + u ** 3 * p3[k]);
  const [bx, by] = pt(t);
  const d = `M${p0[0]} ${p0[1]} C ${p1[0]} ${p1[1]}, ${p2[0]} ${p2[1]}, ${p3[0]} ${p3[1]}`;
  const L = 3000;
  const spin = f * 9;
  return (
    <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id="trail" x1="0" x2="1">
          <stop offset="0" stopColor={C.accent} stopOpacity="0" />
          <stop offset="1" stopColor={C.highlight} stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="ball" cx="0.35" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff2b0" />
          <stop offset="0.45" stopColor={C.highlight} />
          <stop offset="1" stopColor="#7a4f12" />
        </radialGradient>
      </defs>
      <path d={d} fill="none" stroke="url(#trail)" strokeWidth={2.2} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - t)} />
      <g transform={`translate(${bx} ${by}) rotate(${spin})`} opacity={ramp(f, start, start + 6)}>
        <circle r={r * 2.2} fill={C.highlight} opacity={0.12} />
        <circle r={r} fill="url(#ball)" />
        <path d={`M ${-r * 0.95} ${-r * 0.3} C ${-r * 0.3} ${-r * 0.05}, ${-r * 0.3} ${r * 0.6}, ${-r * 0.55} ${r * 0.85}`} stroke="#fff6d6" strokeOpacity={0.7} strokeWidth={1.6} fill="none" />
        <path d={`M ${r * 0.95} ${r * 0.3} C ${r * 0.3} ${r * 0.05}, ${r * 0.3} ${-r * 0.6}, ${r * 0.55} ${-r * 0.85}`} stroke="#fff6d6" strokeOpacity={0.7} strokeWidth={1.6} fill="none" />
      </g>
    </svg>
  );
};

const GoldRule: React.FC<{width: number; start: number; margin?: string; center?: boolean}> = ({width, start, margin = '0', center}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const w = width * ramp(f, start, start + 30, 0, 1, draw);
  return <div style={{height: 1.5, width: w, background: `color-mix(in srgb, ${C.accent} 80%, transparent)`, margin, alignSelf: center ? 'center' : 'flex-start'}} />;
};

const Caps: React.FC<{text: string; start: number; size: number; color: string; spacing?: number}> = ({text, start, size, color, spacing = 0.16}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const p = ramp(f, start, start + 28);
  return (
    <div style={{fontFamily: fontStack(fonts.body, 'sans-serif'), fontSize: size, color, textTransform: 'uppercase', letterSpacing: `${spacing + 0.12 * (1 - p)}em`, opacity: p, fontWeight: 400, lineHeight: 1}}>
      {text}
    </div>
  );
};

export type GoldTitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string};
export const GoldTitle: React.FC<GoldTitleProps> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const {palette: C, fonts} = useDesign();
  const serif = fontStack(fonts.display, 'serif');
  const photoIn = ramp(f, 8, 40);
  const frame = ramp(f, 18, 56, 0, 1, draw);
  const push = interpolate(f, [0, d], [1.0, 1.06], {...clamp, easing: Easing.inOut(Easing.sin)});
  const sub = ramp(f, 66, 92);
  const PX = 1142, PY = 70, PW = 686, PH = 920;
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill>
        <SunsetField />
        <BallArc p0={[-40, 170]} p1={[300, 40]} p2={[700, 20]} p3={[1080, 60]} start={4} dur={48} r={22} />
        {/* portrait with a drawn-on gold hairline frame */}
        <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, overflow: 'hidden', opacity: photoIn, transform: `translateY(${(1 - photoIn) * 18}px)`, boxShadow: '0 30px 90px rgba(0,0,0,0.55)'}}>
          <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '62% 40%', transform: `scale(${push})`, transformOrigin: '60% 35%'}} />
          <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0) 70%, color-mix(in srgb, ${SUNSET} 16%, transparent) 100%)`}} />
        </div>
        <div style={{position: 'absolute', left: PX - 1, top: PY - 1, width: PW + 2, height: PH + 2, pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: 2, width: `${frame * 100}%`, background: C.accent}} />
          <div style={{position: 'absolute', right: 0, top: 0, width: 2, height: `${frame * 100}%`, background: C.accent}} />
          <div style={{position: 'absolute', right: 0, bottom: 0, height: 2, width: `${frame * 100}%`, background: C.accent}} />
          <div style={{position: 'absolute', left: 0, bottom: 0, width: 2, height: `${frame * 100}%`, background: C.accent}} />
        </div>
        {/* text block */}
        <div style={{position: 'absolute', left: 205, top: 0, height: 1080, width: 920, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: 30}}>
          <Caps text={kicker} start={14} size={50} color={C.accent} spacing={0.04} />
          <GoldRule width={846} start={20} margin="22px 0 18px" />
          <div style={{fontFamily: serif, fontSize: 205, lineHeight: 1.0, color: C.highlight, letterSpacing: '-0.01em'}}>
            {name_lines.map((l, i) => <div key={i}><RiseLetters text={l} start={24 + i * 12} stagger={1.8} dur={26} /></div>)}
          </div>
          <GoldRule width={846} start={52} margin="26px 0 26px" />
          <div style={{fontFamily: fontStack(fonts.body, 'sans-serif'), fontSize: 44, color: C.text, opacity: 0.9 * sub, transform: `translateY(${(1 - sub) * 10}px)`}}>
            {subline}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type GoldCardProps = {numeral: string; kicker: string; title: string};
export const GoldSection: React.FC<GoldCardProps> = ({numeral, kicker, title}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const serif = fontStack(fonts.display, 'serif');
  const num = ramp(f, 6, 30);
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill>
        <SunsetField />
        <BallArc p0={[180, 700]} p1={[520, 300]} p2={[1100, 160]} p3={[1520, 200]} start={4} dur={44} r={20} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
            <GoldRule width={360} start={6} />
            <Caps text={kicker} start={8} size={30} color={C.accent} spacing={0.22} />
            <GoldRule width={360} start={6} />
          </div>
          <div style={{fontFamily: serif, fontSize: 300, lineHeight: 1, color: C.highlight, marginTop: 14, opacity: num, transform: `scale(${1.06 - 0.06 * num})`}}>{numeral}</div>
          <div style={{fontFamily: serif, fontSize: 100, color: C.highlight, marginTop: 6, textAlign: 'center'}}>
            <RiseWords text={title.replace('|', ' ')} start={18} stagger={5} dur={28} />
          </div>
          <div style={{marginTop: 40}}><GoldRule width={1060} start={24} center /></div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type GoldEndProps = {line1: string; line2: string};
export const GoldEnd: React.FC<GoldEndProps> = ({line1, line2}) => {
  const {palette: C, fonts} = useDesign();
  const serif = fontStack(fonts.display, 'serif');
  return (
    <FadeEdges fade={12}>
      <AbsoluteFill>
        <SunsetField />
        <BallArc p0={[420, 520]} p1={[900, 120]} p2={[1500, 60]} p3={[1830, 130]} start={2} dur={44} r={24} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <GoldRule width={1220} start={4} center />
          <div style={{fontFamily: serif, fontSize: 190, lineHeight: 1.04, color: C.highlight, textAlign: 'center', marginTop: 40}}>
            {line1.replace(',|', ',|').split('|').map((l, i) => <div key={i}><RiseWords text={l} start={6 + i * 10} stagger={6} dur={28} /></div>)}
          </div>
          <div style={{marginTop: 34}}><Caps text={line2} start={30} size={40} color={C.accent} spacing={0.3} /></div>
          <div style={{marginTop: 46}}><GoldRule width={1220} start={10} center /></div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};
