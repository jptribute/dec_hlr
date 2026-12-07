import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate, random} from 'remotion';
import {useDesign, fontStack} from './design';
import {FadeEdges, Grain, Kicker, RiseLetters, ramp, clamp} from './common';

// Per-reel title for susan-berkowitz: four readings of the concierge's "star of the show"
// stage look. A = marquee (drawn in code), B = royal velvet (Canva API kit), C = art deco
// gala (kit), D = champagne spotlight (kit, light mode).
export type Variant = 'marquee' | 'velvet' | 'deco' | 'champagne';
export type StageTitleProps = {variant: Variant; kicker: string; name_lines: string[]; subline: string; photo: string};

const GOLD_GRAD = 'linear-gradient(135deg, #8a6a24 0%, #f3d27a 28%, #fff1c4 46%, #c99a3c 64%, #f3d27a 82%, #8a6a24 100%)';

const Sparkles: React.FC<{n?: number; color?: string; seed?: string}> = ({n = 40, color = '#f3d27a', seed = 's'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = random(`${seed}x${i}`) * 1920;
        const y0 = random(`${seed}y${i}`) * 1080;
        const y = (y0 + f * (0.4 + random(`${seed}v${i}`) * 0.8)) % 1100;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (8 + random(`${seed}t${i}`) * 14) + i));
        const s = 2 + random(`${seed}s${i}`) * 4;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: tw * 0.8, boxShadow: `0 0 ${s * 3}px ${color}`}} />;
      })}
    </AbsoluteFill>
  );
};

const Beams: React.FC<{color?: string; opacity?: number}> = ({color = '#f3d27a', opacity = 0.22}) => {
  const f = useCurrentFrame();
  const beams = [ -16, -6, 6, 16 ];
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {beams.map((deg, i) => {
        const sway = Math.sin(f / 40 + i * 1.7) * 3;
        const x = 260 + i * 470;
        return (
          <div key={i} style={{position: 'absolute', left: x - 200, top: -60, width: 400, height: 1250, transformOrigin: '50% 0%', transform: `rotate(${deg + sway}deg)`,
            background: `linear-gradient(180deg, ${color} 0%, transparent 85%)`, clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)', opacity, filter: 'blur(14px)'}} />
        );
      })}
    </AbsoluteFill>
  );
};

/** A gold Broadway marquee frame whose bulbs light up in a chase. */
const Marquee: React.FC<{x: number; y: number; w: number; h: number; start: number}> = ({x, y, w, h, start}) => {
  const f = useCurrentFrame();
  const draw = ramp(f, start, start + 30);
  const step = 56;
  const pts: [number, number][] = [];
  for (let i = 0; i <= Math.floor(w / step); i++) pts.push([x + i * (w / Math.floor(w / step)), y]);
  for (let i = 1; i <= Math.floor(h / step); i++) pts.push([x + w, y + i * (h / Math.floor(h / step))]);
  for (let i = Math.floor(w / step) - 1; i >= 0; i--) pts.push([x + i * (w / Math.floor(w / step)), y + h]);
  for (let i = Math.floor(h / step) - 1; i >= 1; i--) pts.push([x, y + i * (h / Math.floor(h / step))]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: x - 14, top: y - 14, width: w + 28, height: h + 28, borderRadius: 18, opacity: draw,
        border: '14px solid transparent', background: `${GOLD_GRAD} border-box`, WebkitMask: 'linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude' as never,
        boxShadow: '0 0 40px rgba(243,210,122,0.25)'}} />
      {pts.map(([px, py], i) => {
        const on = ramp(f, start + 6 + i * 0.35, start + 14 + i * 0.35);
        const chase = 0.65 + 0.35 * Math.max(0, Math.sin((f - i * 3) / 4));
        return (
          <div key={i} style={{position: 'absolute', left: px - 8, top: py - 8, width: 16, height: 16, borderRadius: '50%', opacity: on,
            background: 'radial-gradient(circle at 40% 35%, #fffbe8 0%, #ffe39a 45%, #c48a2a 100%)', boxShadow: `0 0 ${10 + 14 * chase}px rgba(255,226,150,${0.55 * chase})`}} />
        );
      })}
    </AbsoluteFill>
  );
};

const Portrait: React.FC<{photo: string; left: number; top: number; width: number; height: number; start: number; radius?: string; border?: number}> = ({photo, left, top, width, height, start, radius = '4px', border = 6}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const p = ramp(f, start, start + 34);
  const push = interpolate(f, [0, d], [1.0, 1.06], {...clamp, easing: Easing.inOut(Easing.sin)});
  return (
    <div style={{position: 'absolute', left, top, width, height, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, borderRadius: radius, padding: border, background: GOLD_GRAD, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
      <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: radius, background: '#000'}}>
        <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: `scale(${push})`, transformOrigin: '50% 30%'}} />
      </div>
    </div>
  );
};

const Piece: React.FC<{src: string; style: React.CSSProperties; start: number; drift?: number}> = ({src, style, start, drift = 0}) => {
  const f = useCurrentFrame();
  const o = ramp(f, start, start + 26);
  return <Img src={staticFile(src)} style={{position: 'absolute', opacity: o, transform: `${style.transform ?? ''} translateY(${drift * Math.sin(f / 50)}px)`, ...style, ...(style.transform ? {} : {})}} />;
};

const NameBlock: React.FC<{kicker: string; lines: string[]; subline: string; size: number; align?: 'left' | 'center'; color: string; gold?: boolean; italic?: boolean; weight?: number; start?: number; subColor: string}> = ({
  kicker, lines, subline, size, align = 'left', color, gold, italic, weight = 600, start = 22, subColor,
}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const sub = ramp(f, start + 42, start + 68);
  const rule = ramp(f, start + 34, start + 58);
  const textStyle: React.CSSProperties = gold
    ? {color: '#f3d27a', textShadow: '0 1px 0 #fff1c4, 0 3px 0 #9a7428, 0 0 22px rgba(243,210,122,0.35), 0 8px 30px rgba(0,0,0,0.55)'}
    : {color};
  return (
    <div style={{textAlign: align, display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start'}}>
      <Kicker text={kicker} start={start - 8} />
      <div style={{fontFamily: fontStack(fonts.display, 'serif'), fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.02, marginTop: 26}}>
        {lines.map((l, i) => (
          <div key={i}><RiseLetters text={l} start={start + i * 12} stagger={1.8} dur={26} style={textStyle} /></div>
        ))}
      </div>
      <div style={{height: 2, width: 170 * rule, background: GOLD_GRAD, marginTop: 36}} />
      <div style={{fontFamily: fontStack(fonts.display, 'serif'), fontStyle: 'italic', fontSize: 46, color: subColor, marginTop: 26, opacity: sub, transform: `translateY(${(1 - sub) * 12}px)`}}>{subline}</div>
    </div>
  );
};

export const StageTitle: React.FC<StageTitleProps> = ({variant, kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const {palette: C} = useDesign();
  const push = interpolate(f, [0, d], [1.0, 1.04], clamp);

  if (variant === 'marquee') {
    return (
      <FadeEdges>
        <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 30%, #1d1608 0%, #070605 70%, #000 100%)'}} />
        <Beams />
        <Sparkles n={46} seed="m" />
        <Marquee x={110} y={100} w={1700} h={880} start={2} />
        <Portrait photo={photo} left={250} top={205} width={470} height={670} start={10} />
        <div style={{position: 'absolute', left: 830, top: 205, width: 900, height: 670, display: 'flex', alignItems: 'center'}}>
          <NameBlock kicker={kicker} lines={name_lines} subline={subline} size={150} gold weight={700} color={C.text} subColor={C.muted} />
        </div>
        <Grain seed={Math.floor(f / 2)} opacity={0.05} />
        <AbsoluteFill style={{boxShadow: 'inset 0 0 260px 60px rgba(0,0,0,0.6)'}} />
      </FadeEdges>
    );
  }
  if (variant === 'velvet') {
    return (
      <FadeEdges>
        <AbsoluteFill style={{transform: `scale(${push})`}}>
          <Img src={staticFile('kits/royal-velvet/01.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'radial-gradient(40% 55% at 50% 42%, rgba(0,0,0,0) 0%, rgba(5,10,30,0.35) 100%)'}} />
        <Piece src="kits/royal-velvet/03.png" start={0} style={{left: -40, top: -560, width: 2000}} />
        <Sparkles n={30} seed="v" />
        <Portrait photo={photo} left={960 - 165} top={230} width={330} height={420} start={10} radius="50%" border={7} />
        <div style={{position: 'absolute', left: 0, top: 690, width: 1920, display: 'flex', justifyContent: 'center'}}>
          <NameBlock kicker={kicker} lines={name_lines} subline={subline} size={130} align="center" gold italic weight={600} color={C.text} subColor="#f2e6c8" start={26} />
        </div>
      </FadeEdges>
    );
  }
  if (variant === 'deco') {
    return (
      <FadeEdges>
        <AbsoluteFill style={{background: 'radial-gradient(80% 70% at 50% 45%, #15120c 0%, #050505 75%, #000 100%)'}} />
        <Piece src="kits/art-deco-gala/03.png" start={0} style={{left: 960 - 830, top: 540 - 430, width: 1660, height: 860}} />
        <Piece src="kits/art-deco-gala/04.png" start={8} style={{left: 1520, top: 660, height: 300}} />
        <Piece src="kits/art-deco-gala/05.png" start={8} style={{left: 200, top: 660, height: 300}} />
        <div style={{position: 'absolute', left: 0, top: 120, width: 1920, textAlign: 'center', fontFamily: '"Cormorant Garamond", serif', fontWeight: 500, fontSize: 620, lineHeight: 1,
          color: 'transparent', WebkitTextStroke: '2px rgba(243,210,122,0.28)', opacity: ramp(f, 4, 40), transform: `scale(${push})`}}>80</div>
        <Sparkles n={18} seed="d" />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <NameBlock kicker={kicker} lines={name_lines} subline={subline} size={150} align="center" gold weight={600} color={C.text} subColor="#e9dcb8" start={24} />
        </div>
      </FadeEdges>
    );
  }
  // champagne (light)
  return (
    <FadeEdges>
      <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 60% 35%, #fffaf0 0%, #f6eedc 60%, #eadcbd 100%)'}} />
      <Piece src="kits/champagne-spotlight/02.png" start={0} style={{left: 40, top: 0, width: 1840, height: 1080, objectFit: 'fill'}} />
      <Sparkles n={26} color="#c9a24a" seed="c" />
      {/* arched portrait: photo clipped to the arch opening, the kit's arch frame on top */}
      {(() => {
        const L = 250, T = 150, W = 560, H = W * 674 / 494;
        const p = ramp(f, 8, 40);
        return (
          <div style={{position: 'absolute', left: L, top: T, width: W, height: H, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
            <div style={{position: 'absolute', left: W * 0.125, top: H * 0.10, width: W * 0.75, height: H * 0.8, overflow: 'hidden', borderRadius: `${W * 0.375}px ${W * 0.375}px 0 0`}}>
              <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', transform: `scale(${push * 1.02})`}} />
            </div>
            <Img src={staticFile('kits/champagne-spotlight/03.png')} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />
          </div>
        );
      })()}
      <div style={{position: 'absolute', left: 900, top: 150, width: 860, height: 764, display: 'flex', alignItems: 'center'}}>
        <NameBlock kicker={kicker} lines={name_lines} subline={subline} size={150} weight={600} color={C.text} subColor={C.muted} />
      </div>
    </FadeEdges>
  );
};

/** Marquee section card: the title's stage, frame and gold type, centered. */
export const StageCard: React.FC<{numeral: string; kicker: string; title: string}> = ({numeral, kicker, title}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const num = ramp(f, 4, 26);
  const rules = ramp(f, 8, 40, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const gold = {color: '#f3d27a', textShadow: '0 1px 0 #fff1c4, 0 3px 0 #9a7428, 0 0 22px rgba(243,210,122,0.35)'};
  return (
    <FadeEdges>
      <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 30%, #1d1608 0%, #070605 70%, #000 100%)'}} />
      <Beams opacity={0.18} />
      <Sparkles n={34} seed="k" />
      <Marquee x={110} y={100} w={1700} h={880} start={0} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: num}}>
          <div style={{height: 2, width: 170 * rules, background: GOLD_GRAD}} />
          <div style={{fontFamily: fontStack(fonts.display, 'serif'), fontWeight: 700, fontSize: 96, lineHeight: 1, ...gold}}>{numeral}</div>
          <div style={{height: 2, width: 170 * rules, background: GOLD_GRAD}} />
        </div>
        <div style={{marginTop: 30}}><Kicker text={kicker} start={12} color="#f2e6c8" size={26} /></div>
        <div style={{fontFamily: fontStack(fonts.display, 'serif'), fontWeight: 700, fontSize: 124, marginTop: 22, textAlign: 'center', ...gold}}>
          <RiseLetters text={title} start={18} stagger={1.2} dur={24} />
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};

/** Marquee end card. */
export const StageEnd: React.FC<{line1: string; line2: string}> = ({line1, line2}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const l2 = ramp(f, 30, 54);
  return (
    <FadeEdges>
      <AbsoluteFill style={{background: 'radial-gradient(90% 80% at 50% 30%, #1d1608 0%, #070605 70%, #000 100%)'}} />
      <Beams opacity={0.2} />
      <Sparkles n={50} seed="e" />
      <Marquee x={110} y={100} w={1700} h={880} start={0} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: fontStack(fonts.display, 'serif'), fontWeight: 700, fontSize: 132, color: '#f3d27a', textShadow: '0 1px 0 #fff1c4, 0 3px 0 #9a7428, 0 0 22px rgba(243,210,122,0.35)'}}>
          <RiseLetters text={line1} start={6} stagger={1.4} dur={24} />
        </div>
        <div style={{fontFamily: fontStack(fonts.display, 'serif'), fontStyle: 'italic', fontSize: 58, color: '#f2e6c8', marginTop: 28, opacity: l2, transform: `translateY(${(1 - l2) * 12}px)`}}>{line2}</div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
