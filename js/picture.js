'use strict';
// 男の絵。hi＝あいさつ、oh＝驚き、rub＝ごますり
const MEN = { hi: 'images/man-hi.webp', oh: 'images/man-oh.webp', rub: 'images/man-rub.webp' };
// 爆発型の枠
function burstPoints(cx, cy, rx, ry, n, k) {
  return Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? k : 1 + ((i * 7) % 5 - 2) * .025; return [cx + rx * q * Math.cos(a), cy + ry * q * Math.sin(a)]; });
}
const loadImg = src => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });
function wrapText(x, text, width) {
  const out = ['']; // 「|」の所でだけ行を変える
  for (const p of text.split('|')) {
    const last = out[out.length - 1];
    if (last && x.measureText(last + p).width > width) out.push(p); else out[out.length - 1] = last + p;
  }
  return out;
}
// 送る画像（1080×1350）。運勢の名前と、男のセリフを全部入れる
async function makePicture(f, isYear) {
  const D = '"Dela Sub", sans-serif', Z = '"Zen Sub", sans-serif', plain = s => s.replaceAll('|', '');
  await Promise.all([document.fonts.load(`40px "Dela Sub"`, f.name + plain(f.shout)), document.fonts.load(`700 40px "Zen Sub"`, plain(f.body))]);
  const [man, fan, koban] = await Promise.all([MEN.oh, 'images/fan.svg', 'images/koban.svg'].map(loadImg));
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), R = '#d3121f', K = '#7a0010';
  // 地と、放射状の光
  x.fillStyle = '#ffe21f'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#ffc400'; x.beginPath();
  for (let i = 0; i < 26; i++) { const a = (i + .25) * Math.PI / 13, b = a + Math.PI / 26; x.moveTo(540, 640); x.lineTo(540 + 1500 * Math.cos(a), 640 + 1500 * Math.sin(a)); x.lineTo(540 + 1500 * Math.cos(b), 640 + 1500 * Math.sin(b)); x.closePath(); }
  x.fill();
  // 紅白幕
  for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#fff' : R; x.beginPath(); x.moveTo(i * 120, 0); x.lineTo(i * 120 + 120, 0); x.lineTo(i * 120 + 120, 92); x.quadraticCurveTo(i * 120 + 60, 118, i * 120, 92); x.fill(); }
  // 文章は、入る大きさまで少しずつ縮める
  let a = 58, b = 47, sl, bl, h;
  for (;;) {
    x.font = `${a}px ${D}`; sl = wrapText(x, f.shout, 950); x.font = `700 ${b}px ${Z}`; bl = wrapText(x, f.body, 950);
    h = 40 + sl.length * a * 1.3 + 14 + bl.length * b * 1.48 + 28;
    if (h < 470 || a < 40) break; a -= 2; b -= 1;
  }
  const top = 1270 - h;
  const put = (im, cx, cy, w, r) => { x.save(); x.translate(cx, cy); x.rotate(r); x.drawImage(im, -w / 2, -w * im.height / im.width / 2, w, w * im.height / im.width); x.restore(); };
  x.save(); x.beginPath(); x.rect(0, 0, 1080, top + 6); x.clip();
  put(fan, 170, top - 80, 400, -.3); put(fan, 910, top - 80, 400, .3);
  const w = Math.min(640, (top - 370) * 1.25 + 60); x.drawImage(man, 540 - w / 2, 370, w, w * man.height / man.width);
  put(koban, 90, 520, 84, -.35); put(koban, 990, 520, 84, .42); x.restore();
  // 運勢の名前
  x.lineJoin = 'round'; x.textAlign = 'center'; x.beginPath(); burstPoints(540, 226, 518, 186, 22, .83).forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = R; x.lineWidth = 11; x.stroke();
  const z = Math.min(196, 780 / f.name.length), ny = 250 + z * .38;
  x.fillStyle = K; x.font = `42px ${D}`; x.fillText(isYear ? '2027年の運勢' : '遊びで引いた運勢', 540, 216 - z * .5);
  x.font = `${z}px ${D}`; for (const [col, lw] of [[K, 26], ['#ffd21f', 12]]) { x.strokeStyle = col; x.lineWidth = lw; x.strokeText(f.name, 540, ny); } x.fillStyle = R; x.fillText(f.name, 540, ny);
  // 男のセリフ
  x.fillStyle = R; x.fillRect(24, top, 1032, h); x.fillStyle = '#fff'; x.fillRect(38, top + 14, 1004, h - 28); x.textAlign = 'left';
  let y = top + 40 + a * .88; x.fillStyle = R; x.font = `${a}px ${D}`; for (const l of sl) { x.fillText(l, 66, y); y += a * 1.3; }
  y += 14 - a * .88 + b; x.fillStyle = '#1a1a1a'; x.font = `700 ${b}px ${Z}`; for (const l of bl) { x.fillText(l, 66, y); y += b * 1.48; }
  x.textAlign = 'center'; x.fillStyle = K; x.font = `700 32px ${Z}`; x.fillText('胡散くサラリーマンみくじ　kimagurenayatsu.github.io/omikuji', 540, 1322);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  return new File([blob], 'omikuji-2027.png', { type: 'image/png' });
}
