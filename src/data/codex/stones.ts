import { stoneAppearances, type StoneId } from "@/data/stones";
import type { CodexEntity } from "./types";

/**
 * Titles where the stone itself is on screen. The list lives in
 * `src/data/stones.ts` so the gem icons on a timeline card and this page can
 * never disagree.
 */
function stoneTitles(id: StoneId): string[] {
  return Object.entries(stoneAppearances)
    .filter(([, ids]) => ids.includes(id))
    .map(([titleSlug]) => titleSlug);
}

/**
 * One codex entry per Infinity Stone. The stones are the only objects that get a
 * page of their own inside the six-stone family entry, because the gem icon on
 * every timeline card points here.
 */
export const stoneEntities: CodexEntity[] = [
  {
    slug: "space-stone",
    kind: "artifact",
    name: "سنگ فضا",
    nameEn: "Space Stone",
    tagline: "سنگی که فاصله را حذف می‌کند و هر گوشهٔ جهان را در دسترس می‌گذارد.",
    summary:
      "سنگ فضا سال‌ها درون مکعب درخشان تسراکت پنهان بود؛ رد اسکال با آن آزمایش کرد، هایدرا و شیلد به دنبالش بودند و لوکی در نیویورک با آن دروازه گشود. تانوس در تایتان از همین سنگ استفاده کرد تا خود را از فضا به زمین بکشد.",
    facts: [
      { label: "شکل نهفته", value: "تسراکت (مکعب)" },
      { label: "رنگ", value: "آبی" },
      { label: "قدرت", value: "دروازهٔ فضا، جابه‌جایی آنی و انرژی خام" },
      { label: "صاحبان", value: "رد اسکال، لوکی، شیلد، تانوس" },
    ],
    parts: [
      {
        name: "تراش آبی",
        nameEn: "Blue facet",
        tag: "شیء",
        detail: "سطح صیقلی و چندوجهی سنگ که نور آبی را از درونش می‌پراکند.",
      },
      {
        name: "هستهٔ فضا",
        nameEn: "Space core",
        tag: "ویژگی",
        detail: "مرکز پرانرژی که با هر بار گشودن دروازه روشن‌تر می‌شود.",
      },
      {
        name: "هالهٔ دروازه",
        nameEn: "Portal halo",
        tag: "ویژگی",
        detail: "لرزش نوری اطراف سنگ که فاصله میان دو نقطه را خم می‌کند.",
        related: ["loki", "thanos"],
      },
    ],
    appearances: stoneTitles("space"),
    related: ["infinity-stones", "tesseract", "red-skull", "loki", "carol-danvers", "thanos"],
  },
  {
    slug: "mind-stone",
    kind: "artifact",
    name: "سنگ ذهن",
    nameEn: "Mind Stone",
    tagline: "سنگی که ذهن را می‌خواند، می‌پیچاند و به فرمان می‌آورد.",
    summary:
      "سنگ ذهن در نوک عصای لوکی کار گذاشته شده بود و در نیویورک ذهن مردم را تسخیر کرد. پس از آن به دست هایدرا و اولترون افتاد، در پیشانی ویژن جا گرفت و آخرین جایگاهش انگشت شست دستکش بی‌نهایت بود.",
    facts: [
      { label: "شکل نهفته", value: "عصای لوکی و پیشانی ویژن" },
      { label: "رنگ", value: "کهربایی" },
      { label: "قدرت", value: "خواندن و کنترل ذهن، پرتو انرژی" },
      { label: "صاحبان", value: "لوکی، هایدرا، اولترون، ویژن، تانوس" },
    ],
    parts: [
      {
        name: "تراش کهربایی",
        nameEn: "Amber facet",
        tag: "شیء",
        detail: "بلور زرد که در عصا و پیشانی ویژن همان درخشش را دارد.",
      },
      {
        name: "هستهٔ ذهن",
        nameEn: "Mind core",
        tag: "ویژگی",
        detail: "کانونی که امواج فکری اطراف را می‌خواند و به صاحبش می‌رساند.",
        related: ["vision", "wanda-maximoff"],
      },
      {
        name: "موج کنترل",
        nameEn: "Control wave",
        tag: "ویژگی",
        detail: "هاله‌ای که با تماس مستقیم ارادهٔ طرف مقابل را خاموش می‌کند.",
        related: ["loki", "ultron"],
      },
    ],
    appearances: stoneTitles("mind"),
    related: ["infinity-stones", "vision", "wanda-maximoff", "loki", "ultron", "thanos"],
  },
  {
    slug: "reality-stone",
    kind: "artifact",
    name: "سنگ واقعیت",
    nameEn: "Reality Stone",
    tagline: "سنگی که قوانین جهان را جلوی چشم تماشاگر عوض می‌کند.",
    summary:
      "سنگ واقعیت به شکل اتری روان و سرخ در دل درخت جهانی نهفته بود. جین فاستر آن را به بدن خود کشید، مالکیث برای پس گرفتنش به آسگارد حمله کرد و بعدها تانوس با همین سنگ ماده را به توهم و توهم را به ماده تبدیل کرد.",
    facts: [
      { label: "شکل نهفته", value: "اتر (مایع سرخ)" },
      { label: "رنگ", value: "سرخ" },
      { label: "قدرت", value: "تغییر واقعیت، تبدیل ماده و توهم" },
      { label: "صاحبان", value: "مالکیث، جین فاستر، تانوس" },
    ],
    parts: [
      {
        name: "تراش سرخ",
        nameEn: "Red facet",
        tag: "شیء",
        detail: "سطحی که رنگش با زاویهٔ نور جابه‌جا می‌شود، مثل اتر.",
      },
      {
        name: "هستهٔ واقعیت",
        nameEn: "Reality core",
        tag: "ویژگی",
        detail: "جایی که قواعد فیزیکی اطراف سنگ دیگر لازم‌الاجرا نیستند.",
        related: ["thor"],
      },
      {
        name: "موج دگرگونی",
        nameEn: "Shifting wave",
        tag: "ویژگی",
        detail: "پرده‌ای از نور که هر چیزی در آن، شکل دیگری می‌گیرد.",
        related: ["thanos"],
      },
    ],
    appearances: stoneTitles("reality"),
    related: ["infinity-stones", "thor", "asgard", "thanos"],
  },
  {
    slug: "power-stone",
    kind: "artifact",
    name: "سنگ قدرت",
    nameEn: "Power Stone",
    tagline: "سنگی که انرژی خام کیهان را در یک مشت جمع می‌کند.",
    summary:
      "سنگ قدرت در معبدی روی سیارهٔ نوا نگهداری می‌شد و پیتر کوییل آن را از دل گوی بیرون آورد. هر کسی که بی‌واسطه لمسش می‌کرد از هم می‌پاشید؛ گامورا راهش را می‌دانست و تانوس آن را به دستکش خود سپرد.",
    facts: [
      { label: "شکل نهفته", value: "گوی" },
      { label: "رنگ", value: "بنفش" },
      { label: "قدرت", value: "انرژی خام، انفجار و تخریب" },
      { label: "صاحبان", value: "پیتر کوییل، گامورا، تانوس" },
    ],
    parts: [
      {
        name: "تراش بنفش",
        nameEn: "Violet facet",
        tag: "شیء",
        detail: "بلوری که انرژی را در خود نگه می‌دارد و فقط با مهارت می‌توان لمسش کرد.",
      },
      {
        name: "هستهٔ قدرت",
        nameEn: "Power core",
        tag: "ویژگی",
        detail: "قلب جوشان سنگ که با هر ضربه موج انفجاری بیرون می‌دهد.",
      },
      {
        name: "قوس انرژی",
        nameEn: "Energy arc",
        tag: "ویژگی",
        detail: "تخلیهٔ بنفش اطراف سنگ که زمین زیرش را می‌شکافد.",
        related: ["peter-quill", "gamora"],
      },
    ],
    appearances: stoneTitles("power"),
    related: ["infinity-stones", "peter-quill", "gamora", "xandar", "knowhere", "thanos"],
  },
  {
    slug: "time-stone",
    kind: "artifact",
    name: "سنگ زمان",
    nameEn: "Time Stone",
    tagline: "سنگی که زمان را متوقف می‌کند، برمی‌گرداند و از هم می‌شکافد.",
    summary:
      "سنگ زمان در چشم آگاموتو و در کامار-تاج نگهداری می‌شد. استیون استرنج با آن زمان را به عقب برد و در تایتان میلیون‌ها آیندهٔ ممکن را دید؛ همان سنگ بعدها در دست تانوس لحظه‌ای را برگرداند تا نقشهٔ انتقام‌جویان خنثی شود.",
    facts: [
      { label: "شکل نهفته", value: "چشم آگاموتو" },
      { label: "رنگ", value: "سبز" },
      { label: "قدرت", value: "توقف، بازگشت و دیدن خط‌های زمانی" },
      { label: "صاحبان", value: "آگاموتو، استیون استرنج، تانوس" },
    ],
    parts: [
      {
        name: "تراش سبز",
        nameEn: "Green facet",
        tag: "شیء",
        detail: "بلوری که درون آویز چشم آگاموتو مثل مردمک می‌چرخد.",
      },
      {
        name: "هستهٔ زمان",
        nameEn: "Time core",
        tag: "ویژگی",
        detail: "نقطه‌ای که یک لحظه را نگه می‌دارد و دوباره رهایش می‌کند.",
        related: ["stephen-strange"],
      },
      {
        name: "حلقهٔ زمان",
        nameEn: "Time loop",
        tag: "ویژگی",
        detail: "دایره‌های نور که پشت سر هم تکرار می‌شوند و ثانیه‌ها را می‌بلعند.",
        related: ["thanos"],
      },
    ],
    appearances: stoneTitles("time"),
    related: ["infinity-stones", "eye-of-agamotto", "stephen-strange", "kamar-taj", "thanos"],
  },
  {
    slug: "soul-stone",
    kind: "artifact",
    name: "سنگ روح",
    nameEn: "Soul Stone",
    tagline: "سنگی که برای گرفتنش باید یک عزیز را فدا کرد.",
    summary:
      "سنگ روح در ورمیر پنهان بود و نگهبانش تنها یک شرط داشت: برای به دست آوردنش باید کسی را که دوستش داری از دست بدهی. تانوس گامورا را انداخت و بعدها کلینت بارتون و ناتاشا رومانوف بر سر همین شرط با هم جنگیدند.",
    facts: [
      { label: "شکل نهفته", value: "در ورمیر، بی‌شکل" },
      { label: "رنگ", value: "نارنجی" },
      { label: "قدرت", value: "تسلط بر جان و روح، دیدن درون دیگران" },
      { label: "شرط", value: "فدای یک عزیز" },
      { label: "صاحبان", value: "تانوس، کلینت بارتون" },
    ],
    parts: [
      {
        name: "تراش نارنجی",
        nameEn: "Orange facet",
        tag: "شیء",
        detail: "سطحی که نور را از خودش عبور می‌دهد و سایه نمی‌اندازد.",
      },
      {
        name: "هستهٔ روح",
        nameEn: "Soul core",
        tag: "ویژگی",
        detail: "درونی که هر کس را با خواستهٔ واقعی‌اش می‌بیند.",
        related: ["gamora", "thanos"],
      },
      {
        name: "هالهٔ فداکاری",
        nameEn: "Sacrifice aura",
        tag: "ویژگی",
        detail: "نوری که تنها بعد از دادن یک جان کامل می‌شود.",
        related: ["clint-barton", "natasha-romanoff"],
      },
    ],
    appearances: stoneTitles("soul"),
    related: ["infinity-stones", "thanos", "gamora", "clint-barton", "natasha-romanoff"],
  },
];
