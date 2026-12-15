/* Tapwell Trading Floor: shared bits for the lobby and every game.
   A.bar(title)  top bar with back + mute      A.sfx(name)  synth sound effects
   A.best(id, score)  saves a high score       A.toast / A.confetti / A.shake
   Scores live in localStorage under "arc.". */
"use strict";
const A = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n, dp = 0) => (n < 0 ? "−" : "") + "€" + Math.abs(n).toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const sgn = (n, dp = 0) => { n = Math.round(n * 10 ** dp) / 10 ** dp; return (n > 0 ? "+" : n < 0 ? "−" : "") + "€" + Math.abs(n).toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp }); };
  const num = (n, dp = 0) => Number(n).toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const pct = (n, dp = 0) => (n * 100).toFixed(dp) + "%";
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("arc." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("arc." + k, JSON.stringify(v)); } catch (e) {} },
  };
  // high scores: returns true if this beats the old best
  function best(id, score, lowerIsBetter) {
    const old = store.get("best." + id, null), better = old == null || (lowerIsBetter ? score < old : score > old);
    if (better) store.set("best." + id, score);
    store.set("plays." + id, store.get("plays." + id, 0) + 1);
    return better && old != null;
  }

  /* ---------- sound: tiny WebAudio synth, no files ---------- */
  let ctx = null, muted = store.get("muted", false);
  const ac = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ctx.state === "suspended") ctx.resume(); return ctx; };
  function tone(f, d, type = "square", vol = .06, slide = 0, delay = 0) {
    const c = ac(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, vol = .08, delay = 0) {
    const c = ac(); if (!c) return; const t = c.currentTime + delay, b = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(c.destination); s.start(t);
  }
  const SFX = {
    click: () => tone(660, .05, "square", .03),
    tick: () => tone(1200, .03, "sine", .03),
    buy: () => { tone(520, .07, "square", .045); tone(780, .09, "square", .045, 0, .06); },
    sell: () => { tone(780, .07, "square", .045); tone(520, .09, "square", .045, 0, .06); },
    cash: () => { tone(1318, .06, "square", .04); tone(1760, .18, "square", .04, 0, .07); noise(.05, .04, .02); },
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .14, "square", .045, 0, i * .09)),
    lose: () => { tone(392, .18, "sawtooth", .05); tone(330, .18, "sawtooth", .05, 0, .16); tone(262, .4, "sawtooth", .05, -60, .32); },
    boom: () => { noise(.6, .18); tone(120, .5, "sawtooth", .08, -80); },
    coin: () => { tone(988, .05, "square", .04); tone(1319, .12, "square", .04, 0, .05); },
    bad: () => tone(160, .2, "sawtooth", .06, -40),
    gun: () => { noise(.12, .14); tone(200, .12, "square", .05, -120); },
    bell: () => [0, .18, .36].forEach(d => { tone(1568, .25, "sine", .05, 0, d); tone(2093, .2, "sine", .03, 0, d); }),
  };
  const sfx = n => { if (!muted && SFX[n]) try { SFX[n](); } catch (e) {} };
  const buzz = ms => { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  document.addEventListener("pointerdown", () => { if (!muted) ac(); }, { once: true });

  const ICON = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  };
  function muteBtn() { return `<button class="ibtn" data-mute aria-label="${muted ? "Sound off" : "Sound on"}" title="Sound">${muted ? ICON.off : ICON.on}</button>`; }
  document.addEventListener("click", e => { const b = e.target.closest("[data-mute]"); if (!b) return; muted = !muted; store.set("muted", muted); $$("[data-mute]").forEach(x => { x.innerHTML = muted ? ICON.off : ICON.on; x.setAttribute("aria-label", muted ? "Sound off" : "Sound on"); }); if (!muted) sfx("click"); });
  const studyBtn = () => `<a class="ibtn studyb" href="/" aria-label="Back to the study library">📚<span class="lg">Study library</span><span class="sm">Study</span></a>`;
  // top bar for a game page
  function bar(title) {
    return `<div class="bar"><a class="ibtn" href="/trading/" aria-label="Back to the trading floor">${ICON.back}<span>Floor</span></a><span class="eyebrow bart" style="text-align:center">${esc(title)}</span><div class="barr">${studyBtn()}${muteBtn()}</div></div>`;
  }

  let tt = null;
  function toast(html, ms = 2200) { const old = $(".toast"); if (old) old.remove(); const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; document.body.appendChild(t); clearTimeout(tt); tt = setTimeout(() => t.remove(), ms); }
  function shake(el) { el = el || document.body; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
  function flash(el, up) { if (!el) return; el.classList.remove("flashup", "flashdown"); void el.offsetWidth; el.classList.add(up ? "flashup" : "flashdown"); }
  function confetti(n = 90) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("canvas"); c.className = "confetti"; const W = c.width = innerWidth, H = c.height = innerHeight; document.body.appendChild(c);
    const g = c.getContext("2d"), cols = ["#1fe28a", "#ffc83d", "#3ad7ff", "#ff5fd2", "#9479ff", "#ff4d6d"];
    const P = Array.from({ length: n }, () => ({ x: W / 2 + rnd(-60, 60), y: H * .35, vx: rnd(-7, 7), vy: rnd(-13, -4), r: rnd(4, 8), c: pick(cols), a: rnd(0, 6), s: rnd(-.3, .3), e: pick(["€", "", "", ""]) }));
    let f = 0; (function step() { g.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; if (p.e) { g.font = "bold 18px sans-serif"; g.fillText(p.e, -6, 6); } else g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6); g.restore(); }); if (++f < 120) requestAnimationFrame(step); else c.remove(); })();
  }
  // count a number up inside an element
  function countUp(el, to, fmt = v => num(v), ms = 800) {
    if (!el) return; const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(f); else el.textContent = fmt(to); })(t0);
  }
  return { $, $$, R, rnd, pick, shuffle, clamp, gauss, esc, eur, sgn, num, pct, wait, store, best, sfx, buzz, bar, muteBtn, studyBtn, toast, shake, flash, confetti, countUp, get muted() { return muted; } };
})();
