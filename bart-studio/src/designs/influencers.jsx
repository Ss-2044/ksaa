import React from 'react'
import { fonts, ls, grad, gradText, Lines, Img, Wordmark, Logo, QR, Barcode, Detail, Spacer, Sparkle } from './kit.jsx'

const abs = { position: 'absolute' }

/* ───────────────────────── 1. VIP INVITATION ───────────────────────── */
export function VIP({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, width: s(118), height: s(118), borderRadius: '50%', background: grad(c, 200), top: s(-40), insetInlineEnd: s(-46), opacity: 0.95 }} />
      <div style={{ ...abs, width: s(118), height: s(118), borderRadius: '50%', top: s(-40), insetInlineEnd: s(-46), background: 'radial-gradient(circle at 30% 70%, rgba(255,255,255,.35), transparent 45%)' }} />
      <div style={{ ...abs, width: s(150), height: s(150), borderRadius: '50%', border: `${s(0.22)}px solid rgba(255,255,255,.16)`, top: s(-56), insetInlineEnd: s(-62) }} />
      <div style={{ ...abs, width: s(184), height: s(184), borderRadius: '50%', border: `${s(0.22)}px solid rgba(255,255,255,.08)`, top: s(-73), insetInlineEnd: s(-79) }} />
      <div style={{ ...abs, inset: s(3.6), border: `${s(0.2)}px solid rgba(255,255,255,.2)`, borderRadius: s(1.5) }} />

      <div style={{ ...abs, inset: 0, padding: `${s(9)}px ${s(9)}px ${s(8.5)}px`, display: 'flex', flexDirection: 'column', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: s(3) }}>
          <Wordmark A={A} tone="white" h={s(4.6)} />
          <span style={{ width: s(0.2), height: s(4), background: 'rgba(255,255,255,.5)' }} />
          <span style={{ fontFamily: f.body, fontSize: s(2.3), letterSpacing: ls(lang, s(0.7)), opacity: 0.85, fontWeight: 500 }}>{t.kicker}</span>
        </div>
        <Spacer grow={1.2} />
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 27 : 18.5), lineHeight: lang === 'ar' ? 1.05 : 0.9, letterSpacing: ls(lang, -s(0.5)) }}>
          <Lines text={t.headline} last={gradText({ ...c, primary: '#fff', secondary: c.light, accent: c.secondary }, 90)} />
        </h1>
        <p style={{ fontFamily: f.body, fontSize: s(3.4), marginTop: s(4), maxWidth: s(68), opacity: 0.8, lineHeight: 1.45 }}>{t.sub}</p>

        <div style={{ marginTop: s(6), display: 'flex', alignItems: 'baseline', gap: s(3), borderBottom: `${s(0.2)}px solid rgba(255,255,255,.35)`, paddingBottom: s(1.2) }}>
          <span style={{ fontFamily: f.body, fontSize: s(2.2), letterSpacing: ls(lang, s(0.5)), opacity: 0.6 }}>{L.for}</span>
          <span style={{ fontFamily: f.serif, fontStyle: lang === 'ar' ? 'normal' : 'italic', fontSize: s(lang === 'ar' ? 7.5 : 9), color: c.light, lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.name}</span>
        </div>

        <Spacer grow={0.8} min={s(4)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.3fr', gap: s(3) }}>
          <Detail label={L.date} value={t.date} u={u} lang={lang} f={f} color="#fff" labelColor="rgba(255,255,255,.55)" />
          <Detail label={L.time} value={t.time} u={u} lang={lang} f={f} color="#fff" labelColor="rgba(255,255,255,.55)" />
          <Detail label={L.location} value={t.location} u={u} lang={lang} f={f} color="#fff" labelColor="rgba(255,255,255,.55)" />
        </div>
        <div style={{ marginTop: s(5), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: s(4) }}>
          <div>
            <div style={{ display: 'inline-block', border: `${s(0.2)}px solid ${c.light}`, color: c.light, borderRadius: 999, padding: `${s(1.2)}px ${s(3)}px`, fontFamily: f.body, fontSize: s(2.7), fontWeight: 700 }}>{t.offer}</div>
            <div style={{ fontFamily: f.body, fontSize: s(2.1), opacity: 0.55, marginTop: s(2), letterSpacing: ls(lang, s(0.4)) }}>{t.footer}</div>
          </div>
          <QR src={qr} size={s(14)} />
        </div>
      </div>
    </>
  )
}
VIP.bg = (c) => `radial-gradient(120% 80% at 50% 110%, #3a0a1a 0%, #170409 60%), #170409`

/* ───────────────────────── 2. BART PR BOX ───────────────────────── */
function PRBoxArt({ c, A, t, lang }) {
  const f = fonts(lang)
  // isometric cube (open), floating lid, invitation card rising out of it
  const T = [300, 300], R = [473, 400], B = [300, 500], Lf = [127, 400]
  const H = 175, LY = -330, LH = 36
  const P = (pts) => pts.map((p) => p.join(',')).join(' ')
  const dn = (p, k = H) => [p[0], p[1] + k]
  const up = (p) => [p[0], p[1] + LY]
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const add = (a, v, k = 1) => [a[0] + v[0] * k, a[1] + v[1] * k]
  const e1 = [13, 7.5], e2 = [13, -7.5] // half ribbon widths along the two iso axes
  const ribbon = (a, b, e) => P([add(a, e, -1), add(a, e), add(b, e), add(b, e, -1)])
  const lT = up(T), lR = up(R), lB = up(B), lL = up(Lf), lc = mid(lT, lB)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  return (
    <svg viewBox="0 -80 600 840" style={{ width: '100%', height: '100%', display: 'block', direction: 'ltr', overflow: 'visible' }}>
      <defs>
        <linearGradient id="pr-l" x1="0" x2="1"><stop offset="0" stopColor={c.light} /><stop offset="1" stopColor="#f2bcc6" /></linearGradient>
        <linearGradient id="pr-r" x1="0" x2="1"><stop offset="0" stopColor="#f0b3bf" /><stop offset="1" stopColor="#e597a6" /></linearGradient>
        <radialGradient id="pr-sh"><stop offset="0" stopColor="#3a0612" stopOpacity=".45" /><stop offset="1" stopColor="#3a0612" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="300" cy="700" rx="240" ry="42" fill="url(#pr-sh)" />
      <polygon points={P([T, R, B, Lf])} fill="#b9172a" />
      <polygon points={P([T, R, [R[0] - 18, R[1] + 10], [T[0], T[1] + 20], [Lf[0] + 18, Lf[1] + 10], Lf])} fill="#8f0f20" />
      <path d="M160 412 Q205 335 255 385 Q300 318 345 385 Q395 335 440 412 Z" fill="#fff" opacity=".92" />
      <g transform="rotate(-7 300 350)">
        <rect x="185" y="200" width="230" height="320" rx="16" fill={c.cream} stroke="#fff" strokeWidth="4" />
        <path d="M185 216a16 16 0 0 1 16-16h198a16 16 0 0 1 16 16v58H185z" fill={c.primary} />
        <image href={A.wm.white} x="220" y="215" width="160" height="44" preserveAspectRatio="xMidYMid meet" />
        <text x="300" y="306" textAnchor="middle" fontFamily={f.display} fontWeight="900" fontSize={lang === 'ar' ? 27 : 24} fill={c.ink} direction={dir}>
          {String(t.card || '').split('\n').slice(0, 2).map((l, i) => <tspan key={i} x="300" dy={i ? 34 : 0}>{l}</tspan>)}
        </text>
        <line x1="225" y1="356" x2="375" y2="356" stroke={c.primary} strokeWidth="3" strokeDasharray="6 8" />
        <text x="300" y="388" textAnchor="middle" fontFamily={f.body} fontWeight="700" fontSize="22" fill={c.primary} direction={dir}>{t.name}</text>
      </g>
      <polygon points={P([Lf, B, dn(B), dn(Lf)])} fill="url(#pr-l)" />
      <polygon points={P([B, R, dn(R), dn(B)])} fill="url(#pr-r)" />
      <polygon points={ribbon(mid(Lf, B), dn(mid(Lf, B)), e1)} fill={c.primary} />
      <polygon points={ribbon(mid(B, R), dn(mid(B, R)), e2)} fill="#b9172a" />
      <g transform={`rotate(-8 ${lc[0]} ${lc[1]})`}>
        <polygon points={P([lL, lB, dn(lB, LH), dn(lL, LH)])} fill="#f0b3bf" />
        <polygon points={P([lB, lR, dn(lR, LH), dn(lB, LH)])} fill="#e597a6" />
        <polygon points={ribbon(mid(lL, lB), dn(mid(lL, lB), LH), e1)} fill={c.primary} />
        <polygon points={ribbon(mid(lB, lR), dn(mid(lB, lR), LH), e2)} fill="#b9172a" />
        <polygon points={P([lT, lR, lB, lL])} fill={c.light} />
        <polygon points={ribbon(mid(lL, lB), mid(lT, lR), e1)} fill={c.primary} />
        <polygon points={ribbon(mid(lL, lT), mid(lB, lR), e2)} fill={c.primary} />
        <path d={`M${lc[0]} ${lc[1]} C${lc[0] - 55} ${lc[1] - 65} ${lc[0] - 95} ${lc[1] - 20} ${lc[0] - 50} ${lc[1] + 8} C${lc[0] - 30} ${lc[1] + 20} ${lc[0] - 10} ${lc[1] + 10} ${lc[0]} ${lc[1]}Z`} fill="#c4182b" />
        <path d={`M${lc[0]} ${lc[1]} C${lc[0] + 55} ${lc[1] - 65} ${lc[0] + 95} ${lc[1] - 20} ${lc[0] + 50} ${lc[1] + 8} C${lc[0] + 30} ${lc[1] + 20} ${lc[0] + 10} ${lc[1] + 10} ${lc[0]} ${lc[1]}Z`} fill="#c4182b" />
        <circle cx={lc[0]} cy={lc[1] + 2} r="15" fill={c.primary} />
      </g>
      <g fill="#fff">
        <path d="M80 260l6 20 20 6-20 6-6 20-6-20-20-6 20-6z" />
        <path d="M520 290l5 16 16 5-16 5-5 16-5-16-16-5 16-5z" />
        <circle cx="500" cy="230" r="6" /><circle cx="110" cy="360" r="5" />
      </g>
    </svg>
  )
}

export function PRBox({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, inset: 0, background: 'radial-gradient(60% 40% at 50% 58%, rgba(255,255,255,.28), transparent 70%)' }} />
      <div style={{ ...abs, inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.12) 1.5px, transparent 2px)', backgroundSize: `${s(4)}px ${s(4)}px` }} />
      <div style={{ ...abs, inset: 0, padding: `${s(8)}px ${s(8)}px ${s(7)}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fff', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: s(2.5), fontFamily: f.body, fontSize: s(2.4), letterSpacing: ls(lang, s(0.8)), fontWeight: 600 }}>
          <Wordmark A={A} tone="white" h={s(3.6)} /> <span style={{ opacity: 0.85 }}>{t.kicker}</span>
        </div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 13 : 12.5), lineHeight: lang === 'ar' ? 1.15 : 0.95, marginTop: s(4), letterSpacing: ls(lang, -s(0.3)), textShadow: `0 ${s(0.8)}px 0 rgba(80,0,20,.25)` }}>
          <Lines text={t.headline} />
        </h1>
        <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', margin: `${s(2)}px 0` }}>
          <PRBoxArt c={c} A={A} t={t} lang={lang} />
        </div>
        <p style={{ fontFamily: f.body, fontSize: s(3.3), lineHeight: 1.45, maxWidth: s(74), opacity: 0.95 }}>{t.sub}</p>
        <div style={{ marginTop: s(4), width: '100%', display: 'flex', alignItems: 'center', gap: s(3), background: c.cream, color: c.ink, borderRadius: s(3), padding: `${s(2.5)}px ${s(3.5)}px` }}>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: s(2), textAlign: 'start' }}>
            <Detail label={L.date} value={`${t.date} · ${t.time}`} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.9} />
            <Detail label={L.location} value={t.location} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.9} />
          </div>
          <QR src={qr} size={s(11)} radius={s(1)} />
        </div>
      </div>
    </>
  )
}
PRBox.bg = (c) => grad(c, 160)

/* ───────────────────────── 3. CREATOR ACCESS PASS ───────────────────────── */
export function AccessPass({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const strap = (rot, x) => (
    <div style={{ ...abs, top: s(-10), left: `calc(50% + ${s(x)}px)`, width: s(7), height: s(48), background: c.primary, transform: `rotate(${rot}deg)`, transformOrigin: 'bottom center', overflow: 'hidden', boxShadow: `inset 0 0 0 ${s(0.4)}px rgba(0,0,0,.08)` }}>
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: s(48), transform: 'translateX(-50%) rotate(90deg)', transformOrigin: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
      {Array.from({ length: 6 }).map((_, i) => (
        <Wordmark key={i} A={A} tone="white" h={s(1.9)} style={{ position: 'absolute', left: '50%', top: s(3 + i * 8), transform: 'translateX(-50%) rotate(90deg)', opacity: 0.9 }} />
      ))}
    </div>
  )
  return (
    <>
      <div style={{ ...abs, inset: 0, backgroundImage: `radial-gradient(${c.light} 1.6px, transparent 2px)`, backgroundSize: `${s(3.6)}px ${s(3.6)}px`, opacity: 0.8 }} />
      <div style={{ ...abs, insetInline: 0, bottom: s(-4), textAlign: 'center', fontFamily: "'Outfit'", fontWeight: 900, fontSize: s(30), lineHeight: 1, color: 'transparent', WebkitTextStroke: `${s(0.25)}px ${c.primary}`, opacity: 0.18, letterSpacing: -s(1), direction: 'ltr' }}>ACCESS</div>
      {strap(-13, -9.2)}
      {strap(13, 2.2)}
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: `${s(31)}px ${s(10)}px ${s(7)}px` }}>
        {/* clip */}
        <div style={{ width: s(9), height: s(5), borderRadius: s(1.2), background: 'linear-gradient(#e8e2df,#b9b0ad)', boxShadow: `0 ${s(0.4)}px ${s(1)}px rgba(0,0,0,.25)`, marginBottom: s(-1.5), zIndex: 2 }} />
        <div style={{ width: '100%', maxWidth: s(78), flex: '1 1 0', minHeight: 0, maxHeight: s(132), display: 'flex', flexDirection: 'column', borderRadius: s(4), overflow: 'hidden', background: '#fff', transform: 'rotate(2.5deg)', boxShadow: `0 ${s(3)}px ${s(6)}px rgba(42,13,18,.25), 0 0 0 ${s(0.3)}px rgba(42,13,18,.06)` }}>
          <div style={{ position: 'relative', padding: `${s(5)}px ${s(5)}px ${s(4)}px`, color: '#fff', background: `conic-gradient(from 210deg at 70% 30%, ${c.primary}, ${c.secondary}, ${c.accent}, #ff9ec0, ${c.primary})` }}>
            <div style={{ ...abs, inset: 0, background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,.35) 45%, transparent 60%)' }} />
            <div style={{ position: 'relative', margin: '0 auto', width: s(9), height: s(1.6), borderRadius: 99, background: 'rgba(0,0,0,.25)' }} />
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: s(3) }}>
              <Wordmark A={A} tone="white" h={s(4.2)} />
              <span style={{ fontFamily: f.body, fontWeight: 700, fontSize: s(2.2), background: '#fff', color: c.primary, borderRadius: 99, padding: `${s(0.7)}px ${s(2)}px`, letterSpacing: ls(lang, s(0.3)) }}>{t.chip}</span>
            </div>
            <h1 style={{ position: 'relative', fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 10.5 : 11), lineHeight: lang === 'ar' ? 1.15 : 0.92, marginTop: s(4), letterSpacing: ls(lang, -s(0.3)) }}>
              <Lines text={t.headline} />
            </h1>
          </div>
          <div style={{ padding: `${s(4)}px ${s(5)}px`, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, color: c.ink }}>
            <div style={{ fontFamily: f.body, fontSize: s(2), letterSpacing: ls(lang, s(0.4)), color: c.primary, fontWeight: 700 }}>{t.role}</div>
            <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(6.2), lineHeight: 1.15, marginTop: s(0.6), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.name}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: s(2.4), marginTop: s(3.5), borderTop: `${s(0.25)}px dashed ${c.light}`, paddingTop: s(3) }}>
              <Detail label={L.date} value={t.date} u={u} lang={lang} f={f} color={c.ink} labelColor="#a07a80" valueSize={2.9} />
              <Detail label={L.time} value={t.time} u={u} lang={lang} f={f} color={c.ink} labelColor="#a07a80" valueSize={2.9} />
              <div style={{ gridColumn: '1 / -1' }}><Detail label={L.location} value={t.location} u={u} lang={lang} f={f} color={c.ink} labelColor="#a07a80" valueSize={2.9} /></div>
            </div>
            <Spacer />
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: s(3), marginTop: s(2) }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: f.body, fontSize: s(2.4), fontWeight: 700, color: c.primary, marginBottom: s(1.5) }}>{t.offer}</div>
                <Barcode w="100%" h={s(5)} color={c.ink} />
              </div>
              <QR src={qr} size={s(11)} radius={s(1)} style={{ border: `${s(0.25)}px solid ${c.light}`, borderRadius: s(1.6) }} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
AccessPass.bg = (c) => c.cream

/* ───────────────────────── 4. YOUR ORDER IS READY ───────────────────────── */
export function OrderReady({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const row = (a, b, strong) => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: s(1.5), fontFamily: f.mono, fontSize: s(strong ? 3.2 : 2.7), fontWeight: strong ? 700 : 500 }}>
      <span style={{ whiteSpace: 'nowrap' }}>{a}</span>
      <span style={{ flex: 1, borderBottom: `${s(0.25)}px dotted #c9a9ae`, transform: `translateY(-${s(0.7)}px)` }} />
      <span style={{ whiteSpace: 'nowrap', color: strong ? c.primary : c.ink }}>{b}</span>
    </div>
  )
  const items = String(t.items || '').split('\n').filter(Boolean).map((l) => l.split('|').map((x) => x.trim()))
  return (
    <>
      <div style={{ ...abs, inset: 0, backgroundImage: 'radial-gradient(rgba(0,0,0,.12) 1.4px, transparent 1.8px)', backgroundSize: `${s(2.6)}px ${s(2.6)}px` }} />
      <div style={{ ...abs, top: s(5), insetInline: s(6), height: s(5), borderRadius: 99, background: '#2a0a10', boxShadow: `inset 0 -${s(1)}px 0 rgba(255,255,255,.08)` }} />
      <div style={{ ...abs, top: s(4.2), insetInlineStart: s(9), fontFamily: "'Outfit'", fontWeight: 800, fontSize: s(1.8), letterSpacing: s(0.5), color: '#fff', direction: 'ltr' }} />
      <div style={{ ...abs, top: s(7.5), bottom: s(5), insetInline: s(11), transform: 'rotate(-1.6deg)', transformOrigin: 'top center', filter: `drop-shadow(0 ${s(2.5)}px ${s(3)}px rgba(60,0,10,.35))` }}>
        <div style={{
          height: '100%', background: '#FFFDFB', color: c.ink, padding: `${s(7)}px ${s(6)}px ${s(8)}px`, display: 'flex', flexDirection: 'column',
          WebkitMask: `conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom/${s(4)}px 51% repeat-x, linear-gradient(#000 0 0) top/100% calc(100% - ${s(2)}px) no-repeat`,
          mask: `conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom/${s(4)}px 51% repeat-x, linear-gradient(#000 0 0) top/100% calc(100% - ${s(2)}px) no-repeat`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Logo A={A} size={s(11)} />
            <div style={{ textAlign: 'end', fontFamily: "'IBM Plex Mono', monospace", fontSize: s(2.2), lineHeight: 1.5, color: '#8a6a70', direction: 'ltr' }}>
              <div>BART. KIOSK</div><div>ORDER #{t.order}</div>
            </div>
          </div>
          <div style={{ borderTop: `${s(0.35)}px dashed #e2c6cb`, margin: `${s(3.5)}px 0` }} />
          <div style={{ fontFamily: f.body, fontSize: s(2.3), letterSpacing: ls(lang, s(0.6)), color: c.primary, fontWeight: 700 }}>{t.kicker}</div>
          <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 12.5 : 11.5), lineHeight: lang === 'ar' ? 1.12 : 0.92, marginTop: s(1.5), letterSpacing: ls(lang, -s(0.3)) }}>
            <Lines text={t.headline} last={{ color: c.primary }} />
          </h1>
          <div style={{ fontFamily: f.body, fontSize: s(3), marginTop: s(3) }}>
            <span style={{ color: '#8a6a70' }}>{L.for}: </span><b>{t.name}</b>
          </div>
          <div style={{ borderTop: `${s(0.35)}px dashed #e2c6cb`, margin: `${s(3.5)}px 0 ${s(2.5)}px` }} />
          <div style={{ display: 'grid', gap: s(1.6) }}>
            {items.map(([a, b], i) => <React.Fragment key={i}>{row(a, b)}</React.Fragment>)}
          </div>
          <div style={{ borderTop: `${s(0.5)}px solid ${c.ink}`, margin: `${s(2.5)}px 0 ${s(2)}px` }} />
          {row(t.totalLabel, t.total, true)}
          <Spacer />
          <div style={{ display: 'flex', alignItems: 'center', gap: s(4), marginTop: s(3) }}>
            <div style={{ flex: 1, background: c.light, borderRadius: s(2), padding: `${s(2.4)}px ${s(3)}px` }}>
              <div style={{ fontFamily: "'Outfit'", fontWeight: 800, fontSize: s(2.2), letterSpacing: s(0.5), color: c.primary, direction: 'ltr', textAlign: 'start' }}>PICK UP</div>
              <div style={{ fontFamily: f.body, fontSize: s(2.9), fontWeight: 700, marginTop: s(0.6), lineHeight: 1.35 }}>{t.date} · {t.time}</div>
              <div style={{ fontFamily: f.body, fontSize: s(2.7), lineHeight: 1.35 }}>{t.location}</div>
            </div>
            <QR src={qr} size={s(13)} label={L.scan} color="#8a6a70" labelStyle={{ fontFamily: f.body }} radius={s(1)} />
          </div>
          <div style={{ marginTop: s(3), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: s(1) }}>
            <Barcode w="70%" h={s(4.5)} color={c.ink} />
            <div style={{ fontFamily: f.mono, fontSize: s(2.2), color: '#8a6a70', letterSpacing: ls(lang, s(0.4)) }}>{t.footer}</div>
          </div>
        </div>
      </div>
    </>
  )
}
OrderReady.bg = (c) => c.primary

/* ───────────────────────── 5. PERSONAL INVITATION (editorial ad) ───────────────────────── */
export function Personal({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, inset: 0, padding: `${s(7)}px ${s(7)}px ${s(6.5)}px`, display: 'flex', flexDirection: 'column', color: c.ink }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `${s(0.35)}px solid ${c.ink}`, paddingBottom: s(2) }}>
          <Wordmark A={A} tone="primary" h={s(4.4)} />
          <span style={{ fontFamily: f.body, fontSize: s(2.2), letterSpacing: ls(lang, s(0.6)), fontWeight: 600 }}>{t.kicker}</span>
        </div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 17 : 16.5), lineHeight: lang === 'ar' ? 1.1 : 0.88, marginTop: s(4), letterSpacing: ls(lang, -s(0.6)), position: 'relative', zIndex: 2 }}>
          <Lines text={t.headline} last={gradText(c, 100)} />
        </h1>
        <div style={{ position: 'relative', flex: '1 1 0', minHeight: 0, marginTop: s(-3) }}>
          <div style={{ ...abs, width: s(64), height: s(64), borderRadius: '50%', background: grad(c, 210), top: '50%', left: '50%', transform: 'translate(-50%,-48%)', opacity: 0.95 }} />
          <div style={{ ...abs, width: s(80), height: s(80), borderRadius: '50%', border: `${s(0.25)}px solid ${c.primary}`, opacity: 0.3, top: '50%', left: '50%', transform: 'translate(-50%,-48%)' }} />
          <Img src={A.hero} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: `drop-shadow(0 ${s(2)}px ${s(2)}px rgba(60,0,10,.25))` }} />
          <div style={{ ...abs, top: '8%', insetInlineEnd: 0, background: '#fff', color: c.ink, fontFamily: f.display, fontWeight: 900, fontSize: s(4.4), padding: `${s(1.6)}px ${s(3.5)}px`, borderRadius: `${s(4)}px ${s(4)}px ${s(4)}px ${s(0.8)}px`, boxShadow: `0 ${s(1.2)}px 0 ${c.primary}`, transform: 'rotate(4deg)', maxWidth: s(50), whiteSpace: 'nowrap' }}>
            {t.bubble} {t.name}!
          </div>
        </div>
        <p style={{ fontFamily: f.body, fontSize: s(3.4), lineHeight: 1.45, maxWidth: s(80), marginTop: s(2) }}>{t.sub}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.3fr auto', gap: s(3), alignItems: 'end', borderTop: `${s(0.35)}px solid ${c.ink}`, paddingTop: s(2.5), marginTop: s(3) }}>
          <Detail label={L.date} value={t.date} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.9} />
          <Detail label={L.time} value={t.time} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.9} />
          <Detail label={L.location} value={t.location} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.9} />
          <QR src={qr} size={s(10)} radius={s(0.8)} />
        </div>
        <div style={{ marginTop: s(2.5), display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: f.body, fontSize: s(2.4) }}>
          <b style={{ color: c.primary }}>{t.offer}</b>
          <span style={{ opacity: 0.6 }}>{t.footer}</span>
        </div>
      </div>
    </>
  )
}
Personal.bg = (c) => c.light
