'use strict';
// 「振って、逆さに」を見分ける。画面には触らないので、これだけで試験できる
// iPhoneとAndroidでは重力の符号が逆なので、持ち始めの向きを基準にして「逆さ」を決める
class ShakeSensor {
  constructor({ need = 6, onShake, onReady, onEarlyFlip, onFlip, onUpright } = {}) {
    Object.assign(this, { need, onShake, onReady, onEarlyFlip, onFlip, onUpright });
    this.reset();
  }
  reset() { this.g = null; this.ref = null; this.t = 0; this.first = 0; this.hits = 0; this.lastHit = -1e9; this.flipAt = 0; this.flipped = false; this.warned = false; this.seen = false; this.turnAt = 0; }
  // x, y, z は accelerationIncludingGravity（m/s²）、t はミリ秒
  feed(x, y, z, t) {
    if (![x, y, z].every(Number.isFinite)) return;
    this.seen = true;
    if (!this.g) { this.g = [x, y, z]; this.t = this.first = t; return; }
    const dt = Math.min(200, Math.max(1, t - this.t)); this.t = t;
    const k = 1 - Math.exp(-dt / 160), v = [x, y, z];
    const jolt = Math.hypot(...v.map((a, i) => a - this.g[i]));
    this.g = this.g.map((a, i) => a + (v[i] - a) * k);
    const [gx, gy] = this.g, len = Math.hypot(gx, gy);
    // 振り始めるまでは、いまの持ち方を「まっすぐ」とみなす。平らに置いた時は決めずに待つ
    // 縦から横に持ちかえた時は、2秒じっとしていたら決め直す。逆さにした時は決め直さない
    if (!this.hits && len > 3 && jolt < 3) {
      const cos = this.ref ? (gx * this.ref[0] + gy * this.ref[1]) / len : 1;
      if (cos > 0.8) { this.ref = this.ref || [gx / len, gy / len]; this.turnAt = 0; }
      else if (cos > -0.5) { this.turnAt = this.turnAt || t; if (t - this.turnAt > 2000) { this.ref = [gx / len, gy / len]; this.turnAt = 0; } }
      else this.turnAt = 0;
    }
    const up = this.ref ? gx * this.ref[0] + gy * this.ref[1] : 0;
    const down = up < -5;
    if (this.flipped) { if (up > 3) { this.flipped = false; this.onUpright?.(); } return; }
    if (jolt > 9 && t - this.lastHit > 110 && t - this.first > 250) {
      this.lastHit = t; this.hits++;
      this.onShake?.(Math.min(1, this.hits / this.need), Math.min(1, jolt / 30));
      if (this.hits === this.need) this.onReady?.();
    }
    if (!down) { this.flipAt = 0; this.warned = false; return; }
    if (!this.flipAt) this.flipAt = t;
    if (t - this.flipAt < 220) return;
    if (this.hits >= this.need) { this.flipped = true; this.onFlip?.(); }
    else if (!this.warned) { this.warned = true; this.onEarlyFlip?.(); }
  }
}
// 動きの許可。iPhoneとiPadは、ボタンを押した時にだけ聞ける
async function askMotion() {
  if (typeof DeviceMotionEvent === 'undefined') return 'none';
  if (typeof DeviceMotionEvent.requestPermission !== 'function') return 'granted';
  try { return await DeviceMotionEvent.requestPermission(); } catch (e) { return 'denied'; }
}
if (typeof module !== 'undefined') module.exports = { ShakeSensor };
