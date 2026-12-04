import Phaser from 'phaser';

const W = 960;
const H = 540;

class SmokeScene extends Phaser.Scene {
  constructor() { super('smoke'); }
  create() {
    this.cameras.main.setBackgroundColor('#040a12');
    const g = this.add.graphics();
    g.lineStyle(1, 0x173247, 0.55);
    for (let x = 0; x <= W; x += 48) g.lineBetween(x, 0, x, H);
    for (let y = 0; y <= H; y += 48) g.lineBetween(0, y, W, y);
    g.lineStyle(2, 0x66e7ff, 0.22);
    g.strokeCircle(W / 2, H / 2, 150);
    g.strokeCircle(W / 2, H / 2, 220);

    this.add.text(28, 24, 'PHASER 3 · RUNTIME SMOKE', { fontFamily: 'Consolas, monospace', fontSize: '14px', color: '#66e7ff', letterSpacing: 3 });
    this.add.text(28, 48, '点击生成脉冲 · 40 个实体 · 60fps 目标', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '12px', color: '#6f8ea4' });
    this.score = 0;
    this.scoreText = this.add.text(28, 76, 'PULSES 0', { fontFamily: 'Consolas, monospace', fontSize: '20px', color: '#a8ff9e' });

    this.dots = [];
    for (let i = 0; i < 40; i += 1) {
      const color = i % 3 === 0 ? 0xff5ecb : i % 3 === 1 ? 0x66e7ff : 0xa8ff9e;
      const dot = this.add.circle(
        80 + Math.random() * (W - 160),
        110 + Math.random() * (H - 180),
        3 + Math.random() * 3,
        color,
        0.9
      );
      dot.vx = (Math.random() - 0.5) * 80;
      dot.vy = (Math.random() - 0.5) * 80;
      this.dots.push(dot);
    }

    this.core = this.add.circle(W / 2, H / 2, 26, 0x0a2636, 0.85).setStrokeStyle(2, 0x66e7ff, 0.8);
    this.coreGlow = this.add.circle(W / 2, H / 2, 58, 0x66e7ff, 0.08);

    this.input.on('pointerdown', (pointer) => {
      this.score += 1;
      this.scoreText.setText('PULSES ' + this.score);
      const ring = this.add.circle(pointer.x, pointer.y, 10, 0x66e7ff, 0.18).setStrokeStyle(2, 0x66e7ff, 0.9);
      this.tweens.add({ targets: ring, radius: 90, alpha: 0, duration: 700, onComplete: () => ring.destroy() });
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        const p = this.add.circle(pointer.x, pointer.y, 2, 0xff5ecb, 1);
        this.tweens.add({ targets: p, x: pointer.x + Math.cos(a) * 70, y: pointer.y + Math.sin(a) * 70, alpha: 0, duration: 550, onComplete: () => p.destroy() });
      }
    });

    window.__SMOKE__ = { ok: true, engine: 'phaser', version: Phaser.VERSION, frames: 0, score: 0 };
  }

  update(time, delta) {
    const dt = Math.min(0.05, delta / 1000);
    for (const d of this.dots) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 12 || d.x > W - 12) d.vx *= -1;
      if (d.y < 96 || d.y > H - 12) d.vy *= -1;
    }
    this.coreGlow.setScale(1 + Math.sin(time * 0.004) * 0.08);
    window.__SMOKE__.frames += 1;
    window.__SMOKE__.score = this.score;
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: W,
  height: H,
  parent: 'game',
  backgroundColor: '#040a12',
  scene: [SmokeScene],
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true }
});
