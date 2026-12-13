export type ModelCredit = {
  title: string;
  author: string;
  authorUrl: string;
  license: string;
  licenseUrl: string;
  source: string;
  /** The licence forbids commercial use, so the page says so next to the credit. */
  nonCommercial?: boolean;
};

export type ModelAsset = {
  /** File under `public/`, served from the site root. */
  file: string;
  /** Assembled height in scene units (1 unit ≈ 1 m). */
  height: number;
  /** Extra Y rotation in radians, used when the file faces away from the camera. */
  rotationY?: number;
  credit: ModelCredit;
};

/**
 * Hand-picked glTF assets that replace the procedural figure on a codex page.
 * Files are lazy-loaded, so only the entries listed here download anything.
 */
export const MODEL_ASSETS: Record<string, ModelAsset> = {
  "tony-stark": {
    file: "/models/iron-man.glb",
    height: 1.78,
    credit: {
      title: "Iron Man",
      author: "Grant Riley",
      authorUrl: "https://sketchfab.com/grandriley",
      license: "CC BY-NC 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
      source: "https://sketchfab.com/3d-models/iron-man-69dde1ad49e94852984e3d83928efd65",
      nonCommercial: true,
    },
  },
  "iron-man-armor": {
    file: "/models/iron-man.glb",
    height: 1.72,
    credit: {
      title: "Iron Man",
      author: "Grant Riley",
      authorUrl: "https://sketchfab.com/grandriley",
      license: "CC BY-NC 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
      source: "https://sketchfab.com/3d-models/iron-man-69dde1ad49e94852984e3d83928efd65",
      nonCommercial: true,
    },
  },
  "arc-reactor": {
    file: "/models/arc-reactor.glb",
    height: 0.66,
    rotationY: -Math.PI / 2,
    credit: {
      title: "Arc Reactor Mark I",
      author: "Rahul R.",
      authorUrl: "https://github.com/RahulR-007",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      source: "https://github.com/RahulR-007/arc-reactor-mark-i",
    },
  },
};

export function getModelAsset(slug: string): ModelAsset | undefined {
  return MODEL_ASSETS[slug];
}
