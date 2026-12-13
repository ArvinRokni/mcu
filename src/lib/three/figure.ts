import type * as ThreeNS from "three";
import type { EntityKind, EntityPart } from "@/data/codex/types";
import type { FigureStyle } from "./styles";

type Three = typeof ThreeNS;
type Group = ThreeNS.Group;
type Material = ThreeNS.MeshPhysicalMaterial | ThreeNS.MeshStandardMaterial;
type Vec3 = [number, number, number];

const DIMS: Record<
  FigureStyle["build"],
  { chest: number; shoulder: number; hip: number; arm: number; leg: number; depth: number }
> = {
  slim: { chest: 0.93, shoulder: 0.185, hip: 0.082, arm: 0.053, leg: 0.071, depth: 0.6 },
  normal: { chest: 1, shoulder: 0.2, hip: 0.087, arm: 0.06, leg: 0.078, depth: 0.62 },
  athletic: { chest: 1.07, shoulder: 0.218, hip: 0.09, arm: 0.068, leg: 0.083, depth: 0.64 },
  female: { chest: 0.9, shoulder: 0.176, hip: 0.096, arm: 0.05, leg: 0.079, depth: 0.6 },
  heavy: { chest: 1.22, shoulder: 0.268, hip: 0.112, arm: 0.093, leg: 0.104, depth: 0.7 },
  titan: { chest: 1.3, shoulder: 0.295, hip: 0.118, arm: 0.103, leg: 0.114, depth: 0.72 },
};

/** Subtle cloth grain keeps large costume surfaces from looking like plastic. */
function fabricTexture(T: Three) {
  if (typeof document === "undefined") {
    return null;
  }

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  const image = context.createImageData(size, size);

  for (let i = 0; i < image.data.length; i += 4) {
    const value = 176 + Math.floor(Math.random() * 62);
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }

  context.putImageData(image, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
}

function materials(T: Three, style: FigureStyle) {
  const grain = fabricTexture(T);
  const physical = (options: ThreeNS.MeshPhysicalMaterialParameters) =>
    new T.MeshPhysicalMaterial({
      envMapIntensity: 1.05,
      clearcoat: 0.15,
      clearcoatRoughness: 0.45,
      ...options,
    });

  return {
    suit: physical({
      color: new T.Color(style.suit),
      metalness: style.metalness,
      roughness: style.roughness,
    }),
    cloth: physical({
      color: new T.Color(style.suit),
      metalness: 0.06,
      roughness: 0.88,
      clearcoat: 0.04,
      roughnessMap: grain,
    }),
    secondary: physical({
      color: new T.Color(style.secondary),
      metalness: Math.min(1, style.metalness + 0.25),
      roughness: Math.max(0.16, style.roughness - 0.16),
    }),
    accent: physical({
      color: new T.Color(style.accent),
      metalness: 0.75,
      roughness: 0.24,
      emissive: new T.Color(style.accent),
      emissiveIntensity: 0.28,
    }),
    metal: physical({
      color: new T.Color(style.secondary),
      metalness: 1,
      roughness: 0.18,
      clearcoat: 0.4,
    }),
    glow: new T.MeshStandardMaterial({
      color: new T.Color(style.accent),
      emissive: new T.Color(style.accent),
      emissiveIntensity: 2.1,
      metalness: 0.1,
      roughness: 0.3,
      toneMapped: false,
    }),
    skin: physical({
      color: new T.Color(style.skin),
      metalness: 0,
      roughness: 0.53,
      clearcoat: 0.12,
      clearcoatRoughness: 0.6,
      sheen: 0.18,
      sheenColor: new T.Color("#ffb59a"),
    }),
    hair: physical({
      color: new T.Color(style.hair),
      metalness: 0.05,
      roughness: 0.72,
      clearcoat: 0.08,
    }),
    cape: physical({
      color: new T.Color(style.cape ?? style.suit),
      metalness: 0.04,
      roughness: 0.82,
      clearcoat: 0.05,
      side: T.DoubleSide,
      roughnessMap: grain,
    }),
    white: physical({
      color: new T.Color("#eef1f7"),
      metalness: 0.5,
      roughness: 0.3,
    }),
    sclera: physical({
      color: new T.Color("#eee9e3"),
      metalness: 0,
      roughness: 0.26,
      clearcoat: 0.55,
    }),
    lips: physical({
      color: new T.Color("#9c5a52"),
      metalness: 0,
      roughness: 0.42,
      clearcoat: 0.2,
    }),
    lens: new T.MeshStandardMaterial({
      color: new T.Color("#0a0b10"),
      metalness: 0.4,
      roughness: 0.2,
    }),
    eye: new T.MeshStandardMaterial({
      color: new T.Color("#1b1512"),
      metalness: 0,
      roughness: 0.25,
    }),
  };
}

function starShape(T: Three, outer: number, inner: number, points = 5) {
  const shape = new T.Shape();

  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }

  shape.closePath();
  return shape;
}

function roundedRectShape(T: Three, width: number, height: number, radius: number) {
  const shape = new T.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function plateGeometry(T: Three, width: number, height: number, depth: number) {
  return new T.ExtrudeGeometry(roundedRectShape(T, width, height, Math.min(width, height) * 0.22), {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(depth * 0.3, 0.008),
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 8,
  });
}

export function buildFigure(T: Three, style: FigureStyle): Group {
  const dims = DIMS[style.build];
  const mats = materials(T, style);
  const features = new Set(style.features);
  const root = new T.Group();
  const figure = new T.Group();
  root.add(figure);
  figure.scale.setScalar(style.height ?? 1);

  const add = (
    parent: ThreeNS.Object3D,
    geometry: ThreeNS.BufferGeometry,
    material: Material,
    position: Vec3 = [0, 0, 0],
    rotation?: Vec3,
    scale?: Vec3,
  ) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...position);

    if (rotation) {
      mesh.rotation.set(...rotation);
    }

    if (scale) {
      mesh.scale.set(...scale);
    }

    parent.add(mesh);
    return mesh;
  };

  const lathe = (profile: [number, number][], segments = 48, phiStart = 0, phiLength = Math.PI * 2) =>
    new T.LatheGeometry(
      profile.map(([radius, height]) => new T.Vector2(radius, height)),
      segments,
      phiStart,
      phiLength,
    );

  const torsoGroup = new T.Group();
  torsoGroup.position.y = 0.935;
  figure.add(torsoGroup);

  const torsoProfile: [number, number][] = [
    [0.001, 0.0],
    [0.122, 0.008],
    [0.147, 0.052],
    [0.138, 0.108],
    [0.151, 0.168],
    [0.174, 0.238],
    [0.194, 0.306],
    [0.19, 0.366],
    [0.168, 0.416],
    [0.124, 0.452],
    [0.068, 0.472],
    [0.001, 0.478],
  ].map(([radius, height]) => [radius * dims.chest, height] as [number, number]);

  const bareChest = features.has("bareChest");
  const torso = add(
    torsoGroup,
    lathe(torsoProfile),
    bareChest ? mats.skin : mats.cloth,
  );
  torso.scale.z = dims.depth;

  if (!bareChest) {
    // A sculpted breastplate over the cloth reads as layered costume.
    const plating = torsoProfile.slice(4, 9).map(([radius, height]) => [radius * 1.035, height] as [number, number]);
    const plate = add(torsoGroup, lathe(plating, 48), mats.secondary);
    plate.scale.z = dims.depth + 0.02;
  }

  // Pelvis and hips.
  add(
    torsoGroup,
    new T.SphereGeometry(0.15, 28, 20),
    mats.cloth,
    [0, 0.0, 0],
    undefined,
    [1.06 * dims.chest, 0.74, 0.74 * dims.depth],
  );

  if (features.has("belt")) {
    const belt = add(
      torsoGroup,
      new T.TorusGeometry(0.152 * Math.max(1, dims.chest * 0.92), 0.019, 12, 40),
      mats.secondary,
      [0, 0.045, 0],
    );
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1, dims.depth, 1);
    add(torsoGroup, new T.BoxGeometry(0.062, 0.052, 0.014), mats.accent, [0, 0.045, 0.1 * dims.depth]);
  }

  const shoulderY = 0.935 + 0.442;
  const forearms: Record<string, Group> = {};
  const hands: Record<string, Group> = {};

  for (const side of [-1, 1]) {
    const arm = new T.Group();
    arm.position.set(side * dims.shoulder, shoulderY, 0);
    arm.rotation.z = side * 0.085;
    arm.rotation.x = -0.06;
    figure.add(arm);

    const metalArm = side === -1 && features.has("metalArm");
    const armMaterial = metalArm ? mats.metal : mats.suit;
    const gloveMaterial = metalArm ? mats.metal : mats.suit;

    add(arm, new T.SphereGeometry(dims.arm * 1.14, 22, 16), armMaterial, [0, -0.02, 0], undefined, [1.06, 1.22, 1.02]);

    if (features.has("shoulderPads")) {
      const pad = add(
        arm,
        new T.SphereGeometry(dims.arm * 1.62, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
        mats.secondary,
        [side * 0.012, 0.012, 0],
        [0, 0, side * -0.16],
        [1.16, 0.62, 1.1],
      );
      pad.castShadow = true;
    }

    add(arm, new T.CapsuleGeometry(dims.arm, 0.225, 6, 20), armMaterial, [0, -0.162, 0]);
    add(arm, new T.SphereGeometry(dims.arm * 0.88, 18, 14), armMaterial, [0, -0.286, 0]);

    if (metalArm) {
      const star = add(
        arm,
        new T.ExtrudeGeometry(starShape(T, 0.032, 0.014), { depth: 0.006, bevelEnabled: false }),
        mats.accent,
        [side * -0.005, -0.11, dims.arm * 0.92],
        [0, side * 0.1, 0],
      );
      star.castShadow = false;
    }

    const forearm = new T.Group();
    forearm.position.set(0, -0.286, 0);
    forearm.rotation.x = -0.11;
    arm.add(forearm);
    forearms[side] = forearm;

    add(forearm, new T.CapsuleGeometry(dims.arm * 0.85, 0.215, 6, 20), metalArm ? mats.metal : mats.suit, [0, -0.13, 0]);

    const hand = new T.Group();
    hand.position.set(0, -0.258, 0);
    hand.rotation.x = 0.16;
    forearm.add(hand);
    hands[side] = hand;

    add(hand, new T.CapsuleGeometry(dims.arm * 0.52, 0.052, 4, 14), gloveMaterial, [0, -0.035, 0], undefined, [1, 1, 0.56]);

    for (let finger = 0; finger < 4; finger += 1) {
      add(
        hand,
        new T.CapsuleGeometry(0.0095, 0.044, 3, 8),
        gloveMaterial,
        [(finger - 1.5) * 0.019, -0.09, 0.006],
        [0.22, 0, 0],
      );
    }

    add(
      hand,
      new T.CapsuleGeometry(0.01, 0.032, 3, 8),
      gloveMaterial,
      [side * -0.036, -0.048, 0.024],
      [0.35, 0, side * 0.6],
    );

    if (features.has("claws")) {
      for (let claw = -1; claw <= 1; claw += 1) {
        add(
          hand,
          new T.BoxGeometry(0.011, 0.155, 0.017),
          mats.metal,
          [claw * 0.019, -0.135, 0.026],
          [0.14, 0, 0],
        );
      }
    }

    if (features.has("hammer") && side === 1) {
      add(hand, new T.CylinderGeometry(0.014, 0.016, 0.34, 14), mats.secondary, [0, -0.15, 0.035]);
      add(hand, new T.CylinderGeometry(0.019, 0.019, 0.07, 14), mats.cloth, [0, -0.01, 0.035]);
      add(hand, new T.BoxGeometry(0.21, 0.115, 0.125), mats.metal, [0, -0.35, 0.035]);
      add(hand, new T.BoxGeometry(0.215, 0.018, 0.13), mats.secondary, [0, -0.35, 0.035]);
      add(hand, new T.BoxGeometry(0.012, 0.05, 0.13), mats.glow, [0.106, -0.35, 0.035]);
    }

    if (features.has("gauntlet")) {
      add(
        forearm,
        new T.CylinderGeometry(dims.arm * 1.16, dims.arm * 1.05, 0.2, 20),
        mats.secondary,
        [0, -0.13, 0],
      );

      for (let stone = 0; stone < 6; stone += 1) {
        add(
          forearm,
          new T.SphereGeometry(0.012, 12, 10),
          mats.glow,
          [(stone - 2.5) * 0.022, -0.235, 0.03],
        );
      }
    }
  }

  // Legs.
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(side * dims.hip, 0.935, 0);
    leg.rotation.z = side * -0.014;
    figure.add(leg);

    add(leg, new T.CapsuleGeometry(dims.leg * 1.01, 0.255, 6, 20), mats.cloth, [0, -0.19, 0]);
    add(leg, new T.SphereGeometry(dims.leg * 0.82, 18, 14), mats.cloth, [0, -0.375, 0]);

    const shin = new T.Group();
    shin.position.set(0, -0.375, 0);
    leg.add(shin);
    add(shin, new T.CapsuleGeometry(dims.leg * 0.78, 0.255, 6, 20), mats.cloth, [0, -0.17, 0]);

    const boot = new T.Group();
    boot.position.set(0, -0.36, 0);
    shin.add(boot);
    const bootMaterial = style.metalness > 0.5 ? mats.secondary : mats.suit;

    add(boot, new T.BoxGeometry(0.112, 0.15, 0.128), bootMaterial, [0, -0.055, 0.004]);
    add(boot, new T.BoxGeometry(0.112, 0.072, 0.25), bootMaterial, [0, -0.152, 0.052]);
    add(boot, new T.SphereGeometry(0.057, 18, 12), bootMaterial, [0, -0.142, 0.163], undefined, [1, 0.82, 1.1]);

    if (features.has("seated")) {
      leg.rotation.x = -Math.PI / 2.05;
      shin.rotation.x = Math.PI / 2.05;
      boot.rotation.x = -0.04;
    }
  }

  const neckY = 0.935 + 0.478;
  add(figure, new T.CylinderGeometry(0.044, 0.052, 0.115, 20), mats.skin, [0, neckY + 0.045, 0]);
  add(figure, new T.SphereGeometry(0.056, 20, 14), mats.skin, [0, neckY + 0.1, 0], undefined, [1, 0.7, 1]);

  const head = new T.Group();
  head.position.set(0, neckY + 0.2, 0);
  figure.add(head);

  add(head, new T.SphereGeometry(0.104, 32, 24), mats.skin, [0, 0, 0], undefined, [1, 1.16, 1.02]);
  add(head, new T.SphereGeometry(0.088, 26, 18), mats.skin, [0, -0.055, 0.012], undefined, [0.96, 0.82, 0.98]);

  // Nose bridge, tip and cheekbones.
  add(head, new T.CapsuleGeometry(0.0125, 0.042, 4, 10), mats.skin, [0, 0.002, 0.092], [0.22, 0, 0], [1.1, 1, 0.72]);
  add(head, new T.SphereGeometry(0.0165, 16, 12), mats.skin, [0, -0.028, 0.103], undefined, [1.2, 0.92, 0.9]);

  for (const side of [-1, 1]) {
    add(head, new T.SphereGeometry(0.03, 16, 12), mats.skin, [side * 0.056, -0.012, 0.054], undefined, [0.58, 0.42, 0.46]);
    add(head, new T.SphereGeometry(0.028, 14, 12), mats.skin, [side * 0.101, 0.002, -0.004], undefined, [0.42, 0.72, 0.6]);

    add(head, new T.SphereGeometry(0.0155, 18, 14), mats.sclera, [side * 0.038, 0.019, 0.094], undefined, [1.1, 0.82, 0.58]);
    add(head, new T.SphereGeometry(0.0074, 14, 12), mats.eye, [side * 0.038, 0.019, 0.103], undefined, [1, 1, 0.6]);
    add(head, new T.SphereGeometry(0.0034, 10, 8), mats.eye, [side * 0.038, 0.019, 0.107]);

    add(
      head,
      new T.BoxGeometry(0.044, 0.0085, 0.014),
      mats.hair,
      [side * 0.038, 0.045, 0.096],
      [0, 0, side * -0.09],
    );
  }

  add(head, new T.SphereGeometry(0.021, 18, 12), mats.lips, [0, -0.061, 0.096], undefined, [1.55, 0.4, 0.55]);
  add(head, new T.BoxGeometry(0.046, 0.0035, 0.008), mats.eye, [0, -0.061, 0.104]);
  const headgear = style.headgear;

  if (headgear === "full") {
    add(head, new T.SphereGeometry(0.112, 32, 24), mats.suit, [0, 0, 0], undefined, [1.02, 1.14, 1.04]);
    add(head, new T.SphereGeometry(0.106, 32, 24), mats.secondary, [0, -0.006, 0.016], undefined, [0.84, 0.95, 0.56]);
    add(head, new T.BoxGeometry(0.128, 0.016, 0.018), mats.glow, [0, 0.026, 0.1]);
    add(head, new T.BoxGeometry(0.086, 0.01, 0.014), mats.secondary, [0, -0.052, 0.1]);
  } else if (headgear === "half") {
    add(head, new T.SphereGeometry(0.112, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.suit);

    for (const side of [-1, 1]) {
      add(head, new T.SphereGeometry(0.033, 18, 12), mats.lens, [side * 0.04, 0.021, 0.084], undefined, [1.32, 0.9, 0.5]);
      add(head, new T.SphereGeometry(0.026, 18, 12), mats.white, [side * 0.04, 0.021, 0.094], undefined, [1.32, 0.82, 0.4]);
    }

    add(head, new T.BoxGeometry(0.014, 0.055, 0.012), mats.suit, [0, -0.03, 0.1]);
  } else if (headgear === "panther") {
    add(head, new T.SphereGeometry(0.113, 32, 24), mats.suit, [0, 0, 0], undefined, [1.03, 1.15, 1.05]);
    add(head, new T.SphereGeometry(0.106, 24, 18), mats.suit, [0, -0.006, 0.02], undefined, [0.86, 0.95, 0.6]);

    for (const side of [-1, 1]) {
      add(head, new T.ConeGeometry(0.026, 0.05, 12), mats.suit, [side * 0.062, 0.108, 0.004], [0, 0, side * -0.24]);
      add(head, new T.SphereGeometry(0.026, 16, 12), mats.glow, [side * 0.038, 0.018, 0.098], undefined, [1.2, 0.55, 0.42]);
    }
  } else if (headgear === "horns") {
    add(head, new T.SphereGeometry(0.112, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), mats.secondary, [0, 0.005, 0], undefined, [1.02, 1.05, 1.02]);

    for (const side of [-1, 1]) {
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(side * 0.09, 0.055, -0.005),
        new T.Vector3(side * 0.14, 0.155, -0.025),
        new T.Vector3(side * 0.205, 0.25, -0.065),
        new T.Vector3(side * 0.26, 0.335, -0.105),
      ]);
      add(head, new T.TubeGeometry(curve, 28, 0.016, 8, false), mats.secondary);
      add(head, new T.ConeGeometry(0.015, 0.055, 8), mats.secondary, [side * 0.263, 0.36, -0.113], [0.35, 0, side * -0.55]);
    }
  } else if (headgear === "crown") {
    const band = add(head, new T.TorusGeometry(0.104, 0.01, 8, 36), mats.secondary, [0, 0.062, 0]);
    band.rotation.x = Math.PI / 2;

    for (let spike = -2; spike <= 2; spike += 1) {
      const angle = (spike / 5) * Math.PI * 1.2;
      add(
        head,
        new T.ConeGeometry(0.011, 0.045 + Math.abs(spike) * -0.004, 8),
        mats.secondary,
        [Math.sin(angle) * 0.1, 0.095, Math.cos(angle) * 0.1 - 0.01],
        [0, angle, 0],
      );
    }
  } else if (headgear === "hood") {
    add(
      head,
      new T.CylinderGeometry(0.122, 0.168, 0.3, 28, 1, true, Math.PI * 0.34, Math.PI * 1.32),
      mats.cape,
      [0, -0.055, -0.012],
    );
    add(head, new T.SphereGeometry(0.132, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), mats.cape, [0, 0.02, -0.012]);
  } else if (headgear === "goggles") {
    add(head, new T.BoxGeometry(0.195, 0.034, 0.02), mats.secondary, [0, 0.03, 0.088]);

    for (const side of [-1, 1]) {
      add(
        head,
        new T.CylinderGeometry(0.024, 0.024, 0.016, 18),
        mats.lens,
        [side * 0.043, 0.03, 0.098],
        [Math.PI / 2, 0, 0],
      );
    }
  } else if (headgear === "patch") {
    add(head, new T.CylinderGeometry(0.024, 0.024, 0.008, 20), mats.lens, [0.039, 0.024, 0.093], [Math.PI / 2, 0, 0]);
    const strap = add(head, new T.TorusGeometry(0.108, 0.006, 6, 36), mats.lens, [0, 0.024, 0]);
    strap.rotation.x = 0.1;
  }

  if (features.has("hair") && !features.has("bald") && headgear !== "full" && headgear !== "panther") {
    add(head, new T.SphereGeometry(0.108, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.hair, [0, 0.006, -0.006], undefined, [1.03, 1.1, 1.05]);
    const long = style.build === "female";
    add(
      head,
      new T.CapsuleGeometry(0.052, long ? 0.2 : 0.1, 4, 12),
      mats.hair,
      [0, long ? -0.13 : -0.02, -0.078],
      [0.14, 0, 0],
      [1.55, 1, 0.72],
    );
  }

  if (features.has("beard")) {
    add(
      head,
      new T.SphereGeometry(0.09, 24, 16, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4),
      mats.hair,
      [0, 0, 0],
      undefined,
      [1, 1.2, 1.05],
    );
  }

  if (features.has("cape")) {
    const width = features.has("shield") ? 0.62 : 0.58;
    const length = style.build === "titan" ? 1.2 : 1.08;
    const geometry = new T.PlaneGeometry(width, length, 14, 22);
    const position = geometry.attributes.position as ThreeNS.BufferAttribute;

    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i);
      const t = 1 - (position.getY(i) + length / 2) / length;
      const wave = Math.sin(t * Math.PI * 2.4 + x * 4) * 0.035 * t + Math.sin(x * 9) * 0.012 * t;
      position.setX(i, x * (1 + t * 0.34));
      position.setY(i, -t * length);
      position.setZ(i, -t * t * 0.24 + wave);
    }

    geometry.computeVertexNormals();
    const cape = add(figure, geometry, mats.cape, [0, 1.415, -0.085], [-0.05, 0, 0]);
    cape.castShadow = true;
    add(figure, new T.TorusGeometry(0.14, 0.014, 8, 28), mats.secondary, [0, 1.41, -0.04], [Math.PI / 2, 0, 0]);
  }

  if (features.has("longCoat") || features.has("skirt")) {
    const open = features.has("longCoat");
    const profile: [number, number][] = open
      ? [
          [0.15, 0],
          [0.166, -0.12],
          [0.185, -0.27],
          [0.205, -0.42],
        ]
      : [
          [0.148, 0],
          [0.17, -0.1],
          [0.2, -0.24],
          [0.235, -0.38],
        ];
    const coat = add(
      figure,
      lathe(profile, 40, open ? Math.PI * 0.22 : 0, open ? Math.PI * 1.56 : Math.PI * 2),
      features.has("skirt") ? mats.cloth : mats.suit,
      [0, 1.0, 0],
    );
    coat.scale.z = dims.depth + 0.04;
  }

  if (features.has("shield")) {
    const shield = new T.Group();
    shield.position.set(-0.085, -0.11, 0.075);
    shield.rotation.z = Math.PI / 2;
    shield.rotation.x = 0.08;
    forearms[-1].add(shield);

    add(shield, new T.CylinderGeometry(0.275, 0.275, 0.022, 48), mats.secondary);
    add(shield, new T.TorusGeometry(0.275, 0.008, 8, 48), mats.white);
    add(shield, new T.TorusGeometry(0.195, 0.03, 10, 48), mats.white);
    add(shield, new T.CylinderGeometry(0.105, 0.105, 0.012, 40), mats.suit, [0, 0.016, 0]);
    add(
      shield,
      new T.ExtrudeGeometry(starShape(T, 0.085, 0.036), { depth: 0.008, bevelEnabled: false }),
      mats.white,
      [0, 0.026, 0],
    );
  }

  if (features.has("wings") || features.has("energyWings")) {
    const energy = features.has("energyWings");
    const wingMaterial = energy
      ? new T.MeshPhysicalMaterial({
          color: new T.Color(style.accent),
          metalness: 0.1,
          roughness: 0.25,
          transparent: true,
          opacity: 0.42,
          emissive: new T.Color(style.accent),
          emissiveIntensity: 0.6,
          side: T.DoubleSide,
        })
      : mats.secondary;

    for (const side of [-1, 1]) {
      const wing = new T.Group();
      wing.position.set(side * 0.1, 1.32, -0.1);
      wing.rotation.y = side * 0.3;
      wing.rotation.z = side * 0.42;
      figure.add(wing);

      const blades = energy ? 4 : 3;

      for (let blade = 0; blade < blades; blade += 1) {
        const length = 0.55 - blade * 0.085;
        add(
          wing,
          plateGeometry(T, length, energy ? 0.05 : 0.075, 0.012),
          wingMaterial,
          [side * (0.2 + blade * 0.02), 0.02 + blade * 0.04, -blade * 0.035],
          [0, side * (0.08 + blade * 0.1), side * (0.12 + blade * 0.16)],
        );
      }

      if (!energy) {
        add(wing, new T.SphereGeometry(0.05, 16, 12), mats.metal, [0, 0, 0]);
      }
    }
  }

  if (features.has("tentacles")) {
    for (let tentacle = 0; tentacle < 4; tentacle += 1) {
      const side = tentacle < 2 ? -1 : 1;
      const offset = tentacle % 2 === 0 ? 0.06 : 0.14;
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(side * offset, 1.32, -0.11),
        new T.Vector3(side * 0.34, 1.46, -0.3),
        new T.Vector3(side * 0.46, 1.08, -0.36),
        new T.Vector3(side * 0.34, 0.68, 0.04),
        new T.Vector3(side * 0.24, 0.44, 0.18),
      ]);
      add(figure, new T.TubeGeometry(curve, 40, 0.026, 10, false), mats.metal);
      add(figure, new T.SphereGeometry(0.03, 14, 10), mats.glow, [side * 0.24, 0.44, 0.18]);
    }
  }

  if (features.has("chestLight")) {
    add(torsoGroup, new T.TorusGeometry(0.05, 0.01, 10, 32), mats.secondary, [0, 0.352, 0.139]);
    add(torsoGroup, new T.CircleGeometry(0.041, 26), mats.glow, [0, 0.352, 0.146]);
  }

  if (features.has("seated")) {
    figure.position.y = -0.42;
    const chair = new T.Group();
    root.add(chair);

    for (const side of [-1, 1]) {
      const wheel = add(
        chair,
        new T.TorusGeometry(0.295, 0.024, 10, 48),
        mats.metal,
        [side * 0.355, 0.31, 0.01],
      );
      wheel.rotation.y = Math.PI / 2;

      for (let spoke = 0; spoke < 8; spoke += 1) {
        const angle = (spoke / 8) * Math.PI * 2;
        add(
          chair,
          new T.CylinderGeometry(0.005, 0.005, 0.56, 8),
          mats.metal,
          [side * 0.355, 0.31, 0.01],
          [0, 0, angle],
        ).rotation.y = Math.PI / 2;
      }

      add(chair, new T.CylinderGeometry(0.018, 0.018, 0.46, 10), mats.metal, [side * 0.3, 0.51, 0.16], [Math.PI / 2, 0, 0]);
      add(chair, new T.CylinderGeometry(0.018, 0.018, 0.5, 10), mats.metal, [side * 0.3, 0.27, 0.19]);
    }

    add(chair, new T.BoxGeometry(0.5, 0.06, 0.46), mats.cloth, [0, 0.51, 0.06]);
    add(chair, new T.BoxGeometry(0.5, 0.5, 0.06), mats.cloth, [0, 0.76, -0.19]);
    add(chair, new T.BoxGeometry(0.46, 0.05, 0.03), mats.metal, [0, 0.9, -0.23]);
    add(chair, new T.BoxGeometry(0.16, 0.04, 0.36), mats.metal, [0, 0.15, 0.42]);
  }

  root.traverse((object) => {
    if (object instanceof T.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  return root;
}

export function buildProp(T: Three, kind: EntityKind, style: FigureStyle): Group {
  const root = new T.Group();
  const body = new T.MeshPhysicalMaterial({
    color: new T.Color(style.suit),
    metalness: style.metalness,
    roughness: style.roughness,
    clearcoat: 0.3,
    envMapIntensity: 1.1,
  });
  const trim = new T.MeshPhysicalMaterial({
    color: new T.Color(style.secondary),
    metalness: Math.min(1, style.metalness + 0.3),
    roughness: Math.max(0.15, style.roughness - 0.2),
  });
  const glow = new T.MeshStandardMaterial({
    color: new T.Color(style.accent),
    emissive: new T.Color(style.accent),
    emissiveIntensity: 2,
    toneMapped: false,
  });

  const add = (
    geometry: ThreeNS.BufferGeometry,
    material: Material,
    position: Vec3 = [0, 0, 0],
    rotation?: Vec3,
    scale?: Vec3,
  ) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...position);

    if (rotation) {
      mesh.rotation.set(...rotation);
    }

    if (scale) {
      mesh.scale.set(...scale);
    }

    root.add(mesh);
    return mesh;
  };

  add(new T.CylinderGeometry(0.62, 0.7, 0.09, 48), body, [0, 0.045, 0]);
  add(new T.CylinderGeometry(0.46, 0.52, 0.06, 48), trim, [0, 0.12, 0]);
  add(new T.TorusGeometry(0.58, 0.008, 8, 64), glow, [0, 0.095, 0], [Math.PI / 2, 0, 0]);

  if (kind === "artifact") {
    add(new T.IcosahedronGeometry(0.3, 1), body, [0, 0.72, 0], [0.4, 0.7, 0.2]);
    add(new T.IcosahedronGeometry(0.19, 0), glow, [0, 0.72, 0], [0.4, 0.7, 0.2]);

    for (let ring = 0; ring < 2; ring += 1) {
      const torus = add(new T.TorusGeometry(0.44 + ring * 0.11, 0.008, 8, 64), trim, [0, 0.72, 0]);
      torus.rotation.set(1.1 + ring * 0.4, ring * 0.8, 0.2);
    }

    return root;
  }

  if (kind === "gear") {
    add(plateGeometry(T, 0.46, 0.62, 0.09), body, [0, 0.78, 0]);
    add(plateGeometry(T, 0.34, 0.08, 0.03), glow, [0, 0.78, 0.08]);
    add(new T.CylinderGeometry(0.05, 0.05, 0.86, 20), trim, [0, 0.55, 0]);
    add(new T.TorusGeometry(0.3, 0.02, 10, 40), trim, [0, 0.78, 0], [0, 0, 0.5]);
    add(new T.CylinderGeometry(0.05, 0.06, 0.2, 20), trim, [0.36, 0.28, 0], [0, 0, 0.4]);
    return root;
  }

  // Location: a small stone platform with towers and a beacon.
  add(new T.CylinderGeometry(0.5, 0.56, 0.1, 40), body, [0, 0.15, 0]);
  add(new T.CylinderGeometry(0.34, 0.42, 0.12, 40), trim, [0, 0.24, 0], undefined, [1, 1, 0.86]);

  const towers: [number, number, number, number][] = [
    [-0.22, 0.24, 0.06, 0.5],
    [0.18, 0.24, -0.14, 0.66],
    [0.05, 0.24, 0.2, 0.4],
    [-0.04, 0.24, -0.24, 0.3],
  ];

  towers.forEach(([x, y, z, height], index) => {
    add(new T.BoxGeometry(0.13, height, 0.13), body, [x, y + height / 2, z], [0, index * 0.3, 0]);
    add(new T.ConeGeometry(0.1, 0.12, 4), trim, [x, y + height + 0.06, z], [0, index * 0.3 + 0.4, 0]);
  });

  add(new T.CylinderGeometry(0.04, 0.1, 0.4, 20), trim, [0, 0.45, 0]);
  add(new T.SphereGeometry(0.07, 20, 16), glow, [0, 0.68, 0]);
  return root;
}

type SpecimenKind =
  | "head"
  | "reactor"
  | "cloth"
  | "shield"
  | "blade"
  | "rings"
  | "stone"
  | "bow"
  | "wing"
  | "thruster"
  | "blaster"
  | "belt"
  | "web"
  | "plate";

function specimenKind(part: EntityPart): SpecimenKind {
  const key = `${part.name} ${part.nameEn ?? ""} ${part.tag}`.toLowerCase();

  if (/(helmet|head|mask|face|visor|cowl|کلاه|ماسک|صورت|خد|چهره)/.test(key)) return "head";
  if (/(reactor|heart|core|قلب|راکتور|هسته)/.test(key)) return "reactor";
  if (/(cape|cloak|robe|coat|شنل|عبا|ردا)/.test(key)) return "cloth";
  if (/(shield|سپر)/.test(key)) return "shield";
  if (/(claw|blade|sword|knife|dagger|katana|spear|چنگال|شمشیر|تیغ|چاقو|نیزه)/.test(key)) return "blade";
  if (/(ring|band|حلقه|انگشتر)/.test(key)) return "rings";
  if (/(stone|gem|crystal|سنگ|جواهر|کریستال)/.test(key)) return "stone";
  if (/(bow|arrow|کمان|تیر)/.test(key)) return "bow";
  if (/(wing|بال)/.test(key)) return "wing";
  if (/(boot|thruster|jet|piston|پیشران|پا|موتور)/.test(key)) return "thruster";
  if (/(gun|blaster|pistol|rifle|تفنگ|سلاح|شلیک)/.test(key)) return "blaster";
  if (/(belt|necklace|buckle|کمربند|گردن|قلاب)/.test(key)) return "belt";
  if (/(web|silk|تار|شبکه)/.test(key)) return "web";
  return "plate";
}

/**
 * A single costume part shown when the figure is exploded: a small, believable
 * object instead of an abstract box.
 */
export function buildSpecimen(T: Three, part: EntityPart, style: FigureStyle, index: number): Group {
  const group = new T.Group();
  const metalness = Math.max(0.4, style.metalness);
  const base = new T.MeshPhysicalMaterial({
    color: new T.Color(style.suit),
    metalness,
    roughness: style.roughness,
    clearcoat: 0.25,
    envMapIntensity: 1.1,
  });
  const trim = new T.MeshPhysicalMaterial({
    color: new T.Color(style.secondary),
    metalness: Math.min(1, metalness + 0.2),
    roughness: Math.max(0.16, style.roughness - 0.14),
  });
  const glow = new T.MeshStandardMaterial({
    color: new T.Color(style.accent),
    emissive: new T.Color(style.accent),
    emissiveIntensity: 1.9,
    toneMapped: false,
  });
  const dark = new T.MeshStandardMaterial({ color: new T.Color("#14161c"), roughness: 0.4, metalness: 0.5 });

  const add = (
    geometry: ThreeNS.BufferGeometry,
    material: Material,
    position: Vec3 = [0, 0, 0],
    rotation?: Vec3,
    scale?: Vec3,
  ) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...position);

    if (rotation) {
      mesh.rotation.set(...rotation);
    }

    if (scale) {
      mesh.scale.set(...scale);
    }

    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  const kind = specimenKind(part);
  const tilt = index * 0.16;

  switch (kind) {
    case "head": {
      add(new T.SphereGeometry(0.12, 26, 20), base, [0, 0.02, 0], undefined, [1, 1.1, 1.02]);
      add(new T.SphereGeometry(0.1, 24, 18), trim, [0, -0.005, 0.05], undefined, [0.85, 0.9, 0.5]);
      add(new T.BoxGeometry(0.14, 0.02, 0.02), glow, [0, 0.03, 0.115]);
      break;
    }
    case "reactor": {
      const ring = add(new T.TorusGeometry(0.1, 0.018, 12, 36), trim);
      ring.rotation.x = 1.2;
      add(new T.CylinderGeometry(0.06, 0.06, 0.03, 28), glow, [0, 0, 0], [Math.PI / 2, 0, 0]);
      break;
    }
    case "cloth": {
      const geometry = new T.PlaneGeometry(0.26, 0.34, 8, 12);
      const position = geometry.attributes.position as ThreeNS.BufferAttribute;

      for (let i = 0; i < position.count; i += 1) {
        const x = position.getX(i);
        const t = 1 - (position.getY(i) + 0.17) / 0.34;
        position.setZ(i, Math.sin(t * Math.PI * 3 + x * 8) * 0.03 + t * t * 0.1);
        position.setY(i, -t * 0.34);
      }

      geometry.computeVertexNormals();
      const cloth = add(geometry, new T.MeshPhysicalMaterial({
        color: new T.Color(style.cape ?? style.suit),
        roughness: 0.85,
        metalness: 0.05,
        side: T.DoubleSide,
      }));
      cloth.rotation.y = 0.4;
      break;
    }
    case "shield": {
      add(new T.CylinderGeometry(0.15, 0.15, 0.018, 40), trim, [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new T.TorusGeometry(0.15, 0.008, 8, 40), new T.MeshStandardMaterial({ color: 0xeef1f7, roughness: 0.3, metalness: 0.5 }), [0, 0, 0.012], [0, 0, 0]);
      add(new T.ExtrudeGeometry(starShape(T, 0.055, 0.024), { depth: 0.006, bevelEnabled: false }), new T.MeshStandardMaterial({ color: 0xeef1f7, roughness: 0.3, metalness: 0.5 }), [0, 0, 0.014]);
      break;
    }
    case "blade": {
      add(new T.BoxGeometry(0.032, 0.4, 0.01), trim, [0, 0.02, 0], [0, 0, 0.05]);
      add(new T.ConeGeometry(0.018, 0.08, 8), trim, [0.012, 0.25, 0], [0, 0, 0.05]);
      add(new T.BoxGeometry(0.035, 0.03, 0.04), glow, [0, -0.19, 0]);
      add(new T.CylinderGeometry(0.014, 0.016, 0.1, 12), dark, [0, -0.24, 0]);
      break;
    }
    case "rings": {
      for (let i = 0; i < 3; i += 1) {
        const ring = add(new T.TorusGeometry(0.09 - i * 0.014, 0.016, 12, 36), trim, [0, i * 0.028 - 0.028, 0]);
        ring.rotation.x = 1.35;
      }
      break;
    }
    case "stone": {
      add(new T.IcosahedronGeometry(0.1, 0), glow, [0, 0.02, 0], [0.4, 0.6, 0.2]);
      const ring = add(new T.TorusGeometry(0.15, 0.006, 8, 40), trim);
      ring.rotation.x = 1.25;
      break;
    }
    case "bow": {
      const bow = add(new T.TorusGeometry(0.18, 0.012, 10, 40, Math.PI * 1.2), trim, [0, 0, 0], [0, 0, -0.6]);
      bow.rotation.y = 0.3;
      add(new T.CylinderGeometry(0.0025, 0.0025, 0.32, 6), glow, [-0.05, 0, 0], [0, 0, 0.05]);
      break;
    }
    case "wing": {
      for (const side of [-1, 1]) {
        add(plateGeometry(T, 0.3, 0.06, 0.01), trim, [side * 0.09, 0, 0], [0, 0, side * 0.3]);
      }
      break;
    }
    case "thruster": {
      add(new T.CylinderGeometry(0.045, 0.055, 0.14, 20), trim, [0, 0.02, 0]);
      add(new T.ConeGeometry(0.042, 0.1, 18), glow, [0, -0.1, 0], [Math.PI, 0, 0]);
      add(new T.TorusGeometry(0.05, 0.008, 8, 24), base, [0, 0.09, 0], [Math.PI / 2, 0, 0]);
      break;
    }
    case "blaster": {
      add(new T.BoxGeometry(0.07, 0.1, 0.2), dark, [0, 0, 0]);
      add(new T.CylinderGeometry(0.022, 0.022, 0.12, 16), trim, [0, 0.01, 0.15], [Math.PI / 2, 0, 0]);
      add(new T.BoxGeometry(0.04, 0.1, 0.05), base, [0, -0.09, -0.03], [0.25, 0, 0]);
      add(new T.SphereGeometry(0.014, 12, 10), glow, [0, 0.02, 0.215]);
      break;
    }
    case "belt": {
      const belt = add(new T.TorusGeometry(0.13, 0.018, 10, 36), trim);
      belt.rotation.x = Math.PI / 2;
      add(new T.BoxGeometry(0.06, 0.05, 0.02), glow, [0, 0, 0.13]);
      break;
    }
    case "web": {
      add(new T.TorusGeometry(0.12, 0.004, 6, 32), trim, [0, 0, 0], [0.2, 0.1, 0.4]);
      add(new T.TorusGeometry(0.07, 0.003, 6, 28), trim, [0, 0, 0], [0.2, 0.1, 0.4]);

      for (let i = 0; i < 6; i += 1) {
        add(new T.BoxGeometry(0.004, 0.24, 0.004), trim, [0, 0, 0], [0.2, 0.1, (i / 6) * Math.PI]);
      }
      break;
    }
    default: {
      add(plateGeometry(T, 0.24, 0.3, 0.03), base, [0, 0, 0], [0, 0, tilt * 0.4]);
      add(plateGeometry(T, 0.1, 0.03, 0.012), glow, [0.02, -0.02, 0.036], [0, 0, tilt * 0.4]);
      break;
    }
  }

  group.rotation.set(0.12 + tilt * 0.2, tilt, 0.06);
  return group;
}
