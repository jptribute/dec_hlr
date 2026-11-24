import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {FadeEdges, Kicker, RiseLetters, ramp, clamp} from './common';
import {Flecks, Neon21, Room, neonLevel} from './Neon';

// Rebuilt from Canva A "Emerald neon" (DAHbTdOAOzo): cream condensed caps on deep emerald,
// a chartreuse neon "21" on a wet floor, gold flecks; plus Mia's portrait in a neon-edged frame.
export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; nameSize?: number; art?: string};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, nameSize = 300}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const {durationInFrames: d} = useVideoConfig();
  const display = fontStack(fonts.display, 'sans-serif');
  const script = fontStack(fonts.script || fonts.display, 'cursive');
  const NEON = 30;
  const lvl = neonLevel(f, NEON + 26);
  const push = interpolate(f, [0, d], [1.0, 1.07], {...clamp, easing: Easing.inOut(Easing.sin)});
  const photoIn = ramp(f, 6, 40);
  const sub = ramp(f, 62, 92);
  const PX = 1350, PY = 230, PW = 450, PH = 630;
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: fontStack(fonts.body, 'sans-serif')}}>
        <Room glowX={1080} neonStart={NEON} horizon={650} />
        <Flecks start={4} />
        <Neon21 x={880} y={340} size={360} start={NEON} />
        {/* portrait with a neon-edged frame that lights with the sign */}
        <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, opacity: photoIn, transform: `translateY(${(1 - photoIn) * 20}px)`,
          borderRadius: 18, overflow: 'hidden', boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 0 3px color-mix(in srgb, ${C.accent} ${25 + 75 * lvl}%, #2a3310), 0 0 ${30 * lvl}px color-mix(in srgb, ${C.accent} 70%, transparent)`}}>
          <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: `scale(${push})`, transformOrigin: '50% 35%'}} />
          <AbsoluteFill style={{background: `linear-gradient(200deg, color-mix(in srgb, ${C.accent} ${10 * lvl}%, transparent) 0%, transparent 40%, color-mix(in srgb, ${C.bgDeep} 30%, transparent) 100%)`}} />
        </div>
        {/* text block */}
        <div style={{position: 'absolute', left: 150, top: 270, width: 720}}>
          <Kicker text={kicker} start={14} color={C.text} size={34} />
          <div style={{fontFamily: display, fontSize: nameSize, lineHeight: 0.9, color: C.text, marginTop: 26, letterSpacing: '0.01em'}}>
            {name_lines.map((l, i) => <div key={i}><RiseLetters text={l} start={22 + i * 10} stagger={4} dur={24} /></div>)}
          </div>
          <div style={{fontFamily: script, fontSize: 62, lineHeight: 1.15, color: C.accent, marginTop: 30, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`,
            textShadow: `0 0 18px color-mix(in srgb, ${C.accent} 45%, transparent)`}}>
            {subline.split('|').map((l, i) => <div key={i} style={{whiteSpace: 'nowrap'}}>{l}</div>)}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
