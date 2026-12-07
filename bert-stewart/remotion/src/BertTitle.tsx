import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {useDesign, fontStack} from './design';
import {FadeEdges, RiseLetters, ramp, clamp} from './common';

// Bert Stewart HLR: four title directions for the design spread (A park poster, B 70s groovy,
// C campfire night, D trail map). `variant` picks one; the chosen one becomes the reel's title.
export type BertTitleProps = {
  variant: 'park' | 'groovy' | 'campfire' | 'trail';
  kicker: string; name_lines: string[]; subline: string; photo: string;
};

const Pines: React.FC<{y: number; color: string; seed: number; h: number; count: number; opacity?: number}> = ({y, color, seed, h, count, opacity = 1}) => {
  const trees = [];
  for (let i = 0; i < count; i++) {
    const r = Math.abs(Math.sin(seed * 97 + i * 12.9898) * 43758.5453) % 1;
    const x = (i / count) * 1980 - 30 + r * 30;
    const th = h * (0.55 + r * 0.6);
    const w = th * 0.34;
    trees.push(
      <g key={i} transform={`translate(${x},${y})`}>
        <polygon points={`0,${-th} ${w * 0.5},${-th * 0.55} ${w * 0.28},${-th * 0.55} ${w * 0.62},${-th * 0.2} ${w * 0.32},${-th * 0.2} ${w * 0.7},0 ${-w * 0.7},0 ${-w * 0.32},${-th * 0.2} ${-w * 0.62},${-th * 0.2} ${-w * 0.28},${-th * 0.55} ${-w * 0.5},${-th * 0.55}`} fill={color} />
      </g>,
    );
  }
  return <g opacity={opacity}>{trees}<rect x={0} y={y - 2} width={1920} height={1080 - y + 2} fill={color} /></g>;
};

const Portrait: React.FC<{photo: string; x: number; y: number; size: number; ring: string; ringW: number; start?: number}> = ({photo, x, y, size, ring, ringW, start = 6}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const pin = ramp(f, start, start + 30);
  const push = interpolate(f, [0, d], [1.0, 1.06], {...clamp, easing: Easing.inOut(Easing.sin)});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', border: `${ringW}px solid ${ring}`, overflow: 'hidden',
      opacity: pin, transform: `scale(${0.9 + pin * 0.1})`, boxShadow: '0 24px 60px rgba(0,0,0,0.25)'}}>
      <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${push})`}} />
    </div>
  );
};

const Name: React.FC<{lines: string[]; start: number; style: React.CSSProperties}> = ({lines, start, style}) => (
  <div style={style}>
    {lines.map((l, i) => (
      <div key={i}><RiseLetters text={l} start={start + i * 10} stagger={1.6} dur={22} /></div>
    ))}
  </div>
);

const Ribbon: React.FC<{text: string; start: number; bg: string; color: string; font: string; size: number; width: number}> = ({text, start, bg, color, font, size, width}) => {
  const f = useCurrentFrame();
  const t = ramp(f, start, start + 22);
  return (
    <div style={{position: 'relative', width, height: size * 1.9, marginTop: 34}}>
      <div style={{position: 'absolute', inset: 0, background: bg, clipPath: 'polygon(0 8%, 100% 0, 97% 100%, 2% 92%)', transform: `scaleX(${t})`, transformOrigin: 'left center'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontSize: size, color, letterSpacing: '0.04em', opacity: ramp(f, start + 10, start + 26)}}>{text}</div>
    </div>
  );
};

const Park: React.FC<BertTitleProps> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const D = fontStack(fonts.display, 'sans-serif');
  const sunUp = ramp(f, 0, 60);
  const drift = interpolate(f, [0, 150], [0, -14], clamp);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F6E3BE 0%, #F8EBD3 55%, #F3DDB4 100%)'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(1540, ${330 + (1 - sunUp) * 120})`}>
          <circle r={230} fill="#F2B33D" />
          {[40, 95, 150].map((yy, i) => <rect key={i} x={-260 + i * 40} y={yy} width={520} height={14 + i * 4} fill="#F6E3BE" />)}
        </g>
        <g transform={`translate(${drift},0)`}>
          <polygon points="980,1080 1380,520 1560,700 1760,470 2000,760 2000,1080" fill="#E8743B" />
          <polygon points="1380,520 1440,610 1400,640 1470,700 1560,700" fill="#F2B33D" opacity={0.55} />
        </g>
        <polygon points="0,1080 0,820 260,700 520,800 820,640 1100,780 1380,690 1660,800 1920,700 1920,1080" fill="#3E7A75" />
        <polygon points="0,1080 0,900 300,830 640,910 980,820 1300,900 1640,840 1920,900 1920,1080" fill="#1F5C63" />
        <Pines y={1080} color="#1E3D33" seed={3} h={170} count={46} />
        <Pines y={1080} color="#152E27" seed={7} h={300} count={9} />
      </svg>
      <Portrait photo={photo} x={1190} y={150} size={520} ring="#1F5C63" ringW={14} />
      <div style={{position: 'absolute', left: 130, top: 120, width: 1000}}>
        <div style={{fontFamily: D, fontSize: 64, color: '#E8743B', letterSpacing: '0.03em', opacity: ramp(f, 10, 30)}}>{kicker.toUpperCase()}</div>
        <Name lines={name_lines.map((l) => l.toUpperCase())} start={20} style={{fontFamily: D, fontWeight: 600, fontSize: 210, lineHeight: 0.95, color: '#1F3D3A', marginTop: 10}} />
        <Ribbon text={subline.toUpperCase()} start={52} bg="#F2B33D" color="#1F3D3A" font={D} size={44} width={820} />
      </div>
    </AbsoluteFill>
  );
};

const Groovy: React.FC<BertTitleProps> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const D = fontStack(fonts.display, 'serif');
  const B = fontStack(fonts.body, 'sans-serif');
  const rise = ramp(f, 0, 40);
  return (
    <AbsoluteFill style={{background: '#F7EBCF'}}>
      <Img src={staticFile('kits/70s-groovy/01.png')} style={{position: 'absolute', width: 1920, height: 1080, transform: `translateY(${(1 - rise) * 40}px) scale(${1.0 + (1 - rise) * 0.03})`}} />
      <div style={{position: 'absolute', left: 1180, top: 170, width: 600, height: 520, opacity: ramp(f, 4, 30)}}>
        <Img src={staticFile('kits/70s-groovy/06.png')} style={{position: 'absolute', left: -50, top: -40, width: 700, height: 600, objectFit: 'fill'}} />
      </div>
      <Portrait photo={photo} x={1270} y={210} size={420} ring="#4A2C1F" ringW={10} />
      <div style={{position: 'absolute', left: 140, top: 150, width: 1040}}>
        <div style={{fontFamily: B, fontWeight: 600, fontSize: 40, color: '#C8562A', letterSpacing: '0.12em', opacity: ramp(f, 10, 30)}}>{kicker.toUpperCase()}</div>
        <Name lines={name_lines} start={18} style={{fontFamily: D, fontSize: 200, lineHeight: 1.0, color: '#4A2C1F', marginTop: 14}} />
        <div style={{fontFamily: B, fontWeight: 500, fontSize: 46, color: '#8F3B1B', marginTop: 30, opacity: ramp(f, 56, 80)}}>{subline}</div>
      </div>
    </AbsoluteFill>
  );
};

const Campfire: React.FC<BertTitleProps> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const D = fontStack(fonts.display, 'sans-serif');
  const B = fontStack(fonts.body, 'cursive');
  const stars = [];
  for (let i = 0; i < 90; i++) {
    const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, b = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
    const tw = 0.5 + 0.5 * Math.sin(f / 9 + i);
    stars.push(<circle key={i} cx={a * 1920} cy={b * 720} r={1 + (i % 3)} fill={i % 7 === 0 ? '#F2A541' : '#F5F1E6'} opacity={0.35 + tw * 0.5} />);
  }
  const glow = 0.85 + 0.15 * Math.sin(f / 4);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0B1428 0%, #14254A 60%, #1E3358 100%)'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {stars}
        <radialGradient id="fire" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#F2A541" stopOpacity={0.55 * glow} /><stop offset="100%" stopColor="#E2622E" stopOpacity={0} /></radialGradient>
        <ellipse cx={1500} cy={990} rx={520} ry={260} fill="url(#fire)" />
        <Pines y={1080} color="#0A1222" seed={11} h={260} count={30} />
      </svg>
      <Img src={staticFile('kits/campfire-night/06.png')} style={{position: 'absolute', left: 1300, top: 800, width: 420, transform: 'rotate(-4deg)', opacity: ramp(f, 20, 44), filter: 'brightness(0.85)'}} />
      <Img src={staticFile('kits/campfire-night/09.png')} style={{position: 'absolute', left: 1080, top: 120, width: 120, opacity: ramp(f, 30, 50)}} />
      <Portrait photo={photo} x={1240} y={170} size={480} ring="#F2A541" ringW={8} />
      <div style={{position: 'absolute', left: 140, top: 190, width: 1050}}>
        <div style={{fontFamily: B, fontSize: 76, color: '#F2A541', opacity: ramp(f, 10, 30), transform: 'rotate(-3deg)'}}>{kicker}</div>
        <Name lines={name_lines.map((l) => l.toUpperCase())} start={20} style={{fontFamily: D, fontWeight: 600, fontSize: 190, lineHeight: 0.98, color: '#F5F1E6', marginTop: 8, letterSpacing: '0.02em'}} />
        <div style={{fontFamily: B, fontSize: 60, color: '#F5F1E6', opacity: ramp(f, 56, 80), marginTop: 26}}>{subline}</div>
      </div>
    </AbsoluteFill>
  );
};

const Trail: React.FC<BertTitleProps> = ({kicker, name_lines, subline, photo}) => {
  const f = useCurrentFrame();
  const {fonts} = useDesign();
  const D = fontStack(fonts.display, 'sans-serif');
  const reveal = ramp(f, 0, 60);
  return (
    <AbsoluteFill style={{background: '#F7F5F0'}}>
      <Img src={staticFile('kits/trail-map/01.png')} style={{position: 'absolute', width: 1920, height: 1080, clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`}} />
      <Portrait photo={photo} x={1180} y={230} size={500} ring="#E4572E" ringW={12} />
      <div style={{position: 'absolute', left: 150, top: 230, width: 980}}>
        <div style={{fontFamily: D, fontWeight: 500, fontSize: 38, color: '#E4572E', letterSpacing: '0.14em', opacity: ramp(f, 10, 30)}}>{kicker.toUpperCase()}</div>
        <Name lines={name_lines} start={18} style={{fontFamily: D, fontWeight: 600, fontSize: 190, lineHeight: 1.0, color: '#22324A', marginTop: 14, letterSpacing: '-0.02em'}} />
        <div style={{height: 3, width: 140 * ramp(f, 50, 70), background: '#E4572E', marginTop: 30}} />
        <div style={{fontFamily: D, fontWeight: 400, fontSize: 46, color: '#5C6670', marginTop: 26, opacity: ramp(f, 56, 80)}}>{subline}</div>
      </div>
    </AbsoluteFill>
  );
};

// Direction A system: the poster scene behind every card.
const ParkScene: React.FC<{sunX?: number; sunY?: number; sunR?: number}> = ({sunX = 1540, sunY = 330, sunR = 230}) => {
  const f = useCurrentFrame();
  const sunUp = ramp(f, 0, 50);
  const drift = interpolate(f, [0, 150], [0, -14], clamp);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F6E3BE 0%, #F8EBD3 55%, #F3DDB4 100%)'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(${sunX}, ${sunY + (1 - sunUp) * 100})`}>
          <circle r={sunR} fill="#F2B33D" />
          {[0.17, 0.41, 0.65].map((k, i) => <rect key={i} x={-sunR - 30 + i * 40} y={sunR * k} width={sunR * 2.3} height={(14 + i * 4) * sunR / 230} fill="#F6E3BE" />)}
        </g>
        <g transform={`translate(${drift},0)`}>
          <polygon points="980,1080 1380,520 1560,700 1760,470 2000,760 2000,1080" fill="#E8743B" />
          <polygon points="1380,520 1440,610 1400,640 1470,700 1560,700" fill="#F2B33D" opacity={0.55} />
        </g>
        <polygon points="0,1080 0,820 260,700 520,800 820,640 1100,780 1380,690 1660,800 1920,700 1920,1080" fill="#3E7A75" />
        <polygon points="0,1080 0,900 300,830 640,910 980,820 1300,900 1640,840 1920,900 1920,1080" fill="#1F5C63" />
        <Pines y={1080} color="#1E3D33" seed={3} h={170} count={46} />
        <Pines y={1080} color="#152E27" seed={7} h={300} count={9} />
      </svg>
    </AbsoluteFill>
  );
};

const OSW = '"Oswald", sans-serif';

export type ParkCardProps = {kind: string; numeral?: string; kicker?: string; title?: string; text?: string; line1?: string; line2?: string; photos?: string[]};

const PhotoStack: React.FC<{photos: string[]}> = ({photos}) => {
  const f = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const per = d / photos.length;
  return (
    <div style={{position: 'absolute', left: 1130, top: 140, width: 640, height: 640}}>
      {photos.map((p, i) => {
        const t = ramp(f, i * per - 4, i * per + 12);
        const rot = [-5, 4, -3, 6][i % 4];
        return (
          <div key={i} style={{position: 'absolute', inset: 0, background: '#FBF4E4', padding: 18, paddingBottom: 70, boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            opacity: t, transform: `rotate(${rot}deg) translateY(${(1 - t) * 40}px) scale(${0.94 + t * 0.06})`}}>
            <Img src={staticFile(p)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
    </div>
  );
};

export const ParkCard: React.FC<ParkCardProps> = ({kind, numeral, kicker, title, text, line1, line2, photos}) => {
  const f = useCurrentFrame();
  const hasPhotos = Boolean(photos && photos.length);
  let body: React.ReactNode;
  if (kind === 'end') {
    body = (
      <div style={{position: 'absolute', left: 130, top: 150, width: 1100}}>
        <Name lines={(line1 || '').toUpperCase().split('|')} start={6} style={{fontFamily: OSW, fontWeight: 600, fontSize: 150, lineHeight: 1.02, color: '#1F3D3A', whiteSpace: 'nowrap'}} />
        <Ribbon text={(line2 || '').toUpperCase()} start={30} bg="#F2B33D" color="#1F3D3A" font={OSW} size={48} width={860} />
      </div>
    );
  } else if (kind === 'message') {
    body = (
      <div style={{position: 'absolute', left: 130, top: 220, width: 1200}}>
        <div style={{fontFamily: OSW, fontSize: 64, color: '#E8743B', letterSpacing: '0.04em', opacity: ramp(f, 4, 18)}}>{(kicker || '').toUpperCase()}</div>
        <Name lines={(text || '').toUpperCase().split('|')} start={10} style={{fontFamily: OSW, fontWeight: 600, fontSize: 180, lineHeight: 1.0, color: '#1F3D3A', marginTop: 6, whiteSpace: 'nowrap'}} />
      </div>
    );
  } else {
    body = (
      <div style={{position: 'absolute', left: 130, top: 170, width: hasPhotos ? 960 : 1200}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 36}}>
          <div style={{fontFamily: OSW, fontWeight: 600, fontSize: numeral ? 210 : 170, lineHeight: 1, color: '#1F3D3A', opacity: ramp(f, 2, 16)}}>{numeral ? 'PART' : (kicker || '').toUpperCase()}</div>
          <div style={{fontFamily: OSW, fontWeight: 600, fontSize: 210, lineHeight: 1, color: '#E8743B', opacity: ramp(f, 8, 22), transform: `translateY(${(1 - ramp(f, 8, 22)) * 30}px)`}}>{numeral}</div>
        </div>
        <Ribbon text={(title || '').toUpperCase()} start={16} bg="#F2B33D" color="#1F3D3A" font={OSW} size={hasPhotos ? 44 : 52} width={hasPhotos ? 900 : 1100} />
      </div>
    );
  }
  return (
    <FadeEdges fade={11}>
      <ParkScene sunX={hasPhotos ? 1640 : kind === 'end' ? 1660 : 1500} sunY={hasPhotos ? 230 : 330} sunR={hasPhotos ? 170 : 230} />
      {hasPhotos ? <PhotoStack photos={photos!} /> : null}
      {body}
    </FadeEdges>
  );
};

export const BertTitle: React.FC<BertTitleProps> = (p) => (
  <FadeEdges fade={11}>
    {p.variant === 'groovy' ? <Groovy {...p} /> : p.variant === 'campfire' ? <Campfire {...p} /> : p.variant === 'trail' ? <Trail {...p} /> : <Park {...p} />}
  </FadeEdges>
);
