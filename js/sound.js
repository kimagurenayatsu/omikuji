'use strict';
// 音は、その場で作る（音の素材は使わない）
let ac = null, soundOn = true;
try { soundOn = localStorage.getItem('usanku-sound') !== 'off'; } catch (e) { /* 読めない時は、音あり */ }
function wakeSound() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
}
function toggleSound() {
  soundOn = !soundOn;
  try { localStorage.setItem('usanku-sound', soundOn ? 'on' : 'off'); } catch (e) { /* 保存できなくても切りかわる */ }
  return soundOn;
}
// 木の棒が当たる音
function knock(at, freq, vol) {
  const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
  o.type = 'square'; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(freq * 0.6, at + 0.04);
  f.type = 'bandpass'; f.frequency.value = freq * 1.6; f.Q.value = 3;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
  o.connect(f).connect(g).connect(ac.destination); o.start(at); o.stop(at + 0.07);
}
function rattle(power = 0.6) {
  if (!ac || !soundOn) return;
  for (let i = 0; i < 4; i++) knock(ac.currentTime + i * 0.022 + Math.random() * 0.012, 700 + Math.random() * 700, 0.25 + 0.35 * power);
}
function dropSound() {
  if (!ac || !soundOn) return;
  [[0, 900, .6], [.13, 760, .4], [.22, 820, .25], [.28, 700, .15]].forEach(([d, f, v]) => knock(ac.currentTime + d, f, v));
}
