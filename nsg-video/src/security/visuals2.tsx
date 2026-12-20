import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {fonts} from '../theme';
import {clamp, NAVY} from '../linkedin/Shell';
import {AMBER, CYAN, Illustrative} from './visuals';

const AR = fonts.ar;
const EN = fonts.en;
const Label: React.FC<{children: React.ReactNode; style?: React.CSSProperties; color?: string}> = ({children, style, color = '#fff'}) => (
  <div dir="rtl" style={{position: 'absolute', background: 'rgba(7,11,26,0.85)', border: `1px solid ${CYAN}66`, color, fontFamily: AR, fontWeight: 700, fontSize: 26, padding: '6px 14px', borderRadius: 10, whiteSpace: 'nowrap', ...style}}>
    {children}
  </div>
);
const Sat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-16} y={-11} width={32} height={22} rx={4} fill="#fff" />
    <rect x={-62} y={-6} width={40} height={12} fill="#7C83FF" />
    <rect x={22} y={-6} width={40} height={12} fill="#7C83FF" />
  </g>
);

// —— 08 cyber: the three segments ——
export const V_Segments: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nodes: [string, string, number, number][] = [
    ['الفضاء: القمر', 'Space segment', 480, 110],
    ['الأرض: المحطات', 'Ground segment', 200, 470],
    ['المستخدم: الأجهزة', 'User segment', 760, 470],
  ];
  const link = interpolate(frame, [30, 70], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => (
          <line key={i} x1={nodes[a][2]} y1={nodes[a][3]} x2={nodes[a][2] + (nodes[b][2] - nodes[a][2]) * link} y2={nodes[a][3] + (nodes[b][3] - nodes[a][3]) * link} stroke={CYAN} strokeWidth={3} strokeDasharray="10 8" />
        ))}
      </svg>
      {nodes.map(([a, e, x, y], i) => {
        const p = spring({frame: frame - 4 - i * 10, fps, config: {damping: 14}});
        return (
          <div key={i} style={{position: 'absolute', left: x - 130, top: y - 55, width: 260, textAlign: 'center', background: 'rgba(94,230,255,0.1)', border: `2px solid ${CYAN}`, borderRadius: 18, padding: '12px 0', transform: `scale(${p})`}}>
            <div dir="rtl" style={{fontFamily: AR, fontWeight: 800, fontSize: 30, color: '#fff'}}>{a}</div>
            <div style={{fontFamily: EN, fontSize: 15, color: CYAN, letterSpacing: '0.12em'}}>{e.toUpperCase()}</div>
          </div>
        );
      })}
      <Label style={{left: 360, top: 330, opacity: link}} color={AMBER}>
        وروابط بينها… كلها تحتاج حماية
      </Label>
    </AbsoluteFill>
  );
};

// —— 09 debris / space traffic ——
export const V_Debris: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [5, 120], [40, 600], clamp));
  return (
    <AbsoluteFill style={{background: '#04060F'}}>
      <svg width={960} height={620} viewBox="-480 -310 960 620">
        <circle r={120} fill="#1A2A6C" />
        <circle r={120} fill="none" stroke={CYAN} strokeOpacity={0.5} />
        {new Array(n).fill(0).map((_, i) => {
          const a = random(`da${i}`) * Math.PI * 2 + frame * (0.004 + random(`ds${i}`) * 0.01);
          const r = 135 + Math.pow(random(`dr${i}`), 2) * 160;
          const tilt = 0.35 + random(`dt${i}`) * 0.6;
          return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * tilt} r={1.6} fill={i % 9 === 0 ? CYAN : '#C9CCF5'} opacity={0.85} />;
        })}
      </svg>
      <Label style={{top: 16, right: 16}}>عشرات الآلاف من القطع المتتبَّعة حول الأرض</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_Avoid: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 160], [0, 1], clamp);
  const bump = interpolate(frame, [60, 90], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const sx = 80 + t * 800;
  const sy = 320 - bump * 70 * Math.sin(Math.min(1, Math.max(0, (sx - 380) / 300)) * Math.PI);
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        <line x1={0} y1={320} x2={960} y2={320} stroke="rgba(255,255,255,0.2)" strokeDasharray="6 8" />
        <line x1={880} y1={60} x2={120} y2={560} stroke={AMBER} strokeWidth={2} strokeDasharray="6 8" opacity={0.6} />
        <circle cx={880 - t * 760} cy={60 + t * 500} r={7} fill={AMBER} />
        <Sat x={sx} y={sy} s={0.8} />
        <circle cx={530} cy={320} r={60} fill="none" stroke={AMBER} strokeWidth={3} strokeDasharray="8 6" opacity={0.8} />
      </svg>
      <Label style={{top: 16, right: 16}}>إنذار اقتراب… فمناورة تفادٍ صغيرة</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— 10 space weather ——
export const V_Sun: React.FC = () => {
  const frame = useCurrentFrame();
  const cme = interpolate(frame, [20, 130], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#04060F'}}>
      <svg width={960} height={620}>
        <defs>
          <radialGradient id="sun">
            <stop offset="0%" stopColor="#FFF7C2" />
            <stop offset="60%" stopColor="#FFB84B" />
            <stop offset="100%" stopColor="#FF7A1A" />
          </radialGradient>
        </defs>
        <circle cx={130} cy={310} r={150} fill="url(#sun)" />
        <path d={`M240,310 Q${240 + 300 * cme},${310 - 160 * cme} ${240 + 520 * cme},310 Q${240 + 300 * cme},${310 + 160 * cme} 240,310 Z`} fill="rgba(255,184,75,0.25)" stroke={AMBER} strokeWidth={2} />
        <circle cx={820} cy={310} r={40} fill="#3D6BFF" />
        {[70, 100, 130].map((r, i) => (
          <ellipse key={i} cx={830} cy={310} rx={r * 1.3} ry={r} fill="none" stroke={CYAN} strokeWidth={2} opacity={0.6} />
        ))}
      </svg>
      <Label style={{top: 16, right: 16}} color={AMBER}>
        انبعاث كتلي من الشمس يتجه نحو الأرض
      </Label>
      <Label style={{bottom: 60, right: 30}} color={CYAN}>
        المجال المغناطيسي للأرض
      </Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_L1: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 60], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        <circle cx={90} cy={310} r={70} fill="#FFB84B" />
        <circle cx={860} cy={310} r={26} fill="#3D6BFF" />
        <line x1={160} y1={310} x2={834} y2={310} stroke="rgba(255,255,255,0.2)" strokeDasharray="6 8" />
        <g opacity={p}>
          <Sat x={720} y={310} s={0.7} />
        </g>
        <line x1={720} y1={360} x2={860} y2={360} stroke={CYAN} strokeWidth={3} opacity={p} />
      </svg>
      <Label style={{left: 610, top: 230, opacity: p}}>مرصد عند نقطة L1</Label>
      <Label style={{left: 640, top: 380, opacity: p}} color={CYAN}>
        ≈ 1.5 مليون كم
      </Label>
      <Label style={{top: 16, right: 16}}>إنذار مبكر قبل وصول العاصفة</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— 11 fires ——
export const V_Hotspots: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [15, 130], [0, 26], clamp));
  return (
    <AbsoluteFill>
      <Img src={staticFile('space/asir-dem-dark.png')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8}} />
      <svg width={960} height={620} style={{position: 'absolute', inset: 0}}>
        {new Array(n).fill(0).map((_, i) => {
          const x = 300 + random(`hx${i}`) * 560;
          const y = 60 + random(`hy${i}`) * 480;
          const pulse = 1 + 0.3 * Math.sin(frame / 5 + i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={14 * pulse} fill="rgba(255,90,40,0.25)" />
              <circle cx={x} cy={y} r={5} fill="#FF5A28" />
            </g>
          );
        })}
      </svg>
      <Label style={{top: 16, right: 16}} color="#FF9A6B">
        نقاط حرارية شاذة رصدها مستشعر حراري
      </Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— 12 crowds ——
export const V_Flow: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0B1226'}}>
      <Img src={staticFile('maps/riyadh-lines-z15.png')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6}} />
      <svg width={960} height={620} style={{position: 'absolute', inset: 0}}>
        {[
          'M60,560 C220,480 300,420 470,330',
          'M900,560 C760,470 640,420 490,340',
          'M480,40 C470,140 480,220 480,320',
        ].map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke={CYAN} strokeWidth={10} opacity={0.25} />
            <path d={d} fill="none" stroke={CYAN} strokeWidth={6} strokeDasharray="4 22" strokeDashoffset={-frame * 2} strokeLinecap="round" />
          </g>
        ))}
        <circle cx={480} cy={330} r={70 + 6 * Math.sin(frame / 8)} fill="rgba(255,194,75,0.2)" stroke={AMBER} strokeWidth={3} />
      </svg>
      <Label style={{top: 16, right: 16}}>مسارات الدخول والخروج ونقاط التجمع</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— 13 drones + satellites ——
export const V_Tiers: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tiers: [string, string, string][] = [
    ['القمر الصناعي', 'نظرة واسعة', 'Wide area'],
    ['الطائرة المسيّرة', 'تفاصيل دقيقة', 'Close detail'],
    ['الفريق الميداني', 'تحقق وتنفيذ', 'On the ground'],
  ];
  return (
    <AbsoluteFill style={{justifyContent: 'center', padding: 40, gap: 22}}>
      {tiers.map(([a, b, e], i) => {
        const p = spring({frame: frame - 6 - i * 14, fps, config: {damping: 14}});
        return (
          <div key={i} dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 22, transform: `translateX(${(1 - p) * 60}px)`, opacity: p}}>
            <div style={{width: `${100 - i * 22}%`, background: i === 0 ? CYAN : 'rgba(94,230,255,0.1)', border: `2px solid ${CYAN}`, borderRadius: 18, padding: '18px 24px'}}>
              <span style={{fontFamily: AR, fontWeight: 800, fontSize: 36, color: i === 0 ? NAVY : '#fff'}}>{a}</span>
              <span style={{fontFamily: AR, fontSize: 28, color: i === 0 ? NAVY : 'rgba(255,255,255,0.75)', marginRight: 16}}>{b}</span>
              <span style={{fontFamily: EN, fontSize: 15, color: i === 0 ? NAVY : CYAN, marginRight: 12, letterSpacing: '0.1em'}}>{e.toUpperCase()}</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// —— 14 emergency caller location ——
export const V_Call: React.FC = () => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [40, 120], [220, 14], {...clamp, easing: Easing.out(Easing.cubic)});
  const sms = interpolate(frame, [30, 60], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile('maps/riyadh-lines-z13.png')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55}} />
      <svg width={960} height={620} style={{position: 'absolute', inset: 0}}>
        <circle cx={420} cy={330} r={r} fill="rgba(94,230,255,0.12)" stroke={CYAN} strokeWidth={3} strokeDasharray="8 6" />
        <circle cx={420} cy={330} r={9} fill={AMBER} />
        <rect x={700} y={140} width={150} height={260} rx={22} fill="#111a33" stroke="#fff" strokeWidth={3} />
        <rect x={718} y={180} width={114} height={60} rx={8} fill={CYAN} opacity={sms} />
        <text x={775} y={218} textAnchor="middle" fill={NAVY} fontFamily="Montserrat" fontWeight={800} fontSize={18} opacity={sms}>
          LAT, LON
        </text>
      </svg>
      <Label style={{top: 16, right: 16}}>الجوال يرسل موقعه تلقائياً مع الاتصال</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// Burn-area outline (illustrative) on the dark terrain base.
export const V_BurnArea: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [15, 90], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile('space/asir-dem-dark.png')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8}} />
      <svg width={960} height={620} style={{position: 'absolute', inset: 0}}>
        <path d="M420,160 C520,120 640,170 690,250 C740,330 700,450 600,480 C500,510 400,470 370,380 C340,290 340,200 420,160 Z" fill="rgba(60,20,10,0.55)" stroke="#FF8A5B" strokeWidth={4} strokeDasharray="10 6" pathLength={1} strokeDashoffset={1 - p} />
      </svg>
      <Label style={{left: 470, top: 300, opacity: p}} color="#FF9A6B">
        المساحة المتأثرة
      </Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
