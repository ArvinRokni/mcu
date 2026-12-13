import type { CodexEntity } from "./types";

/**
 * Places that carry the story. The exploded view treats the landmarks of each
 * place as its parts: gates, halls, towers and the pieces that define it.
 */
export const locations: CodexEntity[] = [
  {
    slug: "asgard",
    kind: "location",
    name: "آزگارد",
    nameEn: "Asgard",
    tagline: "قلمروی خدایان که در آتش سوخت و در نروژ دوباره آغاز شد.",
    summary:
      "آزگارد خانهٔ اودین و خدایان شمالی است؛ شهری شناور با کاخ طلایی و پل بای‌فراست. نابودی آن به دست سورتور و سپس هلا، مردمش را آواره کرد و ثور را به پادشاه یک کشتی پناهندگان تبدیل کرد.",
    facts: [
      { label: "فرمانروا", value: "اودین، سپس هلا و ثور" },
      { label: "سرنوشت", value: "نابودشده در راگناروک" },
      { label: "دروازه", value: "پل بای‌فراست" },
    ],
    parts: [
      {
        name: "کاخ سلطنتی",
        nameEn: "Royal palace",
        tag: "بنا",
        detail: "کاخ طلایی با تالار تخت و خزانهٔ یادگارها.",
      },
      {
        name: "پل بای‌فراست",
        nameEn: "Bifrost",
        tag: "دروازه",
        detail: "پل رنگین‌کمانی که با شمشیر هایمدال میان قلمروها سفر می‌کند.",
      },
      {
        name: "هایمدال و گنبد",
        nameEn: "Observatory",
        tag: "بنا",
        detail: "گنبد دیده‌بانی هایمدال در انتهای پل.",
      },
      {
        name: "میدان نبرد",
        nameEn: "Arena",
        tag: "بنا",
        detail: "عرصهٔ گلادیاتوری که ثور و هالک در آن روبه‌رو شدند.",
      },
    ],
    appearances: ["thor", "thor-the-dark-world", "thor-ragnarok", "avengers-endgame", "thor-love-and-thunder"],
    related: ["thor", "hela", "mjolnir"],
  },
  {
    slug: "wakanda",
    kind: "location",
    name: "واکاندا",
    nameEn: "Wakanda",
    tagline: "کشوری پنهان با پیشرفته‌ترین فناوری جهان.",
    summary:
      "واکاندا با میدان انرژی و کوه‌ها از دنیای بیرون پنهان مانده و تنها منبع ویبرانیوم جهان است. پس از مرگ ت‌چاکا، کشور تصمیم گرفت به جهان باز شود و همین تصمیم آن را به میدان نبرد با تانوس تبدیل کرد.",
    facts: [
      { label: "منبع ثروت", value: "ویبرانیوم" },
      { label: "پایتخت", value: "بیرنین زانا" },
      { label: "نظام", value: "پادشاهی با شورای قبایل" },
    ],
    parts: [
      {
        name: "میدان محافظ",
        nameEn: "Barrier",
        tag: "فناوری",
        detail: "گنبد انرژی نامرئی که کشور را از ماهواره‌ها پنهان می‌کند.",
      },
      {
        name: "تالار شورا",
        nameEn: "Council hall",
        tag: "بنا",
        detail: "محل تصمیم‌گیری قبایل و تاج‌گذاری پلنگ سیاه.",
      },
      {
        name: "معادن ویبرانیوم",
        nameEn: "Vibranium mines",
        tag: "بنا",
        detail: "تونل‌های زیرزمینی که فلز از آن‌ها استخراج می‌شود.",
      },
      {
        name: "آزمایشگاه شوری",
        nameEn: "Shuri's lab",
        tag: "بنا",
        detail: "مرکز فناوری و پزشکی واکاندا.",
      },
    ],
    appearances: [
      "captain-america-civil-war",
      "black-panther",
      "avengers-infinity-war",
      "avengers-endgame",
      "black-panther-wakanda-forever",
    ],
    related: ["t-challa", "vibranium", "panther-habit"],
  },
  {
    slug: "kamar-taj",
    kind: "location",
    name: "کامار-تاج",
    nameEn: "Kamar-Taj",
    tagline: "صومعه‌ای در کوهستان که جادو را به هنر تبدیل می‌کند.",
    summary:
      "کامار-تاج مقر استادان هنرهای عرفانی است. در آنجا استیون استرنج جادو آموخت و راه محافظت از زمین در برابر تهدیدهای چندجهانی را پیدا کرد.",
    facts: [
      { label: "مکان", value: "کاتماندو، نپال" },
      { label: "نقش", value: "آموزشگاه جادو" },
      { label: "نگه‌دارنده", value: "استاد بزرگ" },
    ],
    parts: [
      {
        name: "حیاط آموزش",
        nameEn: "Training courtyard",
        tag: "بنا",
        detail: "جایی که هنرجوها سلینگ رینگ و مبارزه با جادو را تمرین می‌کنند.",
      },
      {
        name: "کتابخانه",
        nameEn: "Library",
        tag: "بنا",
        detail: "مجموعهٔ کتاب‌های طلسم، از جمله دارکهولد.",
      },
      {
        name: "چشم آگاموتو",
        nameEn: "Vault",
        tag: "بنا",
        detail: "محفظهٔ نگهداری یادگارها و سنگ زمان.",
      },
    ],
    appearances: ["doctor-strange", "spider-man-no-way-home", "doctor-strange-in-the-multiverse-of-madness"],
    related: ["stephen-strange", "eye-of-agamotto", "sanctum-sanctorum"],
  },
  {
    slug: "sanctum-sanctorum",
    kind: "location",
    name: "سنکتوم سنکتوروم",
    nameEn: "Sanctum Sanctorum",
    tagline: "خانه‌ای عجیب در گرینویچ ویلج که دروازه‌های زمین را می‌پاید.",
    summary:
      "سنکتوم سنکتوروم یکی از سه نیایشگاه محافظ زمین است. استیون استرنج در آن زندگی می‌کند و از همان‌جا تهدیدهای جادویی و چندجهانی را رد می‌کند.",
    facts: [
      { label: "مکان", value: "گرینویچ ویلج، نیویورک" },
      { label: "نقش", value: "نگهبانی از دروازه‌های زمین" },
      { label: "نشانی", value: "خیابان بلکر، پلاک ۱۷۷A" },
    ],
    parts: [
      {
        name: "پنجرهٔ گرد",
        nameEn: "Round window",
        tag: "بنا",
        detail: "پنجرهٔ نمادین سنکتوم با نشان جادویی.",
      },
      {
        name: "دروازه‌ها",
        nameEn: "Portal doors",
        tag: "دروازه",
        detail: "درهایی که با سلینگ رینگ به نقاط دیگر جهان باز می‌شوند.",
      },
      {
        name: "موزهٔ یادگارها",
        nameEn: "Relic room",
        tag: "بنا",
        detail: "اتاق اشیای جادویی، از شنل معلق تا اشیای خطرناک.",
      },
    ],
    appearances: [
      "doctor-strange",
      "thor-ragnarok",
      "avengers-infinity-war",
      "spider-man-no-way-home",
      "doctor-strange-in-the-multiverse-of-madness",
    ],
    related: ["stephen-strange", "cloak-of-levitation", "kamar-taj"],
  },
  {
    slug: "avengers-compound",
    kind: "location",
    name: "مقر انتقام‌جویان",
    nameEn: "Avengers Compound",
    tagline: "پایگاه شمال شهر که از آنجا سفر در زمان آغاز شد.",
    summary:
      "پس از ویرانی برج، انتقام‌جویان مقر تازه‌ای در شمال نیویورک ساختند. این مقر آزمایشگاه، زمین تمرین و سالن اصلی تیم را داشت و در پایان بازی به میدان نبرد نهایی با تانوس تبدیل شد.",
    facts: [
      { label: "مکان", value: "شمال ایالت نیویورک" },
      { label: "دوره", value: "پس از عصر آلتران" },
      { label: "رخداد مهم", value: "آزمایش سفر در زمان و نبرد پایانی" },
    ],
    parts: [
      {
        name: "سالن اصلی",
        nameEn: "Main hall",
        tag: "بنا",
        detail: "فضای گردهمایی و میز نقشهٔ عملیات.",
      },
      {
        name: "آزمایشگاه",
        nameEn: "Lab",
        tag: "بنا",
        detail: "محل ساخت ماشین زمان و تحلیل سنگ‌ها.",
      },
      {
        name: "زمین تمرین",
        nameEn: "Training ground",
        tag: "بنا",
        detail: "محوطهٔ باز برای تمرین و فرود هواپیماها.",
      },
      {
        name: "سکوی پرتاب",
        nameEn: "Launch pad",
        tag: "دروازه",
        detail: "سکوی ماشین کوانتومی برای ورود به قلمرو کوانتومی و سفر زمانی.",
      },
    ],
    appearances: [
      "avengers-age-of-ultron",
      "captain-america-civil-war",
      "avengers-infinity-war",
      "avengers-endgame",
    ],
    related: ["tony-stark", "avengers-tower", "infinity-gauntlet"],
  },
  {
    slug: "avengers-tower",
    kind: "location",
    name: "برج انتقام‌جویان",
    nameEn: "Avengers Tower",
    tagline: "برجی در منهتن با یک A روی نما و یک راکتور در دل.",
    summary:
      "برج استارک پس از نبرد نیویورک به مقر انتقام‌جویان تبدیل شد. طبقهٔ بالایی آن آزمایشگاه و سکوی فرود بود و در عصر آلتران به مرکز فرماندهی تیم تبدیل شد.",
    facts: [
      { label: "مالک", value: "تونی استارک" },
      { label: "مکان", value: "منهتن، نیویورک" },
      { label: "نشانه", value: "حرف A روی نما" },
    ],
    parts: [
      {
        name: "سکوی فرود",
        nameEn: "Landing pad",
        tag: "بنا",
        detail: "بام برج برای فرود کوین‌جت و ورود سریع.",
      },
      {
        name: "آزمایشگاه بالا",
        nameEn: "Top-floor lab",
        tag: "بنا",
        detail: "محل تحلیل عصای لوکی و ساخت آلتران.",
      },
      {
        name: "راکتور برج",
        nameEn: "Tower reactor",
        tag: "فناوری",
        detail: "راکتور قوسی بزرگ که برق کل ساختمان را تأمین می‌کند.",
      },
    ],
    appearances: ["the-avengers", "avengers-age-of-ultron", "spider-man-homecoming", "avengers-infinity-war", "avengers-endgame"],
    related: ["tony-stark", "avengers-compound", "arc-reactor"],
  },
  {
    slug: "sokovia",
    kind: "location",
    name: "سوکوویا",
    nameEn: "Sokovia",
    tagline: "کشوری کوچک که به آسمان رفت و فروریخت.",
    summary:
      "سوکوویا کشور کوچکی در اروپای شرقی بود که هایدرا در آن آزمایش‌هایش را انجام می‌داد. آلتران شهر را به آسمان برد تا زمین را نابود کند و انتقام‌جویان با تخریب آن، فاجعه‌ای بزرگ‌تر را متوقف کردند.",
    facts: [
      { label: "موقعیت", value: "اروپای شرقی" },
      { label: "رخداد", value: "بلند شدن شهر و سقوط آن" },
      { label: "پیامد", value: "پیمان سوکوویا و جنگ داخلی" },
    ],
    parts: [
      {
        name: "قلعهٔ هایدرا",
        nameEn: "Hydra base",
        tag: "بنا",
        detail: "پایگاه زیرزمینی آزمایش‌های بارون استراکر.",
      },
      {
        name: "دستگاه بالابر",
        nameEn: "Lift engine",
        tag: "فناوری",
        detail: "موتور آلتران که تکه‌ای از شهر را از زمین جدا کرد.",
      },
      {
        name: "پل شهر",
        nameEn: "City bridge",
        tag: "بنا",
        detail: "پل مرکزی که صحنهٔ نجات غیرنظامیان بود.",
      },
    ],
    appearances: ["avengers-age-of-ultron", "captain-america-civil-war"],
    related: ["ultron", "wanda-maximoff", "avengers-compound"],
  },
  {
    slug: "westview",
    kind: "location",
    name: "وست‌ویو",
    nameEn: "Westview",
    tagline: "شهر کوچکی که برای مدتی در یک سریال تلویزیونی زندگی کرد.",
    summary:
      "وست‌ویو شهر آرامی در نیوجرسی بود تا اینکه سوگ واندا آن را در میدان هکس گرفت. ساکنانش سال‌ها در نقش‌های یک کمدی خانگی گیر افتادند و بعدها آگاتا همانجا ماجرای خودش را آغاز کرد.",
    facts: [
      { label: "مکان", value: "نیوجرسی" },
      { label: "رخداد", value: "میدان هکس واندا" },
      { label: "ساکن شاخص", value: "واندا، ویژن، آگاتا" },
    ],
    parts: [
      {
        name: "میدان شهر",
        nameEn: "Town square",
        tag: "بنا",
        detail: "مرکز شهر و محل نبرد پایانی واندا و آگاتا.",
      },
      {
        name: "خانهٔ واندا",
        nameEn: "Wanda's house",
        tag: "بنا",
        detail: "خانهٔ دههٔ پنجاهی که واندا در آن زندگی ساخت.",
      },
      {
        name: "میدان هکس",
        nameEn: "Hex boundary",
        tag: "دروازه",
        detail: "مرز سرخ شهر که ورود و خروج را کنترل می‌کند.",
      },
    ],
    appearances: ["wandavision", "agatha-all-along"],
    related: ["wanda-maximoff", "vision", "agatha-harkness"],
  },
  {
    slug: "knowhere",
    kind: "location",
    name: "نووِر",
    nameEn: "Knowhere",
    tagline: "سر یک سلستیال مرده که به بندر فضایی تبدیل شد.",
    summary:
      "نووِر شهری در جمجمهٔ یک سلستیال است و یکی از پرهیاهوترین بندرهای کهکشان. کلکسیونر در آن زندگی می‌کرد و بعدها به پایگاه نگهبانان کهکشان تبدیل شد.",
    facts: [
      { label: "ساختار", value: "جمجمهٔ یک سلستیال" },
      { label: "نقش", value: "بندر و بازار فضایی" },
      { label: "ساکنان شاخص", value: "کلکسیونر، نگهبانان کهکشان" },
    ],
    parts: [
      {
        name: "جمجمهٔ سلستیال",
        nameEn: "Celestial skull",
        tag: "بنا",
        detail: "ساختار استخوانی عظیم که شهر درون آن ساخته شده.",
      },
      {
        name: "بازار",
        nameEn: "Market",
        tag: "بنا",
        detail: "راهروهای خرید و فروش اجناس کمیاب.",
      },
      {
        name: "موزهٔ کلکسیونر",
        nameEn: "Collector's museum",
        tag: "بنا",
        detail: "مجموعهٔ اشیای نادر کیهانی، از جمله سنگ قدرت.",
      },
    ],
    appearances: ["guardians-of-the-galaxy", "avengers-infinity-war", "guardians-of-the-galaxy-vol-3"],
    related: ["peter-quill", "infinity-stones", "gamora"],
  },
  {
    slug: "titan",
    kind: "location",
    name: "تایتان",
    nameEn: "Titan",
    tagline: "سیارهٔ مردهٔ تانوس که میدان نبرد جنگ ابدیت شد.",
    summary:
      "تایتان زادگاه تانوس بود و بر اثر استفادهٔ بی‌رویه از منابع نابود شد. ویرانه‌های آن محل رویارویی انتقام‌جویان با تانوس شد؛ نبردی که با بشکن او و ناپدید شدن نیمی از جهان پایان یافت.",
    facts: [
      { label: "وضعیت", value: "سیارهٔ متروکه" },
      { label: "نبرد", value: "جنگ ابدیت، تیم زمین و نگهبانان" },
      { label: "پیامد", value: "بشکن تانوس" },
    ],
    parts: [
      {
        name: "ویرانه‌های شهر",
        nameEn: "Ruined city",
        tag: "بنا",
        detail: "ساختمان‌های فروریخته و ماشین‌های زنگ‌زده.",
      },
      {
        name: "سازهٔ حلقه‌ای",
        nameEn: "Ring structure",
        tag: "بنا",
        detail: "حلقهٔ عظیم مداری که نشان از تمدن پیشرفتهٔ گذشته دارد.",
      },
      {
        name: "دستکش تانوس",
        nameEn: "Gauntlet forge",
        tag: "فناوری",
        detail: "محل نصب سنگ‌ها در دستکش بی‌نهایت.",
      },
    ],
    appearances: ["avengers-infinity-war", "avengers-endgame"],
    related: ["thanos", "infinity-gauntlet", "infinity-stones"],
  },
  {
    slug: "xandar",
    kind: "location",
    name: "زاندر",
    nameEn: "Xandar",
    tagline: "پایتخت نووا کور که سنگ قدرت را نگه می‌داشت.",
    summary:
      "زاندر مرکز تمدن نووا و یکی از پیشرفته‌ترین سیارات کهکشان است. نگهبانان کهکشان در آن سنگ قدرت را از رونان نجات دادند؛ مدتی بعد تانوس شهر را ویران کرد.",
    facts: [
      { label: "نظام", value: "نووا کور" },
      { label: "رخداد مهم", value: "نبرد با رونان" },
      { label: "سرنوشت", value: "تخریب‌شده به دست تانوس" },
    ],
    parts: [
      {
        name: "فرماندهی نووا",
        nameEn: "Nova Corps HQ",
        tag: "بنا",
        detail: "پایگاه فرماندهی و مرکز دفاع سیاره.",
      },
      {
        name: "بازار مرکزی",
        nameEn: "Central plaza",
        tag: "بنا",
        detail: "میدان اصلی شهر که نبرد با رونان در آن رخ داد.",
      },
      {
        name: "خزانهٔ سنگ",
        nameEn: "Stone vault",
        tag: "بنا",
        detail: "محفظهٔ امن نگهداری سنگ قدرت.",
      },
    ],
    appearances: ["guardians-of-the-galaxy", "avengers-infinity-war"],
    related: ["infinity-stones", "peter-quill", "thanos"],
  },
  {
    slug: "tva",
    kind: "location",
    name: "سازمان تغییر زمان",
    nameEn: "Time Variance Authority",
    alias: "TVA",
    tagline: "دفتری بیرون از زمان که خط‌های زمانی را هرس می‌کند.",
    summary:
      "سازمان تغییر زمان (TVA) نهادی است که نظم خط زمانی مقدس را حفظ می‌کند و نسخه‌های منحرف را حذف می‌کند. لوکی در آنجا با حقیقت چندجهانی و کسی که در پایان زمان نشسته روبه‌رو شد.",
    facts: [
      { label: "مکان", value: "بیرون از زمان" },
      { label: "وظیفه", value: "حفظ خط زمانی مقدس" },
      { label: "ابزار", value: "چوب‌های پاک‌کننده" },
    ],
    parts: [
      {
        name: "دادگاه",
        nameEn: "Courtroom",
        tag: "بنا",
        detail: "محل محاکمهٔ نسخه‌های منحرف خط زمانی.",
      },
      {
        name: "آرشیو",
        nameEn: "Archives",
        tag: "بنا",
        detail: "پروندهٔ همهٔ رخدادها و نسخه‌های ممکن.",
      },
      {
        name: "دستگاه هرس",
        nameEn: "Pruning device",
        tag: "فناوری",
        detail: "ابزاری که فرد یا شاخهٔ زمانی را از هستی پاک می‌کند.",
      },
    ],
    appearances: ["loki-season-1", "loki-season-2", "deadpool-and-wolverine"],
    related: ["loki", "kang", "wade-wilson"],
  },
  {
    slug: "madripoor",
    kind: "location",
    name: "مادریپور",
    nameEn: "Madripoor",
    tagline: "جزیرهٔ آزادی که هر چیزی در آن خریدنی است.",
    summary:
      "مادریپور جزیره‌ای در جنوب شرق آسیاست که قانون در آن معنایی ندارد. بخش پایین شهر پناهگاه جنایتکاران و بخش بالا محل ثروتمندان است؛ سم و باکی برای یافتن منبع سرم به آنجا رفتند.",
    facts: [
      { label: "موقعیت", value: "جنوب شرق آسیا" },
      { label: "ساختار", value: "های‌تاون و لووتاون" },
      { label: "قانون", value: "بدون اقتدار مرکزی" },
    ],
    parts: [
      {
        name: "لووتاون",
        nameEn: "Lowtown",
        tag: "بنا",
        detail: "بازار سیاه و محلهٔ بارهای زیرزمینی.",
      },
      {
        name: "های‌تاون",
        nameEn: "Hightown",
        tag: "بنا",
        detail: "محلهٔ ثروتمندان با هتل‌ها و مهمانی‌های خصوصی.",
      },
      {
        name: "بندر",
        nameEn: "Harbor",
        tag: "دروازه",
        detail: "مسیر ورود و خروج قاچاق و مسافران ناشناس.",
      },
    ],
    appearances: ["the-falcon-and-the-winter-soldier"],
    related: ["sam-wilson", "bucky-barnes", "super-soldier-serum"],
  },
];
