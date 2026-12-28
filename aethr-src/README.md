# AETHR, Objects for the Senses

Concept site for a fictional design house. Source for the static build in `../aethr/`.

```
npm install
npm run dev      # local dev server
npm run build    # type-check, then build into ../aethr (commit that folder)
```

Cloudflare does not build this folder; the root `npm run build` only handles the portfolio's JSX.
Run `npm run build` here after any change and commit `../aethr/`.

## Structure

- `index.html`: all content and markup.
- `src/styles.css`: tokens, layout, liquid glass, responsive art direction.
- `src/gl/stage.ts`: one WebGL renderer drawing every scene into its DOM placeholder
  (viewport + scissor), skipping anything off screen, with adaptive pixel ratio.
- `src/gl/scenes/*`: hero ring, the four object rooms, the material lab, the studio
  architecture, the hall.
- `src/gl/{geometry,materials,textures,env,fx,typeplane}.ts`: procedural geometry,
  physical materials, generated textures, studio environments, caustics and backdrops,
  in-scene typography.
- `src/ui/*`: intro, nav and menu, liquid glass (SVG displacement + specular + press
  springs), product pages and routing (`#/object/<name>`), lab instrument, synthesised sound.

All imagery is rendered live from procedural geometry; there are no image assets.
