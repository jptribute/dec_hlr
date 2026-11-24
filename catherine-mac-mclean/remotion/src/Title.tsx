import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate, spring} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, FadeEdges, RiseLetters, ramp, clamp} from './common';

// Per-reel title for the Singapore Wombats (Catherine "Mac" MacLean, Life Member).
// Direction: navy field cut by the club's red V, Mac's portrait in a white guernsey-style frame,
// the club crest dropping in, Anton caps name, Montserrat kickers.
export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; crest?: string; nameSize?: number};

/** The guernsey V: two thick red bands meeting below the frame, wiped in from the top. */
export const RedV: React.FC<{start: number; cx: number; apexY: number; spread: number; band: number; opacity?: number}> = ({start, cx, apexY, spread, band, opacity = 1}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const p = ramp(f, start, start + 22, 0, 1, Easing.bezier(0.7, 0, 0.2, 1));
  const top = -40;
  const pts = [
    [cx - spread, top], [cx - spread + band, top], [cx, apexY - band * 1.25], [cx + spread - band, top], [cx + spread, top], [cx, apexY],
  ].map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <AbsoluteFill style={{clipPath: `inset(0 0 ${(1 - p) * 100}% 0)`, opacity}}>
      <svg width="1920" height="1080">
        <polygon points={pts} fill={C.accent} />
      </svg>
    </AbsoluteFill>
  );
};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, crest, nameSize = 150}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames: d} = useVideoConfig();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'sans-serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const push = interpolate(f, [0, d], [1.0, 1.06], {...clamp, easing: Easing.inOut(Easing.sin)});
  const photoIn = ramp(f, 8, 30);
  const crestS = spring({frame: f - 22, fps, config: {damping: 11, stiffness: 120, mass: 0.8}});
  const kick = ramp(f, 30, 50);
  const rule = ramp(f, 58, 80, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const sub = ramp(f, 64, 88);
  const PX = 170, PY = 150, PW = 560, PH = 760, B = 12;
  return (
    <FadeEdges fade={10}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop light={0.7} />
        <RedV start={2} cx={PX + PW / 2} apexY={1180} spread={620} band={170} />
        {/* portrait in a white guernsey frame with a red inner line */}
        <div
          style={{
            position: 'absolute', left: PX - B, top: PY - B, width: PW + 2 * B, height: PH + 2 * B, background: '#fff',
            opacity: photoIn, transform: `translateY(${(1 - photoIn) * 40}px) rotate(${(1 - photoIn) * -2 - 1.2}deg)`,
            boxShadow: '0 40px 90px rgba(0,0,0,0.55)',
          }}
        >
          <div style={{position: 'absolute', left: B, top: B, width: PW, height: PH, overflow: 'hidden', background: '#000'}}>
            <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: `scale(${push})`, transformOrigin: '50% 30%'}} />
            <AbsoluteFill style={{boxShadow: `inset 0 0 0 4px ${C.accent}`}} />
          </div>
        </div>
        {/* text block */}
        <div style={{position: 'absolute', left: 870, top: 90, height: 900, width: 980, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          {crest ? (
            <Img src={staticFile(crest)} style={{width: 215, marginBottom: 34, opacity: Math.min(1, crestS * 1.4), transform: `translateY(${(1 - crestS) * -60}px) scale(${0.85 + 0.15 * crestS})`, transformOrigin: '50% 0%', filter: 'drop-shadow(0 14px 26px rgba(0,0,0,0.5))'}} />
          ) : null}
          <div style={{fontSize: 30, fontWeight: 600, letterSpacing: `${0.34 - 0.1 * kick}em`, textTransform: 'uppercase', color: C.accent, opacity: kick}}>
            <span style={{background: '#fff', padding: '6px 16px 6px 18px'}}>{kicker}</span>
          </div>
          <div style={{fontFamily: displayFont, fontSize: nameSize, lineHeight: 1.0, color: C.text, marginTop: 30, textTransform: 'uppercase', letterSpacing: '0.01em'}}>
            {name_lines.map((l, i) => (
              <div key={i}>
                <RiseLetters text={l} start={36 + i * 10} stagger={1.4} dur={20} />
              </div>
            ))}
          </div>
          <div style={{height: 6, width: 180 * rule, background: C.highlight, marginTop: 34}} />
          <div style={{fontSize: 29, fontWeight: 500, letterSpacing: '0.06em', whiteSpace: 'nowrap', textTransform: 'uppercase', color: C.muted, marginTop: 26, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>
            {subline}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
