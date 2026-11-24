import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, Confetti, FadeEdges, RiseLetters, ramp, clamp} from './common';

// Per-reel rebuild of Canva direction C ("Scrubs and confetti"): a centered stack on a
// surgical-teal field with flat confetti. Mark's photo sits in a coral ring above the type.
export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; nameSize?: number; art?: string};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, nameSize = 176}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'sans-serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const drift = interpolate(f, [0, d], [1.0, 1.03], {...clamp, easing: Easing.inOut(Easing.sin)});
  const pop = ramp(f, 2, 24, 0, 1, Easing.bezier(0.34, 1.56, 0.64, 1)); // slight overshoot
  const ring = ramp(f, 8, 40, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const kick = ramp(f, 16, 38);
  const sub = ramp(f, 58, 82);
  const R = 150; // portrait radius
  const circ = 2 * Math.PI * (R + 12);
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop light={0.6} />
        <Confetti seed="title" />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${drift})`}}>
          {/* portrait in a coral ring that draws on */}
          <div style={{position: 'relative', width: 2 * R + 40, height: 2 * R + 40, transform: `scale(${0.6 + 0.4 * pop})`, opacity: Math.min(1, pop * 1.4)}}>
            <svg width={2 * R + 40} height={2 * R + 40} style={{position: 'absolute', left: 0, top: 0, transform: 'rotate(-90deg)'}}>
              <circle cx={R + 20} cy={R + 20} r={R + 12} fill="none" stroke={C.accent} strokeWidth={7} strokeDasharray={circ} strokeDashoffset={circ * (1 - ring)} strokeLinecap="round" />
            </svg>
            <div style={{position: 'absolute', left: 20, top: 20, width: 2 * R, height: 2 * R, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.35)'}}>
              <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '45% 22%', transform: `scale(${1.05 + 0.05 * (f / d)})`}} />
            </div>
          </div>
          <div style={{marginTop: 30, fontSize: 42, fontWeight: 600, color: C.text, opacity: kick, transform: `translateY(${(1 - kick) * 12}px)`, letterSpacing: '0.01em'}}>
            {kicker}
          </div>
          <div style={{fontFamily: displayFont, fontWeight: 700, fontSize: nameSize, lineHeight: 0.98, color: C.accent, marginTop: 10, textAlign: 'center', letterSpacing: '-0.01em'}}>
            {name_lines.map((l, i) => (
              <div key={i}>
                <RiseLetters text={l} start={24 + i * 10} stagger={1.6} dur={22} />
              </div>
            ))}
          </div>
          <div style={{marginTop: 30, fontSize: 40, fontWeight: 700, color: C.accent, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>
            {subline}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};
