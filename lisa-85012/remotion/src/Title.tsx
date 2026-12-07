import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {ArtLayer, Backdrop, FadeEdges, RiseLetters, ramp, clamp} from './common';

// Per-reel rebuild of Canva direction A "Golden Era marquee" (DAHcggX9slo) for lisa-85012:
// centred gold caps headline, a hot-pink script name sweeping across it, a sparkle rule and
// a gold script subline, over the cover's teal/pink/violet brush strokes and gold glitter.

export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo?: string; nameSize?: number; art?: string};

/** A four-point sparkle that twinkles. */
export const Sparkle: React.FC<{x: number; y: number; size: number; start: number; period?: number; color?: string}> = ({x, y, size, start, period = 46, color}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const c = color ?? C.highlight;
  const appear = ramp(f, start, start + 14);
  const tw = 0.55 + 0.45 * Math.sin(((f - start) / period) * Math.PI * 2);
  const k = appear * (0.75 + 0.25 * tw);
  return (
    <svg width={size * 2} height={size * 2} viewBox="-1 -1 2 2" style={{position: 'absolute', left: x - size, top: y - size, opacity: appear * tw, overflow: 'visible', filter: `drop-shadow(0 0 ${size * 0.4}px ${c})`}}>
      <path d="M0 -1 C 0.08 -0.12, 0.12 -0.08, 1 0 C 0.12 0.08, 0.08 0.12, 0 1 C -0.08 0.12, -0.12 0.08, -1 0 C -0.12 -0.08, -0.08 -0.12, 0 -1 Z" fill={c} transform={`scale(${k})`} />
    </svg>
  );
};

/** Gold hairline that draws out from the centre, with a sparkle at its middle. */
export const SparkleRule: React.FC<{start: number; width?: number}> = ({start, width = 640}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const p = ramp(f, start, start + 26, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  return (
    <div style={{position: 'relative', width, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{height: 1.6, width: width * p, background: `linear-gradient(90deg, transparent, ${C.highlight} 18%, ${C.highlight} 82%, transparent)`}} />
      <Sparkle x={width / 2} y={15} size={15} start={start + 8} period={40} />
    </div>
  );
};

/** Script text revealed left to right, like a pen stroke. */
export const ScriptWipe: React.FC<{text: string; start: number; dur?: number; style?: React.CSSProperties}> = ({text, start, dur = 34, style}) => {
  const f = useCurrentFrame();
  const p = ramp(f, start, start + dur, 0, 1, Easing.bezier(0.45, 0, 0.2, 1));
  return (
    <span style={{display: 'inline-block', clipPath: `inset(-30% ${(1 - p) * 100}% -30% -10%)`, opacity: ramp(f, start, start + 6), padding: '0 0.18em', ...style}}>
      {text}
    </span>
  );
};

export const glow = (c: string, a = 45, r = 18) => `0 0 ${r}px color-mix(in srgb, ${c} ${a}%, transparent)`;

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, nameSize = 330, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'sans-serif');
  const scriptFont = fontStack(fonts.script || fonts.display, 'serif');
  const {durationInFrames: d} = useVideoConfig();
  const push = interpolate(f, [0, d], [1.0, 1.04], {...clamp, easing: Easing.inOut(Easing.sin)});
  const sub = ramp(f, 78, 104);
  const [l1, ...rest] = kicker.split(' ');
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill>
        <Backdrop light={0.6} />
        {art ? <ArtLayer src={art} /> : null}
        <Sparkle x={1560} y={150} size={20} start={40} />
        <Sparkle x={300} y={820} size={16} start={52} period={52} />
        <Sparkle x={1650} y={720} size={12} start={64} period={38} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${push})`}}>
          <div style={{fontFamily: displayFont, fontWeight: 700, color: C.highlight, textAlign: 'center', textTransform: 'uppercase', lineHeight: 0.98, letterSpacing: '0.01em', textShadow: glow(C.highlight)}}>
            <div style={{fontSize: 150}}><RiseLetters text={l1} start={8} stagger={2.2} dur={24} /></div>
            <div style={{fontSize: 170}}><RiseLetters text={rest.join(' ')} start={18} stagger={1.8} dur={24} /></div>
          </div>
          <div style={{fontFamily: scriptFont, fontSize: nameSize, lineHeight: 1, color: C.accent, marginTop: -120, textShadow: `${glow(C.accent, 55, 26)}, ${glow(C.accent, 70, 4)}`}}>
            <ScriptWipe text={name_lines.join(' ')} start={36} dur={36} />
          </div>
          <div style={{marginTop: -40}}><SparkleRule start={66} width={620} /></div>
          <div style={{fontFamily: scriptFont, fontSize: 78, color: C.highlight, marginTop: 4, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`, textShadow: glow(C.highlight)}}>
            {subline}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};
