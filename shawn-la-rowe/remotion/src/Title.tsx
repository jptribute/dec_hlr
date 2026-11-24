import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {ArtLayer, Backdrop, Confetti, FadeEdges, Kicker, RiseLetters, Sprig, ramp, clamp} from './common';

export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; nameSize?: number; ornament?: boolean; art?: string};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, nameSize = 178, ornament = false, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const push = interpolate(f, [0, d], [1.0, 1.065], {...clamp, easing: Easing.inOut(Easing.sin)});
  const photoIn = ramp(f, 4, 40);
  const frameDraw = ramp(f, 16, 52, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const rule = ramp(f, 58, 82);
  const sub = ramp(f, 66, 92);
  // Portrait box
  const PX = 196, PY = 170, PW = 540, PH = 700, OFF = 24;
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop />
        {art ? <ArtLayer src={art} /> : null}
        {/* Hermosa sunset: a low sun glow and a big outlined 53 behind the name */}
        <div style={{position: 'absolute', left: 1300, top: -140, width: 820, height: 820, borderRadius: '50%',
          background: `radial-gradient(circle, color-mix(in srgb, ${C.accent} 34%, transparent) 0%, color-mix(in srgb, #f2a541 22%, transparent) 38%, transparent 68%)`,
          opacity: ramp(f, 0, 40), transform: `translateY(${(1 - ramp(f, 0, 70)) * 60}px)`}} />
        <div style={{position: 'absolute', right: 56, top: 40, fontFamily: displayFont, fontWeight: 800, fontSize: 400, lineHeight: 1,
          color: 'transparent', WebkitTextStroke: `3px color-mix(in srgb, ${C.accent} 55%, transparent)`, letterSpacing: '-0.04em',
          opacity: ramp(f, 30, 70), transform: `translateY(${(1 - ramp(f, 30, 80, 0, 1, Easing.bezier(0.2, 0.8, 0.2, 1))) * 80}px)`}}>53</div>
        <Confetti seed="title" count={80} start={6} />
        {/* offset hairline frame, drawn on */}
        <div style={{position: 'absolute', left: PX + OFF, top: PY + OFF, width: PW, height: PH}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: 2, width: `${frameDraw * 100}%`, background: C.accent}} />
          <div style={{position: 'absolute', right: 0, top: 0, width: 2, height: `${frameDraw * 100}%`, background: C.accent}} />
          <div style={{position: 'absolute', right: 0, bottom: 0, height: 2, width: `${frameDraw * 100}%`, background: C.accent}} />
          <div style={{position: 'absolute', left: 0, bottom: 0, width: 2, height: `${frameDraw * 100}%`, background: C.accent}} />
        </div>
        {/* portrait */}
        <div
          style={{
            position: 'absolute', left: PX, top: PY, width: PW, height: PH, overflow: 'hidden', opacity: photoIn,
            transform: `translateY(${(1 - photoIn) * 18}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.45)', background: '#000',
          }}
        >
          <Img
            src={staticFile(photo)}
            style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%', transform: `scale(${push})`, transformOrigin: '50% 38%', filter: 'saturate(0.92) contrast(1.03)'}}
          />
          {/* soft warm light across the photo */}
          <AbsoluteFill style={{background: `linear-gradient(115deg, color-mix(in srgb, ${C.highlight} ${18 * (1 - photoIn * 0.5)}%, transparent) 0%, rgba(0,0,0,0) 45%, color-mix(in srgb, ${C.bgDeep} 25%, transparent) 100%)`}} />
        </div>
        {/* text block, vertically centred on the portrait */}
        <div style={{position: 'absolute', left: 860, top: PY, height: PH + OFF, width: 920, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <Kicker text={kicker} start={18} />
          <div style={{fontFamily: displayFont, fontWeight: 700, fontSize: nameSize, lineHeight: 1.0, color: C.text, marginTop: 34, letterSpacing: '-0.025em'}}>
            {name_lines.map((l, i) => (
              <div key={i}>
                <RiseLetters text={l} start={26 + i * 12} stagger={1.8} dur={26} />
              </div>
            ))}
          </div>
          <div style={{height: 4, borderRadius: 2, width: 150 * rule, background: C.accent, marginTop: 44}} />
          <div style={{fontFamily: bodyFont, fontStyle: 'italic', fontSize: 46, color: C.muted, marginTop: 30, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>
            {subline}
          </div>
          {ornament ? <div style={{marginTop: 46, marginLeft: -6}}><Sprig start={84} width={270} /></div> : null}
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
