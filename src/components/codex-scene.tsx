"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type * as ThreeNS from "three";
import type { EntityKind, EntityPart } from "@/data/codex/types";
import { formatFaNumber } from "@/lib/format";
import { getPartAnchors, type PartAnchor } from "@/lib/three/annotations";
import { buildFigure, buildProp } from "@/lib/three/figure";
import { getModelAsset, type ModelAsset } from "@/lib/three/models";
import { getFigureStyle, type FigureStyle } from "@/lib/three/styles";

export type ScenePerson = { slug: string; name: string; nameEn: string };
export type ScenePart = EntityPart & { people: ScenePerson[] };

type CodexSceneProps = {
  slug: string;
  name: string;
  nameEn: string;
  kind: EntityKind;
  kindLabel: string;
  parts: ScenePart[];
};

type SceneControls = {
  rotate: (dx: number, dy: number) => void;
  reset: () => void;
  highlight: (index: number | null) => void;
};

type SceneOptions = {
  T: typeof import("three");
  RoomEnvironment: new () => ThreeNS.Scene;
  host: HTMLDivElement;
  style: FigureStyle;
  kind: EntityKind;
  parts: ScenePart[];
  asset?: ModelAsset;
  controlsRef: { current: SceneControls | null };
  chipRefs: { current: (HTMLDivElement | null)[] };
  lineRefs: { current: (SVGLineElement | null)[] };
  dotRefs: { current: (SVGCircleElement | null)[] };
  svgRef: { current: SVGSVGElement | null };
  onReady: () => void;
  onFail: () => void;
};

type ScreenPoint = { x: number; y: number; shown: boolean };

function createScene({
  T,
  RoomEnvironment,
  host,
  style,
  kind,
  parts,
  asset,
  controlsRef,
  chipRefs,
  lineRefs,
  dotRefs,
  svgRef,
  onReady,
  onFail,
}: SceneOptions) {
  const isCharacter = kind === "hero" || kind === "villain";
  const accentColor = new T.Color(style.accent);
  const anchors = getPartAnchors(kind, parts);

  let renderer: ThreeNS.WebGLRenderer;

  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    onFail();
    return () => undefined;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "scene-canvas";
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
  const target = new T.Vector3(0, isCharacter ? 0.9 : 0.6, 0);

  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.78;
  pmrem.dispose();

  // Studio lighting: warm key, coloured rim and a cold fill.
  scene.add(new T.HemisphereLight(0xa8bce0, 0x08090f, 0.3));

  const key = new T.DirectionalLight(0xfff2e0, 4.4);
  key.position.set(2.6, 4.6, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 14;
  key.shadow.camera.left = -2.4;
  key.shadow.camera.right = 2.4;
  key.shadow.camera.top = 3.2;
  key.shadow.camera.bottom = -0.4;
  key.shadow.bias = -0.0007;
  key.shadow.normalBias = 0.022;
  key.shadow.radius = 3;
  scene.add(key);

  const rim = new T.DirectionalLight(accentColor, 2.2);
  rim.position.set(-3.2, 2.4, -2.8);
  scene.add(rim);

  const fill = new T.DirectionalLight(0xbfd4ff, 1.6);
  fill.position.set(-2.2, 1.6, 2.6);
  scene.add(fill);

  // Shadow catcher and a soft contact patch instead of a shiny floor.
  const ground = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ color: 0x000000, opacity: 0.4 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const contactCanvas = document.createElement("canvas");
  contactCanvas.width = 256;
  contactCanvas.height = 256;
  const contactContext = contactCanvas.getContext("2d");

  if (contactContext) {
    const gradient = contactContext.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.62)");
    gradient.addColorStop(0.5, "rgba(0, 0, 0, 0.24)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    contactContext.fillStyle = gradient;
    contactContext.fillRect(0, 0, 256, 256);
  }

  const contactTexture = new T.CanvasTexture(contactCanvas);
  const contact = new T.Mesh(
    new T.PlaneGeometry(2.4, 2.4),
    new T.MeshBasicMaterial({
      map: contactTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.002;
  scene.add(contact);

  const halo = new T.Mesh(
    new T.RingGeometry(0.94, 0.962, 96),
    new T.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.22,
      side: T.DoubleSide,
    }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.004;
  scene.add(halo);

  const model = isCharacter ? buildFigure(T, style) : buildProp(T, kind, style);
  scene.add(model);

  let frameBox = new T.Box3().setFromObject(model);
  let dirty = true;
  let disposed = false;
  let assetRequested = false;

  // Real glTF asset (when the manifest has one) replaces the procedural stand-in.
  const assetGroup = new T.Group();
  assetGroup.rotation.y = asset?.rotationY ?? 0;
  scene.add(assetGroup);

  const disposeObject = (root: ThreeNS.Object3D) => {
    root.traverse((object) => {
      if (!(object instanceof T.Mesh || object instanceof T.LineSegments)) {
        return;
      }

      object.geometry.dispose();
      const list = Array.isArray(object.material) ? object.material : [object.material];

      for (const material of list) {
        for (const value of Object.values(material)) {
          if (value instanceof T.Texture) {
            value.dispose();
          }
        }

        material.dispose();
      }
    });
  };

  if (asset) {
    assetRequested = true;

    import("three/examples/jsm/loaders/GLTFLoader.js")
      .then(({ GLTFLoader }) => {
        if (disposed) {
          return;
        }

        const loader = new GLTFLoader();
        loader.load(
          asset.file,
          (gltf) => {
            if (disposed) {
              disposeObject(gltf.scene);
              return;
            }

            const root = gltf.scene;
            const box = new T.Box3().setFromObject(root);
            const raw = box.getSize(new T.Vector3());
            const scale = asset.height / Math.max(raw.y, 1e-4);

            root.scale.setScalar(scale);
            root.updateMatrixWorld(true);
            box.setFromObject(root);
            const center = box.getCenter(new T.Vector3());
            root.position.set(-center.x, -box.min.y, -center.z);

            root.traverse((object) => {
              if (!(object instanceof T.Mesh)) {
                return;
              }

              object.castShadow = true;
              object.receiveShadow = true;
              const list = Array.isArray(object.material) ? object.material : [object.material];

              for (const material of list) {
                if ("envMapIntensity" in material) {
                  (material as ThreeNS.MeshStandardMaterial).envMapIntensity = 1.2;
                }

                if ("map" in material && material.map instanceof T.Texture) {
                  material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
                }

                material.needsUpdate = true;
              }
            });

            assetGroup.add(root);
            model.visible = false;
            assetGroup.updateMatrixWorld(true);
            frameBox = new T.Box3().setFromObject(assetGroup);
            dirty = true;
            onReady();
          },
          undefined,
          () => {
            if (!disposed) {
              onReady();
            }
          },
        );
      })
      .catch(() => {
        if (!disposed) {
          onReady();
        }
      });
  }

  const rotation = { theta: 0.3, phi: 1.42 };
  let zoom = 1;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let visible = true;

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;

    if (width === 0 || height === 0) {
      return;
    }

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    svgRef.current?.setAttribute("viewBox", `0 0 ${width} ${height}`);
    dirty = true;
  };

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.05 },
  );
  visibilityObserver.observe(host);

  const onPointerDown = (event: PointerEvent) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) {
      return;
    }

    rotation.theta -= (event.clientX - lastX) * 0.007;
    rotation.phi = Math.min(1.62, Math.max(1.02, rotation.phi + (event.clientY - lastY) * 0.005));
    lastX = event.clientX;
    lastY = event.clientY;
    dirty = true;
  };

  const endDrag = (event: PointerEvent) => {
    dragging = false;

    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
      renderer.domElement.releasePointerCapture(event.pointerId);
    }
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    zoom = Math.min(1.45, Math.max(0.82, zoom * Math.exp(event.deltaY * 0.0009)));
    dirty = true;
  };

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerup", endDrag);
  renderer.domElement.addEventListener("pointercancel", endDrag);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

  controlsRef.current = {
    rotate: (dx: number, dy: number) => {
      rotation.theta -= dx;
      rotation.phi = Math.min(1.62, Math.max(1.02, rotation.phi + dy));
      dirty = true;
    },
    reset: () => {
      rotation.theta = 0.3;
      rotation.phi = 1.42;
      zoom = 1;
      dirty = true;
    },
    highlight: (index: number | null) => {
      dotRefs.current.forEach((dot, i) => dot?.classList.toggle("is-active", i === index));
      lineRefs.current.forEach((line, i) => line?.classList.toggle("is-active", i === index));
    },
  };

  const screens: ScreenPoint[] = parts.map(() => ({ x: 0, y: 0, shown: false }));
  const world = new T.Vector3();
  const projected = new T.Vector3();
  const size = new T.Vector3();
  const center = new T.Vector3();
  const cameraDirection = new T.Vector3();
  const relative = new T.Vector3();
  const surface = new T.Vector3();
  const corner = new T.Vector3();
  const raycaster = new T.Raycaster();
  let frame = 0;

  const updateAnnotations = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    const svg = svgRef.current;

    if (!svg || width === 0 || height === 0) {
      return;
    }

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    frameBox.getSize(size);
    frameBox.getCenter(center);
    cameraDirection.copy(camera.position).sub(center).normalize();
    const subject: ThreeNS.Object3D = assetGroup.children.length > 0 ? assetGroup : model;

    // Projected silhouette of the subject, so labels sit just outside it.
    const bounds = { left: width, right: 0 };

    for (let ix = 0; ix < 2; ix += 1) {
      for (let iy = 0; iy < 2; iy += 1) {
        for (let iz = 0; iz < 2; iz += 1) {
          corner
            .set(
              ix ? frameBox.max.x : frameBox.min.x,
              iy ? frameBox.max.y : frameBox.min.y,
              iz ? frameBox.max.z : frameBox.min.z,
            )
            .project(camera);
          const x = (corner.x * 0.5 + 0.5) * width;
          bounds.left = Math.min(bounds.left, x);
          bounds.right = Math.max(bounds.right, x);
        }
      }
    }

    const buckets: Record<"left" | "right", number[]> = { left: [], right: [] };

    parts.forEach((_, index) => {
      const anchor: PartAnchor = anchors[index];
      world.set(
        frameBox.min.x + (anchor.x + 0.5) * size.x,
        frameBox.min.y + anchor.y * size.y,
        frameBox.min.z + anchor.z * size.z,
      );

      // Land the dot on the closest visible surface, so the line ends on the part
      // instead of in the air next to it. Narrow props are hit by walking the
      // anchor back toward the model's axis until the ray finds geometry.
      let snapped = false;

      if (anchor.z >= 0.3) {
        const anchorY = world.y;
        const anchorZ = world.z;

        for (const squeeze of [1, 0.62, 0.3, 0]) {
          world.set(center.x + anchor.x * size.x * squeeze, anchorY, anchorZ);
          raycaster.set(camera.position, surface.copy(world).sub(camera.position).normalize());
          // Only meshes count: a line's pick radius is one unit in three.js, so an
          // edge outline would swallow every nearby ray and pull all the dots onto
          // the same point.
          const hit = raycaster.intersectObject(subject, true).find((item) => item.object instanceof T.Mesh);

          if (hit) {
            world.copy(hit.point);
            snapped = true;
            break;
          }
        }
      }

      // A snapped dot lies on the surface the camera can see, so it is never on
      // the far side. Unsapped anchors (capes, wings) keep the hemisphere test.
      relative.copy(world).sub(center).normalize();
      const facing = snapped || relative.dot(cameraDirection) > -0.06;

      projected.copy(world).project(camera);
      const onScreen =
        projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;

      screens[index] = {
        x: (projected.x * 0.5 + 0.5) * width,
        y: (-projected.y * 0.5 + 0.5) * height,
        shown: facing && onScreen,
      };


      if (screens[index].shown) {
        buckets[screens[index].x < width / 2 ? "left" : "right"].push(index);
      }
    });

    const placed = new Set<number>();

    for (const side of ["left", "right"] as const) {
      const indices = buckets[side].sort((a, b) => screens[a].y - screens[b].y);
      const minY = 26;
      const maxY = height - 26;
      const gap = 30;
      const rows = indices.map((index) => ({
        index,
        y: Math.min(maxY, Math.max(minY, screens[index].y)),
      }));

      // Keep every label near its own dot, then separate the ones that collide.
      for (let i = 1; i < rows.length; i += 1) {
        if (rows[i].y - rows[i - 1].y < gap) {
          rows[i].y = rows[i - 1].y + gap;
        }
      }

      const overflow = rows.length > 0 ? rows[rows.length - 1].y - maxY : 0;

      if (overflow > 0) {
        rows.forEach((row) => {
          row.y = Math.max(minY, row.y - overflow);
        });

        for (let i = rows.length - 2; i >= 0; i -= 1) {
          if (rows[i + 1].y - rows[i].y < gap) {
            rows[i].y = rows[i + 1].y - gap;
          }
        }
      }

      rows.forEach(({ index, y }) => {
        const chip = chipRefs.current[index];
        const line = lineRefs.current[index];
        const dot = dotRefs.current[index];
        const point = screens[index];

        if (!chip) {
          return;
        }

        placed.add(index);
        chip.style.top = `${y.toFixed(1)}px`;
        chip.classList.toggle("is-right", side === "right");
        chip.classList.toggle("is-low", y > height * 0.62);
        chip.classList.remove("is-hidden");

        const chipWidth = chip.offsetWidth || 120;
        const chipLeft =
          side === "left"
            ? Math.max(8, Math.min(bounds.left - 26 - chipWidth, width * 0.44))
            : Math.min(width - 8 - chipWidth, Math.max(bounds.right + 26, width * 0.56));

        if (side === "left") {
          chip.style.left = `${chipLeft.toFixed(1)}px`;
          chip.style.right = "";
        } else {
          chip.style.left = "auto";
          chip.style.right = `${(width - chipLeft - chipWidth).toFixed(1)}px`;
        }

        const edge = side === "left" ? chipLeft + chipWidth : chipLeft;

        if (line) {
          line.setAttribute("x1", point.x.toFixed(1));
          line.setAttribute("y1", point.y.toFixed(1));
          line.setAttribute("x2", edge.toFixed(1));
          line.setAttribute("y2", y.toFixed(1));
          line.style.opacity = "1";
        }

        if (dot) {
          dot.setAttribute("cx", point.x.toFixed(1));
          dot.setAttribute("cy", point.y.toFixed(1));
          dot.style.opacity = "1";
        }
      });
    }

    parts.forEach((_, index) => {
      if (placed.has(index)) {
        return;
      }

      chipRefs.current[index]?.classList.add("is-hidden");

      const line = lineRefs.current[index];
      const dot = dotRefs.current[index];

      if (line) {
        line.style.opacity = "0";
      }

      if (dot) {
        dot.style.opacity = "0";
      }
    });
  };

  const draw = () => {
    frame = requestAnimationFrame(draw);

    if (!visible || !dirty) {
      return;
    }

    dirty = false;

    frameBox.getCenter(target);
    frameBox.getSize(size);

    const halfV = (camera.fov * Math.PI) / 360;
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
    const distance =
      Math.max(
        size.x / (2 * Math.tan(halfH)) + size.z / 2,
        size.y / (2 * Math.tan(halfV)) + size.z / 2,
      ) *
      (isCharacter ? 1.12 : 1.26) *
      zoom;

    const horizontal = Math.sin(rotation.phi) * distance;
    camera.position.set(
      target.x + horizontal * Math.sin(rotation.theta),
      target.y + Math.cos(rotation.phi) * distance,
      target.z + horizontal * Math.cos(rotation.theta),
    );
    camera.lookAt(target);
    halo.position.y = frameBox.min.y + 0.004;

    updateAnnotations();
    renderer.render(scene, camera);
  };

  draw();
  if (!assetRequested) {
    onReady();
  }

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    visibilityObserver.disconnect();
    renderer.domElement.removeEventListener("pointerdown", onPointerDown);
    renderer.domElement.removeEventListener("pointermove", onPointerMove);
    renderer.domElement.removeEventListener("pointerup", endDrag);
    renderer.domElement.removeEventListener("pointercancel", endDrag);
    renderer.domElement.removeEventListener("wheel", onWheel);
    controlsRef.current = null;

    scene.traverse((object) => {
      if (object instanceof T.Mesh || object instanceof T.LineSegments) {
        object.geometry.dispose();
        const list = Array.isArray(object.material) ? object.material : [object.material];
        list.forEach((material) => {
          for (const value of Object.values(material)) {
            if (value instanceof T.Texture) {
              value.dispose();
            }
          }

          material.dispose();
        });
      }
    });

    environment.dispose();
    contactTexture.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

const accents: Record<EntityKind, string> = {
  hero: "#f5c451",
  villain: "#ff7a7a",
  gear: "#6fd3ff",
  artifact: "#c9a2ff",
  location: "#7ee0a8",
};

export function CodexScene({ slug, name, nameEn, kind, kindLabel, parts }: CodexSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const controlsRef = useRef<SceneControls | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [pinned, setPinned] = useState<{ slug: string; index: number } | null>(null);
  const pinnedIndex = pinned?.slug === slug ? pinned.index : null;

  // The scene owns `is-right`, `is-low` and `is-hidden`, so the pinned flag is
  // applied straight to the DOM instead of through a className re-render.
  useEffect(() => {
    chipRefs.current.forEach((chip, index) => {
      chip?.classList.toggle("is-pinned", index === pinnedIndex);
    });
  }, [pinnedIndex, parts.length, status]);

  const style = getFigureStyle(slug, kind);
  const asset = getModelAsset(slug);
  const accent = kind === "hero" || kind === "villain" ? style.accent : accents[kind];

  useEffect(() => {
    const host = hostRef.current;

    if (!host) {
      return;
    }

    let cancelled = false;
    let teardown: (() => void) | undefined;

    (async () => {
      const T = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

      if (cancelled) {
        return;
      }

      teardown = createScene({
        T,
        RoomEnvironment,
        host,
        style,
        kind,
        parts,
        asset,
        controlsRef,
        chipRefs,
        lineRefs,
        dotRefs,
        svgRef,
        onReady: () => setStatus("ready"),
        onFail: () => setStatus("failed"),
      });
    })().catch(() => {
      if (!cancelled) {
        setStatus("failed");
      }
    });

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [slug, kind, parts, style, asset]);

  const highlight = (index: number | null) => controlsRef.current?.highlight(index);

  return (
    <section
      className="scene-section"
      aria-labelledby="scene-title"
      style={{ "--scene-accent": accent } as CSSProperties}
    >
      <div className="scene-section__head">
        <div>
          <span className="eyebrow">REAL-TIME 3D</span>
          <h2 className="detail-section__title" id="scene-title">
            مدل سه‌بعدی و اجزا
          </h2>
        </div>
      </div>

      <div
        className="scene-stage"
        data-state={status}
        data-ready={status === "ready"}
        role="img"
        aria-label={`نمای سه‌بعدی ${name} (${nameEn}) با ${formatFaNumber(parts.length)} بخش نشانه‌گذاری‌شده`}
        tabIndex={0}
        onKeyDown={(event) => {
          const controls = controlsRef.current;

          if (!controls) {
            return;
          }

          if (event.key === "ArrowLeft") {
            controls.rotate(-0.16, 0);
            event.preventDefault();
          } else if (event.key === "ArrowRight") {
            controls.rotate(0.16, 0);
            event.preventDefault();
          } else if (event.key === "ArrowUp") {
            controls.rotate(0, -0.1);
            event.preventDefault();
          } else if (event.key === "ArrowDown") {
            controls.rotate(0, 0.1);
            event.preventDefault();
          } else if (event.key === "Home") {
            controls.reset();
            event.preventDefault();
          }
        }}
      >
        <div className="scene-stage__glow" aria-hidden="true" />
        <div className="scene-canvas-host" ref={hostRef} />

        {status === "loading" ? (
          <p className="scene-loading">{asset ? "در حال بارگذاری مدل سه‌بعدی…" : "در حال ساخت مدل سه‌بعدی…"}</p>
        ) : null}

        {status === "failed" ? (
          <p className="scene-fallback">
            مرورگر شما WebGL را اجرا نمی‌کند؛ فهرست اجزا و توضیح‌هایشان پایین همین صفحه است.
          </p>
        ) : null}

        <svg className="scene-lines" ref={svgRef} aria-hidden="true">
          {parts.map((part, index) => (
            <g key={`${part.name}-line-${index}`}>
              <line
                ref={(element) => {
                  lineRefs.current[index] = element;
                }}
              />
              <circle
                r="4"
                ref={(element) => {
                  dotRefs.current[index] = element;
                }}
              />
            </g>
          ))}
        </svg>

        <div className="scene-callouts">
          {parts.map((part, index) => (
            <div
              className="scene-callout"
              key={`${part.name}-callout-${index}`}
              ref={(element) => {
                chipRefs.current[index] = element;
              }}
            >
              <button
                type="button"
                className="scene-callout__hit"
                aria-expanded={pinnedIndex === index}
                onMouseEnter={() => highlight(index)}
                onFocus={() => highlight(index)}
                onMouseLeave={() => highlight(pinnedIndex)}
                onBlur={() => highlight(pinnedIndex)}
                onClick={() => {
                  const next = pinnedIndex === index ? null : { slug, index };
                  setPinned(next);
                  highlight(next ? next.index : null);
                }}
              >
                <span className="scene-callout__num" aria-hidden="true">
                  {formatFaNumber(index + 1)}
                </span>
                <span className="scene-callout__name">{part.name}</span>
              </button>

              <div className="scene-callout__card" role="group" aria-label={part.name}>
                <button
                  type="button"
                  className="scene-callout__close"
                  aria-label="بستن"
                  onClick={() => {
                    setPinned(null);
                    highlight(null);
                  }}
                >
                  ✕
                </button>
                <p className="scene-callout__tag">
                  <span>{part.tag}</span>
                  {part.nameEn ? (
                    <span className="scene-callout__en" dir="ltr">
                      {part.nameEn}
                    </span>
                  ) : null}
                </p>
                <p className="scene-callout__detail">{part.detail}</p>

                {part.people.length > 0 ? (
                  <p className="scene-callout__people">
                    <span>مرتبط با</span>
                    {part.people.map((person) => (
                      <Link href={`/codex/${person.slug}`} key={person.slug}>
                        {person.name}
                      </Link>
                    ))}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="scene-hint">
        {kindLabel} · مدل را با کشیدن یا کلیدهای جهت‌دار بچرخانید و با چرخ ماوس نزدیک شوید. روی هر برچسب بزنید یا ماوس را
        روی آن ببرید تا نام، توضیح و افراد مرتبط همان بخش را ببینید؛ فهرست پایین صفحه همین اطلاعات را کامل دارد.
      </p>

      {asset ? (
        <p className="scene-credit">
          مدل سه‌بعدی:{" "}
          <a href={asset.credit.source} target="_blank" rel="noreferrer noopener">
            {asset.credit.title}
          </a>{" "}
          اثر{" "}
          <a href={asset.credit.authorUrl} target="_blank" rel="noreferrer noopener">
            {asset.credit.author}
          </a>
          {" · "}
          <a href={asset.credit.licenseUrl} target="_blank" rel="noreferrer noopener" dir="ltr">
            {asset.credit.license}
          </a>
          {asset.credit.nonCommercial ? " · برای استفادهٔ غیرتجاری" : null}
        </p>
      ) : null}

      <ol className="scene-parts">
        {parts.map((part, index) => (
          <li
            className="scene-parts__row"
            key={`${part.name}-legend-${index}`}
            onMouseEnter={() => highlight(index)}
            onMouseLeave={() => highlight(null)}
          >
            <span className="scene-parts__num" aria-hidden="true">
              {formatFaNumber(index + 1)}
            </span>
            <div>
              <p className="scene-parts__name">
                {part.name}
                {part.nameEn ? (
                  <span className="scene-parts__en" dir="ltr">
                    {part.nameEn}
                  </span>
                ) : null}
                <span className="scene-parts__tag">{part.tag}</span>
              </p>
              <p className="scene-parts__detail">{part.detail}</p>

              {part.people.length > 0 ? (
                <p className="scene-people">
                  <span>مرتبط با</span>
                  {part.people.map((person) => (
                    <Link href={`/codex/${person.slug}`} key={person.slug}>
                      {person.name}
                    </Link>
                  ))}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
