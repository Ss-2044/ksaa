import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Download, FileImage, FileText, Printer, Upload, RotateCcw, QrCode, Image as ImageIcon, Palette, Type,
  Languages, Maximize2, Sparkles, Users, Home, Trash2, Loader2, Check, CalendarDays, Clock, MapPin, User,
} from 'lucide-react'
import { ASSETS, DEFAULT_COLORS, COLOR_LABELS, SIZES, DATA_DEFAULTS, LABELS } from './brand.js'
import { DESIGNS, GROUPS, defaultTexts } from './designs/index.js'
import { useWordmarks, useQR, readFile, exportPNG, exportJPG, exportPDF, printDesign } from './lib/studio.js'

/* ────────── the design frame, rendered at native pixel size ────────── */
function Frame({ design, size, lang, texts, data, colors, A, qr, bg, frameRef }) {
  const { w, h } = size
  const u = Math.min(w, h * 0.6) / 100
  const t = { ...defaultTexts(design, lang), ...texts, ...data }
  const Comp = design.Comp
  return (
    <div
      ref={frameRef}
      className="design-root"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      lang={lang}
      style={{ width: w, height: h, position: 'relative', overflow: 'hidden', background: Comp.bg(colors), WebkitFontSmoothing: 'antialiased' }}
    >
      {bg.src ? (
        <img src={bg.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: bg.opacity }} />
      ) : null}
      <Comp t={t} lang={lang} u={u} c={colors} A={A} qr={qr} L={LABELS[lang]} w={w} h={h} />
    </div>
  )
}

/* scale a native-size frame to fit a box */
function Fit({ size, maxW, maxH, children, className = '' }) {
  const k = Math.min(maxW / size.w, maxH / size.h)
  return (
    <div className={className} style={{ width: size.w * k, height: size.h * k, position: 'relative', flex: 'none' }}>
      <div style={{ width: size.w, height: size.h, transform: `scale(${k})`, transformOrigin: 'top left', position: 'absolute', top: 0, left: 0 }}>
        {children}
      </div>
    </div>
  )
}

function useBox(ref) {
  const [box, setBox] = useState({ w: 600, h: 800 })
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return box
}

/* ────────── small UI atoms ────────── */
const Section = ({ icon: Icon, title, children, right }) => (
  <section className="border-b border-white/5 px-5 py-5">
    <div className="mb-3.5 flex items-center justify-between">
      <h3 className="flex items-center gap-2 text-[13px] font-bold text-white/90">
        <Icon size={15} className="text-[#ff5a7a]" /> {title}
      </h3>
      {right}
    </div>
    <div className="space-y-3">{children}</div>
  </section>
)

const inputCls =
  'w-full rounded-xl border border-white/10 bg-white/[.04] px-3 py-2.5 text-[13px] text-white placeholder-white/30 outline-none transition focus:border-[#ff5a7a]/70 focus:bg-white/[.07]'

function Field({ label, value, onChange, multiline, icon: Icon, dir }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-white/50">
        {Icon ? <Icon size={12} /> : null}
        {label}
      </span>
      {multiline ? (
        <textarea dir={dir} rows={Math.max(2, String(value).split('\n').length)} className={inputCls + ' resize-y leading-relaxed'} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input dir={dir} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

function UploadBtn({ label, onFile, current, onClear }) {
  const ref = useRef()
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => ref.current.click()} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[.03] px-3 py-2.5 text-[12.5px] text-white/70 transition hover:border-[#ff5a7a]/60 hover:text-white">
        {current ? <img src={current} className="h-6 w-6 rounded-md object-cover" alt="" /> : <Upload size={14} />}
        {label}
      </button>
      {current ? (
        <button onClick={onClear} title="حذف" className="rounded-xl border border-white/10 p-2.5 text-white/50 hover:text-white">
          <Trash2 size={14} />
        </button>
      ) : null}
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files[0]; if (f) onFile(await readFile(f)); e.target.value = '' }} />
    </div>
  )
}

function Seg({ options, value, onChange }) {
  return (
    <div className="flex rounded-xl bg-white/[.05] p-1">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)} className={`flex-1 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${value === o.v ? 'bg-white text-[#2a0d12] shadow' : 'text-white/60 hover:text-white'}`}>
          {o.l}
        </button>
      ))}
    </div>
  )
}

/* ────────── app ────────── */
const Q = new URLSearchParams(location.search)

export default function App() {
  const [designId, setDesignId] = useState(Q.get('design') || 'vip')
  const design = DESIGNS.find((d) => d.id === designId)
  const [lang, setLang] = useState(Q.get('lang') || 'ar')
  const [sizeId, setSizeId] = useState(Q.get('size') || design.defaultSize)
  const [texts, setTexts] = useState({}) // texts[designId][lang][key]
  const [data, setData] = useState(DATA_DEFAULTS)
  const [colors, setColors] = useState(DEFAULT_COLORS)
  const [logo, setLogo] = useState(null)
  const [hero, setHero] = useState('storefront')
  const [heroUpload, setHeroUpload] = useState(null)
  const [bg, setBg] = useState({ src: null, opacity: 0.25 })
  const [qrOn, setQrOn] = useState(true)
  const [qrUrl, setQrUrl] = useState('https://maps.google.com/?q=BART+Tuwaiq+Riyadh')
  const [busy, setBusy] = useState(null)
  const [done, setDone] = useState(null)

  const size = SIZES[sizeId]
  const wm = useWordmarks(ASSETS.wordmark, colors)
  const qr = useQR(qrOn, qrUrl, colors.ink)
  const A = useMemo(
    () => ({
      wm,
      logo: logo || ASSETS.logoCircle,
      hero: heroUpload && hero === 'upload' ? heroUpload : hero === 'people' ? ASSETS.storefrontPeople : ASSETS.storefront,
    }),
    [wm, logo, hero, heroUpload]
  )

  const curTexts = texts[designId]?.[lang] || {}
  const setText = (k, v) => setTexts((s) => ({ ...s, [designId]: { ...s[designId], [lang]: { ...(s[designId]?.[lang] || {}), [k]: v } } }))
  const setD = (k, v) => setData((s) => ({ ...s, [lang]: { ...s[lang], [k]: v } }))

  const pick = (id) => {
    setDesignId(id)
    setSizeId(DESIGNS.find((d) => d.id === id).defaultSize)
  }

  const stageRef = useRef()
  const box = useBox(stageRef)
  const frameRef = useRef()
  const fileName = `BART-${design.id}-${sizeId}-${lang}`

  const run = async (kind, fn) => {
    setBusy(kind)
    try {
      await fn()
      setDone(kind)
      setTimeout(() => setDone(null), 1800)
    } catch (e) {
      console.error(e)
      alert('صار خطأ أثناء التصدير: ' + e.message)
    } finally {
      setBusy(null)
    }
  }

  const common = { size, lang, data: data[lang], colors, A, qr, bg }

  // ?frame=1 → render only the artwork at native size (used for automated checks)
  if (Q.get('frame')) return <Frame design={design} {...common} texts={curTexts} frameRef={frameRef} />

  return (
    <div dir="rtl" className="flex h-screen flex-col bg-[#120609] text-white" style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      {/* top bar */}
      <header className="flex h-16 flex-none items-center justify-between border-b border-white/5 px-5">
        <div className="flex items-center gap-3">
          <img src={ASSETS.logoCircle} className="h-9 w-9 rounded-full" alt="BART." />
          <div>
            <div className="text-[15px] font-bold leading-tight">استوديو دعوات بارت</div>
            <div className="text-[11px] text-white/40" style={{ fontFamily: 'Outfit' }}>BART. Invitation Studio</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <Languages size={15} className="text-white/40" />
            <Seg value={lang} onChange={setLang} options={[{ v: 'ar', l: 'العربية' }, { v: 'en', l: 'English' }]} />
          </div>
          {[
            { k: 'png', l: 'PNG', I: FileImage, fn: () => exportPNG(frameRef.current, size, fileName) },
            { k: 'jpg', l: 'JPG', I: ImageIcon, fn: () => exportJPG(frameRef.current, size, fileName) },
            { k: 'pdf', l: 'PDF للطباعة', I: FileText, fn: () => exportPDF(frameRef.current, size, fileName) },
            { k: 'print', l: 'طباعة', I: Printer, fn: () => printDesign(frameRef.current, size) },
          ].map(({ k, l, I, fn }, i) => (
            <button
              key={k}
              data-export={k}
              disabled={!!busy}
              onClick={() => run(k, fn)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12.5px] font-bold transition disabled:opacity-60 ${i === 0 ? 'bg-gradient-to-l from-[#E4202E] to-[#EC3474] text-white shadow-lg shadow-[#E4202E]/25 hover:brightness-110' : 'border border-white/10 bg-white/[.04] text-white/80 hover:bg-white/[.09]'}`}
            >
              {busy === k ? <Loader2 size={14} className="animate-spin" /> : done === k ? <Check size={14} /> : <I size={14} />}
              {l}
            </button>
          ))}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* gallery */}
        <aside className="w-[244px] flex-none overflow-y-auto border-l border-white/5 px-4 py-4">
          {GROUPS.map((g) => (
            <div key={g.id} className="mb-5">
              <div className="mb-3 flex items-center gap-2 px-1 text-[11.5px] font-bold text-white/45">
                {g.id === 'influencers' ? <Sparkles size={13} /> : <Home size={13} />}
                {g.ar}
                <span className="text-white/25" style={{ fontFamily: 'Outfit' }}>· {g.en}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {DESIGNS.filter((d) => d.group === g.id).map((d, i) => {
                  const ts = SIZES.post
                  return (
                    <button key={d.id} data-design={d.id} onClick={() => pick(d.id)} className={`group text-start ${designId === d.id ? '' : 'opacity-75 hover:opacity-100'}`}>
                      <div className={`overflow-hidden rounded-xl ring-2 transition ${designId === d.id ? 'ring-[#ff5a7a]' : 'ring-white/5 group-hover:ring-white/20'}`}>
                        <Fit size={ts} maxW={100} maxH={100}>
                          <Frame design={d} {...common} size={ts} texts={texts[d.id]?.[lang]} />
                        </Fit>
                      </div>
                      <div className="mt-1.5 truncate text-[11px] font-semibold text-white/75">
                        <span className="text-white/30" style={{ fontFamily: 'Outfit' }}>{String(i + 1).padStart(2, '0')} </span>
                        {d.title.ar}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* stage */}
        <main className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex flex-none items-center justify-between px-6 pt-4">
            <div>
              <div className="text-[18px] font-bold">{design.title.ar}</div>
              <div className="text-[12px] text-white/40" style={{ fontFamily: 'Outfit' }}>
                {design.title.en} · {size.label} · {size.sub}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-1.5">
              {Object.entries(SIZES).map(([k, s]) => (
                <button key={k} data-size={k} onClick={() => setSizeId(k)} className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition ${sizeId === k ? 'bg-white text-[#2a0d12]' : 'bg-white/[.05] text-white/60 hover:text-white'}`} style={{ fontFamily: 'Outfit' }}>
                  {s.label.replace('Instagram ', '').replace(' Invitation', '')}
                </button>
              ))}
            </div>
          </div>
          <div ref={stageRef} className="relative min-h-0 flex-1" style={{ background: 'radial-gradient(60% 60% at 50% 45%, #2a0d14 0%, #120609 70%)' }}>
            <div className="absolute inset-0 flex items-center justify-center p-8">
              <div className="shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)]" dir="ltr">
                <Fit size={size} maxW={Math.max(100, box.w - 64)} maxH={Math.max(100, box.h - 64)}>
                  <Frame design={design} {...common} texts={curTexts} frameRef={frameRef} />
                </Fit>
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center">
              <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[11px] text-white/50" style={{ fontFamily: 'Outfit' }}>
                <Maximize2 size={11} /> {size.w * size.pr} × {size.h * size.pr}px {size.mm ? `· ${size.mm[0]}×${size.mm[1]}mm` : ''}
              </span>
            </div>
          </div>
        </main>

        {/* editor */}
        <aside className="w-[340px] flex-none overflow-y-auto border-r border-white/5 bg-white/[.015]">
          <div className="px-5 pt-4 md:hidden">
            <Seg value={lang} onChange={setLang} options={[{ v: 'ar', l: 'العربية' }, { v: 'en', l: 'English' }]} />
          </div>

          <Section icon={User} title="بيانات الدعوة" right={<span className="text-[10.5px] text-white/30">{lang === 'ar' ? 'عربي' : 'English'}</span>}>
            <Field icon={User} label="اسم المدعو" value={data[lang].name} onChange={(v) => setD('name', v)} dir={lang === 'ar' ? 'rtl' : 'ltr'} />
            <div className="grid grid-cols-2 gap-2.5">
              <Field icon={CalendarDays} label="التاريخ" value={data[lang].date} onChange={(v) => setD('date', v)} dir={lang === 'ar' ? 'rtl' : 'ltr'} />
              <Field icon={Clock} label="الوقت" value={data[lang].time} onChange={(v) => setD('time', v)} dir={lang === 'ar' ? 'rtl' : 'ltr'} />
            </div>
            <Field icon={MapPin} label="الموقع" value={data[lang].location} onChange={(v) => setD('location', v)} dir={lang === 'ar' ? 'rtl' : 'ltr'} />
          </Section>

          <Section
            icon={Type}
            title="نصوص التصميم"
            right={
              <button onClick={() => setTexts((s) => ({ ...s, [designId]: { ...s[designId], [lang]: {} } }))} className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white">
                <RotateCcw size={11} /> افتراضي
              </button>
            }
          >
            {design.fields.map((f) => (
              <Field key={f.key + lang} label={f.label} multiline={f.multiline} value={curTexts[f.key] ?? f.def[lang]} onChange={(v) => setText(f.key, v)} dir={lang === 'ar' ? 'rtl' : 'ltr'} />
            ))}
          </Section>

          <Section
            icon={Palette}
            title="الألوان"
            right={
              <button onClick={() => setColors(DEFAULT_COLORS)} className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white">
                <RotateCcw size={11} /> ألوان بارت
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(DEFAULT_COLORS).map((k) => (
                <label key={k} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-2 py-1.5">
                  <input type="color" value={colors[k]} onChange={(e) => setColors((s) => ({ ...s, [k]: e.target.value }))} className="h-7 w-7 flex-none cursor-pointer rounded-lg" />
                  <span className="truncate text-[11.5px] text-white/65">{COLOR_LABELS[k]}</span>
                </label>
              ))}
            </div>
          </Section>

          <Section icon={ImageIcon} title="الشعار والصور">
            <div>
              <div className="mb-1.5 text-[11.5px] text-white/50">الشعار الدائري</div>
              <UploadBtn label={logo ? 'تغيير الشعار' : 'رفع شعار جديد'} current={logo} onFile={setLogo} onClear={() => setLogo(null)} />
            </div>
            <div>
              <div className="mb-1.5 text-[11.5px] text-white/50">صورة المحل</div>
              <Seg value={hero} onChange={setHero} options={[{ v: 'storefront', l: 'الكشك' }, { v: 'people', l: 'مع الناس' }, ...(heroUpload ? [{ v: 'upload', l: 'صورتي' }] : [])]} />
              <div className="mt-2">
                <UploadBtn label="رفع صورة بديلة (PNG شفاف أفضل)" current={heroUpload} onFile={(d) => { setHeroUpload(d); setHero('upload') }} onClear={() => { setHeroUpload(null); setHero('storefront') }} />
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-[11.5px] text-white/50">صورة خلفية</div>
              <UploadBtn label="رفع خلفية" current={bg.src} onFile={(src) => setBg((b) => ({ ...b, src }))} onClear={() => setBg((b) => ({ ...b, src: null }))} />
              {bg.src ? (
                <label className="mt-2 flex items-center gap-3 text-[11.5px] text-white/50">
                  الشفافية
                  <input type="range" min="0.05" max="1" step="0.05" value={bg.opacity} onChange={(e) => setBg((b) => ({ ...b, opacity: +e.target.value }))} className="flex-1 accent-[#ff5a7a]" />
                </label>
              ) : null}
            </div>
          </Section>

          <Section
            icon={QrCode}
            title="رمز QR"
            right={
              <button onClick={() => setQrOn((v) => !v)} className={`relative h-5 w-9 rounded-full transition ${qrOn ? 'bg-[#E4202E]' : 'bg-white/15'}`} aria-label="QR">
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${qrOn ? 'right-0.5' : 'right-[18px]'}`} />
              </button>
            }
          >
            {qrOn ? <Field label="الرابط (لوكيشن قوقل ماب مثلاً)" value={qrUrl} onChange={setQrUrl} dir="ltr" /> : <div className="text-[12px] text-white/35">الرمز مخفي من التصميم</div>}
          </Section>

          <div className="px-5 py-5 text-[11px] leading-relaxed text-white/30">
            <Download size={12} className="mb-1 inline" /> التنزيل بالمقاس الأصلي: Story وPost وDigital بدقة 1x، وA5 وعلّاقة الباب بدقة 300dpi. ملف PDF بالمقاس الحقيقي (مم) وجاهز للمطبعة.
          </div>
        </aside>
      </div>
    </div>
  )
}
