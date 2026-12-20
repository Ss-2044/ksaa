import {createElement} from 'react';
import {Episode, EpisodeShell, episodeFrames} from '../linkedin/Shell';
import {V_Radar} from '../linkedin/visuals2';
import * as S from './visuals';

const MAC = 'Music: Kevin MacLeod (incompetech.com) · CC BY 4.0';
const NOTE = 'Educational content · Illustrative visuals · Not affiliated with any security agency';
const common = {seriesAr: 'الفضاء في خدمة الأمن', followAr: 'تابعونا: سلسلة «الفضاء في خدمة الأمن»', Bg: S.HudBg};

export const SEC: Record<string, Episode> = {
  s01: {
    ...common,
    n: '01',
    hook: 'كيف تُراقَب آلاف الكيلومترات من الصحراء… في وقت واحد؟',
    hookEn: 'Watching vast, remote areas at once',
    HookVisual: () => S.Scan({src: 'space/rub-al-khali-iss.jpg'}),
    beats: [
      {kicker: 'التحدي', title: 'مساحات شاسعة ونائية', body: 'المناطق الصحراوية والحدودية واسعة جداً، وتغطيتها ميدانياً وحدها صعبة ومكلفة.', Visual: S.V_Coverage},
      {kicker: 'الأداة', title: 'رصد التغيّر من الفضاء', body: 'مقارنة صورتين للمكان نفسه تكشف ما استجد: مسار جديد، أو نشاط غير معتاد في منطقة خالية.', Visual: S.V_Change},
      {kicker: 'ليلاً ونهاراً', title: 'الرادار لا يحتاج الشمس', body: 'الأقمار الرادارية تعمل ليلاً، وتخترق الغيوم، فلا تنقطع المتابعة.', Visual: V_Radar},
      {kicker: 'الأثر', title: 'معلومة أسرع للفرق الميدانية', body: 'الصور لا تحل محل الفرق، لكنها توجّه جهودها إلى المكان الصحيح في الوقت الصحيح.', Visual: () => S.Chips({items: [['رصد المناطق النائية', 'Remote-area monitoring'], ['دعم الدوريات', 'Patrol support'], ['التخطيط الميداني', 'Field planning'], ['تقييم المسارات', 'Route assessment']]})},
    ],
    takeaway: 'العين في المدار… تختصر المسافات على الأرض',
    music: 'music/interloper.mp3',
    volume: 0.3,
    trimBefore: 1.5,
    source: `${NOTE} · Imagery: NASA ISS, USGS/NASA Landsat 7 · ${MAC} — "Interloper"`,
  },
  s02: {
    ...common,
    n: '02',
    hook: 'كيف نعرف ماذا يحدث في البحر… بعيداً عن الساحل؟',
    hookEn: 'Maritime awareness from space',
    HookVisual: () => S.Scan({src: 'space/nw-coast-reefs.jpg'}),
    beats: [
      {kicker: 'الهوية', title: 'نظام AIS', body: 'السفن الكبيرة تبث هويتها وموقعها وسرعتها باستمرار عبر نظام التعريف الآلي (AIS).', Visual: S.V_AIS},
      {kicker: 'من الفضاء', title: 'أقمار تلتقط الإشارة', body: 'خارج مدى المحطات الساحلية، تلتقط الأقمار الصناعية إشارات AIS في عرض البحر.', Visual: S.V_SatAIS},
      {kicker: 'الرادار', title: 'سفينة بلا إشارة؟', body: 'صور الرادار تُظهر السفن كنقاط ساطعة، ومقارنتها بإشارات AIS تكشف السفن التي لا تعلن عن نفسها.', Visual: S.V_Dark},
      {kicker: 'الاستخدامات', title: 'أمن البحر وسلامته', body: 'أمن الموانئ والممرات، ورصد بقع الزيت، والبحث والإنقاذ، وحماية البيئة البحرية.', Visual: () => S.Chips({items: [['أمن الموانئ والممرات', 'Port & lane security'], ['رصد بقع الزيت', 'Oil-spill detection'], ['البحث والإنقاذ', 'Search & rescue'], ['حماية البيئة البحرية', 'Marine protection']]})},
    ],
    takeaway: 'البحر واسع… لكنه ليس مجهولاً',
    music: 'music/spacial-harvest.mp3',
    volume: 0.3,
    trimBefore: 2,
    source: `${NOTE} · Imagery: NASA ISS · ${MAC} — "Spacial Harvest"`,
  },
  s03: {
    ...common,
    n: '03',
    hook: 'قبل أن يصل السيل… أين سيجري؟',
    hookEn: 'Space data for emergency response',
    HookVisual: S.V_Streams,
    beats: [
      {kicker: 'قبل الحدث', title: 'خريطة المخاطر', body: 'من بيانات الارتفاع نستنتج مجاري الأودية ومسارات المياه، فنعرف المناطق الأكثر عرضة للسيول.', Visual: S.V_Streams},
      {kicker: 'وقت الكارثة', title: 'تعاون دولي للصور العاجلة', body: 'الميثاق الدولي «الفضاء والكوارث الكبرى» يتيح لجهات الطوارئ صوراً فضائية عاجلة عند الكوارث الكبرى.', Visual: S.V_Charter},
      {kicker: 'بعد الحدث', title: 'أين الطرق المقطوعة؟', body: 'الخرائط السريعة تحدد الطرق المتأثرة والمناطق المعزولة، وتقترح مسارات بديلة لفرق الإنقاذ.', Visual: S.V_Roads},
      {kicker: 'الاستخدامات', title: 'لفرق الطوارئ', body: 'التخطيط للإخلاء، وتوجيه الفرق، وتوزيع الإمدادات، وتقييم الأضرار.', Visual: () => S.Chips({items: [['خطط الإخلاء', 'Evacuation planning'], ['توجيه الفرق', 'Team routing'], ['توزيع الإمدادات', 'Relief logistics'], ['تقييم الأضرار', 'Damage assessment']]})},
    ],
    takeaway: 'الخريطة الدقيقة… أول أدوات الإنقاذ',
    music: 'music/echoes-of-time.mp3',
    volume: 0.3,
    trimBefore: 8,
    source: `${NOTE} · Elevation: AWS Terrain Tiles · Map data © OpenStreetMap contributors · ${MAC} — "Echoes of Time"`,
  },
  s04: {
    ...common,
    n: '04',
    hook: 'تائه في الصحراء أو البحر… من يسمع نداءك؟',
    hookEn: 'Search and rescue from space',
    HookVisual: () => S.Scan({src: 'space/rub-al-khali.jpg'}),
    beats: [
      {kicker: 'الجهاز', title: 'أجهزة استغاثة صغيرة', body: 'أجهزة في الطائرات والسفن ومع الأفراد، ترسل نداء استغاثة على تردد 406 ميغاهرتز.', Visual: S.V_Beacons},
      {kicker: 'المسار', title: 'من الجهاز… إلى مركز الإنقاذ', body: 'تلتقط الأقمار الإشارة وتنقلها إلى محطة أرضية، ثم إلى مركز تنسيق الإنقاذ المختص.', Visual: S.V_Relay},
      {kicker: 'الموقع', title: 'تحديد مكان الاستغاثة', body: 'يُحسب موقع الجهاز من الإشارة نفسها، ويرسل كثير من الأجهزة إحداثيات GNSS، فيضيق نطاق البحث كثيراً.', Visual: S.V_Locate},
      {kicker: 'منذ 1982', title: 'نظام COSPAS-SARSAT', body: 'نظام دولي للبحث والإنقاذ بالأقمار، ساهم في إنقاذ عشرات الآلاف من الأرواح حول العالم.', Visual: () => S.Chips({items: [['سجّل جهازك', 'Register your beacon'], ['احمله في الرحلات البرية', 'Carry it on trips'], ['افحص بطاريته', 'Check the battery'], ['لا تطلقه إلا للضرورة', 'Emergencies only']]})},
    ],
    takeaway: 'نداء صغير… تسمعه الأقمار',
    music: 'music/lightless-dawn.mp3',
    volume: 0.35,
    trimBefore: 2,
    source: `${NOTE} · Imagery: NASA Terra · ${MAC} — "Lightless Dawn"`,
  },
  s05: {
    ...common,
    n: '05',
    hook: 'حين تتعطل الشبكات على الأرض… كيف يبقى الاتصال؟',
    hookEn: 'Resilient communications via satellite',
    HookVisual: () => S.Photo({src: 'space/earth-arabia-galileo.jpg', zoom: [1.0, 1.15]}),
    beats: [
      {kicker: 'المشكلة', title: 'الأبراج قد تتوقف', body: 'السيول والعواصف وانقطاع الكهرباء قد تعطّل شبكات الاتصال الأرضية في أصعب الأوقات.', Visual: S.V_Towers},
      {kicker: 'البديل', title: 'الاتصال عبر الأقمار', body: 'القمر الصناعي فوق الحدث، فلا يتأثر بما يحدث على الأرض، ويغطي مساحات شاسعة.', Visual: S.V_GeoBeam},
      {kicker: 'المرونة', title: 'للمواقع النائية والمتحركة', body: 'يصل إلى الصحراء والبحر والجو، وإلى المركبات والمواقع الميدانية المؤقتة.', Visual: () => S.Chips({items: [['المواقع النائية', 'Remote sites'], ['المركبات الميدانية', 'Field vehicles'], ['السفن', 'Ships'], ['الطائرات', 'Aircraft']]})},
      {kicker: 'الحماية', title: 'اتصال آمن', body: 'تُحمى الروابط بالتشفير، وبصلاحيات وصول دقيقة، وبمسارات احتياطية تضمن الاستمرار.', Visual: S.V_Shield},
    ],
    takeaway: 'الاتصال الذي لا ينقطع… جزء من الجاهزية',
    music: 'music/rising-game.mp3',
    volume: 0.28,
    source: `${NOTE} · Imagery: NASA Galileo · ${MAC} — "Rising Game"`,
  },
  s06: {
    ...common,
    n: '06',
    hook: 'ساعة دقيقة في الفضاء… تحرس أنظمة على الأرض',
    hookEn: 'Positioning, navigation & timing — and protecting them',
    HookVisual: () => S.Photo({src: 'space/riyadh-night.jpg', zoom: [1.0, 1.2], dim: 0.1}),
    beats: [
      {kicker: 'الأهمية', title: 'التوقيت قبل الموقع', body: 'إشارات الملاحة توفر الوقت الدقيق أيضاً، وتعتمد عليه شبكات الاتصالات والكهرباء والأنظمة المالية.', Visual: S.V_TimeDeps},
      {kicker: 'نقطة الضعف', title: 'إشارة ضعيفة جداً', body: 'تصل الإشارة من مسافة بعيدة ضعيفة، لذلك قد تتأثر بالتشويش أو بالانتحال (إشارات مزيفة).', Visual: S.V_Jam},
      {kicker: 'الحماية', title: 'الصمود بالتنوع', body: 'استخدام أكثر من نظام وأكثر من تردد، وساعات احتياطية، ورصد مستمر لأي شذوذ في الإشارة.', Visual: S.V_Resilience},
      {kicker: 'الخلاصة', title: 'بنية تحتية خفية', body: 'الملاحة والتوقيت بنية تحتية لا نراها… وحمايتها جزء من حماية كل ما يعتمد عليها.', Visual: () => S.Photo({src: 'space/jubail-night.jpg', zoom: [1.0, 1.2]})},
    ],
    takeaway: 'الموقع والتوقيت… أمن يجب حمايته',
    music: 'music/tech-talk.mp3',
    volume: 0.25,
    trimBefore: 40,
    source: `${NOTE} · Imagery: NASA ISS · ${MAC} — "Tech Talk"`,
  },
  s07: {
    ...common,
    n: '07',
    hook: 'كيف تُتابَع خطوط وأنابيب تمتد مئات الكيلومترات؟',
    hookEn: 'Monitoring critical infrastructure from orbit',
    HookVisual: () => S.Scan({src: 'space/jubail-night.jpg'}),
    beats: [
      {kicker: 'المتابعة', title: 'نظرة دورية شاملة', body: 'الصور المتكررة تتيح متابعة المنشآت والممرات الطويلة دون الحاجة لزيارة كل كيلومتر.', Visual: () => S.Scan({src: 'space/hejaz-coast.jpg'})},
      {kicker: 'بالملليمتر', title: 'هل تتحرك الأرض؟', body: 'تقنية الرادار التداخلي (InSAR) تقيس هبوط الأرض أو تحركها ببضعة ملليمترات إلى سنتيمترات، فتنبّه مبكراً.', Visual: S.V_Fringes},
      {kicker: 'ليلاً', title: 'الأضواء تكشف الانقطاع', body: 'مقارنة أضواء الليل بين يومين تُظهر الأحياء التي انقطعت عنها الكهرباء.', Visual: S.V_Outage},
      {kicker: 'الاستخدامات', title: 'لحماية الحيوي', body: 'خطوط الأنابيب، وشبكات الكهرباء، والموانئ، والطرق والجسور.', Visual: () => S.Chips({items: [['خطوط الأنابيب', 'Pipelines'], ['شبكات الكهرباء', 'Power grids'], ['الموانئ', 'Ports'], ['الطرق والجسور', 'Roads & bridges']]})},
    ],
    takeaway: 'ما يُرصد مبكراً… يُعالج مبكراً',
    music: 'music/night-vigil.mp3',
    volume: 0.3,
    trimBefore: 1.5,
    source: `${NOTE} · Imagery: NASA ISS, NASA/JPL ASTER · ${MAC} — "Night Vigil"`,
  },
};

export const secFrames = (id: string) => episodeFrames(SEC[id]);
export const SecById: React.FC<{id: string}> = ({id}) => createElement(EpisodeShell, {e: SEC[id]});
