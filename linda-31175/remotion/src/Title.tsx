import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {ArtLayer, Backdrop, FadeEdges, Kicker, RiseLetters, ramp, clamp} from './common';

// linda-31175: rebuild of Canva direction A (DAHb1B9xUwk) "Garden florals".
// Centered column between the side florals: Linda in a gold ring at the top, then the kicker,
// the name in deep green, a rule with a coral heart, and the subline.
export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; nameSize?: number; ornament?: boolean; art?: string};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, nameSize = 200, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'sans-serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const push = interpolate(f, [0, d], [1.0, 1.07], {...clamp, easing: Easing.inOut(Easing.sin)});
  const photoIn = ramp(f, 6, 36, 0, 1, Easing.out(Easing.cubic));
  const ring = ramp(f, 14, 56, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const rule = ramp(f, 60, 84);
  const heart = ramp(f, 72, 90, 0, 1, Easing.out(Easing.back(2)));
  const sub = ramp(f, 70, 96);
  const D = 340; // portrait diameter
  const R = D / 2 + 14; // ring radius
  const circ = 2 * Math.PI * R;
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop />
        {art ? <ArtLayer src={art} start={0} /> : null}
        <div style={{position: 'absolute', left: 560, top: 0, width: 800, height: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          {/* portrait in a gold ring that draws on */}
          <div style={{position: 'relative', width: 2 * R + 6, height: 2 * R + 6, marginBottom: 34}}>
            <svg width={2 * R + 6} height={2 * R + 6} style={{position: 'absolute', left: 0, top: 0, transform: 'rotate(-90deg)'}}>
              <circle cx={R + 3} cy={R + 3} r={R} fill="none" stroke={C.highlight} strokeWidth={3} strokeDasharray={circ} strokeDashoffset={circ * (1 - ring)} />
            </svg>
            <div
              style={{
                position: 'absolute', left: R + 3 - D / 2, top: R + 3 - D / 2, width: D, height: D, borderRadius: '50%', overflow: 'hidden',
                opacity: photoIn, transform: `scale(${0.94 + 0.06 * photoIn})`, boxShadow: '0 18px 50px rgba(70,50,30,0.22)',
              }}
            >
              <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 28%', transform: `scale(${push})`, transformOrigin: '50% 30%'}} />
            </div>
          </div>
          <Kicker text={kicker} start={22} size={30} color={C.text} />
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: nameSize, lineHeight: 1.0, color: C.text, marginTop: 6, textAlign: 'center'}}>
            {name_lines.map((l, i) => (
              <div key={i}>
                <RiseLetters text={l} start={30 + i * 12} stagger={2.2} dur={26} />
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 22}}>
            <div style={{height: 2, width: 190 * rule, background: C.text, opacity: 0.7}} />
            <svg width={34} height={30} viewBox="0 0 24 22" style={{transform: `scale(${heart})`, opacity: heart}}>
              <path d="M12 21s-9-5.6-9-12A5 5 0 0 1 12 6a5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill={C.accent} />
            </svg>
            <div style={{height: 2, width: 190 * rule, background: C.text, opacity: 0.7}} />
          </div>
          <div style={{fontFamily: bodyFont, fontSize: 30, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.accent, marginTop: 26, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`, fontWeight: 500}}>
            {subline}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
