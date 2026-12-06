import React from 'react'
import { fonts, ls, grad, gradText, Lines, Img, Wordmark, Logo, QR, Detail, Spacer, Sparkle } from './kit.jsx'

const abs = { position: 'absolute' }

/* ───────────────────────── 6. HELLO NEIGHBORS ───────────────────────── */
export function HelloNeighbors({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.16) 1.6px, transparent 2px)', backgroundSize: `${s(4.2)}px ${s(4.2)}px` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', color: '#fff' }}>
        <div style={{ padding: `${s(8)}px ${s(8)}px 0`, position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: s(1.5), background: '#fff', color: c.primary, fontFamily: f.body, fontWeight: 700, fontSize: s(2.8), padding: `${s(1.2)}px ${s(3.4)}px`, borderRadius: `${s(4)}px ${s(4)}px ${s(4)}px ${s(0.6)}px` }}>
            {t.kicker}
          </div>
          <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 18 : 14), lineHeight: lang === 'ar' ? 1.12 : 0.9, marginTop: s(3.5), letterSpacing: ls(lang, -s(0.7)), textShadow: `0 ${s(1)}px 0 rgba(80,0,25,.22)` }}>
            <Lines text={t.headline} />
          </h1>
          <div style={{ ...abs, top: s(10), insetInlineEnd: s(6), fontSize: s(17), transform: 'rotate(-14deg)', lineHeight: 1 }}>👋</div>
          <p style={{ fontFamily: f.body, fontSize: s(3.6), marginTop: s(3), maxWidth: s(72), lineHeight: 1.4, fontWeight: 500 }}>{t.sub}</p>
        </div>
        <div style={{ position: 'relative', flex: '1 1 0', minHeight: 0, marginTop: s(2) }}>
          <div style={{ ...abs, insetInline: 0, bottom: 0, height: '55%', background: c.cream, borderRadius: `${s(10)}px ${s(10)}px 0 0` }} />
          <div style={{ ...abs, insetInline: s(6), bottom: '55%', borderBottom: `${s(0.5)}px dashed rgba(255,255,255,.6)` }} />
          <Img src={A.hero} style={{ position: 'absolute', left: '6%', right: '6%', top: 0, bottom: '12%', width: '88%', height: '88%', objectFit: 'contain', objectPosition: 'center bottom', filter: `drop-shadow(0 ${s(2)}px ${s(2)}px rgba(60,0,10,.25))` }} />
          <div style={{ ...abs, top: '-2%', left: s(5), width: s(24), height: s(24), borderRadius: '50%', background: c.ink, color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', transform: 'rotate(-12deg)', fontFamily: f.display, fontWeight: 900, fontSize: s(3.6), lineHeight: 1.15, boxShadow: `0 0 0 ${s(1)}px ${c.cream}, 0 0 0 ${s(1.5)}px ${c.ink}` }}>
            <div style={{ padding: s(2) }}><Lines text={t.offer} /></div>
          </div>
        </div>
        <div style={{ background: c.cream, color: c.ink, padding: `${s(1)}px ${s(8)}px ${s(7)}px`, display: 'flex', alignItems: 'center', gap: s(4) }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: s(1.6), fontFamily: f.body, fontSize: s(3.4), fontWeight: 700 }}>
              <svg viewBox="0 0 24 24" style={{ width: s(4), height: s(4), flex: 'none' }}><path d="M12 22s7-6.6 7-12a7 7 0 0 0-14 0c0 5.4 7 12 7 12z" fill={c.primary} /><circle cx="12" cy="10" r="2.6" fill="#fff" /></svg>
              {t.location}
            </div>
            <div style={{ fontFamily: f.body, fontSize: s(2.8), color: '#8a6a70', marginTop: s(1) }}>{t.date} · {t.time}</div>
            <Wordmark A={A} tone="primary" h={s(4)} style={{ marginTop: s(3) }} />
          </div>
          <QR src={qr} size={s(13)} label={L.scan} color="#8a6a70" labelStyle={{ fontFamily: f.body }} radius={s(1)} />
        </div>
      </div>
    </>
  )
}
HelloNeighbors.bg = (c) => grad(c, 155)

/* ───────────────────────── 7. DOOR HANGER ───────────────────────── */
export function DoorHanger({ t, lang, u, c, A, qr, L, w }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const hole = Math.min(w * 0.42, s(34))
  return (
    <>
      {/* die-cut hole + slit */}
      <div style={{ ...abs, top: 0, insetInline: 0, height: hole * 1.25 + s(10), background: grad(c, 120) }} />
      <div style={{ ...abs, top: s(7), left: '50%', width: hole, height: hole, transform: 'translateX(-50%)', borderRadius: '50%', background: '#fff', boxShadow: `0 0 0 ${s(0.4)}px rgba(255,255,255,.6), inset 0 ${s(0.8)}px ${s(1.5)}px rgba(0,0,0,.15)` }} />
      <div style={{ ...abs, top: s(7) + hole * 0.9, left: '50%', width: s(1.2), height: hole * 0.5, transform: 'translateX(-50%)', background: '#fff' }} />
      <div style={{ ...abs, top: s(7) + hole + s(1), insetInline: s(6), display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
        <Wordmark A={A} tone="white" h={s(4)} />
        <span style={{ fontFamily: f.body, fontSize: s(2.6), fontWeight: 700, letterSpacing: ls(lang, s(0.5)) }}>{t.kicker}</span>
      </div>
      <div style={{ ...abs, insetInline: 0, bottom: 0, top: hole * 1.25 + s(10), display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: `${s(6)}px ${s(6)}px ${s(5)}px`, color: c.ink }}>
        <div style={{ fontFamily: "'Outfit'", fontWeight: 800, fontSize: s(3), letterSpacing: s(0.6), color: c.primary, direction: 'ltr', textDecoration: 'line-through', textDecorationThickness: s(0.5), opacity: 0.55 }}>DO NOT DISTURB</div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 14 : 15), lineHeight: lang === 'ar' ? 1.12 : 0.9, marginTop: s(2), letterSpacing: ls(lang, -s(0.5)) }}>
          <Lines text={t.headline} last={{ color: c.primary }} />
        </h1>
        <p style={{ fontFamily: f.body, fontSize: s(3.6), marginTop: s(3), lineHeight: 1.4, fontWeight: 500 }}>{t.sub}</p>
        <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', margin: `${s(3)}px 0`, position: 'relative' }}>
          <div style={{ ...abs, left: '50%', top: '50%', width: '78%', aspectRatio: '1', maxHeight: '100%', transform: 'translate(-50%,-50%)', borderRadius: '50%', background: c.light }} />
          <Img src={A.hero} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: s(3), textAlign: 'start' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: f.body, fontSize: s(3.2), fontWeight: 700 }}>{t.location}</div>
            <div style={{ fontFamily: f.body, fontSize: s(2.8), color: '#8a6a70', marginTop: s(0.6) }}>{t.date} · {t.time}</div>
          </div>
          <QR src={qr} size={s(12)} radius={s(1)} style={{ border: `${s(0.3)}px solid ${c.light}`, borderRadius: s(1.8) }} />
        </div>
        {/* tear-off coupon */}
        <div style={{ width: `calc(100% + ${s(12)}px)`, marginTop: s(4), borderTop: `${s(0.4)}px dashed ${c.primary}`, position: 'relative', paddingTop: s(4) }}>
          <span style={{ ...abs, top: -s(2.4), insetInlineStart: s(5), background: c.cream, padding: `0 ${s(1)}px`, fontSize: s(3.4), lineHeight: 1, color: c.primary }}>✂</span>
          <div style={{ margin: `0 ${s(6)}px`, background: c.primary, color: '#fff', borderRadius: s(2.5), padding: `${s(2.6)}px ${s(3)}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: s(2) }}>
            <div style={{ textAlign: 'start' }}>
              <div style={{ fontFamily: "'Outfit'", fontWeight: 800, fontSize: s(2), letterSpacing: s(0.5), opacity: 0.8, direction: 'ltr', textAlign: 'start' }}>COUPON</div>
              <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(4), lineHeight: 1.2 }}>{t.coupon}</div>
            </div>
            <Logo A={A} size={s(9)} style={{ boxShadow: `0 0 0 ${s(0.5)}px #fff` }} />
          </div>
        </div>
      </div>
    </>
  )
}
DoorHanger.bg = (c) => c.cream

/* ───────────────────────── 8. WELCOME TO BART ───────────────────────── */
export function Welcome({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  return (
    <>
      <div style={{ ...abs, insetInline: 0, top: 0, height: '62%', background: `linear-gradient(180deg, ${c.light} 0%, ${c.cream} 100%)` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: `${s(8)}px ${s(7)}px ${s(7)}px`, color: c.ink }}>
        <Wordmark A={A} tone="primary" h={s(5)} />
        <div style={{ fontFamily: f.body, fontSize: s(2.6), letterSpacing: ls(lang, s(0.8)), marginTop: s(2.5), color: c.primary, fontWeight: 700 }}>{t.kicker}</div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 15 : 14), lineHeight: lang === 'ar' ? 1.12 : 0.92, marginTop: s(2.5), letterSpacing: ls(lang, -s(0.5)) }}>
          <Lines text={t.headline} last={gradText(c, 100)} />
        </h1>
        <div style={{ flex: '1 1 0', minHeight: 0, width: '100%', position: 'relative', marginTop: s(2) }}>
          <Img src={A.hero} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }} />
        </div>
        {/* doormat */}
        <div style={{ width: '100%', perspective: s(60), marginTop: s(-1) }}>
          <div style={{
            margin: '0 auto', width: '82%', padding: `${s(3.2)}px ${s(2)}px`, borderRadius: s(2.5), transform: 'rotateX(38deg)', transformOrigin: 'top center',
            background: `repeating-linear-gradient(90deg, rgba(0,0,0,.09) 0 ${s(0.4)}px, transparent ${s(0.4)}px ${s(1.1)}px), repeating-linear-gradient(0deg, rgba(255,255,255,.06) 0 ${s(0.4)}px, transparent ${s(0.4)}px ${s(1.2)}px), ${c.primary}`,
            boxShadow: `inset 0 0 0 ${s(1.2)}px rgba(0,0,0,.15), 0 ${s(2)}px ${s(2)}px rgba(60,0,10,.25)`,
          }}>
            <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 11 : 11.5), lineHeight: 1.05, color: c.cream, letterSpacing: ls(lang, s(0.8)), textShadow: `0 ${s(0.3)}px 0 rgba(0,0,0,.2)` }}>{t.mat}</div>
          </div>
        </div>
        <p style={{ fontFamily: f.body, fontSize: s(3.5), lineHeight: 1.45, marginTop: s(3), maxWidth: s(76), fontWeight: 500 }}>{t.sub}</p>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: s(3), marginTop: s(4), background: '#fff', borderRadius: s(3), padding: `${s(2.4)}px ${s(3)}px`, boxShadow: `0 ${s(0.5)}px 0 ${c.light}`, textAlign: 'start' }}>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: s(2) }}>
            <Detail label={L.date} value={`${t.date} · ${t.time}`} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.8} />
            <Detail label={L.location} value={t.location} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.8} />
            <div style={{ gridColumn: '1/-1', fontFamily: f.body, fontWeight: 700, fontSize: s(2.8), color: c.primary }}>{t.offer}</div>
          </div>
          <QR src={qr} size={s(12)} radius={s(1)} />
        </div>
      </div>
    </>
  )
}
Welcome.bg = (c) => c.cream

/* ───────────────────────── 9. NEIGHBOR'S SPECIAL PASS ───────────────────────── */
export function NeighborPass({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const card = (
    <div style={{ width: s(80), height: s(50.5), borderRadius: s(4), position: 'relative', overflow: 'hidden', background: grad(c, 125), color: '#fff', boxShadow: `0 ${s(3)}px ${s(6)}px rgba(60,0,15,.35)`, direction: 'ltr' }}>
      <div style={{ ...abs, inset: 0, background: 'linear-gradient(120deg, transparent 25%, rgba(255,255,255,.28) 40%, transparent 55%)' }} />
      <div style={{ ...abs, width: s(60), height: s(60), borderRadius: '50%', border: `${s(5)}px solid rgba(255,255,255,.08)`, right: -s(20), top: -s(25) }} />
      <div style={{ ...abs, top: s(5), left: s(5), right: s(5), display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Wordmark A={A} tone="white" h={s(5.2)} />
        <span style={{ fontFamily: "'Outfit'", fontWeight: 800, fontSize: s(2.2), letterSpacing: s(0.5), opacity: 0.9 }}>NEIGHBOR PASS</span>
      </div>
      <div style={{ ...abs, top: s(17), left: s(5), width: s(10), height: s(7.5), borderRadius: s(1.4), background: 'linear-gradient(135deg,#f9e7c8,#d9b98a)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15)' }}>
        <div style={{ ...abs, inset: `${s(2.2)}px 0`, borderTop: '1px solid rgba(0,0,0,.25)', borderBottom: '1px solid rgba(0,0,0,.25)' }} />
      </div>
      <svg viewBox="0 0 24 24" style={{ position: 'absolute', top: s(18), left: s(17), width: s(5), height: s(5) }} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M8 7a7 7 0 0 1 0 10M12 4a11 11 0 0 1 0 16M4 10a3 3 0 0 1 0 4" /></svg>
      <div style={{ ...abs, left: s(5), bottom: s(11), fontFamily: "'IBM Plex Mono'", fontSize: s(3.4), letterSpacing: s(0.6), opacity: 0.95 }}>{t.number}</div>
      <div style={{ ...abs, left: s(5), right: s(5), bottom: s(4), display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
        <div style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(3.8), lineHeight: 1.1 }}>{t.name}</div>
        <div style={{ fontFamily: f.body, fontSize: s(2), opacity: 0.85, textAlign: 'end' }}>{t.valid}</div>
      </div>
    </div>
  )
  const perks = String(t.perks || '').split('\n').filter(Boolean)
  return (
    <>
      <div style={{ ...abs, inset: 0, background: `repeating-linear-gradient(135deg, transparent 0 ${s(3)}px, rgba(228,32,46,.05) ${s(3)}px ${s(6)}px)` }} />
      <div style={{ ...abs, inset: 0, display: 'flex', flexDirection: 'column', padding: `${s(8)}px ${s(8)}px ${s(7)}px`, color: c.ink }}>
        <div style={{ fontFamily: f.body, fontSize: s(2.6), letterSpacing: ls(lang, s(0.8)), color: c.primary, fontWeight: 700 }}>{t.kicker}</div>
        <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 15.5 : 14.5), lineHeight: lang === 'ar' ? 1.12 : 0.9, marginTop: s(2), letterSpacing: ls(lang, -s(0.5)) }}>
          <Lines text={t.headline} last={gradText(c, 100)} />
        </h1>
        <div style={{ flex: '1 1 0', minHeight: s(40), position: 'relative', margin: `${s(3)}px 0` }}>
          <div style={{ ...abs, left: '50%', top: '50%', transform: 'translate(-58%,-62%) rotate(-12deg) scale(.92)', opacity: 1 }}>
            <div style={{ width: s(80), height: s(50.5), borderRadius: s(4), background: c.cream, boxShadow: `0 ${s(2)}px ${s(4)}px rgba(60,0,15,.18)`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr' }}>
              <Logo A={A} size={s(22)} />
            </div>
          </div>
          <div style={{ ...abs, left: '50%', top: '50%', transform: 'translate(-44%,-40%) rotate(7deg)' }}>{card}</div>
        </div>
        <div style={{ display: 'grid', gap: s(1.8) }}>
          {perks.map((p, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: s(2), fontFamily: f.body, fontSize: s(3.3), fontWeight: 600 }}>
              <span style={{ width: s(4.4), height: s(4.4), borderRadius: '50%', background: c.primary, color: '#fff', display: 'grid', placeItems: 'center', fontSize: s(2.6), flex: 'none' }}>✓</span>
              {p}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: s(3), marginTop: s(4), borderTop: `${s(0.35)}px solid ${c.ink}`, paddingTop: s(3) }}>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: s(2) }}>
            <Detail label={L.date} value={`${t.date} · ${t.time}`} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.8} />
            <Detail label={L.location} value={t.location} u={u} lang={lang} f={f} color={c.ink} labelColor={c.primary} valueSize={2.8} />
          </div>
          <QR src={qr} size={s(12)} radius={s(1)} />
        </div>
      </div>
    </>
  )
}
NeighborPass.bg = (c) => c.light

/* ───────────────────────── 10. FROM BART TO OUR NEIGHBORS (postcard) ───────────────────────── */
export function Postcard({ t, lang, u, c, A, qr, L }) {
  const f = fonts(lang)
  const s = (n) => n * u
  const perf = `radial-gradient(circle at ${s(1.2)}px ${s(1.2)}px, transparent ${s(1)}px, #000 ${s(1.05)}px) -${s(1.2)}px -${s(1.2)}px / ${s(2.4)}px ${s(2.4)}px`
  return (
    <>
      <div style={{ ...abs, inset: 0, background: `repeating-linear-gradient(135deg, ${c.primary} 0 ${s(3)}px, #fff ${s(3)}px ${s(5)}px, ${c.secondary} ${s(5)}px ${s(8)}px, #fff ${s(8)}px ${s(10)}px)` }} />
      <div style={{ ...abs, inset: s(3.2), background: c.cream, borderRadius: s(1.5), display: 'flex', flexDirection: 'column', padding: `${s(6)}px ${s(6)}px ${s(5)}px`, color: c.ink, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: s(3) }}>
          <div>
            <div style={{ fontFamily: "'Outfit'", fontWeight: 800, fontSize: s(2.4), letterSpacing: s(0.8), color: c.primary, direction: 'ltr', textAlign: 'start' }}>POSTCARD · بطاقة بريدية</div>
            <h1 style={{ fontFamily: f.display, fontWeight: 900, fontSize: s(lang === 'ar' ? 12 : 11.5), lineHeight: lang === 'ar' ? 1.15 : 0.92, marginTop: s(2.5), letterSpacing: ls(lang, -s(0.4)) }}>
              <Lines text={t.headline} last={{ color: c.primary }} />
            </h1>
          </div>
          {/* stamp + postmark */}
          <div style={{ position: 'relative', flex: 'none', marginTop: s(1) }}>
            <div style={{ width: s(24), height: s(29), background: '#fff', WebkitMask: `linear-gradient(#000 0 0) content-box, ${perf}`, mask: `linear-gradient(#000 0 0) content-box, ${perf}`, padding: s(1.8), transform: 'rotate(3deg)', filter: `drop-shadow(0 ${s(0.5)}px ${s(0.8)}px rgba(0,0,0,.15))` }}>
              <div style={{ width: '100%', height: '100%', background: c.light, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: s(1.2), overflow: 'hidden' }}>
                <Img src={A.hero} style={{ width: '100%', flex: 1, minHeight: 0, objectFit: 'contain' }} />
                <div style={{ fontFamily: "'Outfit'", fontWeight: 900, fontSize: s(2.2), color: c.primary, direction: 'ltr' }}>BART. POST</div>
              </div>
            </div>
            <svg viewBox="0 0 120 120" style={{ position: 'absolute', width: s(22), height: s(22), left: '50%', marginLeft: -s(13), top: s(25), transform: 'rotate(-14deg)', opacity: 0.75, direction: 'ltr' }}>
              <defs><path id="pm" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1 -84 0" /></defs>
              <circle cx="60" cy="60" r="54" fill="none" stroke={c.ink} strokeWidth="3" />
              <circle cx="60" cy="60" r="32" fill="none" stroke={c.ink} strokeWidth="2" />
              <text fontFamily="Outfit" fontWeight="800" fontSize="13" fill={c.ink} letterSpacing="3"><textPath href="#pm">{t.postmark}</textPath></text>
              <text x="60" y="66" textAnchor="middle" fontFamily="Outfit" fontWeight="900" fontSize="16" fill={c.ink}>BART.</text>
              <path d="M110 50 q10 -6 20 0 t20 0 M110 62 q10 -6 20 0 t20 0 M110 74 q10 -6 20 0 t20 0" fill="none" stroke={c.ink} strokeWidth="3" />
            </svg>
          </div>
        </div>
        <div style={{ flex: '1 1 0', minHeight: 0, position: 'relative', margin: `${s(3)}px 0` }}>
          <div style={{ ...abs, inset: 0, background: c.light, borderRadius: s(2.5) }} />
          <div style={{ ...abs, inset: 0, backgroundImage: `radial-gradient(${c.cream} 1.4px, transparent 1.8px)`, backgroundSize: `${s(3)}px ${s(3)}px`, borderRadius: s(2.5), opacity: 0.8 }} />
          <Img src={A.hero} style={{ position: 'absolute', inset: `${s(2)}px`, width: `calc(100% - ${s(4)}px)`, height: `calc(100% - ${s(4)}px)`, objectFit: 'contain' }} />
          <div style={{ ...abs, bottom: s(2), insetInlineStart: s(2), background: c.primary, color: '#fff', fontFamily: f.body, fontWeight: 700, fontSize: s(2.6), padding: `${s(0.8)}px ${s(2.4)}px`, borderRadius: 99 }}>{t.offer}</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: s(4), alignItems: 'stretch' }}>
          <div style={{ fontFamily: f.serif, fontStyle: lang === 'ar' ? 'normal' : 'italic', fontSize: s(lang === 'ar' ? 4.2 : 4.6), lineHeight: lang === 'ar' ? 1.55 : 1.2, color: c.ink, borderInlineEnd: `${s(0.3)}px solid #e2c6cb`, paddingInlineEnd: s(3) }}>
            <Lines text={t.message} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: s(1.6), fontFamily: f.body }}>
            {[[L.for, t.to], [L.location, t.location], [L.date, `${t.date} · ${t.time}`]].map(([k, v], i) => (
              <div key={i} style={{ borderBottom: `${s(0.25)}px solid #d9bfc3`, paddingBottom: s(0.8) }}>
                <div style={{ fontSize: s(1.9), color: c.primary, fontWeight: 700, letterSpacing: ls(lang, s(0.3)) }}>{k}</div>
                <div style={{ fontSize: s(2.8), fontWeight: 600, lineHeight: 1.3 }}>{v}</div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'auto' }}>
              <Wordmark A={A} tone="primary" h={s(3.4)} />
              <QR src={qr} size={s(9)} radius={s(0.8)} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
Postcard.bg = (c) => c.cream
