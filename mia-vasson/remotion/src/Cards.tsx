import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useDesign, fontStack} from './design';
import {Flecks as NeonFlecks, Neon21 as NeonSign, Room as NeonRoom} from './Neon';
import {ArtLayer, Backdrop, FadeEdges, Kicker, RiseWords, Sprig, ramp, clamp} from './common';

const PhotoBed: React.FC<{photos: string[]}> = ({photos}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const n = photos.length;
  const seg = d / n;
  return (
    <AbsoluteFill>
      {photos.map((p, i) => {
        const a = i * seg;
        const o = i === 0 ? 1 : ramp(f, a - 12, a + 12, 0, 1, Easing.inOut(Easing.sin));
        const z = interpolate(f, [a - 12, a + seg + 12], i % 2 === 0 ? [1.0, 1.06] : [1.06, 1.0], clamp);
        return (
          <AbsoluteFill key={p} style={{opacity: o}}>
            <Img src={staticFile(p)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: `linear-gradient(180deg, color-mix(in srgb, ${C.bgDeep} 55%, transparent) 0%, color-mix(in srgb, ${C.bgDeep} 72%, transparent) 50%, color-mix(in srgb, ${C.bgDeep} 85%, black) 100%)`}} />
      <AbsoluteFill style={{background: C.bg, mixBlendMode: 'color', opacity: 0.35}} />
    </AbsoluteFill>
  );
};

export type CardProps = {numeral: string; kicker: string; title: string; photos?: string[]; art?: string};

export const SectionCard: React.FC<CardProps> = ({numeral, kicker, title, photos, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const drift = interpolate(f, [0, d], [1.0, 1.025], clamp);
  const rules = ramp(f, 8, 40, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const num = ramp(f, 4, 26);
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        {photos && photos.length ? <PhotoBed photos={photos} /> : <Backdrop />}
        {art ? <ArtLayer src={art} /> : null}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${drift})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: num}}>
            <div style={{height: 1.5, width: 170 * rules, background: C.accent}} />
            <div style={{fontFamily: displayFont, fontStyle: 'italic', fontSize: 64, color: C.highlight, lineHeight: 1}}>{numeral}</div>
            <div style={{height: 1.5, width: 170 * rules, background: C.accent}} />
          </div>
          <div style={{marginTop: 34}}>
            <Kicker text={kicker} start={12} color={C.muted} size={26} />
          </div>
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: 118, color: C.text, marginTop: 26, textAlign: 'center', letterSpacing: '-0.005em'}}>
            <RiseWords text={title} start={18} stagger={5} dur={28} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type MessageProps = {kicker: string; text: string; art?: string};
export const MessageSlide: React.FC<MessageProps> = ({kicker, text, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const q = ramp(f, 4, 30);
  // split into sentences for a line-by-line reveal
  const parts = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  return (
    <FadeEdges fade={11}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop light={0.8} />
        {art ? <ArtLayer src={art} /> : null}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: '0 150px'}}>
          <div style={{fontFamily: displayFont, fontSize: 200, lineHeight: 0.6, height: 90, color: C.accent, opacity: q, transform: `translateY(${(1 - q) * 14}px)`}}>“</div>
          <Kicker text={kicker} start={10} color={C.muted} size={26} />
          <div style={{fontFamily: displayFont, fontStyle: 'italic', fontSize: 58, lineHeight: 1.34, color: C.text, textAlign: 'center', marginTop: 40}}>
            {parts.map((p, i) => (
              <div key={i}>
                <RiseWords text={p.trim()} start={24 + i * 34} stagger={3} dur={24} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type EndProps = {line1: string; line2: string; art?: string};
export const EndCard: React.FC<EndProps> = ({line1, line2, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const rule = ramp(f, 26, 50, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  return (
    <FadeEdges fade={12}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop />
        {art ? <ArtLayer src={art} /> : null}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: 124, color: C.text}}>
            <RiseWords text={line1} start={4} stagger={6} dur={28} />
          </div>
          <div style={{height: 1.5, width: 220 * rule, background: C.accent, margin: '40px 0 34px'}} />
          <Kicker text={line2} start={30} color={C.highlight} size={28} />
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export type LabelProps = {name: string};
export const NameLabel: React.FC<LabelProps> = ({name}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const {durationInFrames: d} = useVideoConfig();
  const a = 6; // 0.25 s
  const bar = ramp(f, a, a + 10);
  const panel = ramp(f, a + 4, a + 20, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const txt = ramp(f, a + 10, a + 26);
  const out = ramp(f, d - 10, d - 1, 1, 0, Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{fontFamily: bodyFont, opacity: out}}>
      <div style={{position: 'absolute', left: 92, bottom: 104, display: 'flex', alignItems: 'stretch'}}>
        <div style={{width: 6, background: C.accent, transform: `scaleY(${bar})`, transformOrigin: 'bottom'}} />
        <div style={{clipPath: `inset(0 ${(1 - panel) * 100}% 0 0)`, background: `color-mix(in srgb, ${C.bgDeep} 82%, transparent)`, padding: '18px 34px 20px 28px'}}>
          <div style={{fontSize: 46, fontWeight: 600, color: C.text, letterSpacing: '0.01em', opacity: txt, transform: `translateX(${(1 - txt) * -14}px)`, whiteSpace: 'nowrap'}}>
            {name}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** A longer note from the family, set line by line (lines are broken by hand for balance). */
export type NoteProps = {lines: string[]; kicker?: string; lineGap?: number; art?: string};
export const NoteSlide: React.FC<NoteProps> = ({lines, kicker, lineGap = 22, art}) => {
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const first = kicker ? 30 : 14;
  return (
    <FadeEdges fade={14}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop light={0.7} />
        {art ? <ArtLayer src={art} /> : null}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: '0 180px'}}>
          {kicker ? <div style={{marginBottom: 44}}><Kicker text={kicker} start={8} color={C.muted} size={24} /></div> : null}
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: 60, lineHeight: 1.36, color: C.text, textAlign: 'center'}}>
            {lines.map((l, i) => (
              <div key={i}>
                <RiseWords text={l} start={first + i * lineGap} stagger={2} dur={30} />
              </div>
            ))}
          </div>
          <div style={{marginTop: 54}}><Sprig start={first + lines.length * lineGap} width={300} /></div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

/** The memorial close: a thank-you, a short epitaph, then the name and dates. */
export type MemorialEndProps = {lead: string[]; body: string[]; name: string; dates: string; art?: string};
export const MemorialEnd: React.FC<MemorialEndProps> = ({lead, body, name, dates, art}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const displayFont = fontStack(fonts.display, 'serif');
  const bodyFont = fontStack(fonts.body, 'sans-serif');
  const bodyStart = 14 + lead.length * 14 + 26;
  const nameStart = bodyStart + body.length * 16 + 34;
  const rule = ramp(f, nameStart - 16, nameStart + 22, 0, 1, Easing.bezier(0.65, 0, 0.35, 1));
  const datesIn = ramp(f, nameStart + 26, nameStart + 56);
  return (
    <FadeEdges fade={16}>
      <AbsoluteFill style={{fontFamily: bodyFont}}>
        <Backdrop light={0.8} />
        {art ? <ArtLayer src={art} /> : null}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: 64, lineHeight: 1.25, color: C.text}}>
            {lead.map((l, i) => <div key={i}><RiseWords text={l} start={14 + i * 14} stagger={3} dur={30} /></div>)}
          </div>
          <div style={{fontFamily: displayFont, fontStyle: 'italic', fontSize: 48, lineHeight: 1.36, color: C.muted, marginTop: 34}}>
            {body.map((l, i) => <div key={i}><RiseWords text={l} start={bodyStart + i * 16} stagger={2.5} dur={30} /></div>)}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, margin: '58px 0 40px'}}>
            <div style={{height: 1.5, width: 260 * rule, background: C.accent}} />
            <div style={{width: 10, height: 10, background: C.accent, transform: `rotate(45deg) scale(${rule})`}} />
            <div style={{height: 1.5, width: 260 * rule, background: C.accent}} />
          </div>
          <div style={{fontFamily: displayFont, fontWeight: 500, fontSize: 104, lineHeight: 1.05, color: C.text, letterSpacing: '-0.005em'}}>
            <RiseWords text={name} start={nameStart} stagger={6} dur={34} />
          </div>
          <div style={{fontFamily: displayFont, fontSize: 44, color: C.highlight, marginTop: 22, opacity: datesIn, transform: `translateY(${(1 - datesIn) * 10}px)`}}>
            {dates}
          </div>
          <div style={{marginTop: 46}}><Sprig start={nameStart + 40} width={300} /></div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FadeEdges>
  );
};

// ---- Emerald neon (Canva A, DAHbTdOAOzo): per-reel section and end cards ----

export const NeonSectionCard: React.FC<CardProps> = ({kicker, title}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const display = fontStack(fonts.display, 'sans-serif');
  const script = fontStack(fonts.script || fonts.display, 'cursive');
  const k = ramp(f, 6, 26);
  const t = ramp(f, 18, 44, 0, 1, Easing.bezier(0.33, 0, 0.2, 1));
  return (
    <FadeEdges fade={10}>
      <AbsoluteFill>
        <NeonRoom glowX={1420} neonStart={12} horizon={655} />
        <NeonFlecks count={30} seed="card" />
        <NeonSign x={1300} y={400} size={300} start={12} />
        <div style={{position: 'absolute', left: 170, top: 380, width: 1060}}>
          <div style={{fontFamily: display, fontSize: 132, lineHeight: 1, color: C.text, letterSpacing: '0.02em', opacity: k, transform: `translateY(${(1 - k) * 24}px)`}}>
            {kicker.toUpperCase()}
          </div>
          <div style={{fontFamily: script, fontSize: 150, lineHeight: 1.2, color: C.text, marginTop: 6, marginLeft: -6, whiteSpace: 'nowrap',
            clipPath: `inset(-20% ${(1 - t) * 100}% -30% -5%)`, textShadow: `0 0 26px color-mix(in srgb, ${C.accent} 35%, transparent)`}}>
            {title}
          </div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};

export const NeonEndCard: React.FC<EndProps> = ({line1, line2}) => {
  const f = useCurrentFrame();
  const {palette: C, fonts} = useDesign();
  const display = fontStack(fonts.display, 'sans-serif');
  const script = fontStack(fonts.script || fonts.display, 'cursive');
  // line1 "We love you, Mia": caps lead, then the name in script
  const [lead, name] = line1.includes(',') ? [line1.split(',')[0] + ',', line1.split(',').slice(1).join(',').trim()] : [line1, ''];
  const a = ramp(f, 4, 24), b = ramp(f, 16, 42, 0, 1, Easing.bezier(0.33, 0, 0.2, 1)), c = ramp(f, 34, 56);
  return (
    <FadeEdges fade={12}>
      <AbsoluteFill>
        <NeonRoom glowX={1420} neonStart={6} horizon={655} />
        <NeonFlecks count={40} seed="end" />
        <NeonSign x={1300} y={400} size={300} start={6} />
        <div style={{position: 'absolute', left: 170, top: 300, width: 1100}}>
          <div style={{fontFamily: display, fontSize: 150, lineHeight: 1, color: C.text, opacity: a, transform: `translateY(${(1 - a) * 24}px)`}}>{lead.toUpperCase()}</div>
          {name ? <div style={{fontFamily: script, fontSize: 210, lineHeight: 1.15, color: C.text, marginLeft: 40, clipPath: `inset(-20% ${(1 - b) * 100}% -30% -5%)`,
            textShadow: `0 0 26px color-mix(in srgb, ${C.accent} 35%, transparent)`}}>{name}</div> : null}
          <div style={{marginTop: 18, opacity: c}}><Kicker text={line2} start={34} color={C.accent} size={40} /></div>
        </div>
      </AbsoluteFill>
    </FadeEdges>
  );
};
