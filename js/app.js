'use strict';
const URL_PUBLIC = 'https://kimagurenayatsu.github.io/omikuji/';
const app = document.getElementById('app'), fall = document.getElementById('fall'), live = document.getElementById('live'), win = document.getElementById('picwin');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const parts = s => s.split('|').join('<wbr>');
let now = null, busy = false, timers = [], picture = null;
const later = (f, ms) => timers.push(setTimeout(f, ms));
const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---------- 画面 ----------
const man = k => `<img class="man" src="${MEN[k]}" alt="">`;
// 重ねぶちの文字（外側から、えび茶と白）。太さは400にする（太字のままだと、Safariが字をさらに太らせてつぶれる）
const F = 'font-family="Dela Sub, sans-serif" font-weight="400" text-anchor="middle" stroke-linejoin="round"';
const layered = (t, at, w1, w2, mid = '#fff') => `<text ${at} ${F} stroke="#7a0010" stroke-width="${w1}">${t}</text><text ${at} ${F} stroke="${mid}" stroke-width="${w2}">${t}</text><text ${at} ${F}>${t}</text>`;
const burst = (cx, cy, rx, ry, n, k) => `M${burstPoints(cx, cy, rx, ry, n, k).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`;
const coin = (n, css) => `<img class="coin c${n}" src="images/koban.svg" alt="" style="${css}">`;
const fans = '<img class="fan l" src="images/fan.svg" alt=""><img class="fan r" src="images/fan.svg" alt="">';
function vStart(note = '') {
  const y = yearFortune();
  return `<div class="sheet start"><div class="maku"></div>
  <h1 aria-label="胡散くサラリーマンみくじ"><svg viewBox="0 0 390 190" aria-hidden="true" fill="#d3121f"><g transform="rotate(-5 195 95)">${layered('胡散く', 'x="112" y="72" font-size="56"', 17, 11)}${layered('サラリーマン', 'x="195" y="134" font-size="60" textLength="346" lengthAdjust="spacingAndGlyphs"', 18, 11)}${layered('みくじ', 'x="284" y="190" font-size="54"', 17, 11)}</g></svg></h1>
  <div class="stage">${fans}${coin(1, 'left:3%;top:9%;rotate:30deg')}${man('hi')}
  <svg class="boom" viewBox="0 0 140 122" aria-hidden="true"><path d="${burst(70, 61, 64, 56, 14, .76)}" fill="#fff" stroke="#d3121f" stroke-width="4" stroke-linejoin="round"/><g transform="rotate(8 70 61)" fill="#d3121f" ${F}><text x="70" y="56" font-size="24">運、</text><text x="70" y="81" font-size="21">大放出！</text></g></svg>
  ${coin(2, 'left:4%;bottom:15%;rotate:-24deg')}${coin(3, 'left:14%;bottom:2%;rotate:18deg')}${coin(4, 'right:4%;bottom:14%;rotate:22deg')}${coin(5, 'right:14%;bottom:1%;rotate:-14deg')}</div>
  <section class="red"><h2 id="say">振って、逆さに</h2><p id="sub">${note || '社長にだけ、いいの出します。'}</p>
  <div class="acts"><button class="gold" data-do="shake">振って引く</button><button class="line" data-do="tap">ボタンで引く</button></div><small>※全部、この男の感想です</small></section></div>
  <footer>${y ? `<button class="line" data-do="year">今年の運勢を見る（${y.name}）</button>` : ''}
  <button class="line" data-do="sound">音：${soundOn ? 'あり' : 'なし'}</button>
  <p>運勢は全部で${FORTUNES.length}種。最初に引いた1本が、今年の運勢として残ります。運勢も男の話も、全部冗談です。無料、登録なし。</p>
  <p>出た運勢は、どこにも送りません。使われた回数や、どのサイトから来たかだけを、個人がわからない形で数えています。</p></footer>`;
}
function vResult() {
  const { fortune: f, isYear } = now, y = yearFortune(), z = Math.min(80, 304 / f.name.length);
  return `<div class="sheet result"><div class="maku"></div>
  <h1 tabindex="-1" aria-label="${f.name}"><svg viewBox="0 0 390 184" aria-hidden="true" fill="#d3121f"><path d="${burst(195, 92, 186, 88, 22, .83)}" fill="#fff" stroke="#d3121f" stroke-width="5" stroke-linejoin="round"/><text x="195" y="${(88 - z * .5).toFixed(1)}" font-size="17" ${F} fill="#7a0010">${isYear ? '2027年の運勢' : '遊びで引いた運勢'}</text>${layered(f.name, `x="195" y="${(101 + z * .38).toFixed(1)}" font-size="${z.toFixed(1)}"`, 15, 9)}</svg></h1>
  <div class="stage">${fans}${coin(6, 'left:2%;top:10%;rotate:-20deg')}${coin(7, 'right:2%;top:9%;rotate:24deg')}${man('oh')}</div>
  <section class="talk"><h2>${parts(f.shout)}</h2><p>${parts(f.body)}</p></section>
  <div class="red acts"><button class="gold" data-do="share">この運勢を見せる</button><button class="line" data-do="picture">画像を保存する</button></div>
  <section class="more">${man('rub')}<div><p class="hey">社長、<br>もう1本、<br>いかがです？</p><button class="gold" data-do="again">もう一度引く</button></div></section></div>
  <footer>${!isYear && y ? `<button class="line" data-do="year">今年の運勢を見る（${y.name}）</button>` : ''}</footer>`;
}
function show(html, name) { app.className = name; app.innerHTML = html; scrollTo(0, 0); }
const say = (h, p) => { const a = document.getElementById('say'), b = document.getElementById('sub'); if (a) a.textContent = h; if (b) b.textContent = p; live.textContent = h + '。' + p; };
function goStart(note) { stopShake(); stopTimers(); busy = false; fall.hidden = true; show(vStart(note), 'start'); }
function goResult(f, isYear) {
  stopShake(); stopTimers(); busy = false; now = { fortune: f, isYear }; picture = null;
  show(vResult(), 'result'); fall.hidden = true; live.textContent = '';
  app.querySelector('h1').focus({ preventScroll: true });
  const mine = now; makePicture(f, isYear).then(p => { if (now === mine) picture = p; }).catch(() => {});
}

// ---------- 振る ----------
let onMotion = null, angle0 = 0;
const angle = () => screen.orientation?.angle ?? window.orientation ?? 0;
function stopShake() { if (onMotion) removeEventListener('devicemotion', onMotion); onMotion = null; }
async function startShake() {
  if (busy) return; busy = true; wakeSound();
  const ok = await askMotion();
  if (ok !== 'granted') { busy = false; say('ボタンで引けます', ok === 'none' ? 'この端末では、振って引けないみたいです。' : '動きの使用が、許可されませんでした。'); return; }
  angle0 = angle();
  const img = app.querySelector('.stage .man');
  const s = new ShakeSensor({
    onShake(p, power) {
      rattle(power); say(p < 1 ? 'もっと、もっと！' : 'いま！逆さに！', p < 1 ? 'いい振りです、社長！' : 'スマホを逆さにしてください。');
      app.querySelector('.sheet').classList.toggle('ready', p >= 1);
      if (!reduce) { const d = (Math.random() < .5 ? -1 : 1) * (6 + 10 * power); img.animate([{ transform: 'none' }, { transform: `translateX(${d}px) rotate(${d / 5}deg)` }, { transform: `translateX(${-d * .7}px) rotate(${-d / 7}deg)` }, { transform: 'none' }], 190); }
    },
    onEarlyFlip() { say('まだです、社長！', '戻して、先に振ってください。'); },
    onFlip() { dropStick(true); },
    onUpright() { reveal(); },
  });
  onMotion = e => { const a = e.accelerationIncludingGravity; if (a) s.feed(a.x, a.y, a.z, performance.now()); };
  addEventListener('devicemotion', onMotion);
  app.querySelector('.sheet').classList.add('on'); say('振ってください！', 'シャカシャカと、大きめに。');
  later(() => { if (!s.seen) { goStart('この端末では、振って引けないみたいです。ボタンでどうぞ。'); } }, 1800);
}
function tapDraw() {
  if (busy) return; busy = true; stopShake(); wakeSound();
  say('カラカラカラ……', '代わりに、私が振っておきます。');
  const img = app.querySelector('.stage .man');
  if (!reduce) img.animate([0, -10, 11, -12, 12, -10, 9, 0].map(d => ({ transform: `translateX(${d}px) rotate(${d / 5}deg)` })), 900);
  for (let i = 0; i < 6; i++) later(() => rattle(.6), i * 145);
  later(() => dropStick(false), reduce ? 300 : 1000);
}

// ---------- 棒が出る ----------
let drawn = null;
function turnFall() { // 逆さのまま読めるように、画面が回っていない時は中身を回す
  const d = (((angle() - angle0) % 360) + 360) % 360;
  fall.classList.toggle('flip', fall.dataset.by === 'shake' && d !== 180);
}
function dropStick(byShake) {
  stopTimers();
  const r = drawFortune(); drawn = { f: r.fortune, first: r.isFirst };
  fall.dataset.by = byShake ? 'shake' : 'tap'; turnFall();
  fall.innerHTML = `<div class="in"><svg viewBox="0 0 300 560" aria-hidden="true">
    <g class="stick"><rect x="134" y="0" width="32" height="330" rx="4" fill="#f3ddb0" stroke="#141414" stroke-width="7"/><path d="M134 262h32v64q0 4-4 4h-24q-4 0-4-4z" fill="#d81e1e" stroke="#141414" stroke-width="7"/></g>
    <g stroke="#141414" stroke-width="8" stroke-linejoin="round"><path d="M40-20H260V120L206 160H94L40 120Z" fill="#dba765"/><path d="M94-20V160M206-20V160" fill="none"/><path d="M40 60L94 96H206L260 60V88L206 124H94L40 88Z" fill="#a7682c"/></g></svg>
    <p><b>出ました！</b>${byShake ? 'スマホを戻してください' : ''}</p></div>`;
  fall.hidden = false; live.textContent = '出ました！' + (byShake ? 'スマホを戻してください' : ''); dropSound();
  countEvent('omikuji-draw', '胡散くサラリーマンみくじ：引いた');
  later(reveal, byShake ? 7000 : 1500);
}
function reveal() { if (!drawn) return; const d = drawn; drawn = null; goResult(d.f, d.first); }
fall.addEventListener('click', reveal);
for (const t of [screen.orientation, window]) t?.addEventListener?.(t === window ? 'orientationchange' : 'change', turnFall);

// ---------- 見せる ----------
const shareText = () => `${now.isYear ? '私の2027年は' : '遊びで引いたら'}「${now.fortune.name}」でした。\n${now.fortune.shout.replaceAll('|', '')}\n#胡散くサラリーマンみくじ\n${URL_PUBLIC}`;
const getPicture = async () => picture || (picture = await makePicture(now.fortune, now.isYear));
async function share() {
  countEvent('omikuji-share', '胡散くサラリーマンみくじ：見せる画面を開いた');
  const text = shareText();
  if (navigator.share) {
    let file = null; try { file = await getPicture(); } catch (e) { /* 画像を作れない時は、文章だけ送る */ }
    const d = file && navigator.canShare?.({ files: [file] }) ? { text, files: [file] } : { text };
    try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  let copied = false; try { await navigator.clipboard.writeText(text); copied = true; } catch (e) { /* 下の案内で伝える */ }
  showPicture(copied ? '共有の画面を開けなかったので、文章をコピーしました。画像は長押しで保存できます。' : '共有の画面を開けませんでした。画像を長押しで保存して、送ってください。');
}
async function showPicture(note) {
  const img = win.querySelector('img'), p = win.querySelector('p');
  p.textContent = typeof note === 'string' ? note : '画像を長押しすると保存できます。';
  img.removeAttribute('src'); if (!win.open) win.showModal();
  try {
    const f = await getPicture();
    img.src = await new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ng; r.readAsDataURL(f); });
  } catch (e) { p.textContent = '画像を作れませんでした。この画面のスクリーンショットをお使いください。'; }
}
win.addEventListener('click', e => { if (e.target === win || e.target.closest('[data-win=close]')) win.close(); else if (e.target.closest('[data-win=share]')) share(); });

app.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  ({ shake: startShake, tap() { if (onMotion) busy = false; tapDraw(); }, share, picture: () => showPicture(), again: () => goStart(),
    year() { if (!busy || onMotion) goResult(yearFortune(), true); }, sound() { b.textContent = '音：' + (toggleSound() ? 'あり' : 'なし'); if (soundOn) { wakeSound(); rattle(.5); } } })[b.dataset.do]?.();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && onMotion && !drawn) goStart(); });
goStart();
for (const k of ['oh', 'rub']) new Image().src = MEN[k]; // 結果の絵を、先に読んでおく
