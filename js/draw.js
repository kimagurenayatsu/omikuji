'use strict';
// 運勢を選ぶ・覚える。最初の1回が「今年の運勢」として残る
const YEAR = 2027, STORE = 'usanku-' + YEAR + '-1'; // 名前を変えると、覚えた運勢がまっさらになる
function loadBook() {
  try { const b = JSON.parse(localStorage.getItem(STORE)); if (b && Array.isArray(b.recent)) return b; } catch (e) { /* 読めない時は、まっさらから */ }
  return { first: null, recent: [] };
}
let book = loadBook();
function drawFortune(rnd = Math.random) {
  const pool = FORTUNES.filter(f => !book.recent.includes(f.id));
  const f = pool[Math.floor(rnd() * pool.length)];
  const isFirst = !FORTUNES.some(o => o.id === book.first);
  if (isFirst) book.first = f.id;
  book.recent = [...book.recent, f.id].slice(-12); // 続けて同じものが出ないように、直近の12回は外す
  try { localStorage.setItem(STORE, JSON.stringify(book)); } catch (e) { /* 保存できなくても引ける */ }
  return { fortune: f, isFirst };
}
const yearFortune = () => FORTUNES.find(f => f.id === book.first) || null;
