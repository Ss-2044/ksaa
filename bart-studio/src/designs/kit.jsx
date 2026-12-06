import React from 'react'

export const fonts = (lang) => ({
  display: lang === 'ar' ? "'Cairo', sans-serif" : "'Outfit', sans-serif",
  body: lang === 'ar' ? "'IBM Plex Sans Arabic', sans-serif" : "'Outfit', sans-serif",
  serif: lang === 'ar' ? "'Aref Ruqaa', serif" : "'Instrument Serif', serif",
  mono: lang === 'ar' ? "'IBM Plex Sans Arabic', sans-serif" : "'IBM Plex Mono', monospace",
  latin: "'Outfit', sans-serif",
})

// Arabic must never be letter-spaced (breaks the joins)
export const ls = (lang, v) => (lang === 'ar' ? 0 : v)

export const grad = (c, angle = 135) =>
  `linear-gradient(${angle}deg, ${c.primary} 0%, ${c.secondary} 55%, ${c.accent} 100%)`

export const gradText = (c, angle = 100) => ({
  background: grad(c, angle),
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
})

/** split "a\nb" into block lines; optional style for the last line */
export function Lines({ text, last, lineStyle }) {
  const arr = String(text || '').split('\n')
  return arr.map((l, i) => (
    <span key={i} style={{ display: 'block', ...(lineStyle || {}), ...(i === arr.length - 1 && last ? last : {}), ...(i === arr.length - 1 && last && last.backgroundClip ? { paddingBottom: '.22em', marginBottom: '-.22em', paddingInline: '.06em', marginInline: '-.06em' } : {}) }}>
      {l || ' '}
    </span>
  ))
}

export const Img = ({ src, style }) =>
  src ? <img src={src} alt="" draggable={false} style={{ display: 'block', ...style }} /> : null

/** The original BART. wordmark, tinted (never redrawn) */
export const Wordmark = ({ A, tone = 'white', h, style }) => (
  <Img src={A.wm[tone] || A.wm.white} style={{ height: h, width: 'auto', ...style }} />
)

export const Logo = ({ A, size, style }) => (
  <Img src={A.logo} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', ...style }} />
)

export function QR({ src, size, label, color, style, labelStyle, radius }) {
  if (!src) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.06, ...style }}>
      <div style={{ background: '#fff', padding: size * 0.06, borderRadius: radius ?? size * 0.1, lineHeight: 0 }}>
        <img src={src} alt="QR" style={{ width: size, height: size, display: 'block' }} />
      </div>
      {label ? <span style={{ fontSize: size * 0.11, color, lineHeight: 1.2, textAlign: 'center', ...labelStyle }}>{label}</span> : null}
    </div>
  )
}

// deterministic barcode
const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 1, 3, 1, 2]
export function Barcode({ w, h, color = '#000' }) {
  let x = 0
  const rects = []
  BARS.forEach((b, i) => {
    if (i % 2 === 0) rects.push(<rect key={i} x={x} y={0} width={b} height={10} fill={color} />)
    x += b
  })
  return (
    <svg viewBox={`0 0 ${x} 10`} preserveAspectRatio="none" style={{ width: w, height: h, display: 'block' }}>
      {rects}
    </svg>
  )
}

export function Detail({ label, value, u, lang, f, color, labelColor, align, valueSize = 3.4 }) {
  return (
    <div style={{ textAlign: align, minWidth: 0 }}>
      <div style={{ fontFamily: f.body, fontSize: u * 2, letterSpacing: ls(lang, u * 0.35), color: labelColor, marginBottom: u * 0.6, fontWeight: 500 }}>
        {label}
      </div>
      <div style={{ fontFamily: f.body, fontSize: u * valueSize, fontWeight: 700, color, lineHeight: 1.25 }}>{value}</div>
    </div>
  )
}

export const Spacer = ({ grow = 1, min = 0 }) => <div style={{ flex: `${grow} 1 0`, minHeight: min }} />

export const Sparkle = ({ size, color, style }) => (
  <svg viewBox="0 0 40 40" style={{ width: size, height: size, display: 'block', ...style }}>
    <path d="M20 0l4.5 15.5L40 20l-15.5 4.5L20 40l-4.5-15.5L0 20l15.5-4.5z" fill={color} />
  </svg>
)
