import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useDesign, fontStack} from './design';
import {Backdrop, FadeEdges, Kicker, ramp, clamp} from './common';

/**
 * A photo montage slide (slide kind "montage"): the photos play in order, each for an equal
 * share of the slide, with a soft crossfade and a slow push. Landscape photos fill the
 * frame; portrait and square photos sit as a framed print on a blurred copy of themselves,
 * tilted a little, alternating sides, so a run of phone photos still feels lively.
 * `aspects` (width / height per photo) comes from timeline.py so layout needs no image probe.
 */
export type MontageProps = {photos: string[]; aspects?: number[]; kicker?: string; xfade?: number};

const Photo: React.FC<{src: string; aspect: number; i: number; a: number; seg: number; xf: number}> = ({src, aspect, i, a, seg, xf}) => {
  const f = useCurrentFrame();
  const {palette: C} = useDesign();
  const local = f - a;
  const o = i === 0 ? 1 : ramp(local, -xf / 2, xf / 2, 0, 1, Easing.inOut(Easing.sin));
  const push = interpolate(local, [-xf, seg + xf], i % 2 === 0 ? [1.0, 1.07] : [1.07, 1.0], clamp);
  const wide = aspect >= 1.25;
  if (wide) {
    const pan = interpolate(local, [-xf, seg + xf], i % 3 === 0 ? [-18, 18] : [18, -18], clamp);
    return (
      <AbsoluteFill style={{opacity: o}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${push}) translateX(${pan}px)`}} />
      </AbsoluteFill>
    );
  }
  const h = 900;
  const w = Math.round(h * aspect);
  const tilt = (i % 2 === 0 ? -1 : 1) * (1.2 + (i % 3) * 0.5);
  const side = (i % 2 === 0 ? -1 : 1) * Math.min(150, (1760 - w) / 4);
  const rise = interpolate(local, [-xf / 2, xf], [26, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(38px) brightness(0.55) saturate(1.1)', transform: 'scale(1.15)'}} />
      <AbsoluteFill style={{background: `color-mix(in srgb, ${C.bgDeep} 35%, transparent)`}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: `translate(${side}px, ${rise}px) rotate(${tilt}deg) scale(${0.97 + (push - 1) * 0.5})`, padding: 14, background: '#fbf7ef', boxShadow: '0 30px 70px rgba(0,0,0,0.45)'}}>
          <Img src={staticFile(src)} style={{width: w, height: h, objectFit: 'cover', display: 'block'}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Montage: React.FC<MontageProps> = ({photos, aspects, kicker, xfade = 14}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const {durationInFrames: d} = useVideoConfig();
  const n = photos.length;
  const seg = d / n;
  const k = kicker ? ramp(f, 8, 26) * ramp(f, seg * 1.4, seg * 1.4 + 14, 1, 0) : 0;
  return (
    <FadeEdges fade={10}>
      <AbsoluteFill style={{fontFamily: fontStack(fonts.body, 'sans-serif')}}>
        <Backdrop />
        {photos.map((p, i) => {
          const a = i * seg;
          // Mount only the photos on screen (this one, and the crossfade neighbours).
          if (f < a - xfade || f > a + seg + xfade) return null;
          return <Photo key={p + i} src={p} aspect={aspects?.[i] ?? 1.5} i={i} a={a} seg={seg} xf={xfade} />;
        })}
        {kicker ? (
          <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 70, opacity: k}}>
            <Kicker text={kicker} start={0} size={24} />
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
    </FadeEdges>
  );
};

/** Burned-in subtitles for one clip (alpha overlay): cues are [start, end, text] in clip seconds. */
export type SubtitleProps = {cues: [number, number, string][]};
export const Subtitles: React.FC<SubtitleProps> = ({cues}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {palette: C, fonts} = useDesign();
  const t = f / fps;
  const cue = cues.find(([a, b]) => t >= a - 0.1 && t <= b + 0.25);
  if (!cue) return null;
  const [a, b, text] = cue;
  const o = Math.min(ramp(t, a - 0.1, a + 0.12, 0, 1, Easing.linear), ramp(t, b + 0.05, b + 0.25, 1, 0, Easing.linear));
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 230, opacity: o}}>
      <div style={{
        fontFamily: fontStack(fonts.body, 'sans-serif'), fontWeight: 600, fontSize: 52, lineHeight: 1.25, color: '#ffffff',
        textAlign: 'center', textWrap: 'balance', maxWidth: 1500, padding: '14px 34px 16px', borderRadius: 14,
        background: `color-mix(in srgb, ${C.bgDeep} 70%, transparent)`, textShadow: '0 2px 10px rgba(0,0,0,0.5)',
      }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};
