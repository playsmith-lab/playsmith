# Known Issues

- **GX10 is a target, not a measurement.** All decode and memory numbers are pre-flight estimates. Do not cite them as physical benchmarks.
- **Playwright is optional.** The probe needs `playwright-core` and Chromium. The NPC simulator, contract composer, budget probe, cards and gate evaluator run on Node.js alone.
- **Fun is not automated.** The probe checks page errors, NaN, stuck states, determinism and progress signals. It does not prove the loop is worth playing.
- **Engine adapters are a contract.** Browser canvas/Three.js/Phaser adapters are the tested path; Godot/Unity use the same five-function bridge but are not shipped as complete plugins.
- **Scope is honest.** The reference runtime declares `adapter-required` for genres it cannot run; it does not silently map them into an arena.
