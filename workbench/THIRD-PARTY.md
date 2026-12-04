# Third-Party and Public References

## Runtime dependencies

| dependency | role | license | notes |
|---|---|---|---|
| Node.js >= 20 | runtime for all CLIs | MIT | not bundled |
| playwright-core | optional headless probe driver | Apache-2.0 | not bundled; install with npm |
| Chromium | optional probe browser | BSD-style | not bundled; system or Playwright browser |

The NPC simulator, contract composer, card query, budget probe and gate evaluator have **zero runtime dependencies** beyond Node.js.

## Public specifications

- ASUS Ascent GX10 product page: <https://www.asus.com.cn/networking-iot-servers/desktop-ai-supercomputer/ultra-small-ai-supercomputers/asus-ascent-gx10/>
- ASUS ROG FAQ, memory bandwidth: <https://rog.asus.com/us/support/faq/1056142/>

These are used for hardware facts. They are not copied into the implementation.

## Assets

- No third-party images, fonts, icons, music, or textures are included.
- The page uses system fonts and CSS-drawn marks only.
- The NPC canvas is drawn at runtime from the simulator trace.

## Originality note

No competitor source code, copy, card text, assets, or prompt text is included. Competitor material was used only as a public capability boundary; the workbench's implementation, page copy, card set and tests are original to this entry.
