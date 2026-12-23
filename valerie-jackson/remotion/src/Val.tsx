import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, interpolate, random} from 'remotion';
import {useDesign, fontStack} from './design';
import {RiseLetters, RiseWords, ramp, clamp} from './common';

const pop = Easing.bezier(0.34, 1.45, 0.5, 1);
const useV = () => (useDesign() as any).variant as 'block' | 'soul' | 'confetti';

/* ---------- A: cut-paper colour blocks from Val's blouse ---------- */
const SHARDS: {c: string; p: string; from: [number, number]; d: number}[] = [
  {c: '#1746D1', p: '1060,0 1920,0 1920,620 1330,420', from: [300, -200], d: 0},
  {c: '#1FA7B8', p: '1920,540 1920,1080 1180,1080 1500,700', from: [300, 200], d: 3},
  {c: '#F0564A', p: '980,1080 1420,620 1560,1080', from: [0, 300], d: 6},
  {c: '#E3D84A', p: '1660,0 1920,0 1920,300', from: [200, -200], d: 8},
  {c: '#101B45', p: '1010,0 1230,0 1120,330', from: [0, -300], d: 10},
  {c: '#7CC9D6', p: '1740,640 1920,460 1920,820', from: [300, 0], d: 12},
];
const CORNERS: typeof SHARDS = [
  {c: '#1FA7B8', p: '0,0 620,0 0,400', from: [-200, -200], d: 0},
  {c: '#F0564A', p: '300,0 820,0 470,170', from: [0, -200], d: 3},
  {c: '#E3D84A', p: '0,300 190,190 0,640', from: [-200, 0], d: 6},
  {c: '#E3D84A', p: '1920,1080 1250,1080 1920,650', from: [200, 200], d: 2},
  {c: '#F0564A', p: '1920,760 1690,820 1920,420', from: [200, 0], d: 5},
  {c: '#1FA7B8', p: '1060,1080 1500,1080 1420,900', from: [0, 200], d: 7},
];
const Shards: React.FC<{set: typeof SHARDS}> = ({set}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      {set.map((s, i) => {
        const q = 1 - ramp(f, s.d, s.d + 18);
        const w = Math.sin((f + i * 23) / 34) * 5;
        return <polygon key={i} points={s.p} fill={s.c} transform={`translate(${s.from[0] * q * 2 + w} ${s.from[1] * q * 2 + w * 0.6})`} />;
      })}
    </svg>
  );
};

/* ---------- B: soul record sleeve ---------- */
const Groove: React.FC<{cx: number; cy: number; r0: number; start?: number}> = ({cx, cy, r0, start = 0}) => {
  const f = useCurrentFrame();
  const cols = ['#6FB7F2', '#FBF0D9', '#F28A2E', '#FBF0D9', '#3E7FE0'];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      {cols.map((c, i) => {
        const r = r0 + i * 62;
        const L = 2 * Math.PI * r;
        const p = ramp(f, start + i * 3, start + 34 + i * 3, 0, 1, Easing.bezier(0.5, 0, 0.2, 1));
        return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={c} strokeWidth={44} strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(${120 + f * 0.15} ${cx} ${cy})`} />;
      })}
    </svg>
  );
};
const Record: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 22, 0, 1);
  return <Img src={staticFile('kits/soul-record-sleeve/04.png')} style={{position: 'absolute', left: x, top: y, width: s, height: s, opacity: p, transform: `rotate(${f * 2.6}deg) scale(${0.85 + 0.15 * p})`}} />;
};
const Star: React.FC<{x: number; y: number; s: number; d: number}> = ({x, y, s, d}) => {
  const f = useCurrentFrame();
  const p = ramp(f, d, d + 14, 0, 1, pop);
  return <Img src={staticFile('kits/soul-record-sleeve/02.png')} style={{position: 'absolute', left: x, top: y, width: s, transform: `scale(${p * (1 + Math.sin((f + d) / 9) * 0.06)}) rotate(${f * 0.4}deg)`}} />;
};

/* ---------- C: blue confetti ---------- */
const Confetti: React.FC<{n?: number; mask?: string}> = ({n = 80, mask}) => {
  const f = useCurrentFrame();
  const cols = ['#1D4ED8', '#1D4ED8', '#7CC4F8', '#3B82F6', '#FFFFFF', '#B8C4D6', '#FFC93C'];
  return (
    <AbsoluteFill style={mask ? {WebkitMaskImage: mask, maskImage: mask} : {}}>
      {Array.from({length: n}).map((_, i) => {
        const r = (k: string) => random(`${k}${i}`);
        const y = ((r('y') * 1300 + f * (2.2 + r('v') * 2.6)) % 1300) - 100;
        const x = r('x') * 1920 + Math.sin(f / 22 + i) * 22;
        const round = r('k') > 0.75;
        const w = 12 + r('w') * 16;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: round ? w : w * 0.5, borderRadius: round ? '50%' : 2, background: cols[Math.floor(r('c') * cols.length)], transform: `rotate(${r('a') * 360 + f * (r('s') * 8 - 4)}deg) scaleY(${0.35 + 0.65 * Math.abs(Math.sin(f / 11 + i))})`}} />;
      })}
    </AbsoluteFill>
  );
};
const Balloons: React.FC<{x: number; y: number; w: number; flip?: boolean; d?: number}> = ({x, y, w, flip, d = 0}) => {
  const f = useCurrentFrame();
  const p = ramp(f, d, d + 34);
  return <Img src={staticFile('kits/blue-confetti-party/01.png')} style={{position: 'absolute', left: x, top: y + (1 - p) * 700 + Math.sin((f + d) / 20) * 9, width: w, transform: `scaleX(${flip ? -1 : 1}) rotate(${Math.sin(f / 28) * 1.6}deg)`}} />;
};

const Field: React.FC<{card?: boolean; note?: boolean}> = ({card, note}) => {
  const v = useV();
  const {palette: C} = useDesign();
  if (v === 'block') return <AbsoluteFill style={{background: card ? '#1746D1' : '#FFFFFF'}}><Shards set={card ? CORNERS : SHARDS} /></AbsoluteFill>;
  if (v === 'soul') return (
    <AbsoluteFill style={{background: `radial-gradient(110% 110% at 40% 40%, ${C.bg}, ${C.bgDeep})`}}>
      {card ? <>{note ? null : <Groove cx={1920} cy={1080} r0={250} />}<Record x={-330} y={-330} s={760} /><Star x={1500} y={110} s={130} d={12} /><Star x={330} y={830} s={100} d={18} /></> : null}
    </AbsoluteFill>);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.bg}, ${C.bgDeep})`}}>
      <Confetti n={card ? 90 : 110} mask={note ? 'radial-gradient(48% 46% at 74% 50%, rgba(0,0,0,0) 70%, #000 100%)' : card ? 'radial-gradient(52% 34% at 50% 50%, rgba(0,0,0,0) 60%, #000 100%)' : 'radial-gradient(48% 44% at 27% 50%, rgba(0,0,0,0) 72%, #000 100%)'} />
      {card ? <Balloons x={note ? -150 : -60} y={330} w={430} flip d={4} /> : null}{card && !note ? <Balloons x={1550} y={330} w={430} /> : null}
    </AbsoluteFill>);
};

/** Photo of Val: source is 2025x2501; keep her face and dancing arms in the crop. */
const Photo: React.FC<{src: string; w: number; h: number; scale: number; ox: number; oy: number}> = ({src, w, h, scale, ox, oy}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const z = interpolate(f, [0, d], [1, 1.06], clamp);
  const iw = w * scale, ih = iw * (2501 / 2025);
  return <Img src={staticFile(src)} style={{position: 'absolute', width: iw, height: ih, left: w / 2 - iw * ox, top: h / 2 - ih * oy, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%`}} />;
};

export const ValTitle: React.FC<{kicker: string; name_lines: string[]; subline?: string; photo: string}> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const v = useV();
  const {palette: C, fonts} = useDesign();
  const D = fontStack(fonts.display, 'sans-serif'), B = fontStack(fonts.body, 'sans-serif');
  const p = ramp(f, 4, 28, 0, 1, pop);
  const tilt = Math.sin(f / 16) * 1.1;
  const kick = ramp(f, 12, 30);
  const sub = ramp(f, 48, 68);
  const size = v === 'confetti' ? 250 : v === 'soul' ? 168 : 178;
  return (
    <AbsoluteFill style={{fontFamily: B, overflow: 'hidden'}}>
      <Field />
      {v === 'soul' ? <><Groove cx={1500} cy={540} r0={400} /><Record x={1090} y={130} s={820} /><Star x={830} y={70} s={130} d={26} /><Star x={800} y={900} s={100} d={32} /></> : null}
      {v === 'confetti' ? <Balloons x={1560} y={290} w={420} d={2} /> : null}
      {v === 'block' ? (
        <div style={{position: 'absolute', left: 1080, top: 90, width: 700, height: 900, transform: `scale(${p}) rotate(${tilt * 0.6}deg)`, filter: 'drop-shadow(0 18px 30px rgba(16,27,69,.35))'}}>
          <div style={{position: 'absolute', inset: 0, background: '#fff', clipPath: 'polygon(9% 0, 100% 7%, 93% 100%, 0 92%)'}} />
          <div style={{position: 'absolute', left: 16, top: 16, width: 668, height: 868, overflow: 'hidden', clipPath: 'polygon(9% 0, 100% 7%, 93% 100%, 0 92%)'}}><Photo src={photo} w={668} h={868} scale={1.5} ox={0.55} oy={0.28} /></div>
        </div>) : null}
      {v === 'soul' ? (
        <div style={{position: 'absolute', left: 1220, top: 260, width: 560, height: 560, borderRadius: '50%', overflow: 'hidden', border: `14px solid ${C.text}`, transform: `scale(${p}) rotate(${tilt}deg)`}}><Photo src={photo} w={532} h={532} scale={1.55} ox={0.56} oy={0.235} /></div>) : null}
      {v === 'confetti' ? (
        <div style={{position: 'absolute', left: 1010, top: 130, width: 640, height: 790, borderRadius: 40, overflow: 'hidden', border: '20px solid #fff', boxShadow: '0 26px 60px rgba(20,50,120,.28)', transform: `scale(${p}) rotate(${3 + tilt}deg)`}}><Photo src={photo} w={600} h={750} scale={1.72} ox={0.555} oy={0.312} /></div>) : null}
      <div style={{position: 'absolute', left: 120, top: 0, height: 1080, width: 960, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontWeight: 600, fontSize: 42, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.accent, opacity: kick, transform: `translateX(${(1 - kick) * -30}px)`}}>{kicker}</div>
        <div style={{fontFamily: D, fontSize: size, lineHeight: v === 'confetti' ? 0.92 : 1.04, color: C.text, marginTop: 26, whiteSpace: 'nowrap'}}>
          {name_lines.map((l, i) => <div key={i}><RiseLetters text={l} start={16 + i * 8} stagger={1.6} dur={22} style={{paddingTop: '0.06em', paddingRight: '0.12em', paddingLeft: '0.12em', marginLeft: '-0.12em', paddingBottom: '0.3em', marginBottom: '-0.3em'}} /></div>)}
        </div>
        {subline ? <div style={{fontSize: 46, fontWeight: 600, color: C.muted, marginTop: 44, opacity: sub, transform: `translateY(${(1 - sub) * 14}px)`}}>{subline}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

const onCard = (v: string, C: any) => (v === 'block' ? '#FFFFFF' : C.text);

export const ValCard: React.FC<{title?: string; kicker?: string; line1?: string; line2?: string}> = ({title, kicker, line1, line2}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const v = useV();
  const {palette: C, fonts} = useDesign();
  const z = interpolate(f, [0, d], [1, 1.03], clamp);
  const k = ramp(f, 12, 28);
  const small = line2 ?? kicker;
  return (
    <AbsoluteFill style={{fontFamily: fontStack(fonts.body, 'sans-serif'), overflow: 'hidden'}}>
      <Field card />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${z})`, textAlign: 'center'}}>
        <div style={{fontFamily: fontStack(fonts.display, 'sans-serif'), fontSize: v === 'confetti' ? 190 : 138, lineHeight: 1.1, color: onCard(v, C), maxWidth: 1300}}>
          {(line1 ?? title)!.split('|').map((l, i) => <div key={i}><RiseWords text={l} start={5 + i * 7} stagger={4} dur={18} /></div>)}
        </div>
        {small ? <div style={{fontSize: 38, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 34, color: v === 'block' ? '#E3D84A' : C.accent, opacity: k}}>{small}</div> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Tony and Anne's written message, beside their own photo. */
export const ValNote: React.FC<{lines: string[]; from: string; photo?: string; big?: boolean}> = ({lines, from, photo, big}) => {
  const f = useCurrentFrame();
  const v = useV();
  const {palette: C, fonts} = useDesign();
  const p = ramp(f, 2, 24, 0, 1, pop);
  const s = big ? ramp(f, 8, 26) : ramp(f, 40, 58);
  return (
    <AbsoluteFill style={{fontFamily: fontStack(fonts.body, 'sans-serif'), overflow: 'hidden'}}>
      <Field card note />
      {photo ? <div style={{position: 'absolute', left: big ? 120 : 170, top: 250, width: big ? 850 : 760, height: big ? 600 : 580, border: '16px solid #fff', boxShadow: '0 24px 60px rgba(0,0,0,.3)', overflow: 'hidden', transform: `scale(${p}) rotate(-2.5deg)`}}><Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: big ? 'none' : 'brightness(1.3) contrast(1.02)'}} /></div> : null}
      <div style={{position: 'absolute', left: big ? 1060 : 1010, width: 800, top: 0, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 54, lineHeight: 1.32, fontWeight: 500, color: onCard(v, C)}}>
          {lines.map((l, i) => <div key={i}><RiseWords text={l} start={8 + i * 9} stagger={1.5} dur={18} /></div>)}
        </div>
        <div style={{fontFamily: fontStack(fonts.display, 'sans-serif'), fontSize: big ? 190 : 88, lineHeight: big ? 1 : 1.2, marginTop: big ? 0 : 34, color: big ? C.text : C.accent, transform: `translateY(${(1 - s) * 24}px)`, opacity: s}}>{from}</div>
      </div>
    </AbsoluteFill>
  );
};
