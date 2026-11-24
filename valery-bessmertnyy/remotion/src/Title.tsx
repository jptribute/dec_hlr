import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {ArtLayer, Backdrop, FadeEdges, Kicker, RiseLetters, ramp, clamp} from './common';
import {Forty} from './Celebration';

export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; nameSize?: number; art?: string; photoPos?: string};

/** Val's title (Canva A, "Champagne fireworks"): text block left over a huge thin gold "40",
 *  Val in a gold-ringed circle on the right; fireworks and bubbles come from the Backdrop. */
export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, nameSize = 290, art, photoPos = '50% 35%'}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const push = interpolate(f, [0, d], [1.0, 1.07], {...clamp, easing: Easing.inOut(Easing.sin)});
  const photoIn = ramp(f, 6, 40);
  const ring = ramp(f, 10, 54, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const forty = ramp(f, 0, 50, 0, 1, Easing.bezier(0.45, 0, 0.25, 1));
  const rule = ramp(f, 22, 48);
  const sub = ramp(f, 60, 86);
  const CX = 1370, CY = 540, R = 330;
  const circ = 2 * Math.PI * (R + 16);
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: fontStack(fonts.body, 'sans-serif')}}>
        <Backdrop />
        {art ? <ArtLayer src={art} /> : null}
        <Forty x={330} y={40} size={1000} opacity={0.2} draw={forty} />
        {/* portrait circle with a gold ring drawn on */}
        <div style={{position: 'absolute', left: CX - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', overflow: 'hidden',
          opacity: photoIn, transform: `scale(${0.94 + 0.06 * photoIn})`, boxShadow: `0 0 90px color-mix(in srgb, ${C.highlight} 30%, transparent)`, background: '#000'}}>
          <Img src={staticFile(photo)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: photoPos, transform: `scale(${push})`}} />
          <AbsoluteFill style={{background: `radial-gradient(70% 70% at 30% 25%, color-mix(in srgb, ${C.highlight} 14%, transparent) 0%, transparent 60%)`}} />
        </div>
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={CX} cy={CY} r={R + 16} fill="none" stroke={C.accent} strokeWidth={3} strokeDasharray={circ} strokeDashoffset={circ * (1 - ring)}
            transform={`rotate(-90 ${CX} ${CY})`} style={{filter: `drop-shadow(0 0 8px ${C.highlight})`}} />
        </svg>
        {/* text block */}
        <div style={{position: 'absolute', left: 110, top: 0, width: 760, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          <Kicker text={kicker} start={14} size={34} />
          <div style={{height: 2, width: 180 * rule, marginTop: 26, background: `linear-gradient(90deg, transparent, ${C.highlight}, transparent)`}} />
          <div style={{fontFamily: displayFont, fontWeight: 800, fontSize: nameSize, lineHeight: 1.0, color: C.text, marginTop: 18, letterSpacing: '-0.02em',
            textShadow: `0 6px 40px rgba(0,0,0,0.5)`}}>
            {name_lines.map((l, i) => (
              <div key={i}><RiseLetters text={l} start={24 + i * 10} stagger={3} dur={26} /></div>
            ))}
          </div>
          <div style={{opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`, marginTop: 30}}>
            <Kicker text={subline} start={60} size={30} />
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
