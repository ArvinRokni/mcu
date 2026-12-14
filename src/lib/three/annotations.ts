import type { EntityKind, EntityPart } from "@/data/codex/types";

/**
 * Anchor position inside the subject's bounding box.
 * `x` spans -0.5 … 0.5 of the width, `y` and `z` span 0 … 1 of the height and depth.
 */
export type PartAnchor = { x: number; y: number; z: number };

const SLOTS = {
  head: { x: 0, y: 0.94, z: 0.66 },
  chest: { x: 0, y: 0.74, z: 0.6 },
  waist: { x: 0, y: 0.53, z: 0.55 },
  handRight: { x: 0.36, y: 0.45, z: 0.5 },
  handLeft: { x: -0.36, y: 0.45, z: 0.5 },
  footRight: { x: 0.13, y: 0.05, z: 0.45 },
  footLeft: { x: -0.13, y: 0.05, z: 0.45 },
  back: { x: 0, y: 0.7, z: 0.04 },
  shoulder: { x: 0.22, y: 0.83, z: 0.42 },
} satisfies Record<string, PartAnchor>;

type Slot = keyof typeof SLOTS;

const RULES: { test: RegExp; slot: Slot }[] = [
  {
    test: /کلاه|خود|ماسک|صورت|چهره|helmet|mask|visor|hud|face|head|goggle|عینک/i,
    slot: "head",
  },
  {
    test: /دست|دستک|پنجه|مچ|بازو|gauntlet|repulsor|palm|hand|wrist|glove|claw|blaster/i,
    slot: "handRight",
  },
  { test: /کمر|کمربند|belt|waist|مخزن|reservoir|پیم|pym|دیسک|disc/i, slot: "waist" },
  {
    test: /پا|چکمه|ران|ساق|boot|leg|thigh|foot|heel|thruster|پیشران/i,
    slot: "footRight",
  },
  {
    test: /شنل|بال|کوله|پشت|cape|wing|tentacle|شاخک|back|cloak/i,
    slot: "back",
  },
  { test: /شانه|سرشانه|shoulder|pauldron|پد/i, slot: "shoulder" },
  {
    test: /راکتور|سینه|قفسه|chest|reactor|plate|armou?r|زره|کوره|core|مدار/i,
    slot: "chest",
  },
];

const FALLBACK: Slot[] = [
  "chest",
  "head",
  "handRight",
  "waist",
  "handLeft",
  "footRight",
  "shoulder",
  "footLeft",
  "back",
];

/** Props (gear, artifacts, places) get anchors spread over their front face. */
const PROP_SLOTS: PartAnchor[] = [
  // The first three run down the object's axis, which is where its head, body
  // and base usually are; later parts spread out.
  { x: 0, y: 0.82, z: 0.58 },
  { x: 0, y: 0.5, z: 0.58 },
  { x: 0, y: 0.2, z: 0.58 },
  { x: 0.26, y: 0.66, z: 0.5 },
  { x: -0.22, y: 0.3, z: 0.5 },
  { x: 0.08, y: 0.92, z: 0.45 },
  { x: -0.08, y: 0.08, z: 0.45 },
  { x: 0.16, y: 0.38, z: 0.5 },
  { x: -0.16, y: 0.78, z: 0.5 },
];

function preferredSlot(part: EntityPart): Slot | null {
  const haystack = `${part.name} ${part.nameEn ?? ""} ${part.tag}`;

  for (const rule of RULES) {
    if (rule.test.test(haystack)) {
      return rule.slot;
    }
  }

  return null;
}

/**
 * One anchor per part, in the same order as `parts`.
 * Characters are matched to body regions by name; anything left over fills a free slot.
 */
export function getPartAnchors(
  kind: EntityKind,
  parts: EntityPart[],
): PartAnchor[] {
  const isCharacter = kind === "hero" || kind === "villain";

  if (!isCharacter) {
    return parts.map((_, index) => PROP_SLOTS[index % PROP_SLOTS.length]);
  }

  const used = new Set<Slot>();

  return parts.map((part) => {
    const preferred = preferredSlot(part);

    if (preferred && !used.has(preferred)) {
      used.add(preferred);
      return SLOTS[preferred];
    }

    // A second part in the same region stays in that region, nudged sideways, so
    // "size discs" keeps pointing at the belt instead of jumping to a hand.
    if (preferred) {
      return {
        ...SLOTS[preferred],
        x: SLOTS[preferred].x + (used.size % 2 === 0 ? 0.09 : -0.09),
      };
    }

    const free = FALLBACK.find((slot) => !used.has(slot));

    if (free) {
      used.add(free);
      return SLOTS[free];
    }

    return SLOTS[preferred ?? "chest"];
  });
}
