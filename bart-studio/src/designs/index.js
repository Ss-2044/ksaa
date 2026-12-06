import { VIP, PRBox, AccessPass, OrderReady, Personal } from './influencers.jsx'
import { Spotlight, Polaroid, BigDate, Arch, MapPin, Bubbles } from './extra.jsx'
import { HelloNeighbors, DoorHanger, Welcome, NeighborPass, Postcard } from './neighbors.jsx'

const F = (key, label, ar, en, multiline = false) => ({ key, label, multiline, def: { ar, en } })

export const GROUPS = [
  { id: 'influencers', ar: 'المؤثرين والمعلنين', en: 'Influencers' },
  { id: 'neighbors', ar: 'الجيران', en: 'Neighbors' },
]

export const DESIGNS = [
  {
    id: 'vip', group: 'influencers', Comp: VIP, defaultSize: 'story',
    title: { ar: 'دعوة VIP', en: 'VIP Invitation' },
    fields: [
      F('kicker', 'سطر علوي', 'دعوة خاصة · VIP', 'PRIVATE INVITATION · VIP'),
      F('headline', 'العنوان', 'أنت\nمدعو.', "YOU'RE\nINVITED.", true),
      F('sub', 'نص فرعي', 'تجربة جديدة بانتظارك.. شرفنا في افتتاح بارت والضيافة علينا', 'A new experience is waiting. Be our guest at the opening of BART.'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
      F('footer', 'تذييل', 'الدعوة شخصية · +١ ضيف', 'Personal invite · +1 guest'),
    ],
  },
  {
    id: 'prbox', group: 'influencers', Comp: PRBox, defaultSize: 'story',
    title: { ar: 'صندوق بارت', en: 'BART PR Box' },
    fields: [
      F('kicker', 'سطر علوي', 'وصلك شي من بارت', 'SOMETHING FOR YOU'),
      F('headline', 'العنوان', 'افتحها..\nالضيافة علينا', 'OPEN IT.\nIT’S ON US.', true),
      F('card', 'نص البطاقة', 'قهوة + حلا\nلك ولشخص معك', 'Coffee + Dessert\nfor you & a friend', true),
      F('sub', 'نص فرعي', 'دعوة خاصة لافتتاح بارت.. فرع طويق', 'A private invitation to the opening of BART.'),
    ],
  },
  {
    id: 'pass', group: 'influencers', Comp: AccessPass, defaultSize: 'story',
    title: { ar: 'بطاقة دخول المبدعين', en: 'Creator Access Pass' },
    fields: [
      F('chip', 'شارة', 'CREATOR', 'CREATOR'),
      F('headline', 'العنوان', 'دخول\nخاص', 'ALL\nACCESS', true),
      F('role', 'الصفة', 'صانع محتوى', 'Content Creator'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'order', group: 'influencers', Comp: OrderReady, defaultSize: 'story',
    title: { ar: 'طلبك جاهز', en: 'Your Order Is Ready' },
    fields: [
      F('kicker', 'سطر علوي', 'بارت ينادي عليك', 'BART. IS CALLING YOU.'),
      F('headline', 'العنوان', 'طلبك\nجاهز!', 'YOUR ORDER\nIS READY!', true),
      F('order', 'رقم الطلب', '0001', '0001'),
      F('items', 'الأصناف (صنف | كمية)', 'قهوة مختصة | ×٢\nحلا بارت | ×٢', 'Specialty Coffee | ×2\nBART Dessert | ×2', true),
      F('totalLabel', 'عنوان المجموع', 'المجموع', 'TOTAL'),
      F('total', 'المجموع', 'علينا ♥', 'ON US ♥'),
      F('footer', 'تذييل', 'شكراً لأنك معنا', 'THANK YOU FOR COMING'),
    ],
  },
  {
    id: 'personal', group: 'influencers', Comp: Personal, defaultSize: 'post',
    title: { ar: 'دعوة شخصية', en: 'Personal Invitation' },
    fields: [
      F('kicker', 'سطر علوي', 'دعوة شخصية', 'PERSONAL INVITATION'),
      F('headline', 'العنوان', 'شرفنا\nفي بارت..', 'COME SAY\nHELLO.', true),
      F('bubble', 'فقاعة الكلام', 'حياك', 'Hey'),
      F('sub', 'نص فرعي', 'افتتاح بارت فرع طويق.. والضيافة علينا', 'BART. Tuwaiq is opening — and it’s on us.'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
      F('footer', 'تذييل', '@bart.sa', '@bart.sa'),
    ],
  },
  {
    id: 'spotlight', group: 'influencers', Comp: Spotlight, defaultSize: 'story',
    title: { ar: 'تحت الأضواء', en: 'Spotlight' },
    fields: [
      F('kicker', 'سطر علوي', 'دعوة خاصة', 'PRIVATE INVITATION'),
      F('headline', 'العنوان', 'شرفونا في بارت..\nفرع طويق', 'BART. IS\nCALLING YOU.', true),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'polaroid', group: 'influencers', Comp: Polaroid, defaultSize: 'story',
    title: { ar: 'صورة فورية', en: 'Polaroid' },
    fields: [
      F('kicker', 'سطر علوي', 'افتتاح فرع طويق', 'TUWAIQ OPENING'),
      F('headline', 'العنوان', 'شرفونا\nفي بارت..', 'SAVE THE\nMOMENT.', true),
      F('caption', 'تعليق الصورة', 'مكانك محجوز يا', 'Saved a spot for'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'bigdate', group: 'influencers', Comp: BigDate, defaultSize: 'story',
    title: { ar: 'موعدنا', en: 'Big Date' },
    fields: [
      F('headline', 'العنوان', 'موعدنا في بارت', 'SEE YOU AT BART.'),
      F('day', 'اليوم (رقم كبير)', '18', '18'),
      F('month', 'الشهر', 'ديسمبر', 'DECEMBER'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'hello', group: 'neighbors', Comp: HelloNeighbors, defaultSize: 'story',
    title: { ar: 'حياكم يا جيران', en: 'Hello Neighbors' },
    fields: [
      F('kicker', 'سطر علوي', 'جاركم الجديد', 'YOUR NEW NEIGHBOR'),
      F('headline', 'العنوان', 'حياكم\nيا جيران!', 'HELLO\nNEIGHBORS!', true),
      F('sub', 'نص فرعي', 'مكانكم المفضل الجديد صار جنبكم.', 'Your new favorite spot is here.'),
      F('offer', 'الملصق', 'قهوة + حلا\nلشخصين\nعلينا', 'COFFEE +\nDESSERT\nFOR 2', true),
    ],
  },
  {
    id: 'hanger', group: 'neighbors', Comp: DoorHanger, defaultSize: 'hanger',
    title: { ar: 'علّاقة الباب', en: 'Door Hanger' },
    fields: [
      F('kicker', 'سطر علوي', 'من جاركم', 'FROM NEXT DOOR'),
      F('headline', 'العنوان', 'ازعجونا\nلو سمحتم!', 'PLEASE\nDISTURB.', true),
      F('sub', 'نص فرعي', 'جيراننا.. حقكم علينا كبير', 'Your new favorite spot is right next door.'),
      F('coupon', 'الكوبون', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'welcome', group: 'neighbors', Comp: Welcome, defaultSize: 'digital',
    title: { ar: 'أهلاً في بارت', en: 'Welcome to BART' },
    fields: [
      F('kicker', 'سطر علوي', 'افتتاح فرع طويق', 'NOW OPEN · TUWAIQ'),
      F('headline', 'العنوان', 'أهلاً\nبجيراننا.', 'WELCOME,\nNEIGHBOR.', true),
      F('mat', 'كلمة الدعّاسة', 'حيّاكم', 'WELCOME'),
      F('sub', 'نص فرعي', 'بابنا مفتوح لكم.. والضيافة علينا.', 'Our door is open — and the first round is on us.'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'npass', group: 'neighbors', Comp: NeighborPass, defaultSize: 'post',
    title: { ar: 'بطاقة الجار', en: "Neighbor's Special Pass" },
    fields: [
      F('kicker', 'سطر علوي', 'لأهل الحي فقط', 'FOR NEIGHBORS ONLY'),
      F('headline', 'العنوان', 'بطاقة\nالجار.', 'YOUR\nNEIGHBOR PASS.', true),
      F('number', 'رقم البطاقة', '0000 1111 2024 0001', '0000 1111 2024 0001'),
      F('valid', 'الصلاحية', 'صالحة أسبوع الافتتاح', 'VALID OPENING WEEK'),
      F('perks', 'المزايا (سطر لكل ميزة)', 'قهوة + حلا لشخصين\nأولوية في الطابور\nمفاجآت للجيران', 'Coffee + Dessert for two\nSkip-the-line priority\nNeighbor surprises', true),
    ],
  },
  {
    id: 'postcard', group: 'neighbors', Comp: Postcard, defaultSize: 'a5',
    title: { ar: 'من بارت لجيراننا', en: 'From BART to Our Neighbors' },
    fields: [
      F('headline', 'العنوان', 'من بارت..\nلجيراننا.', 'FROM BART.\nTO OUR\nNEIGHBORS.', true),
      F('message', 'الرسالة', 'جيراننا الأعزاء،\nحقكم علينا كبير..\nننتظركم!', 'Dear neighbors,\nthe coffee is on us.\nSee you soon!', true),
      F('to', 'إلى', 'أهل الحي الكرام', 'Our dear neighbors'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
      F('postmark', 'الختم', 'TUWAIQ · RIYADH · OPENING · ', 'TUWAIQ · RIYADH · OPENING · '),
    ],
  },
  {
    id: 'arch', group: 'neighbors', Comp: Arch, defaultSize: 'story',
    title: { ar: 'نافذة الجيران', en: 'Arch Window' },
    fields: [
      F('kicker', 'سطر علوي', 'السلام عليكم يا جيران', 'HELLO NEIGHBORS!'),
      F('headline', 'العنوان', 'جيراننا الأعزاء..\nحقكم علينا كبير!', 'YOUR NEW\nFAVORITE SPOT.', true),
      F('sub', 'نص فرعي', 'شرفونا في فرع طويق والضيافة علينا', 'Come by BART. Tuwaiq — it’s on us.'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
  {
    id: 'map', group: 'neighbors', Comp: MapPin, defaultSize: 'story',
    title: { ar: 'جارك الجديد هنا', en: 'Map Pin' },
    fields: [
      F('kicker', 'سطر علوي', 'فرع طويق', 'TUWAIQ'),
      F('headline', 'العنوان', 'جاركم الجديد\nصار قريب!', 'YOUR NEW\nNEIGHBOR.', true),
      F('home', 'نقطة البيت', 'بيتك', 'Home'),
      F('walk', 'المسافة', 'دقايق مشي', 'A short walk'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين علينا', 'Coffee + Dessert for two, on us'),
    ],
  },
  {
    id: 'bubbles', group: 'neighbors', Comp: Bubbles, defaultSize: 'story',
    title: { ar: 'حياكم عند جاركم', en: 'Speech Bubbles' },
    fields: [
      F('headline', 'العنوان', 'حياكم\nعند جاركم', 'HELLO\nNEIGHBORS!', true),
      F('b1', 'فقاعة ١', 'قهوة؟', 'Coffee?'),
      F('b2', 'فقاعة ٢', 'حلا؟', 'Dessert?'),
      F('b3', 'فقاعة ٣', 'علينا!', 'On us!'),
      F('offer', 'العرض', 'قهوة + حلا لشخصين', 'Coffee + Dessert for two'),
    ],
  },
]

export const defaultTexts = (d, lang) => Object.fromEntries(d.fields.map((f) => [f.key, f.def[lang]]))
