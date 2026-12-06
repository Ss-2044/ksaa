import logoCircle from './assets/logo-circle.png'
import wordmark from './assets/wordmark.png'
import storefront from './assets/storefront.png'
import storefrontPeople from './assets/storefront-people.png'

export const ASSETS = { logoCircle, wordmark, storefront, storefrontPeople }

// Sampled from the BART. logo + storefront artwork
export const DEFAULT_COLORS = {
  primary: '#E4202E',   // strong red
  secondary: '#EC3474', // pink
  accent: '#C42FD0',    // fuchsia / violet edge of the logo
  light: '#F8D7DC',     // storefront blush
  cream: '#FBF3EC',     // paper
  ink: '#2A0D12',       // deep wine for text
}

export const COLOR_LABELS = {
  primary: 'الأحمر الأساسي',
  secondary: 'الوردي',
  accent: 'الفوشيا',
  light: 'الوردي الفاتح',
  cream: 'الكريمي',
  ink: 'لون النص الداكن',
}

// base = px rendered in the DOM; pr = export pixel ratio; mm = physical size for PDF
export const SIZES = {
  story: { label: 'Instagram Story', sub: '1080 × 1920', w: 1080, h: 1920, pr: 1 },
  post: { label: 'Instagram Post', sub: '1080 × 1080', w: 1080, h: 1080, pr: 1 },
  digital: { label: 'Digital Invitation', sub: '1200 × 1600', w: 1200, h: 1600, pr: 1 },
  a5: { label: 'Printed A5', sub: '148 × 210 mm · 300dpi', w: 874, h: 1240, pr: 2, mm: [148, 210] },
  hanger: { label: 'Door Hanger', sub: '4.25 × 11 in · 300dpi', w: 638, h: 1650, pr: 2, mm: [108, 279.4] },
}

export const DATA_DEFAULTS = {
  ar: { name: 'اسم المدعو', date: 'الخميس ١٨ ديسمبر', time: '٤ – ١١ مساءً', location: 'فرع طويق، الرياض' },
  en: { name: 'Guest Name', date: 'Thu, 18 Dec', time: '4 – 11 PM', location: 'Tuwaiq Branch, Riyadh' },
}

export const LABELS = {
  ar: { date: 'التاريخ', time: 'الوقت', location: 'الموقع', for: 'إلى', scan: 'امسح للوكيشن', guest: 'مرافق', coffee: 'قهوة', dessert: 'حلا' },
  en: { date: 'DATE', time: 'TIME', location: 'LOCATION', for: 'FOR', scan: 'SCAN FOR LOCATION', guest: 'GUEST', coffee: 'COFFEE', dessert: 'DESSERT' },
}
