import { buildSync } from 'esbuild';
import { writeFileSync } from 'node:fs';

function bundle(entry) {
  const out = buildSync({ entryPoints: [entry], bundle: true, minify: true, format: 'iife', write: false, target: ['chrome100'] });
  return out.outputFiles[0].text;
}

const threeJs = bundle('three-src.js');
const phaserJs = bundle('phaser-src.js');

const threeHtml = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THREE CORE · runtime smoke</title><style>
html,body{margin:0;height:100%;overflow:hidden;background:radial-gradient(ellipse at 50% 20%,#0a2038,#02060c 72%);color:#e6f8ff;font:13px/1.5 "Segoe UI",system-ui,sans-serif}
#c{position:fixed;inset:0;width:100%;height:100%;display:block}
#ui{position:fixed;left:24px;top:20px;pointer-events:none}
.eyebrow{font:10px Consolas;letter-spacing:.28em;color:#66e7ff}
h1{margin:6px 0 4px;font-size:30px;letter-spacing:.08em;font-weight:700}
p{margin:0;color:#7595aa;font-size:11px;letter-spacing:.06em}
#tag{position:fixed;right:24px;bottom:18px;font:10px Consolas;color:#4d7187;letter-spacing:.14em}
</style></head><body><canvas id="c"></canvas><div id="ui"><div class="eyebrow">PLAYSMITH · RUNTIME SMOKE</div><h1>THREE CORE</h1><p>Three.js r187 · WebGLRenderer · 18 根灯柱 · 600 星点</p></div><div id="tag">SINGLE FILE · NO CDN</div><script>${threeJs}</script></body></html>`;

const phaserHtml = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PHASER GRID · runtime smoke</title><style>
html,body{margin:0;height:100%;overflow:hidden;background:#040a12;color:#e6f8ff}
#game{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
canvas{box-shadow:0 0 90px rgba(40,150,255,.16)}
</style></head><body><div id="game"></div><script>${phaserJs}</script></body></html>`;

writeFileSync('three-smoke.html', threeHtml);
writeFileSync('phaser-smoke.html', phaserHtml);
console.log('three', threeHtml.length, 'phaser', phaserHtml.length);
