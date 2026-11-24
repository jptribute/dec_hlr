// Dale Bertrand reel: Canva direction D "Classy fifty" (DAHat_QXB7I), rebuilt.
// Ivory field, a towering burnt-orange Didone numeral, ink-navy serif type, one thin orange
// rule, the portrait as a clean rectangle on the right. Title, section cards and end card share
// the giant numeral so the reel reads as one system.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, FadeEdges, RiseLetters, RiseWords, ramp, clamp} from './common';

const draw = Easing.bezier(0.65, 0, 0.35, 1);

/** The hero numeral: rises out of a mask and settles with a slow scale. */
const BigNumeral: React.FC<{text: string; left: number; top: number; size: number; start?: number; opacity?: number}> = ({
  text, left, top, size, start = 2, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const {palette: C, fonts} = useDesign();
  const p = ramp(f, start, start + 38);
  const z = interpolate(f, [start, d], [1.035, 1.0], {...clamp, easing: Easing.out(Easing.quad)});
  return (
    <div style={{position: 'absolute', left, top, overflow: 'hidden', paddingBottom: size * 0.06}}>
      <div
        style={{
          fontFamily: fontStack(fonts.display, 'serif'), fontSize: size, lineHeight: 1, letterSpacing: '-0.07em', color: C.accent,
          opacity: opacity * ramp(f, start, start + 22), transform: `translateY(${(1 - p) * 34}%) scale(${z})`, transformOrigin: '50% 80%',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Rule: React.FC<{width: number; start: number; marginTop?: number}> = ({width, start, marginTop = 40}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  return <div style={{height: 3, width: width * ramp(f, start, start + 28, 0, 1, draw), background: C.accent, marginTop}} />;
};

export type FiftyTitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string};
export const FiftyTitle: React.FC<FiftyTitleProps> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const {palette: C, fonts} = useDesign();
  const serif = fontStack(fonts.display, 'serif');
  const photoIn = ramp(f, 10, 44);
  const push = interpolate(f, [0, d], [1.0, 1.06], {...clamp, easing: Easing.inOut(Easing.sin)});
  const sub = ramp(f, 62, 90);
  const PX = 1218, PY = 128, PW = 640, PH = 824;
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill>
        <Backdrop light={0.7} />
        <BigNumeral text="50" left={660} top={-30} size={760} start={0} />
        {/* portrait */}
        <div
          style={{
            position: 'absolute', left: PX, top: PY, width: PW, height: PH, overflow: 'hidden', opacity: photoIn,
            transform: `translateX(${(1 - photoIn) * 46}px)`, boxShadow: '0 26px 70px rgba(29,42,68,0.22)',
          }}
        >
          <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '62% 40%', transform: `scale(${push})`, transformOrigin: '60% 35%'}} />
        </div>
        {/* text block */}
        <div style={{position: 'absolute', left: 112, top: 0, height: 1080, width: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: 420}}>
          <div style={{fontFamily: serif, fontSize: 58, color: C.text}}>
            <RiseWords text={kicker} start={16} stagger={4} dur={26} />
          </div>
          <div style={{fontFamily: serif, fontSize: 148, lineHeight: 1.05, color: C.text, marginTop: 18, letterSpacing: '-0.01em'}}>
            <RiseLetters text={name_lines.join(' ')} start={26} stagger={1.6} dur={26} />
          </div>
          <Rule width={720} start={52} marginTop={30} />
          <div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 44, color: C.muted, marginTop: 30, opacity: sub, transform: `translateY(${(1 - sub) * 10}px)`}}>
            {subline}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type FiftyCardProps = {numeral: string; kicker: string; title: string};
export const FiftySection: React.FC<FiftyCardProps> = ({numeral, kicker, title}) => {
  const {palette: C, fonts} = useDesign();
  const serif = fontStack(fonts.display, 'serif');
  const lines = title.split('|');
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill>
        <Backdrop light={0.7} />
        <BigNumeral text={numeral} left={numeral.length > 2 ? 960 : numeral.length > 1 ? 1260 : 1360} top={-110} size={1000} start={0} opacity={0.95} />
        <div style={{position: 'absolute', left: 150, top: 0, height: 1080, width: 1100, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 52, color: C.accent}}>
            <RiseWords text={kicker} start={8} stagger={4} dur={24} />
          </div>
          <div style={{fontFamily: serif, fontSize: 124, lineHeight: 1.08, color: C.text, marginTop: 20, letterSpacing: '-0.01em'}}>
            {lines.map((l, i) => <div key={i}><RiseWords text={l} start={16 + i * 10} stagger={5} dur={28} /></div>)}
          </div>
          <Rule width={560} start={34} marginTop={44} />
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type FiftyEndProps = {line1: string; line2: string};
export const FiftyEnd: React.FC<FiftyEndProps> = ({line1, line2}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const serif = fontStack(fonts.display, 'serif');
  const l2 = ramp(f, 34, 58);
  return (
    <FadeEdges fade={12}>
      <AbsoluteFill>
        <Backdrop light={0.7} />
        <BigNumeral text="50" left={1050} top={-110} size={1000} start={0} />
        <div style={{position: 'absolute', left: 150, top: 0, height: 1080, width: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontFamily: serif, fontSize: 140, lineHeight: 1.06, color: C.text, letterSpacing: '-0.01em'}}>
            {line1.split('|').map((l, i) => <div key={i}><RiseWords text={l} start={6 + i * 10} stagger={6} dur={28} /></div>)}
          </div>
          <Rule width={560} start={26} marginTop={40} />
          <div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 64, color: C.accent, marginTop: 34, opacity: l2, transform: `translateY(${(1 - l2) * 10}px)`}}>
            {line2}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
