// "Final Tour" direction for Cathy Stevens (Canva DAHc_-joDAc, rebuilt in code).
// Cream paper, torn green edge, a road ribbon with a red Beetle driving in, pinned Polaroids.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {loadFont as loadCalistoga} from '@remotion/google-fonts/Calistoga';
import {loadFont as loadSatisfy} from '@remotion/google-fonts/Satisfy';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {FadeEdges, RiseLetters, RiseWords, Grain, ramp, clamp} from './common';

const {fontFamily: CAL} = loadCalistoga();
const {fontFamily: SAT} = loadSatisfy();
loadPoppins('normal', {weights: ['500', '600'], subsets: ['latin']});

const INK = '#1F1F1F';
const RED = '#D7372B';
const PINE = '#3E5F55';

type Box = {x: number; y: number; w: number; h: number};

const Piece: React.FC<{src: string; box: Box; style?: React.CSSProperties}> = ({src, box, style}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, ...style}} />
);

/** A road ribbon that unrolls from the left. */
const Road: React.FC<{src: string; box: Box; start: number}> = ({src, box, start}) => {
  const f = useCurrentFrame();
  const p = ramp(f, start, start + 30, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  return <Piece src={src} box={box} style={{clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}} />;
};

/** The red Beetle drives in from off-screen left, settles with a small bounce, then idles. */
const Car: React.FC<{box: Box; start: number}> = ({box, start}) => {
  const f = useCurrentFrame();
  const p = ramp(f, start, start + 34, 0, 1, Easing.bezier(0.2, 0.9, 0.3, 1));
  const x = interpolate(p, [0, 1], [-box.x - box.w - 40, 0]);
  const bob = Math.sin(f / 2.2) * (p < 1 ? 2.2 : 0.6);
  const lean = (1 - p) * -2.5;
  return <Piece src="tour/car.png" box={box} style={{transform: `translate(${x}px, ${bob}px) rotate(${lean}deg)`, transformOrigin: '50% 90%'}} />;
};

/** A brush stroke that paints on from the left. */
const Brush: React.FC<{box: Box; start: number}> = ({box, start}) => {
  const f = useCurrentFrame();
  const p = ramp(f, start, start + 18, 0, 1, Easing.out(Easing.quad));
  return <Piece src="tour/brush.png" box={box} style={{clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, objectFit: 'fill'}} />;
};

/** A pinned instant photo: drops onto the board, then the pin pops in. */
const Polaroid: React.FC<{box: Box; photo: string; rot?: number; start: number; caption?: string; captionFont?: string; captionSize?: number; focus?: string; push?: boolean}> = ({
  box, photo, rot = 0, start, caption, captionFont = SAT, captionSize = 40, focus = '50% 35%', push = false,
}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const p = ramp(f, start, start + 20, 0, 1, Easing.bezier(0.2, 1.1, 0.4, 1));
  const pin = ramp(f, start + 14, start + 24, 0, 1, Easing.bezier(0.3, 1.6, 0.5, 1));
  const z = push ? interpolate(f, [0, d], [1.0, 1.07], clamp) : 1;
  const pad = box.w * 0.055;
  const bottom = box.h * 0.2;
  const pinW = Math.max(60, box.w * 0.15);
  return (
    <div
      style={{
        position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: Math.min(1, p * 1.6),
        transform: `translateY(${(1 - p) * -60}px) rotate(${rot + (1 - p) * 6}deg) scale(${1.06 - 0.06 * p})`, transformOrigin: '50% 10%',
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: '#FBFAF6', boxShadow: '0 18px 34px rgba(40,25,10,0.28), 0 3px 8px rgba(40,25,10,0.18)', borderRadius: 3}} />
      <div style={{position: 'absolute', left: pad, top: pad, right: pad, bottom, overflow: 'hidden', background: '#222'}}>
        <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus, transform: `scale(${z})`, transformOrigin: focus}} />
        <AbsoluteFill style={{boxShadow: 'inset 0 0 18px rgba(0,0,0,0.25)'}} />
      </div>
      {caption ? (
        <div style={{position: 'absolute', left: pad, right: pad, bottom: 0, height: bottom, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: captionFont, fontSize: captionSize, color: PINE, opacity: ramp(f, start + 18, start + 32), whiteSpace: 'nowrap'}}>
          {caption}
        </div>
      ) : null}
      <Img src={staticFile('tour/pin.png')}
        style={{position: 'absolute', left: box.w / 2 - pinW * 0.45, top: -pinW * 0.55, width: pinW, height: pinW * 1.18, opacity: pin, transform: `scale(${0.4 + 0.6 * pin})`, transformOrigin: '60% 90%'}} />
    </div>
  );
};

/** Slow overall push so the board feels alive. */
const Board: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const z = interpolate(f, [0, d], [1.0, 1.025], {...clamp, easing: Easing.inOut(Easing.sin)});
  return (
    <FadeEdges fade={10}>
      <AbsoluteFill style={{background: '#F3E6CF', transform: `scale(${z})`, transformOrigin: '30% 50%'}}>{children}</AbsoluteFill>
      <Grain seed={3} opacity={0.035} />
    </FadeEdges>
  );
};

export type TourTitleProps = {kicker: string; name_lines: string[]; subline: string; photo: string; photos?: string[]};
export const TourTitle: React.FC<TourTitleProps> = ({kicker, name_lines, subline, photo, photos = []}) => {
  const f = useCurrentFrame();
  const sub = ramp(f, 62, 84);
  return (
    <Board>
      <Piece src="tour/paper_title.png" box={{x: 0, y: 0, w: 1920, h: 1080}} />
      <Piece src="tour/green_strip.png" box={{x: 1485, y: 0, w: 435, h: 1080}} />
      <Road src="tour/road_a.png" box={{x: 0, y: 764, w: 1006, h: 316}} start={10} />
      <Car box={{x: 206, y: 809, w: 435, h: 249}} start={24} />
      {photos[0] ? <Polaroid box={{x: 1623, y: 157, w: 276, h: 383}} photo={photos[0]} rot={4} start={30} /> : null}
      {photos[1] ? <Polaroid box={{x: 1623, y: 516, w: 276, h: 362}} photo={photos[1]} rot={-3} start={38} /> : null}
      <Polaroid box={{x: 937, y: 90, w: 733, h: 901}} photo={photo} rot={-1.5} start={4} push focus="50% 30%" />
      <div style={{position: 'absolute', left: 100, top: 112, fontFamily: SAT, fontSize: 66, color: RED, opacity: ramp(f, 14, 34), transform: `translateX(${(1 - ramp(f, 14, 34)) * -16}px)`}}>
        {kicker}
      </div>
      <div style={{position: 'absolute', left: 88, top: 232, fontFamily: CAL, fontSize: 214, lineHeight: 0.98, color: INK, letterSpacing: '-0.01em'}}>
        {name_lines.map((l, i) => (
          <div key={i}><RiseLetters text={l} start={22 + i * 10} stagger={2} dur={22} /></div>
        ))}
      </div>
      <Brush box={{x: 96, y: 664, w: 527, h: 46}} start={54} />
      <div style={{position: 'absolute', left: 103, top: 724, fontFamily: CAL, fontSize: 54, color: INK, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>
        {subline}
      </div>
    </Board>
  );
};

export type TourSectionProps = {numeral: string; kicker: string; title: string; photos?: string[]; captions?: string[]; titleSize?: number};
export const TourSection: React.FC<TourSectionProps> = ({numeral, kicker, title, photos = [], captions = [], titleSize = 142}) => {
  const f = useCurrentFrame();
  const k = ramp(f, 4, 22);
  const boxes: [Box, number][] = [
    [{x: 960, y: 40, w: 440, h: 468}, -3],
    [{x: 1410, y: 72, w: 420, h: 460}, 2.5],
    [{x: 985, y: 548, w: 440, h: 468}, 2],
    [{x: 1420, y: 588, w: 440, h: 460}, -4],
  ];
  return (
    <Board>
      <Piece src="tour/green_bg.png" box={{x: 0, y: 0, w: 1920, h: 1080}} />
      <Piece src="tour/paper_torn.png" box={{x: 0, y: 0, w: 1532, h: 946}} />
      <Road src="tour/road_b.png" box={{x: 0, y: 652, w: 1486, h: 428}} start={6} />
      <Car box={{x: 183, y: 809, w: 435, h: 249}} start={14} />
      {photos.slice(0, 4).map((p, i) => (
        <Polaroid key={p} box={boxes[i][0]} photo={p} rot={boxes[i][1]} start={8 + i * 7} caption={captions[i]} captionSize={36} />
      ))}
      <div style={{position: 'absolute', left: 108, top: 96, fontFamily: SAT, fontSize: 140, color: RED, opacity: k, transform: `translateY(${(1 - k) * 14}px)`}}>
        {kicker} •
      </div>
      <div style={{position: 'absolute', left: 104, top: 286, width: 830, fontFamily: CAL, fontSize: titleSize, lineHeight: 1.0, color: INK}}>
        <RiseWords text={title} start={14} stagger={4} dur={24} />
      </div>
      <Brush box={{x: 114, y: 590, w: 344, h: 46}} start={40} />
    </Board>
  );
};

export type TourEndProps = {line1: string; line2: string; name?: string; note?: string[]; photo?: string; caption?: string};
export const TourEnd: React.FC<TourEndProps> = ({line1, line2, name = 'Cathy', note = [], photo, caption}) => {
  const f = useCurrentFrame();
  const h = ramp(f, 40, 52, 0, 1, Easing.bezier(0.3, 1.6, 0.5, 1));
  const hr = ramp(f, 30, 46);
  return (
    <Board>
      <Piece src="tour/paper_end.png" box={{x: 0, y: 0, w: 1920, h: 1080}} />
      <Road src="tour/road_c.png" box={{x: 0, y: 764, w: 1098, h: 316}} start={4} />
      <Car box={{x: 229, y: 832, w: 435, h: 248}} start={10} />
      {photo ? <Polaroid box={{x: 1060, y: 70, w: 790, h: 930}} photo={photo} rot={2} start={2} caption={caption} captionFont={CAL} captionSize={46} focus="40% 40%" push /> : null}
      <div style={{position: 'absolute', left: 63, top: 112, fontFamily: CAL, fontSize: 128, lineHeight: 1.0, color: INK}}>
        <RiseWords text={line1} start={6} stagger={4} dur={22} />
      </div>
      <div style={{position: 'absolute', left: 66, top: 228, fontFamily: CAL, fontSize: 228, lineHeight: 1.0, color: INK}}>
        <RiseLetters text={name} start={14} stagger={2.4} dur={22} />
      </div>
      <Brush box={{x: 68, y: 500, w: 435, h: 69}} start={26} />
      <div style={{position: 'absolute', left: 84, top: 560, fontFamily: CAL, fontSize: 78, color: RED, opacity: hr, transform: `translateY(${(1 - hr) * 12}px) rotate(-2deg)`}}>
        {line2}
      </div>
      <Img src={staticFile('tour/heart.png')} style={{position: 'absolute', left: 790, top: 520, width: 130, height: 126, opacity: h, transform: `scale(${0.3 + 0.7 * h}) rotate(${(1 - h) * -20}deg)`}} />
      <div style={{position: 'absolute', left: 92, top: 690, fontFamily: SAT, fontSize: 42, lineHeight: 1.3, color: INK}}>
        {note.map((l, i) => (
          <div key={i} style={{opacity: ramp(f, 46 + i * 8, 62 + i * 8)}}>{l}</div>
        ))}
      </div>
    </Board>
  );
};
