import { readFile } from '../host.js';
// Decodes a sound once and keeps the last one: as it is, to play it, and mixed to one channel, to analyze it.
let last = { file: '', D: null, mono: null }, ctx = null; const player = () => ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
export async function decode(file) {
  if (last.file === file) return last; let D; try { D = await player().decodeAudioData(await readFile(file)); } catch (e) { throw new Error('This file could not be decoded here. Run Animation > Keyframe Assistant > Convert Audio to Keyframes, select the null and try again.'); }
  const m = new Float32Array(D.length); for (let c = 0; c < D.numberOfChannels; c++) { const d = D.getChannelData(c); for (let i = 0; i < m.length; i++) m[i] += d[i] / D.numberOfChannels; } return last = { file, D, mono: m };
}
// Plays from a second of the composition, with a click on every beat if there are any. A: what audioRead says about the layer. beats: [seconds, is it the start of a bar].
export async function play(A, D, from, beats = []) {
  const X = player(); await X.resume(); const t0 = X.currentTime + 0.12, src = X.createBufferSource(), g = X.createGain(), nodes = []; src.buffer = D; src.playbackRate.value = 1 / A.stretch; g.gain.value = beats.length ? 0.6 : 0.9; src.connect(g).connect(X.destination);
  const start = Math.max(from, A.from), off = Math.max(0, (start - A.start) / A.stretch); src.start(t0 + start - from, off, Math.max(0.01, (A.to - start) / A.stretch));
  let i = beats.findIndex(b => b[0] >= from - 0.001), timer = 0; const feed = () => { while (i >= 0 && i < beats.length && beats[i][0] - from < X.currentTime - t0 + 1.5) { const o = X.createOscillator(), v = X.createGain(), t = Math.max(X.currentTime, t0 + beats[i][0] - from); o.frequency.value = beats[i][1] ? 1760 : 1100; v.gain.setValueAtTime(0.5, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.05); o.connect(v).connect(X.destination); o.start(t); o.stop(t + 0.06); nodes.push(o); i++; } }; feed(); timer = setInterval(feed, 400);
  const P = { now: () => from + X.currentTime - t0 - (X.outputLatency || X.baseLatency || 0), stop() { clearInterval(timer); try { src.stop(); } catch (e) { } nodes.forEach(o => { try { o.stop(); } catch (e) { } }); P.done = true; }, done: false, ended: null }; src.onended = () => { if (!P.done) { P.stop(); P.ended && P.ended(); } }; return P;
}
