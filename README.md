# Cutweft

Edit a short video in your browser. Select a title, press **K**, move forward on the timeline and drag the title across the canvas. Cutweft animates the movement between those two points.

**[Open Cutweft](https://amanbind898.github.io/cutweft/)** · [Watch the walkthrough](https://amanbind898.github.io/cutweft/walkthrough.mp4) · [Editor guide](EDITOR.md) · [Report a bug](https://github.com/amanbind898/cutweft/issues/new/choose)

[![Cutweft editing a landscape film with four timeline tracks and a text inspector](https://amanbind898.github.io/cutweft/preview.png)](https://amanbind898.github.io/cutweft/)

## Try it in a minute

1. Open the example in desktop Chrome or Edge. Press Space to preview.
2. Click **Beyond**, type a new title and drag it into place.
3. Press **S** to split the clip or **K** to animate position, scale, angle and opacity.
4. Choose landscape, portrait or square. Check the crop and export MP4 or WebM.

No account or API key is needed for the editor. Media stays in your browser. Use **Save project file** before switching projects. There is one autosave per origin. Portable JSON embeds all imported media.

## Run locally

Use Node.js 22.15+ and npm.

```sh
git clone https://github.com/amanbind898/cutweft.git
cd cutweft
npm ci
npm run editor
```

Open [the local editor](http://127.0.0.1:4173). To self-host, run `npm run editor:build` in a clean checkout and serve `out/pages/`.

## What works in v0.1.0

| Area | Features |
| --- | --- |
| Timeline | Drag, trim, split, duplicate, snap, zoom and undo changes |
| Canvas | Text, images, footage, transform keyframes and motion presets |
| Audio | Waveforms, clip levels and a generated example score |
| Output | 30 fps, full or half resolution, browser-dependent codecs |

This preview targets short desktop edits. Imports are limited to 50 MB per file and 150 MB total. Export depends on memory and browser codecs. Try WebM if H.264 is unavailable.

## For developers

The [project schema](src/editor/model.ts) stores edits. Preview and export share [one composition](src/editor/Film.tsx). The [timeline](src/editor/Timeline.tsx) and [inspector](src/editor/Inspector.tsx) edit the same data.

Run `npm run dev` for the separate Remotion workspace. TypeScript compositions and visual editor projects use different formats. The [production guides](AGENTS.md) and [skill map](.agents/skills/video-story-pipeline/references/resource-map.md) are optional resources for coding agents.

[Contribute](CONTRIBUTING.md) · [Release notes](CHANGELOG.md) · [Security](SECURITY.md) · [Setup](SETUP.md)

## License

[MIT](LICENSE) covers original Cutweft code. Dependencies have separate terms, including [Remotion licensing](https://www.remotion.dev/license). See [third-party notices](THIRD_PARTY.md).
