import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {peninsulaPath, project} from '../clips/geo';
import {fonts} from '../theme';
import {clamp, NAVY} from '../linkedin/Shell';

const AR = fonts.ar;
const EN = fonts.en;
export const CYAN = '#5EE6FF';
export const AMBER = '#FFC24B';

// Control-room backdrop: deep navy, fine cyan grid, slow scan line, corner brackets.
export const HudBg: React.FC = () => {
  const frame = useCurrentFrame();
  const {height} = useVideoConfig();
  const scan = (frame * 3) % (height + 200) - 100;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #0F1A3A 0%, #070B1A 70%)'}}>
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(94,230,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(94,230,255,0.06) 1px, transparent 1px)', backgroundSize: '54px 54px'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: scan, height: 2, background: 'linear-gradient(90deg, transparent, rgba(94,230,255,0.35), transparent)'}} />
      {[
        {top: 24, left: 24, b: 'borderTop borderLeft'},
        {top: 24, right: 24, b: 'borderTop borderRight'},
        {bottom: 24, left: 24, b: 'borderBottom borderLeft'},
        {bottom: 24, right: 24, b: 'borderBottom borderRight'},
      ].map((c, i) => {
        const st: React.CSSProperties = {position: 'absolute', width: 46, height: 46, ...c};
        for (const k of c.b.split(' ')) (st as Record<string, string>)[k] = `3px solid ${CYAN}`;
        delete (st as Record<string, unknown>).b;
        return <div key={i} style={st} />;
      })}
      <div style={{position: 'absolute', bottom: 64, left: 70, fontFamily: EN, fontSize: 14, letterSpacing: '0.35em', color: 'rgba(94,230,255,0.55)'}}>SPACE · SECURITY · RESILIENCE</div>
    </AbsoluteFill>
  );
};

const Label: React.FC<{children: React.ReactNode; style?: React.CSSProperties; color?: string}> = ({children, style, color = '#fff'}) => (
  <div dir="rtl" style={{position: 'absolute', background: 'rgba(7,11,26,0.85)', border: `1px solid ${CYAN}66`, color, fontFamily: AR, fontWeight: 700, fontSize: 26, padding: '6px 14px', borderRadius: 10, whiteSpace: 'nowrap', ...style}}>
    {children}
  </div>
);
export const Illustrative: React.FC = () => <Label style={{bottom: 14, left: 14, fontSize: 18, color: 'rgba(255,255,255,0.7)'}}>رسم توضيحي</Label>;

export const Photo: React.FC<{src: string; zoom?: [number, number]; pos?: string; dim?: number}> = ({src, zoom = [1.12, 1.0], pos = '50% 50%', dim = 0}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${interpolate(frame, [0, 165], zoom, clamp)})`}} />
      {dim ? <AbsoluteFill style={{background: `rgba(7,11,26,${dim})`}} /> : null}
    </AbsoluteFill>
  );
};
export const Scan: React.FC<{src: string; pos?: string}> = ({src, pos}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame % 120, [0, 120], [-10, 110]);
  return (
    <AbsoluteFill>
      <Photo src={src} pos={pos} dim={0.15} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 3, background: CYAN, boxShadow: `0 0 24px ${CYAN}`}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${x - 12}%`, width: '12%', background: `linear-gradient(90deg, transparent, ${CYAN}33)`}} />
    </AbsoluteFill>
  );
};

export const Chips: React.FC<{items: [string, string][]}> = ({items}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{padding: 40, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 22, direction: 'rtl', alignContent: 'center'}}>
      {items.map(([ar, en], i) => {
        const p = spring({frame: frame - 8 - i * 7, fps, config: {damping: 14}});
        return (
          <div key={i} style={{background: 'rgba(94,230,255,0.08)', border: `2px solid ${CYAN}`, borderRadius: 20, padding: '20px 24px', transform: `scale(${p})`, opacity: Math.min(1, p)}}>
            <div style={{fontFamily: AR, fontWeight: 800, fontSize: 38, color: '#fff'}}>{ar}</div>
            <div style={{fontFamily: EN, fontWeight: 600, fontSize: 17, letterSpacing: '0.12em', color: CYAN, textTransform: 'uppercase', direction: 'ltr', textAlign: 'right'}}>{en}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Sat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-16} y={-11} width={32} height={22} rx={4} fill="#fff" />
    <rect x={-62} y={-6} width={40} height={12} fill="#7C83FF" />
    <rect x={22} y={-6} width={40} height={12} fill="#7C83FF" />
  </g>
);
const Ship: React.FC<{x: number; y: number; ok: boolean; s?: number}> = ({x, y, ok, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-22,0 L22,0 L14,12 L-14,12 Z" fill={ok ? '#fff' : AMBER} />
    <rect x={-6} y={-12} width={14} height={12} fill={ok ? '#fff' : AMBER} />
  </g>
);

// —— EP01 remote areas ——
export const V_Coverage: React.FC = () => {
  const frame = useCurrentFrame();
  const W = 960;
  const H = 620;
  const passes = Math.floor(interpolate(frame, [10, 150], [0, 9], clamp));
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <clipPath id="pen">
            <path d={peninsulaPath(W, H)} />
          </clipPath>
        </defs>
        <path d={peninsulaPath(W, H)} fill="rgba(94,230,255,0.06)" stroke={CYAN} strokeWidth={2} />
        <g clipPath="url(#pen)">
          {new Array(passes).fill(0).map((_, i) => {
            const x = 80 + ((i * 5) % 9) * 95;
            return <rect key={i} x={x} y={-50} width={80} height={H + 100} fill={CYAN} opacity={0.18} transform={`rotate(12 ${x} ${H / 2})`} />;
          })}
        </g>
      </svg>
      <Label style={{top: 16, right: 16}}>آلاف الكيلومترات… بلا طرق أحياناً</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_Change: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [40, 100], [0, 1], clamp);
  const box = interpolate(frame, [100, 115], [0, 1], clamp);
  const tile = (after: boolean) => (
    <div style={{flex: 1, position: 'relative', borderRadius: 16, overflow: 'hidden', border: `2px solid ${after ? CYAN : 'rgba(255,255,255,0.3)'}`}}>
      <Img src={staticFile('space/empty-quarter-sharurah.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 70%', transform: 'scale(1.8)'}} />
      {after ? (
        <svg width="100%" height="100%" viewBox="0 0 450 560" style={{position: 'absolute', inset: 0}}>
          <path d="M20,520 C120,430 160,360 240,300 S380,160 430,60" fill="none" stroke={AMBER} strokeWidth={5} strokeDasharray="10 8" pathLength={1} strokeDashoffset={1 - draw} />
          <rect x={200} y={250} width={110} height={100} fill="none" stroke={AMBER} strokeWidth={4} opacity={box} />
        </svg>
      ) : null}
      <Label style={{top: 10, right: 10, fontSize: 22}}>{after ? 'الآن' : 'قبل'}</Label>
    </div>
  );
  return (
    <AbsoluteFill dir="rtl" style={{flexDirection: 'row', gap: 16, padding: 20}}>
      {tile(false)}
      {tile(true)}
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— EP02 maritime ——
const SHIPS: [number, number, boolean][] = [
  [160, 140, true],
  [330, 300, true],
  [520, 180, true],
  [700, 380, true],
  [820, 220, true],
  [450, 470, false],
];
export const V_AIS: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A2A4A, #061A30)'}}>
      <svg width={960} height={620}>
        {SHIPS.filter((s) => s[2]).map(([x, y], i) => {
          const p = ((frame / 40 + i / 5) % 1);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={14 + p * 50} fill="none" stroke={CYAN} strokeWidth={2} opacity={1 - p} />
              <Ship x={x} y={y} ok />
            </g>
          );
        })}
      </svg>
      {SHIPS.filter((s) => s[2]).map(([x, y], i) => (
        <div key={i} style={{position: 'absolute', left: x + 26, top: y - 40, fontFamily: EN, fontSize: 15, color: CYAN, background: 'rgba(7,11,26,0.8)', padding: '2px 6px', borderRadius: 4, opacity: interpolate(frame, [20 + i * 8, 30 + i * 8], [0, 1], clamp)}}>
          ID · {['TANKER', 'CARGO', 'FERRY', 'CARGO', 'TUG'][i]}
        </div>
      ))}
      <Label style={{top: 16, right: 16}}>كل سفينة تبث هويتها وموقعها وسرعتها</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_SatAIS: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #070B1A 0%, #0A2A4A 55%, #061A30 100%)'}}>
      <svg width={960} height={620}>
        <Sat x={480 + Math.sin(frame / 40) * 60} y={90} />
        {SHIPS.filter((s) => s[2]).map(([x, y], i) => {
          const p = interpolate(frame, [10 + i * 10, 40 + i * 10], [0, 1], clamp);
          const sx = 480 + Math.sin(frame / 40) * 60;
          return (
            <g key={i}>
              <line x1={x} y1={y + 200} x2={x + (sx - x) * p} y2={y + 200 + (90 - y - 200) * p} stroke={CYAN} strokeWidth={2} strokeDasharray="6 6" />
              <Ship x={x} y={y + 200} ok s={0.8} />
            </g>
          );
        })}
      </svg>
      <Label style={{top: 16, right: 16}}>أقمار تلتقط إشارات السفن… حتى في عرض البحر</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_Dark: React.FC = () => {
  const frame = useCurrentFrame();
  const flag = interpolate(frame, [70, 85], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#0B0F1C'}}>
      <svg width={960} height={620}>
        {new Array(220).fill(0).map((_, i) => (
          <circle key={i} cx={random(`sx${i}`) * 960} cy={random(`sy${i}`) * 620} r={1.5} fill="#2A3352" />
        ))}
        {SHIPS.map(([x, y, ok], i) => {
          const p = interpolate(frame, [i * 8, i * 8 + 12], [0, 1], clamp);
          return <circle key={i} cx={x} cy={y} r={9 * p} fill={ok ? '#fff' : AMBER} />;
        })}
        <rect x={450 - 40} y={470 - 40} width={80} height={80} fill="none" stroke={AMBER} strokeWidth={4} opacity={flag} />
      </svg>
      <Label style={{left: 540, top: 450, opacity: flag}} color={AMBER}>
        صدى رادار بلا إشارة هوية
      </Label>
      <Label style={{top: 16, right: 16}}>صورة رادارية: كل نقطة بيضاء سفينة</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— EP03 emergencies ——
export const V_Streams: React.FC = () => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [15, 120], [0, 150], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile('space/asir-dem-dark.png')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
      <Img src={staticFile('space/asir-streams.png')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', WebkitMaskImage: `radial-gradient(circle at 55% 45%, #000 ${r * 0.75}%, transparent ${r}%)`, filter: `drop-shadow(0 0 4px ${CYAN})`}} />
      <Label style={{top: 16, right: 16}}>مجاري الأودية مستنتجة من بيانات الارتفاع</Label>
      <Label style={{bottom: 14, right: 14, fontSize: 18, color: 'rgba(255,255,255,0.7)'}}>عسير · AWS Terrain Tiles</Label>
    </AbsoluteFill>
  );
};
export const V_Charter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nodes: [string, string][] = [
    ['وقوع الكارثة', 'Event'],
    ['طلب التفعيل', 'Activation'],
    ['تصوير عاجل', 'Tasking'],
    ['خرائط للفرق', 'Maps to responders'],
  ];
  return (
    <AbsoluteFill dir="rtl" style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 18}}>
      {nodes.map(([a, e], i) => {
        const p = spring({frame: frame - 6 - i * 16, fps, config: {damping: 14}});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <div style={{width: 196, height: 196, borderRadius: 22, border: `2px solid ${CYAN}`, background: i === 3 ? CYAN : 'rgba(94,230,255,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, padding: 10}}>
              <div style={{fontFamily: EN, fontWeight: 800, fontSize: 28, color: i === 3 ? NAVY : CYAN}}>0{i + 1}</div>
              <div style={{fontFamily: AR, fontWeight: 800, fontSize: 30, color: i === 3 ? NAVY : '#fff', textAlign: 'center'}}>{a}</div>
              <div style={{fontFamily: EN, fontSize: 14, color: i === 3 ? NAVY : 'rgba(255,255,255,0.6)'}}>{e}</div>
            </div>
            {i < 3 ? <div style={{fontFamily: EN, fontWeight: 800, fontSize: 36, color: CYAN, opacity: p}}>←</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
export const V_Roads: React.FC = () => {
  const frame = useCurrentFrame();
  const cuts: [number, number, number, number][] = [
    [300, 180, 380, 240],
    [560, 330, 640, 300],
    [700, 460, 760, 520],
  ];
  return (
    <AbsoluteFill style={{background: '#0B1226'}}>
      <Img src={staticFile('maps/riyadh-lines-z13.png')} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7}} />
      <svg width={960} height={620} style={{position: 'absolute', inset: 0}}>
        {cuts.map(([x1, y1, x2, y2], i) => {
          const p = interpolate(frame, [20 + i * 18, 32 + i * 18], [0, 1], clamp);
          return (
            <g key={i} opacity={p}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FF5C5C" strokeWidth={10} strokeLinecap="round" />
              <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={22} fill="none" stroke="#FF5C5C" strokeWidth={4} />
            </g>
          );
        })}
        <path d="M120,560 C260,520 300,420 460,400 S700,300 880,120" fill="none" stroke={CYAN} strokeWidth={6} strokeDasharray="14 10" pathLength={1} strokeDashoffset={1 - interpolate(frame, [80, 140], [0, 1], clamp)} />
      </svg>
      <Label style={{top: 16, right: 16}} color="#FF9A9A">طرق متأثرة</Label>
      <Label style={{top: 66, right: 16}} color={CYAN}>
        مسار بديل مقترح
      </Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— EP04 search & rescue ——
export const V_Beacons: React.FC = () => (
  <Chips
    items={[
      ['ELT · في الطائرات', 'Emergency locator transmitter'],
      ['EPIRB · في السفن', 'Maritime distress beacon'],
      ['PLB · للأفراد', 'Personal locator beacon'],
      ['تردد 406 ميغاهرتز', '406 MHz distress band'],
    ]}
  />
);
export const V_Relay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (k: number) => interpolate(frame, [10 + k * 30, 40 + k * 30], [0, 1], clamp);
  const P = {beacon: [140, 520], sat: [480, 100], gs: [820, 470], rcc: [820, 300]};
  const seg = (a: number[], b: number[], k: number, c = CYAN) => <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * t(k)} y2={a[1] + (b[1] - a[1]) * t(k)} stroke={c} strokeWidth={4} strokeDasharray="10 8" />;
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        {seg(P.beacon, P.sat, 0, AMBER)}
        {seg(P.sat, P.gs, 1)}
        {seg(P.gs, P.rcc, 2)}
        <circle cx={P.beacon[0]} cy={P.beacon[1]} r={16} fill={AMBER} />
        {[0, 1, 2].map((k) => {
          const p = ((frame / 30 + k / 3) % 1);
          return <circle key={k} cx={P.beacon[0]} cy={P.beacon[1]} r={16 + p * 60} fill="none" stroke={AMBER} strokeWidth={2} opacity={1 - p} />;
        })}
        <Sat x={P.sat[0]} y={P.sat[1]} />
        <rect x={P.gs[0] - 26} y={P.gs[1] - 10} width={52} height={40} rx={6} fill="#fff" />
        <rect x={P.rcc[0] - 40} y={P.rcc[1] - 30} width={80} height={56} rx={8} fill={CYAN} />
      </svg>
      <Label style={{left: 60, top: 560}} color={AMBER}>
        جهاز استغاثة
      </Label>
      <Label style={{left: 410, top: 150}}>قمر صناعي</Label>
      <Label style={{right: 40, top: 520}}>محطة أرضية</Label>
      <Label style={{right: 40, top: 220}} color={CYAN}>
        مركز تنسيق الإنقاذ
      </Label>
    </AbsoluteFill>
  );
};
export const V_Locate: React.FC = () => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [10, 110], [240, 18], {...clamp, easing: Easing.out(Easing.cubic)});
  const [x, y] = project(45.2, 20.6, 960, 620);
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        <path d={peninsulaPath(960, 620)} fill="rgba(94,230,255,0.06)" stroke={CYAN} strokeWidth={2} />
        <circle cx={x} cy={y} r={r} fill="rgba(255,194,75,0.12)" stroke={AMBER} strokeWidth={3} strokeDasharray="8 6" />
        <circle cx={x} cy={y} r={8} fill={AMBER} />
      </svg>
      <Label style={{top: 16, right: 16}}>من منطقة واسعة… إلى نقطة محددة</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};

// —— EP05 resilient comms ——
export const V_Towers: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [30, 60], [0, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <svg width={760} height={420}>
        {[120, 380, 640].map((cx, i) => (
          <g key={i}>
            <path d={`M${cx},380 L${cx - 40},380 L${cx},120 L${cx + 40},380 Z`} fill="none" stroke="#fff" strokeWidth={5} />
            <circle cx={cx} cy={110} r={10} fill="#fff" />
            <g opacity={x}>
              <line x1={cx - 60} y1={140} x2={cx + 60} y2={300} stroke="#FF5C5C" strokeWidth={10} strokeLinecap="round" />
              <line x1={cx + 60} y1={140} x2={cx - 60} y2={300} stroke="#FF5C5C" strokeWidth={10} strokeLinecap="round" />
            </g>
          </g>
        ))}
      </svg>
      <Label style={{bottom: 20, right: 20}}>سيل أو عاصفة أو انقطاع كهرباء</Label>
    </AbsoluteFill>
  );
};
export const V_GeoBeam: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 60], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        <path d={`M480,90 L${480 - 420 * p},560 L${480 + 420 * p},560 Z`} fill="rgba(94,230,255,0.12)" stroke={CYAN} strokeWidth={2} />
        <ellipse cx={480} cy={560} rx={430} ry={40} fill="none" stroke={CYAN} strokeWidth={3} opacity={p} />
        <Sat x={480} y={80} s={1.3} />
        {[[260, 540], [420, 575], [600, 545], [720, 570]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={10} fill="#fff" opacity={interpolate(frame, [60 + i * 8, 70 + i * 8], [0, 1], clamp)} />
        ))}
      </svg>
      <Label style={{top: 16, right: 16}}>قمر واحد في المدار الثابت يغطي مساحة شاسعة</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_Shield: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 6, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 30, flexDirection: 'row'}}>
      <svg width={260} height={300} viewBox="0 0 100 120" style={{transform: `scale(${p})`}}>
        <path d="M50,4 L92,20 V56 C92,84 72,104 50,116 C28,104 8,84 8,56 V20 Z" fill="rgba(94,230,255,0.15)" stroke={CYAN} strokeWidth={4} />
        <rect x={34} y={52} width={32} height={26} rx={4} fill={CYAN} />
        <path d="M40,52 V44 A10,10 0 0,1 60,44 V52" fill="none" stroke={CYAN} strokeWidth={5} />
      </svg>
      <div dir="rtl" style={{fontFamily: AR, fontWeight: 700, fontSize: 36, color: '#fff', lineHeight: 1.8}}>
        <div>• تشفير الروابط</div>
        <div>• صلاحيات وصول دقيقة</div>
        <div>• مسارات احتياطية</div>
      </div>
    </AbsoluteFill>
  );
};

// —— EP06 PNT ——
export const V_TimeDeps: React.FC = () => (
  <Chips
    items={[
      ['شبكات الاتصالات', 'Telecom networks'],
      ['شبكات الكهرباء', 'Power grids'],
      ['الأنظمة المالية', 'Financial systems'],
      ['الطوارئ والنقل', 'Emergency & transport'],
    ]}
  />
);
export const V_Jam: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = interpolate(frame, [40, 80], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <svg width={960} height={620}>
        <Sat x={200} y={80} s={0.9} />
        <Sat x={760} y={90} s={0.9} />
        <line x1={200} y1={100} x2={480} y2={470} stroke={CYAN} strokeWidth={2} strokeDasharray="6 8" opacity={1 - noise * 0.6} />
        <line x1={760} y1={110} x2={480} y2={470} stroke={CYAN} strokeWidth={2} strokeDasharray="6 8" opacity={1 - noise * 0.6} />
        <circle cx={480} cy={480} r={16} fill="#fff" />
        {new Array(40).fill(0).map((_, i) => {
          const a = random(`j${i}`) * Math.PI * 2;
          const rr = 40 + ((frame * 3 + i * 17) % 160);
          return <circle key={i} cx={480 + Math.cos(a) * rr} cy={480 + Math.sin(a) * rr * 0.6} r={3} fill={AMBER} opacity={noise * (1 - rr / 200)} />;
        })}
      </svg>
      <Label style={{top: 16, right: 16}}>إشارة ضعيفة تقطع أكثر من 20 ألف كم</Label>
      <Label style={{bottom: 70, right: 16, opacity: noise}} color={AMBER}>
        التشويش والانتحال: تهديدان معروفان
      </Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_Resilience: React.FC = () => (
  <Chips
    items={[
      ['أكثر من نظام ملاحة', 'Multi-constellation'],
      ['أكثر من تردد', 'Multi-frequency'],
      ['ساعات احتياطية دقيقة', 'Holdover clocks'],
      ['رصد الشذوذ في الإشارة', 'Interference monitoring'],
    ]}
  />
);

// —— EP07 critical infrastructure ——
export const V_Fringes: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 90], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Photo src="space/al-jowf-pivots.jpg" dim={0.55} zoom={[1, 1]} />
      <svg width={960} height={620} style={{position: 'absolute', inset: 0, opacity: p}}>
        {new Array(9).fill(0).map((_, i) => (
          <ellipse key={i} cx={520} cy={320} rx={40 + i * 34} ry={26 + i * 22} fill="none" stroke={`hsl(${(i * 40 + frame * 2) % 360} 90% 60%)`} strokeWidth={9} opacity={0.75} />
        ))}
      </svg>
      <Label style={{top: 16, right: 16}}>كل حلقة لون = حركة أرض بضعة سنتيمترات</Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
export const V_Outage: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [50, 90], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile('space/riyadh-night.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, right: 0, background: `rgba(5,6,14,${0.8 * out})`}} />
      <Label style={{top: 16, right: 16}} color={AMBER}>
        انطفاء جزء من المدينة يظهر من المدار
      </Label>
      <Illustrative />
    </AbsoluteFill>
  );
};
