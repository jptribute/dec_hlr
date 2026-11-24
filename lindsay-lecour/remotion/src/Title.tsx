import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, FadeEdges, Kicker, RiseLetters, ramp, clamp} from './common';

// Per-reel title for Lindsay Lecour (Canva direction A, "Gilded botanical", rebuilt with the
// Tribute's own monogram wreath): a centered composition. The gold wreath draws on around
// the frame, a faint "50" breathes behind, and the name rises inside the ring.
export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo?: string; nameSize?: number; art?: string; numeral?: string};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, nameSize = 124, art = 'wreath_gold.png', numeral = '50'}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  // The wreath reveals with a sweeping conic mask, then drifts very slowly.
  const sweep = ramp(f, 2, 46, 0, 360, Easing.bezier(0.45, 0, 0.25, 1));
  const spin = interpolate(f, [0, d], [-2.5, 1.5], clamp);
  const wz = interpolate(f, [0, d], [0.985, 1.03], {...clamp, easing: Easing.inOut(Easing.sin)});
  const fifty = ramp(f, 0, 40, 0, 1, Easing.out(Easing.quad));
  const fz = interpolate(f, [0, d], [1.08, 1.0], {...clamp, easing: Easing.out(Easing.quad)});
  const rule = ramp(f, 54, 76, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const sub = ramp(f, 62, 86);
  const mask = `conic-gradient(from -90deg, #000 0deg, #000 ${sweep}deg, transparent ${sweep + 0.01}deg)`;
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: 860, lineHeight: 1, color: C.highlight, opacity: 0.07 * fifty, transform: `scale(${fz})`, letterSpacing: '-0.04em'}}>
            {numeral}
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 1260, height: 1260, transform: `rotate(${spin}deg) scale(${wz})`, WebkitMaskImage: mask, maskImage: mask}}>
            <Img src={staticFile(art)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
          <Kicker text={kicker} start={20} size={19} />
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: nameSize, lineHeight: 0.98, color: C.text, marginTop: 26, letterSpacing: '-0.005em'}}>
            {name_lines.map((l, i) => (
              <div key={i}>
                <RiseLetters text={l} start={26 + i * 12} stagger={1.8} dur={26} />
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 34}}>
            <div style={{height: 1.5, width: 110 * rule, background: C.accent}} />
            <div style={{width: 8, height: 8, background: C.accent, transform: `rotate(45deg) scale(${rule})`}} />
            <div style={{height: 1.5, width: 110 * rule, background: C.accent}} />
          </div>
          <div style={{fontFamily: displayFont, fontStyle: 'italic', fontSize: 34, color: C.muted, marginTop: 24, opacity: sub, transform: `translateY(${(1 - sub) * 10}px)`}}>
            {subline}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};
