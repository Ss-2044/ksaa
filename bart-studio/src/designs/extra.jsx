import React from 'react'
import { fonts, ls, grad, gradText, Lines, Img, Wordmark, Logo, QR, Sparkle } from './kit.jsx'

const abs = { position: 'absolute' }

/* shared: one quiet line of details + QR */
function InfoRow({ t, lang, u, c, qr, color, sub, divider }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: s(3), borderTop: divider ? `${s(0.25)}px solid ${divider}` : 'none', paddingTop: divider ? s(3) : 0 }}>
      <div style={{ flex: 1, fontFamily: f.body }}>
        <div style={{ fontSize: s(3.3), fontWeight: 700, color }}>{t.location}</div>
        <div style={{ fontSize: s(2.8), color: sub, marginTop: s(0.6) }}>{t.date} · {t.time}</div>
      </div>
      <QR src={qr} size={s(11)} radius={s(1)} />
    </div>
  )
}

/* ───────────── 11. SPOTLIGHT (influencers) ───────────── */
export function Spotlight({ t, lang, u, c, A, qr }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, left: 0, right: 0, top: 0, height: '78%', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', background: `linear-gradient(180deg, ${c.light}66 0%, ${c.secondary}22 60%, transparent 100%)` }} />
      <div style={{ ...abs, left: '50%', top: s(-6), width: s(14), height: s(10), transform: 'translateX(-50%)', borderRadius: '0 0 50% 50%', background: `radial-gradient(circle at 50% 100%, #fff, ${c.light} 40%, transparent 70%)` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: `${s(10)}px ${s(8)}px ${s(7)}px`, color: '#fff' }}>
        <div style={{ fontFamily: f.body, fontSize: s(2.6), letterSpacing: ls(lang, s(0.8)), color: c.light, fontWeight: 600 }}>{t.kicker}</div>
        <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', position: 'relative', marginTop: s(2) }}>
          <div style={{ ...abs, left: '8%', right: '8%', bottom: '2%', height: '14%', borderRadius: '50%', background: `radial-gradient(closest-side, ${c.secondary}aa, transparent)` }} />
          <Img src={A.hero} style={{ position: 'absolute', inset: 0, width: '100%', height: '96%', objectFit: 'contain', objectPosition: 'center bottom', filter: `drop-shadow(0 0 ${s(6)}px ${c.secondary}66)` }} />
          <Sparkle size={s(4)} color="#fff" style={{ position: 'absolute', top: '14%', left: '12%' }} />
          <Sparkle size={s(2.6)} color={c.light} style={{ position: 'absolute', top: '30%', right: '10%' }} />
        </div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 9.5 : 12), lineHeight: lang === 'ar' ? 1.25 : 0.95, marginTop: s(4), letterSpacing: ls(lang, -s(0.4)) }}>
          <Lines text={t.headline} last={gradText({ ...c, primary: c.light, secondary: c.secondary, accent: c.accent }, 90)} />
        </h1>
        <div style={{ marginTop: s(4), background: grad(c, 90), borderRadius: 99, padding: `${s(1.6)}px ${s(5)}px`, fontFamily: f.body, fontWeight: 700, fontSize: s(3.4) }}>{t.offer}</div>
        <div style={{ width: '100%', marginTop: s(6) }}>
          <InfoRow t={t} lang={lang} u={u} c={c} qr={qr} color="#fff" sub="rgba(255,255,255,.6)" divider="rgba(255,255,255,.18)" />
        </div>
        <Wordmark A={A} tone="white" h={s(3.6)} style={{ marginTop: s(4), opacity: 0.9 }} />
      </div>
    </>
  )
}
Spotlight.bg = () => 'radial-gradient(90% 60% at 50% 35%, #3a0b1c 0%, #14050a 70%)'

/* ───────────── 12. POLAROID (influencers) ───────────── */
export function Polaroid({ t, lang, u, c, A, qr }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, inset: 0, backgroundImage: `linear-gradient(${c.primary}10 1px, transparent 1px), linear-gradient(90deg, ${c.primary}10 1px, transparent 1px)`, backgroundSize: `${s(6)}px ${s(6)}px` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', padding: `${s(8)}px ${s(8)}px ${s(7)}px`, color: c.ink }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Wordmark A={A} tone="primary" h={s(4.4)} />
          <span style={{ fontFamily: f.body, fontSize: s(2.6), fontWeight: 600, color: c.primary }}>{t.kicker}</span>
        </div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 13 : 12), lineHeight: lang === 'ar' ? 1.15 : 0.92, marginTop: s(4), letterSpacing: ls(lang, -s(0.4)) }}>
          <Lines text={t.headline} last={{ color: c.primary }} />
        </h1>
        <div style={{ flex: '1 1 0', minHeight: 0, position: 'relative', margin: `${s(5)}px 0 ${s(4)}px` }}>
          <div style={{ ...abs, left: '50%', top: 0, height: '100%', aspectRatio: '0.84', maxWidth: '88%', transform: 'translateX(-50%) rotate(-3.5deg)', background: '#fff', padding: `${s(3)}px ${s(3)}px 0`, boxShadow: `0 ${s(2)}px ${s(5)}px rgba(60,0,15,.18)`, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: '1 1 0', minHeight: 0, background: `linear-gradient(180deg, ${c.light}, #fff 90%)`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ ...abs, width: '70%', aspectRatio: '1', borderRadius: '50%', left: '15%', top: '12%', background: grad(c, 200), opacity: 0.85 }} />
              <Img src={A.hero} style={{ position: 'absolute', inset: '6% 4% 0', width: '92%', height: '94%', objectFit: 'contain', objectPosition: 'center bottom' }} />
            </div>
            <div style={{ height: s(13), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f.serif, fontStyle: lang === 'ar' ? 'normal' : 'italic', fontSize: s(lang === 'ar' ? 5.2 : 5.6), color: c.ink, whiteSpace: 'nowrap', overflow: 'hidden' }}>
              {t.caption} <span style={{ color: c.primary, margin: `0 ${s(1.2)}px` }}>{t.name}</span>
            </div>
            <div style={{ ...abs, top: -s(2.5), left: '50%', width: s(20), height: s(5.5), transform: 'translateX(-50%) rotate(4deg)', background: `${c.secondary}55`, backdropFilter: 'blur(1px)' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: s(4) }}>
          <div style={{ background: c.primary, color: '#fff', borderRadius: 99, padding: `${s(1.4)}px ${s(4.5)}px`, fontFamily: f.body, fontWeight: 700, fontSize: s(3.3) }}>{t.offer}</div>
        </div>
        <InfoRow t={t} lang={lang} u={u} c={c} qr={qr} color={c.ink} sub="#8a6a70" divider={`${c.ink}22`} />
      </div>
    </>
  )
}
Polaroid.bg = (c) => c.cream

/* ───────────── 13. BIG DATE (influencers) ───────────── */
export function BigDate({ t, lang, u, c, A, qr }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.14) 1.5px, transparent 2px)', backgroundSize: `${s(4)}px ${s(4)}px` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: `${s(8)}px ${s(7)}px ${s(7)}px`, color: '#fff' }}>
        <Wordmark A={A} tone="white" h={s(4.4)} />
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 10 : 9.5), lineHeight: lang === 'ar' ? 1.2 : 0.95, marginTop: s(4), letterSpacing: ls(lang, -s(0.3)) }}>
          <Lines text={t.headline} />
        </h1>
        <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', position: 'relative', marginTop: s(2) }}>
          <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
            <div style={{ fontFamily: f.latin, fontWeight: 900, fontSize: s(52), lineHeight: 1, color: 'transparent', WebkitTextStroke: `${s(0.45)}px rgba(255,255,255,.75)`, letterSpacing: ls(lang, -s(1)) }}>{t.day}</div>
            <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(5), marginTop: -s(4), background: '#fff', color: c.primary, padding: `${s(0.4)}px ${s(3)}px`, borderRadius: s(1), transform: 'rotate(-4deg)', position: 'relative', zIndex: 2 }}>{t.month}</div>
          </div>
          <Img src={A.hero} style={{ position: 'absolute', left: '5%', right: '5%', bottom: 0, width: '90%', height: '62%', objectFit: 'contain', objectPosition: 'center bottom', filter: `drop-shadow(0 ${s(2)}px ${s(3)}px rgba(60,0,15,.3))` }} />
        </div>
        <div style={{ width: '100%', marginTop: s(4), background: c.cream, color: c.ink, borderRadius: s(3.5), padding: `${s(3)}px ${s(3.5)}px`, textAlign: 'start' }}>
          <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(4), color: c.primary, marginBottom: s(2) }}>{t.offer}</div>
          <InfoRow t={t} lang={lang} u={u} c={c} qr={qr} color={c.ink} sub="#8a6a70" />
        </div>
      </div>
    </>
  )
}
BigDate.bg = (c) => grad(c, 165)

/* ───────────── 14. ARCH WINDOW (neighbors) ───────────── */
export function Arch({ t, lang, u, c, A, qr, w }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const aw = w * 0.78
  return (
    <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: `${s(8)}px ${s(7)}px ${s(7)}px`, color: c.ink }}>
      <div style={{ background: '#fff', color: c.primary, borderRadius: 99, padding: `${s(1.2)}px ${s(4)}px`, fontFamily: f.body, fontWeight: 700, fontSize: s(3), boxShadow: `0 ${s(0.6)}px 0 ${c.light}` }}>{t.kicker}</div>
      <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', position: 'relative', marginTop: s(5) }}>
        <div style={{ ...abs, left: '50%', top: 0, bottom: 0, width: aw, transform: 'translateX(-50%)', borderRadius: `${aw / 2}px ${aw / 2}px ${s(3)}px ${s(3)}px`, background: grad(c, 160), overflow: 'hidden' }}>
          <div style={{ ...abs, inset: s(2.2), borderRadius: `${aw / 2}px ${aw / 2}px ${s(1.6)}px ${s(1.6)}px`, border: `${s(0.3)}px solid rgba(255,255,255,.45)` }} />
          <div style={{ ...abs, inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.16) 1.5px, transparent 2px)', backgroundSize: `${s(4)}px ${s(4)}px` }} />
          <div style={{ ...abs, left: 0, right: 0, bottom: 0, height: '22%', background: c.light }} />
          <Img src={A.hero} style={{ position: 'absolute', left: '6%', bottom: '6%', width: '88%', height: '68%', objectFit: 'contain', objectPosition: 'center bottom' }} />
          <Sparkle size={s(4)} color="#fff" style={{ position: 'absolute', top: '20%', left: '22%' }} />
          <Sparkle size={s(2.6)} color="#fff" style={{ position: 'absolute', top: '28%', right: '20%' }} />
        </div>
      </div>
      <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 10.5 : 10), lineHeight: lang === 'ar' ? 1.2 : 0.95, marginTop: s(5), letterSpacing: ls(lang, -s(0.3)) }}>
        <Lines text={t.headline} last={{ color: c.primary }} />
      </h1>
      <p style={{ fontFamily: f.body, fontSize: s(3.5), marginTop: s(2.5), fontWeight: 500 }}>{t.sub}</p>
      <div style={{ marginTop: s(3), background: c.primary, color: '#fff', borderRadius: 99, padding: `${s(1.4)}px ${s(4.5)}px`, fontFamily: f.body, fontWeight: 700, fontSize: s(3.3) }}>{t.offer}</div>
      <div style={{ width: '100%', marginTop: s(5), textAlign: 'start' }}>
        <InfoRow t={t} lang={lang} u={u} c={c} qr={qr} color={c.ink} sub="#8a6a70" divider={`${c.ink}22`} />
      </div>
    </div>
  )
}
Arch.bg = (c) => c.cream

/* ───────────── 15. MAP PIN (neighbors) ───────────── */
export function MapPin({ t, lang, u, c, A, qr }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const road = { fill: 'none', stroke: '#fff', strokeWidth: s(5.5), vectorEffect: 'non-scaling-stroke', strokeLinecap: 'round' }
  const mid = { fill: 'none', stroke: c.light, strokeWidth: s(0.5), strokeDasharray: `${s(2)} ${s(2)}`, vectorEffect: 'non-scaling-stroke' }
  return (
    <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', padding: `${s(8)}px ${s(7)}px ${s(7)}px`, color: c.ink }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Wordmark A={A} tone="primary" h={s(4.4)} />
        <span style={{ fontFamily: f.body, fontSize: s(2.8), fontWeight: 700, color: c.primary }}>{t.kicker}</span>
      </div>
      <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 12 : 11), lineHeight: lang === 'ar' ? 1.15 : 0.92, marginTop: s(4), letterSpacing: ls(lang, -s(0.4)) }}>
        <Lines text={t.headline} last={gradText(c, 100)} />
      </h1>
      <div style={{ flex: '1 1 0', minHeight: 0, position: 'relative', marginTop: s(4), borderRadius: s(4), overflow: 'hidden', background: '#f6e4e6', direction: 'ltr' }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M0 20H100M0 74H100M18 0V100M84 0V100" style={road} />
          <path d="M0 20H100M0 74H100M18 0V100M84 0V100" style={mid} />
          <path d="M18 88V74H50V66" style={{ fill: 'none', stroke: c.primary, strokeWidth: s(0.9), strokeDasharray: `${s(1.6)} ${s(1.4)}`, vectorEffect: 'non-scaling-stroke', strokeLinecap: 'round' }} />
        </svg>
        <div style={{ ...abs, left: '28%', top: '28%', width: '44%', height: '18%', borderRadius: '50%', background: `radial-gradient(closest-side, ${c.secondary}33, transparent)` }} />
        <Img src={A.hero} style={{ position: 'absolute', left: '22%', width: '56%', top: '22%', height: '46%', objectFit: 'contain', objectPosition: 'center bottom' }} />
        {/* pin */}
        <div style={{ ...abs, left: '50%', top: '4%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg viewBox="0 0 40 52" style={{ width: s(10), height: s(13), filter: `drop-shadow(0 ${s(0.8)}px ${s(0.8)}px rgba(60,0,15,.3))` }}>
            <path d="M20 51C20 51 38 31 38 19A18 18 0 0 0 2 19C2 31 20 51 20 51Z" fill={c.primary} />
            <circle cx="20" cy="19" r="8" fill="#fff" />
          </svg>
        </div>
        {/* home */}
        <div style={{ ...abs, left: '18%', top: '88%', transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: s(1.2) }}>
          <div style={{ width: s(8), height: s(8), borderRadius: '50%', background: c.ink, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 ${s(0.8)}px #fff` }}>
            <svg viewBox="0 0 24 24" style={{ width: s(4.4), height: s(4.4) }} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
          </div>
        </div>
        <div style={{ ...abs, left: '25%', top: '84%', fontFamily: f.body, fontWeight: 700, fontSize: s(2.8), color: c.ink, direction: lang === 'ar' ? 'rtl' : 'ltr' }}>{t.home}</div>
        <div style={{ ...abs, right: '4%', top: '78%', background: '#fff', borderRadius: s(2), padding: `${s(1)}px ${s(2.4)}px`, fontFamily: f.body, fontWeight: 700, fontSize: s(2.8), color: c.primary, direction: lang === 'ar' ? 'rtl' : 'ltr', boxShadow: `0 ${s(0.5)}px 0 ${c.light}` }}>{t.walk}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', margin: `${s(4)}px 0` }}>
        <div style={{ background: c.primary, color: '#fff', borderRadius: 99, padding: `${s(1.4)}px ${s(4.5)}px`, fontFamily: f.body, fontWeight: 700, fontSize: s(3.3) }}>{t.offer}</div>
      </div>
      <InfoRow t={t} lang={lang} u={u} c={c} qr={qr} color={c.ink} sub="#8a6a70" divider={`${c.ink}22`} />
    </div>
  )
}
MapPin.bg = (c) => c.cream

/* ───────────── 16. SPEECH BUBBLES (neighbors) ───────────── */
export function Bubbles({ t, lang, u, c, A, qr }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const bubble = (text, pos, dark, rot, tail) => (
    <div style={{ ...abs, ...pos, transform: `rotate(${rot}deg)`, background: dark ? c.ink : '#fff', color: dark ? '#fff' : c.primary, fontFamily: f.display, fontWeight: 900, fontSize: s(5), lineHeight: 1.2, padding: `${s(1.6)}px ${s(4)}px`, borderRadius: s(5), boxShadow: `0 ${s(0.8)}px 0 rgba(60,0,15,.2)`, whiteSpace: 'nowrap', zIndex: 3, direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
      {text}
      <span style={{ ...abs, bottom: -s(1.8), [tail]: s(4), width: s(4), height: s(4), background: dark ? c.ink : '#fff', transform: 'rotate(45deg)', borderRadius: s(0.6), zIndex: -1 }} />
    </div>
  )
  return (
    <>
      <div style={{ ...abs, inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.14) 1.5px, transparent 2px)', backgroundSize: `${s(4)}px ${s(4)}px` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: `${s(8)}px ${s(7)}px ${s(7)}px`, color: '#fff' }}>
        <Wordmark A={A} tone="white" h={s(4.2)} />
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 14 : 12.5), lineHeight: lang === 'ar' ? 1.1 : 0.92, marginTop: s(3), letterSpacing: ls(lang, -s(0.4)), textShadow: `0 ${s(0.8)}px 0 rgba(80,0,20,.25)` }}>
          <Lines text={t.headline} />
        </h1>
        <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', position: 'relative', marginTop: s(3), direction: 'ltr' }}>
          <div style={{ ...abs, left: '50%', top: '54%', height: '84%', aspectRatio: '1', maxWidth: '92%', transform: 'translate(-50%,-50%)', borderRadius: '50%', background: c.cream }} />
          <Img src={A.hero} style={{ position: 'absolute', left: '10%', width: '80%', top: '16%', height: '78%', objectFit: 'contain' }} />
          {bubble(t.b1, { left: '2%', top: '10%' }, false, -6, 'right')}
          {bubble(t.b2, { right: '2%', top: '24%' }, false, 5, 'left')}
          {bubble(t.b3, { left: '6%', bottom: '10%' }, true, -3, 'right')}
        </div>
        <div style={{ width: '100%', marginTop: s(4), background: '#fff', color: c.ink, borderRadius: s(3.5), padding: `${s(3)}px ${s(3.5)}px`, textAlign: 'start' }}>
          <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(4), color: c.primary, marginBottom: s(2) }}>{t.offer}</div>
          <InfoRow t={t} lang={lang} u={u} c={c} qr={qr} color={c.ink} sub="#8a6a70" />
        </div>
      </div>
    </>
  )
}
Bubbles.bg = (c) => grad(c, 150)
