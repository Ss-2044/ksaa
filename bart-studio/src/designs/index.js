import { VIP, PRBox, AccessPass, OrderReady, Personal } from './influencers.jsx'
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
]

export const defaultTexts = (d, lang) => Object.fromEntries(d.fields.map((f) => [f.key, f.def[lang]]))
