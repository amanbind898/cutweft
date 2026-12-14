# Contributing to Cutweft

Follow the [local setup](README.md#run-locally). Pick one behavior and open a focused pull request. A bug report with a three-step reproduction is useful even without code.

## Good first contributions

- Add a keyboard shortcut reference that opens from the editor.
- Warn before replacing an edited autosave.
- Add a test for an audio clip split away from its source start.

## Verify changes

Run `npm run typecheck` and `npm run editor:build`. With the local editor running, use `npm run editor:test` in another terminal. Use `node scripts/editor-smoke.mjs --export` to test a one-second H.264/AAC download. See [browser setup](EDITOR.md#development).

For visual changes include a screenshot using the sample project. For timing changes include the expected and observed frames. Check undo and save/reopen. Keep old projects readable when changing the schema.

Inspect `git diff --cached` and run `python scripts/check-privacy.py`. Never commit credentials, recordings, exports or personal plans. Document third-party permissions.
