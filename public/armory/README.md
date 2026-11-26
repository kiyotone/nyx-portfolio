# The armory's weapons

The arched window on the masthead is a live raytracer. Its weapons come from
this folder.

1. Put your models here: binary glTF (`.glb`) or Wavefront `.obj`.
2. List them in `content/armory.ts` (that file explains every field).
3. Run `npm run dev` and look at the window. The status line under it shows
   the triangle count, and says so if a model failed to load (the browser
   console has the reason).

Model each weapon standing upright, point down, with the flat of the blade
facing +z. Scale doesn't matter: `height` sets the size in metres. The `center`
slot leans the blade back against the rack so the lantern catches its flat.

What the loader reads from a `.glb`: triangles, normals, the node hierarchy,
and each material's base colour, metallic and roughness factors. It ignores
textures and can't read Draco- or meshopt-compressed files, so export
uncompressed. `.obj` files get the material you name, or `steel`.

Keep the whole arsenal under about 150k triangles so it stays smooth on
laptops. Only add models you have the right to publish.

## The posters

`poster-night.svg` and `poster-day.svg` are still renders of the default scene.
They show before the live render starts, and they're all that browsers without
WebGL2 or JavaScript get. They show the placeholder arsenal, so re-render them
once your weapons are in:

```
npm run build && npx serve out
# open the page, hold still until the status line says "converged",
# then in the console:
copy(armoryStill())
```

Paste that data URL into the `href` of the `<image>` in the poster file for
that theme.
