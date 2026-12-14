# Visual editor

Run `npm ci` once, then `npm run editor`. Open [the workspace](http://127.0.0.1:4173) in desktop Chrome or Edge. The editor runs locally with no sign-in or voice service.

## Make the first edit

1. Press Space to play the four-scene example. Click a scene on the left to select its background. Click a title on the canvas and change the words, font or color in the inspector.
2. Drag a layer in the preview. Drag its lower-right handle to resize. Use Scale for full-bleed images and Layers to reach obscured objects.
3. Click the ruler to seek. Drag a clip to move it or either end to trim. The magnet snaps to clip edges and the playhead. Overlapping clips can create a new track. The eye toggles visibility or audio for the track.
4. Press K to record a keyframe. Seek later in the same clip and change position, scale, angle or opacity. Changes now create keyframes automatically. Click a timeline diamond to return to that frame. Press K again there to remove it. Motion presets run alongside keyframes.
5. Select 16:9, 9:16 or 1:1 above the preview. Check the crop and title size. Export MP4 or WebM at full or half resolution. Keep the tab open until the download finishes. If H.264 encoding is unavailable, try WebM.

## Projects and media

The project name menu lets you rename, start fresh, reload the example, open a project or download a `.studio.json` file. The browser stores one autosave per origin. Save a file before switching projects, changing ports, clearing site data or moving computers.

Drag in files or choose Media → Import media. Select an imported item to insert it at the playhead. Use Audio for music or narration. Supported inputs depend on browser decoding and include PNG, JPEG, WebP, MP4, WebM, MP3, WAV, OGG and M4A. The example landscapes and score are generated locally.

Project files embed all imported media, including unused items. Keep them private. Imports are limited to 50 MB per file and 150 MB combined. Large projects need additional memory for decoding, saving and export. The timeline runs at 30 fps with up to 500 clips and 60 minutes.

## Shortcuts

| Shortcut | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right | Step one frame |
| Shift + Left / Right | Step one second |
| K | Toggle transform keyframe |
| S | Split selected clip |
| Delete / Backspace | Remove selected clip |
| Ctrl/Cmd + D | Duplicate clip |
| Ctrl/Cmd + Z / Ctrl/Cmd + Shift + Z | Undo / redo |
| Ctrl/Cmd + S | Save a portable project |

## Development

The versioned project format lives in `src/editor/model.ts`. Preview and export share `Film.tsx`. Restart after changes or use `EDITOR_WATCH=1` to rebuild on refresh. Set `EDITOR_PORT` to change the port.

The separate `npm run dev` command opens Remotion Studio. Its TypeScript compositions and the visual editor's JSON projects use different formats. Existing compositions can be rendered separately and imported as footage. Their internal layers are not automatically editable here.

With the editor running, use `npm run editor:test` in another terminal. Run `node scripts/editor-smoke.mjs --export` to include a one-second MP4 test. The test uses an isolated browser context. Set `REMOTION_BROWSER_EXECUTABLE` to a Chrome executable if needed. Outputs go under `out/editor-test/`.

Review [third-party notices](THIRD_PARTY.md) and [Remotion licensing](https://www.remotion.dev/license) before distribution or commercial use.
