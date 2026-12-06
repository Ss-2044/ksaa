import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { toPng, toJpeg, getFontEmbedCSS } from 'html-to-image'
import { jsPDF } from 'jspdf'

const loadImage = (src) =>
  new Promise((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = rej
    im.src = src
  })

/** Tint the original white wordmark (alpha kept) — the logo shape is never redrawn */
async function tint(src, color) {
  const im = await loadImage(src)
  const cv = document.createElement('canvas')
  cv.width = im.naturalWidth
  cv.height = im.naturalHeight
  const g = cv.getContext('2d')
  g.drawImage(im, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = color
  g.fillRect(0, 0, cv.width, cv.height)
  return cv.toDataURL('image/png')
}

export function useWordmarks(src, colors) {
  const [wm, setWm] = useState({ white: src, primary: src, ink: src, cream: src })
  useEffect(() => {
    let live = true
    Promise.all([tint(src, '#ffffff'), tint(src, colors.primary), tint(src, colors.ink), tint(src, colors.cream)]).then(
      ([white, primary, ink, cream]) => live && setWm({ white, primary, ink, cream })
    )
    return () => { live = false }
  }, [src, colors.primary, colors.ink, colors.cream])
  return wm
}

export function useQR(enabled, url, color) {
  const [qr, setQr] = useState(null)
  useEffect(() => {
    if (!enabled || !url) return setQr(null)
    let live = true
    QRCode.toDataURL(url, { margin: 0, width: 600, errorCorrectionLevel: 'M', color: { dark: color, light: '#ffffff' } })
      .then((d) => live && setQr(d))
      .catch(() => live && setQr(null))
    return () => { live = false }
  }, [enabled, url, color])
  return qr
}

export const readFile = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result)
    r.onerror = rej
    r.readAsDataURL(file)
  })

// embed only the fonts this artwork uses (cached per font set)
const fontCache = new Map()
async function opts(node, size) {
  await document.fonts.ready
  const fams = [...new Set([...node.querySelectorAll('*')].map((e) => getComputedStyle(e).fontFamily))].sort().join('|')
  if (!fontCache.has(fams)) fontCache.set(fams, await getFontEmbedCSS(node))
  const fontCSS = fontCache.get(fams)
  return {
    width: size.w,
    height: size.h,
    pixelRatio: size.pr,
    cacheBust: false,
    fontEmbedCSS: fontCSS,
    style: { transform: 'none', margin: '0' },
  }
}

// html-to-image occasionally drops images on the very first pass in Chromium/Safari: render twice
async function render(fn, node, size, extra = {}) {
  const o = { ...(await opts(node, size)), ...extra }
  await fn(node, o)
  return fn(node, o)
}

const download = (href, name) => {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export async function exportPNG(node, size, name) {
  const url = await render(toPng, node, size)
  download(url, `${name}.png`)
  return url
}

export async function exportJPG(node, size, name, bg = '#ffffff') {
  const url = await render(toJpeg, node, size, { quality: 0.95, backgroundColor: bg })
  download(url, `${name}.jpg`)
  return url
}

async function pdfDoc(node, size) {
  const pr = Math.max(size.pr, 2)
  const url = await render(toJpeg, node, { ...size, pr }, { quality: 0.96, backgroundColor: '#ffffff' })
  const [pw, ph, unit] = size.mm ? [...size.mm, 'mm'] : [size.w * 0.75, size.h * 0.75, 'pt']
  const pdf = new jsPDF({ orientation: pw > ph ? 'l' : 'p', unit, format: [pw, ph], compress: true })
  pdf.addImage(url, 'JPEG', 0, 0, pw, ph, undefined, 'FAST')
  return { pdf, url, pw, ph, unit }
}

export async function exportPDF(node, size, name) {
  const { pdf } = await pdfDoc(node, size)
  pdf.save(`${name}.pdf`)
}

export async function printDesign(node, size) {
  const url = await render(toPng, node, { ...size, pr: Math.max(size.pr, 2) })
  const [pw, ph] = size.mm ? size.mm.map((v) => `${v}mm`) : [`${size.w * 0.75}pt`, `${size.h * 0.75}pt`]
  const fr = document.createElement('iframe')
  fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  document.body.appendChild(fr)
  const d = fr.contentDocument
  d.open()
  d.write(`<!doctype html><html><head><style>@page{size:${pw} ${ph};margin:0}html,body{margin:0;padding:0}img{display:block;width:${pw};height:${ph}}</style></head><body><img src="${url}"></body></html>`)
  d.close()
  const img = d.querySelector('img')
  await (img.complete ? Promise.resolve() : new Promise((r) => (img.onload = r)))
  fr.contentWindow.focus()
  fr.contentWindow.print()
  setTimeout(() => fr.remove(), 60000)
}
