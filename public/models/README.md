# 3D model credits

The files in this folder are third-party fan-made models. Each one is credited
on the codex page that uses it, next to the 3D scene.

## iron-man.glb

- Title: **Iron Man**
- Author: Grant Riley — <https://sketchfab.com/grandriley>
- Source: <https://sketchfab.com/3d-models/iron-man-69dde1ad49e94852984e3d83928efd65>
- Licence: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) — attribution required, **no commercial use**
- Changes: repacked as a single GLB, converted the base-colour texture to
  1024 px WebP and quantised the mesh with `gltf-transform optimize`.

Used by `/codex/tony-stark` and `/codex/iron-man-armor`.

## arc-reactor.glb

- Title: **Arc Reactor Mark I**
- Author: Rahul R. — <https://github.com/RahulR-007>
- Source: <https://github.com/RahulR-007/arc-reactor-mark-i>
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Changes: removed Draco compression, simplified the mesh to ~35 % of its
  triangles, resized the normal map to 1024 px WebP and quantised it.

Used by `/codex/arc-reactor`.

## Adding a model

1. Optimise the file with
   `npx @gltf-transform/cli optimize input.glb output.glb --compress quantize --texture-compress webp --texture-size 1024`.
2. Drop it in `public/models/`.
3. Add an entry to `src/lib/three/models.ts` with the file, its assembled
   height in metres and the credit required by its licence.

Pages without an entry keep the procedural three.js figure.
