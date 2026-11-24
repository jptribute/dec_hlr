import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate} from 'remotion';
import {useDesign, fontStack} from './design';
import {ArtLayer, Backdrop, FadeEdges, Kicker, RiseLetters, ramp, clamp} from './common';

// Per-reel title for tom-16510, rebuilt from Canva direction A ("Vintage aloha shirt",
// DAHa4i48WRU): cream field inside a hibiscus/monstera border, an oval portrait of Tom with a
// coral ring drawn on, and a chunky retro name. Laid out side by side so nothing sits on the
// border's flowers.
export type TitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; nameSize?: number; ornament?: boolean; art?: string};

export const Title: React.FC<TitleProps> = ({kicker, name_lines, subline, photo, nameSize = 250, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const push = interpolate(f, [0, d], [1.0, 1.07], {...clamp, easing: Easing.inOut(Easing.sin)});
  const photoIn = ramp(f, 4, 34);
  const ring = ramp(f, 12, 50, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const rule = ramp(f, 54, 78);
  const sub = ramp(f, 60, 86);
  // Oval portrait
  const PX = 400, PY = 255, PW = 430, PH = 560;
  const rx = PW / 2 + 16, ry = PH / 2 + 16, perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop />
        {art ? <ArtLayer src={art} /> : null}
        {/* coral ring drawn around the oval */}
        <svg style={{position: 'absolute', left: PX - 30, top: PY - 30, overflow: 'visible'}} width={PW + 60} height={PH + 60}>
          <ellipse cx={PW / 2 + 30} cy={PH / 2 + 30} rx={rx} ry={ry} fill="none" stroke={C.accent} strokeWidth={5}
            strokeDasharray={perim} strokeDashoffset={perim * (1 - ring)} transform={`rotate(-90 ${PW / 2 + 30} ${PH / 2 + 30})`} />
        </svg>
        <div
          style={{
            position: 'absolute', left: PX, top: PY, width: PW, height: PH, overflow: 'hidden', borderRadius: '50%',
            opacity: photoIn, transform: `scale(${0.94 + 0.06 * photoIn})`, boxShadow: '0 24px 60px rgba(61,31,18,0.28)',
          }}
        >
          <Img
            src={staticFile(photo)}
            style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: `scale(${push})`, transformOrigin: '50% 30%'}}
          />
        </div>
        {/* text block */}
        <div style={{position: 'absolute', left: 900, top: PY, width: 660, height: PH, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          <Kicker text={kicker} start={18} color={C.highlight} size={28} />
          <div style={{fontFamily: displayFont, fontSize: nameSize, lineHeight: 0.95, color: C.text, marginTop: 22}}>
            {name_lines.map((l, i) => (
              <div key={i}>
                <RiseLetters text={l} start={24 + i * 12} stagger={4} dur={24} />
              </div>
            ))}
          </div>
          <div style={{height: 4, width: 170 * rule, background: C.accent, marginTop: 30, borderRadius: 2}} />
          <div style={{fontFamily: bodyFont, fontWeight: 600, fontSize: 40, color: C.muted, marginTop: 26, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>
            {subline}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
