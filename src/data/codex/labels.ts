import type { EntityKind } from "./types";

export const kindLabels: Record<EntityKind, string> = {
  hero: "قهرمان",
  villain: "ضدقهرمان",
  gear: "تجهیزات",
  artifact: "شیء مهم",
  location: "مکان",
};

export const kindPlural: Record<EntityKind, string> = {
  hero: "قهرمان‌ها",
  villain: "ضدقهرمان‌ها",
  gear: "تجهیزات",
  artifact: "اشیای مهم",
  location: "مکان‌ها",
};

export const kindOrder: EntityKind[] = ["hero", "villain", "gear", "artifact", "location"];
