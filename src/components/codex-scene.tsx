"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type * as ThreeNS from "three";
import { LayersIcon } from "@/components/icons";
import type { EntityKind, EntityPart } from "@/data/codex/types";
import { formatFaNumber } from "@/lib/format";
import { buildFigure, buildProp, buildSpecimen } from "@/lib/three/figure";
import { getModelAsset, type ModelAsset } from "@/lib/three/models";
import { getFigureStyle, type FigureStyle } from "@/lib/three/styles";

type CodexSceneProps = {
  slug: string;
  name: string;
  nameEn: string;
  kind: EntityKind;
  kindLabel: string;
  parts: EntityPart[];
};

type SceneControls = { rotate: (dx: number, dy: number) => void; reset: () => void };

type SceneOptions = {
  T: typeof import("three");
  RoomEnvironment: new () => ThreeNS.Scene;
  host: HTMLDivElement;
  style: FigureStyle;
  kind: EntityKind;
  parts: EntityPart[];
  asset?: ModelAsset;
  targetRef: { current: number };
  labelRefs: { current: (HTMLSpanElement | null)[] };
  controlsRef: { current: SceneControls | null };
  onReady: () => void;
  onFail: () => void;
};

function createScene({
  T,
  RoomEnvironment,
  host,
  style,
  kind,
  parts,
  asset,
  targetRef,
  labelRefs,
  controlsRef,
  onReady,
  onFail,
}: SceneOptions) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCharacter = kind === "hero" || kind === "villain";
  const accentColor = new T.Color(style.accent);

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
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "scene-canvas";
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
  const targetY = asset ? asset.height * 0.53 : isCharacter ? 0.96 : 0.78;
  const target = new T.Vector3(0, targetY, 0);

  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  // Studio lighting: warm key, coloured rim and a cold fill.
  scene.add(new T.HemisphereLight(0xa8bce0, 0x08090f, 0.3));

  const key = new T.DirectionalLight(0xfff2e0, 3.6);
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

  const fill = new T.DirectionalLight(0xbfd4ff, 1.3);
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

  // Real glTF asset (when the manifest has one) replaces the procedural stand-in.
  const assetGroup = new T.Group();
  assetGroup.rotation.y = asset?.rotationY ?? 0;
  scene.add(assetGroup);
  let disposed = false;
  let assetRequested = false;
  let assetBox: ThreeNS.Vector3 | null = null;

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
            const size = box.getSize(new T.Vector3());
            const center = box.getCenter(new T.Vector3());
            root.position.set(-center.x, -box.min.y, -center.z);
            assetBox = size.clone();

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

  const nodes: { group: ThreeNS.Group; index: number }[] = [];
  const count = Math.max(parts.length, 1);
  const specimenScale = isCharacter ? 2 : 1.4;
  const anchor = new T.Vector3(0, isCharacter ? 0.95 : 0.7, 0);

  // Two screen-space columns, so the parts stay readable while the model turns.
  const layoutFor = (index: number) => {
    if (count === 1) {
      return { x: 0.55, y: 0.1 };
    }

    const columns = count > 2 ? 2 : 1;
    const perColumn = Math.ceil(count / columns);
    const column = index % columns;
    const row = Math.floor(index / columns);

    return {
      x: columns === 2 ? (column === 0 ? 0.62 : -0.62) : 0,
      y: perColumn > 1 ? 0.46 - (row / (perColumn - 1)) * 0.9 : 0,
    };
  };

  parts.forEach((part, index) => {
    const specimen = buildSpecimen(T, part, style, index);
    specimen.visible = false;
    scene.add(specimen);
    nodes.push({ group: specimen, index });
  });

  const rotation = { theta: 0.34, phi: 1.42 };
  let zoom = 1;
  let fit = 3.9;
  let explode = targetRef.current;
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
    const objectHeight = asset ? asset.height : 1.78;
    fit = asset
      ? Math.max(objectHeight * 2.2, objectHeight * 1.85 / Math.max(0.62, camera.aspect))
      : Math.max(3.7, 2.55 / Math.max(0.62, camera.aspect));
    camera.updateProjectionMatrix();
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
    },
    reset: () => {
      rotation.theta = 0.34;
      rotation.phi = 1.42;
      zoom = 1;
    },
  };

  const labels = labelRefs.current;
  const projected = new T.Vector3();
  const view = new T.Vector3();
  const clock = new T.Clock();
  let frame = 0;

  const render = () => {
    frame = requestAnimationFrame(render);

    if (!visible) {
      return;
    }

    const delta = Math.min(clock.getDelta(), 0.05);

    if (!reduceMotion && !dragging) {
      rotation.theta += delta * 0.12;
    }

    if (reduceMotion) {
      explode = targetRef.current;
    } else {
      explode += (targetRef.current - explode) * Math.min(1, delta * 5.5);
    }

    let frameDistance = fit;

    if (assetBox) {
      const halfV = (camera.fov * Math.PI) / 360;
      const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
      frameDistance =
        Math.max(
          assetBox.x / (2 * Math.tan(halfH)) + assetBox.z / 2,
          assetBox.y / (2 * Math.tan(halfV)) + assetBox.z / 2,
        ) * 1.08;
    }

    const distance = frameDistance * zoom * (1 + 0.55 * explode);
    const horizontal = Math.sin(rotation.phi) * distance;
    camera.position.set(
      target.x + horizontal * Math.sin(rotation.theta),
      target.y + Math.cos(rotation.phi) * distance,
      target.z + horizontal * Math.cos(rotation.theta),
    );
    camera.lookAt(target);
    halo.material.opacity = 0.18 + 0.2 * (1 - explode);

    const depth = camera.position.distanceTo(target);
    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * depth;
    const visibleWidth = visibleHeight * camera.aspect;

    nodes.forEach((node) => {
      const group = node.group;
      const layout = layoutFor(node.index);
      group.visible = explode > 0.04;
      view
        .set((layout.x * visibleWidth) / 2, (layout.y * visibleHeight) / 2, -depth)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      group.position.lerpVectors(anchor, view, explode);
      group.scale.setScalar(specimenScale * Math.max(explode, 0.001));
      group.rotation.y += delta * 0.35;

      const label = labels[node.index];

      if (!label) {
        return;
      }

      group.getWorldPosition(projected);
      projected.project(camera);

      const x = (projected.x * 0.5 + 0.5) * host.clientWidth;
      const y = (-projected.y * 0.5 + 0.5) * host.clientHeight;
      const onScreen = projected.z < 1 && explode > 0.12;

      label.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${(y + 52).toFixed(1)}px)`;
      label.style.opacity = onScreen ? String(Math.min(1, (explode - 0.12) * 2.4)) : "0";
    });

    renderer.render(scene, camera);
  };

  render();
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
        list.forEach((material) => material.dispose());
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
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const targetRef = useRef(0);
  const controlsRef = useRef<SceneControls | null>(null);
  const [exploded, setExploded] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const style = getFigureStyle(slug, kind);
  const asset = getModelAsset(slug);
  const accent = kind === "hero" || kind === "villain" ? style.accent : accents[kind];

  useEffect(() => {
    targetRef.current = exploded ? 1 : 0;
  }, [exploded]);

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
        asset: getModelAsset(slug),
        targetRef,
        labelRefs,
        controlsRef,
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
  }, [slug, kind, parts, style]);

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

        <button
          type="button"
          className="exploded-toggle"
          onClick={() => setExploded((value) => !value)}
          aria-pressed={exploded}
        >
          <LayersIcon aria-hidden="true" />
          {exploded ? "جمع‌کردن اجزا" : "بازکردن اجزا"}
        </button>
      </div>

      <div
        className="scene-stage"
        data-state={exploded ? "exploded" : "assembled"}
        role="img"
        aria-label={`نمای سه‌بعدی ${name} (${nameEn}) با ${formatFaNumber(parts.length)} جزء جداشدنی`}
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
        ) : (
          <div className="scene-labels" aria-hidden="true">
            {parts.map((part, index) => (
              <span
                className="scene-label"
                key={`${part.name}-label-${index}`}
                ref={(element) => {
                  labelRefs.current[index] = element;
                }}
              >
                <b>{formatFaNumber(index + 1)}</b>
                {part.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="scene-hint">
        {kindLabel} · با کشیدن یا کلیدهای جهت‌دار بچرخانید، با چرخ ماوس نزدیک شوید و با دکمهٔ بالا اجزا را از هم جدا کنید.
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

      <ol className="exploded-legend">
        {parts.map((part, index) => (
          <li className="exploded-legend__row" key={`${part.name}-legend-${index}`}>
            <span className="exploded-legend__num" aria-hidden="true">
              {formatFaNumber(index + 1)}
            </span>
            <div>
              <p className="exploded-legend__name">
                {part.name}
                {part.nameEn ? (
                  <span className="exploded-legend__en" dir="ltr">
                    {part.nameEn}
                  </span>
                ) : null}
                <span className="exploded-legend__tag">{part.tag}</span>
              </p>
              <p className="exploded-legend__detail">{part.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
