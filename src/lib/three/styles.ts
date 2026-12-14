import { stoneById, type StoneId } from "@/data/stones";

export type Headgear =
  | "none"
  | "half"
  | "full"
  | "ant"
  | "panther"
  | "horns"
  | "crown"
  | "hood"
  | "goggles"
  | "patch";

export type FigureFeature =
  | "cape"
  | "shield"
  | "wings"
  | "energyWings"
  | "tentacles"
  | "wheelchair"
  | "seated"
  | "claws"
  | "chestLight"
  | "gauntlet"
  | "hammer"
  | "metalArm"
  | "eyePatch"
  | "longCoat"
  | "skirt"
  | "shoulderPads"
  | "belt"
  | "antBelt"
  | "bareChest"
  | "beard"
  | "hair"
  | "bald";

export type FigureBuild = "slim" | "normal" | "athletic" | "female" | "heavy" | "titan";

export interface FigureStyle {
  build: FigureBuild;
  /** Main costume colour. */
  suit: string;
  /** Panels, plating and highlights on the costume. */
  secondary: string;
  /** Emissive energy, lenses and trims. */
  accent: string;
  skin: string;
  hair: string;
  cape?: string;
  headgear: Headgear;
  features: FigureFeature[];
  metalness: number;
  roughness: number;
  /** Relative body height; 1 is a 1.75 m adult. */
  height?: number;
  /** Replaces the generic prop mock-up with a dedicated shape. */
  propShape?: "gem";
}

const base = {
  skin: "#c78a61",
  hair: "#211a17",
  metalness: 0.25,
  roughness: 0.55,
} satisfies Partial<FigureStyle>;

/**
 * A hand-tuned palette per codex entry. Characters wear their screen costume
 * colours here so the render reads as the person, not a generic mannequin.
 */
const styles: Record<string, FigureStyle> = {
  "tony-stark": {
    ...base,
    build: "athletic",
    suit: "#a3121c",
    secondary: "#d9a52e",
    accent: "#7fe8ff",
    headgear: "full",
    features: ["chestLight", "gauntlet", "belt"],
    metalness: 0.92,
    roughness: 0.28,
  },
  "steve-rogers": {
    ...base,
    build: "athletic",
    suit: "#1e3d86",
    secondary: "#b02a2a",
    accent: "#e8eef7",
    headgear: "half",
    features: ["shield", "belt"],
    metalness: 0.2,
    roughness: 0.62,
  },
  thor: {
    ...base,
    build: "athletic",
    suit: "#2a2d36",
    secondary: "#9aa6b5",
    accent: "#8fd3ff",
    hair: "#c9a45c",
    cape: "#8c1c1c",
    headgear: "none",
    features: ["cape", "shoulderPads", "belt", "beard", "hair", "hammer"],
    metalness: 0.62,
    roughness: 0.38,
  },
  "bruce-banner": {
    ...base,
    build: "heavy",
    suit: "#4a4038",
    secondary: "#3a322b",
    accent: "#7fe08a",
    skin: "#4f8b3f",
    headgear: "none",
    features: ["bareChest", "hair"],
    metalness: 0.05,
    roughness: 0.8,
  },
  "natasha-romanoff": {
    ...base,
    build: "female",
    suit: "#15171d",
    secondary: "#2a2d36",
    accent: "#d9484f",
    hair: "#7a2f22",
    headgear: "none",
    features: ["belt", "hair"],
    metalness: 0.2,
    roughness: 0.55,
  },
  "clint-barton": {
    ...base,
    build: "athletic",
    suit: "#3b2a44",
    secondary: "#6b4e86",
    accent: "#9b7bd4",
    headgear: "half",
    features: ["belt"],
    metalness: 0.3,
    roughness: 0.6,
  },
  "peter-parker": {
    ...base,
    build: "athletic",
    suit: "#a8121f",
    secondary: "#1b3f8f",
    accent: "#ffffff",
    headgear: "half",
    features: ["belt"],
    metalness: 0.15,
    roughness: 0.5,
  },
  "stephen-strange": {
    ...base,
    build: "normal",
    suit: "#1a2a4a",
    secondary: "#2a4d7a",
    accent: "#ffb347",
    hair: "#2a2422",
    cape: "#8e1f2b",
    headgear: "none",
    features: ["cape", "beard", "hair", "belt"],
    metalness: 0.25,
    roughness: 0.6,
  },
  "t-challa": {
    ...base,
    build: "athletic",
    suit: "#111318",
    secondary: "#23252d",
    accent: "#8f7bff",
    skin: "#6b4632",
    headgear: "panther",
    features: ["claws", "belt"],
    metalness: 0.55,
    roughness: 0.4,
  },
  "peter-quill": {
    ...base,
    build: "normal",
    suit: "#3a2f2a",
    secondary: "#6b5644",
    accent: "#d94f4f",
    headgear: "full",
    features: ["belt", "hair"],
    metalness: 0.55,
    roughness: 0.45,
  },
  gamora: {
    ...base,
    build: "female",
    suit: "#1b1f26",
    secondary: "#8f2a2a",
    accent: "#d9c06a",
    skin: "#5b8f4e",
    hair: "#241a18",
    headgear: "none",
    features: ["belt", "hair"],
    metalness: 0.3,
    roughness: 0.5,
  },
  "wanda-maximoff": {
    ...base,
    build: "female",
    suit: "#5a1a2a",
    secondary: "#8e2438",
    accent: "#ff3355",
    hair: "#7a2a1e",
    headgear: "crown",
    features: ["skirt", "hair"],
    metalness: 0.3,
    roughness: 0.5,
  },
  "carol-danvers": {
    ...base,
    build: "athletic",
    suit: "#1c2a5e",
    secondary: "#b01423",
    accent: "#ffd166",
    hair: "#d9b26a",
    headgear: "full",
    features: ["chestLight", "belt"],
    metalness: 0.55,
    roughness: 0.4,
  },
  "scott-lang": {
    ...base,
    build: "normal",
    suit: "#1b1d24",
    secondary: "#b01423",
    accent: "#7fe8ff",
    headgear: "ant",
    features: ["belt", "antBelt"],
    metalness: 0.7,
    roughness: 0.35,
  },
  "shang-chi": {
    ...base,
    build: "athletic",
    suit: "#8c1c2b",
    secondary: "#1b1a20",
    accent: "#f5c451",
    headgear: "none",
    features: ["gauntlet", "belt", "hair"],
    metalness: 0.45,
    roughness: 0.45,
  },
  "matt-murdock": {
    ...base,
    build: "athletic",
    suit: "#5a1218",
    secondary: "#2b0f12",
    accent: "#8e1f2b",
    headgear: "half",
    features: ["belt"],
    metalness: 0.2,
    roughness: 0.5,
  },
  logan: {
    ...base,
    build: "athletic",
    suit: "#d8a33a",
    secondary: "#1f3f8f",
    accent: "#cfd6e4",
    headgear: "half",
    features: ["claws", "shoulderPads", "belt"],
    metalness: 0.6,
    roughness: 0.35,
  },
  "wade-wilson": {
    ...base,
    build: "athletic",
    suit: "#a8121f",
    secondary: "#14161c",
    accent: "#ffffff",
    headgear: "full",
    features: ["belt"],
    metalness: 0.2,
    roughness: 0.5,
  },
  "sam-wilson": {
    ...base,
    build: "athletic",
    suit: "#2b2f38",
    secondary: "#b01423",
    accent: "#e8eef7",
    skin: "#6b4632",
    headgear: "goggles",
    features: ["wings", "belt"],
    metalness: 0.55,
    roughness: 0.4,
  },
  "bucky-barnes": {
    ...base,
    build: "athletic",
    suit: "#23262d",
    secondary: "#8b919c",
    accent: "#b01423",
    headgear: "half",
    features: ["metalArm", "belt", "hair"],
    metalness: 0.7,
    roughness: 0.35,
  },
  vision: {
    ...base,
    build: "athletic",
    suit: "#2f5d3a",
    secondary: "#d8a33a",
    accent: "#ffd166",
    skin: "#9c2b2b",
    cape: "#d8a33a",
    headgear: "none",
    features: ["cape", "chestLight"],
    metalness: 0.45,
    roughness: 0.4,
  },
  "charles-xavier": {
    ...base,
    build: "normal",
    suit: "#2b2f38",
    secondary: "#4a4f5a",
    accent: "#7fe8ff",
    hair: "#d9d9e0",
    headgear: "none",
    features: ["wheelchair", "seated", "bald"],
    metalness: 0.2,
    roughness: 0.6,
  },
  "nick-fury": {
    ...base,
    build: "athletic",
    suit: "#14161c",
    secondary: "#2b2f38",
    accent: "#7fe8ff",
    skin: "#6b4632",
    headgear: "patch",
    features: ["longCoat", "eyePatch", "bald"],
    metalness: 0.35,
    roughness: 0.55,
  },
  "kate-bishop": {
    ...base,
    build: "female",
    suit: "#4b2a6b",
    secondary: "#2b1a3a",
    accent: "#c9a2ff",
    hair: "#2a2422",
    headgear: "none",
    features: ["belt", "hair"],
    metalness: 0.3,
    roughness: 0.5,
  },
  "hope-van-dyne": {
    ...base,
    build: "female",
    suit: "#1c2a5e",
    secondary: "#f5c451",
    accent: "#7fe8ff",
    headgear: "full",
    features: ["energyWings", "belt"],
    metalness: 0.65,
    roughness: 0.32,
  },
  thanos: {
    ...base,
    build: "titan",
    suit: "#3a2f2a",
    secondary: "#d8a33a",
    accent: "#ffd166",
    skin: "#7a4a8f",
    headgear: "none",
    features: ["gauntlet", "shoulderPads", "beard", "belt"],
    metalness: 0.6,
    roughness: 0.4,
    height: 1.06,
  },
  loki: {
    ...base,
    build: "slim",
    suit: "#1f3a2a",
    secondary: "#2b2f38",
    accent: "#d8a33a",
    skin: "#c7d4dc",
    hair: "#1a1714",
    cape: "#1f5a3a",
    headgear: "horns",
    features: ["cape", "hair"],
    metalness: 0.5,
    roughness: 0.42,
  },
  ultron: {
    ...base,
    build: "athletic",
    suit: "#8b919c",
    secondary: "#2b2f38",
    accent: "#ff3b3b",
    headgear: "full",
    features: ["chestLight"],
    metalness: 1,
    roughness: 0.2,
  },
  "erik-killmonger": {
    ...base,
    build: "athletic",
    suit: "#1a1a1f",
    secondary: "#d8a33a",
    accent: "#d8a33a",
    skin: "#6b4632",
    headgear: "panther",
    features: ["claws", "shoulderPads", "belt"],
    metalness: 0.7,
    roughness: 0.3,
  },
  hela: {
    ...base,
    build: "female",
    suit: "#1a2a2a",
    secondary: "#2b2f38",
    accent: "#6fe0b0",
    skin: "#d9c2a8",
    hair: "#14110f",
    cape: "#1f3a2a",
    headgear: "horns",
    features: ["cape", "hair"],
    metalness: 0.45,
    roughness: 0.45,
  },
  kang: {
    ...base,
    build: "athletic",
    suit: "#1c3a4a",
    secondary: "#2b6f8a",
    accent: "#7fe8ff",
    headgear: "full",
    features: ["chestLight", "gauntlet", "belt"],
    metalness: 0.7,
    roughness: 0.3,
  },
  "doctor-doom": {
    ...base,
    build: "athletic",
    suit: "#4a5f4a",
    secondary: "#8b919c",
    accent: "#7fe8ff",
    cape: "#2f5d3a",
    headgear: "hood",
    features: ["cape", "longCoat", "gauntlet"],
    metalness: 0.65,
    roughness: 0.35,
  },
  "norman-osborn": {
    ...base,
    build: "normal",
    suit: "#2f5d3a",
    secondary: "#8b5a2b",
    accent: "#d8a33a",
    headgear: "hood",
    features: ["belt", "gauntlet"],
    metalness: 0.4,
    roughness: 0.5,
  },
  "otto-octavius": {
    ...base,
    build: "heavy",
    suit: "#3a2f2a",
    secondary: "#8b919c",
    accent: "#ff7a2a",
    headgear: "goggles",
    features: ["longCoat", "tentacles"],
    metalness: 0.55,
    roughness: 0.45,
  },
  "wilson-fisk": {
    ...base,
    build: "heavy",
    suit: "#e8e8ee",
    secondary: "#14161c",
    accent: "#8b1a2b",
    headgear: "none",
    features: ["longCoat", "bald"],
    metalness: 0.1,
    roughness: 0.7,
  },
  gorr: {
    ...base,
    build: "slim",
    suit: "#14161c",
    secondary: "#2b2f38",
    accent: "#8fe0c0",
    skin: "#cfd6e4",
    cape: "#14161c",
    headgear: "hood",
    features: ["cape"],
    metalness: 0.25,
    roughness: 0.7,
  },
  wenwu: {
    ...base,
    build: "athletic",
    suit: "#8c1c2b",
    secondary: "#2b2f38",
    accent: "#d8a33a",
    headgear: "none",
    features: ["gauntlet", "beard", "hair"],
    metalness: 0.5,
    roughness: 0.4,
  },
  "red-skull": {
    ...base,
    build: "athletic",
    suit: "#23262d",
    secondary: "#4a4f5a",
    accent: "#7fe8ff",
    skin: "#b01423",
    headgear: "none",
    features: ["longCoat", "bald"],
    metalness: 0.4,
    roughness: 0.5,
  },
  "agatha-harkness": {
    ...base,
    build: "female",
    suit: "#3a2a5a",
    secondary: "#6b4e86",
    accent: "#c9a2ff",
    hair: "#d9d9e0",
    headgear: "hood",
    features: ["cape", "skirt", "hair"],
    metalness: 0.3,
    roughness: 0.55,
  },
  "space-stone": gemStone("space"),
  "mind-stone": gemStone("mind"),
  "reality-stone": gemStone("reality"),
  "power-stone": gemStone("power"),
  "time-stone": gemStone("time"),
  "soul-stone": gemStone("soul"),
};

/**
 * A stone's palette comes straight from `src/data/stones.ts`, so the gem in the
 * scene is the same colour as its icon on the timeline.
 */
function gemStone(id: StoneId): FigureStyle {
  const { color } = stoneById[id];

  return {
    ...base,
    build: "normal",
    suit: color,
    secondary: "#e8f2ff",
    accent: color,
    headgear: "none",
    features: [],
    metalness: 0.12,
    roughness: 0.12,
    propShape: "gem",
  };
}

const kindFallback: Record<string, FigureStyle> = {
  hero: {
    ...base,
    build: "athletic",
    suit: "#22304a",
    secondary: "#39496a",
    accent: "#f5c451",
    headgear: "none",
    features: ["belt", "hair"],
    metalness: 0.3,
    roughness: 0.5,
  },
  villain: {
    ...base,
    build: "athletic",
    suit: "#2a1b24",
    secondary: "#4a2a36",
    accent: "#ff7a7a",
    headgear: "none",
    features: ["belt"],
    metalness: 0.35,
    roughness: 0.5,
  },
};

export function getFigureStyle(slug: string, kind: string): FigureStyle {
  return styles[slug] ?? kindFallback[kind] ?? kindFallback.hero;
}
