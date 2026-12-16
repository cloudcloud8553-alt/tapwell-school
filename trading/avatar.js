/* Tapwell profile pictures: a face built from parts, stored on your Exchange account as 13 small numbers.
   AV.svg(av, size)   the picture         AV.of(av, name)  your saved face, or a default one made from your name
   AV.editor(av, save) full-screen maker with live preview, random button and save */
"use strict";
(() => {
  const SKIN = ["#ffe3cc", "#f9d2ae", "#efbf93", "#e2aa7c", "#cd915f", "#b47848", "#935e37", "#724628", "#52321d", "#f3c6b0"];
  const HAIR = ["#1d1714", "#3b2516", "#6a4224", "#a0662f", "#d9a548", "#f3dc94", "#c2521f", "#8a2f1c", "#9aa0a8", "#f1f0ea", "#ff6fae", "#4aa8ff", "#3fcf7f", "#9b6bff"];
  const EYEC = ["#3a2618", "#4f86d6", "#3f8f4e", "#8a6a2c", "#7d8794", "#151515"];
  const SHIRT = ["#1fe28a", "#7b5cff", "#ff5470", "#ffc83d", "#3fb6ff", "#f2f2f2", "#2a2f3d", "#ff8a3d", "#e46ad8", "#2c8c6c"];
  // the last three backgrounds are earned with the Daily 10 (gold, galaxy, diamond)
  const BG = ["#1fe28a", "#7b5cff", "#ff5470", "#ffc83d", "#3fb6ff", "#ff8a3d", "#e46ad8", "#2a2f3d", "#9fe7ff", "#ffd6e0", "#c8f7c5", "#f4ecd8",
    "linear-gradient(135deg,#fff0a8,#f2b705 55%,#b8860b)", "radial-gradient(circle at 40% 35%,#7b4dff,#1a0b3d 60%,#05040f)", "linear-gradient(135deg,#a8f0ff,#f3c8ff 40%,#fff6b8 70%,#b8ffd9)"];
  // skin, face, hair, hair colour, eyes, eye colour, brows, nose, mouth, beard, extras, shirt, background
  const N = [SKIN.length, 4, 17, HAIR.length, 9, EYEC.length, 6, 6, 9, 6, 13, SHIRT.length, BG.length];
  const FREE = [SKIN.length, 4, 14, HAIR.length, 9, EYEC.length, 6, 6, 9, 6, 9, SHIRT.length, 12]; // everything past these is earned
  const NAMES = {
    face: ["Oval", "Round", "Long", "Square"],
    hair: ["Bald", "Buzz cut", "Short", "Quiff", "Spiky", "Curly", "Afro", "Long", "Bun", "Ponytail", "Mohawk", "Bob", "Beanie", "Cap", "Graduation cap", "Crown", "Top hat"],
    eyes: ["Dots", "Big", "Happy", "Sleepy", "Wink", "Wide", "Angry", "Stars", "Closed"],
    brows: ["None", "Normal", "Thick", "Raised", "Angry", "Unibrow"],
    nose: ["Button", "Line", "Wide", "Pointy", "Round", "Dot"],
    mouth: ["Smile", "Grin", "Flat", "Smirk", "Shocked", "Tongue", "Frown", "Grimace", "Cat"],
    beard: ["None", "Stubble", "Moustache", "Goatee", "Full beard", "Handlebar"],
    acc: ["None", "Round glasses", "Square glasses", "Sunglasses", "Earrings", "Headphones", "Eyepatch", "Blush", "Freckles", "Bow tie", "Monocle", "Pencil", "Gold chain"],
  };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return `rgb(${c(16)},${c(8)},${c(0)})`; };
  const ok = av => Array.isArray(av) && av.length === N.length && av.every((x, i) => Number.isInteger(x) && x >= 0 && x < N[i]);
  const fix = av => N.map((n, i) => { const x = Array.isArray(av) ? +av[i] : 0; return Number.isInteger(x) ? ((x % n) + n) % n : 0; });
  function random(seed) {
    let s = seed == null ? (Math.random() * 2 ** 32) >>> 0 : seed;
    const r = n => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0; s ^= s >>> 13; return s % n; };
    const av = FREE.map(n => r(n));
    // keep the random ones looking like people most of the time
    if (r(3)) av[9] = 0; if (r(2)) av[10] = 0; if (r(4) === 0) av[3] = 10 + r(4); else av[3] = r(10); if (av[4] === 7 && r(2)) av[4] = 1;
    return av;
  }
  // no face made yet: a plain silhouette (null), until they open the maker
  const of = av => ok(av) ? av : null;
  const BASE = [2, 0, 2, 2, 0, 0, 1, 0, 0, 0, 0, 6, 7]; // where the maker starts for someone with no face yet

  let uid = 0;
  const STARS = [[14, 18, 1], [28, 9, .7], [82, 14, 1.1], [90, 34, .7], [8, 44, .8], [20, 70, .6], [86, 62, .9], [72, 6, .6], [36, 30, .5], [64, 24, .5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join("");
  function svg(av, size = 48, vb = "0 0 100 100") {
    if (av == null) return `<svg class="avatar blank" width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#2a3142"/><circle cx="50" cy="40" r="17" fill="#5b6478"/><path d="M18 92C18 70 33 62 50 62C67 62 82 70 82 92Z" fill="#5b6478"/></svg>`;
    const [sk, fc, hr, hcI, ey, ecI, br, ns, mo, bd, ac, shI, bgI] = fix(av);
    const skin = SKIN[sk], skinD = shade(skin, 0.78), hc = HAIR[hcI], hd = shade(hc, 0.72), ec = EYEC[ecI], shirt = SHIRT[shI], bg = BG[bgI];
    const id = "av" + (++uid), lip = "#4a2418", ink = "#1b1b1b";
    // face shape: [left, right, top, bottom]
    const F = [[29, 71, 22, 72], [27, 73, 25, 71], [31, 69, 20, 74], [28, 72, 23, 71]][fc], [L, R, T, B] = F, dy = T - 22;
    const head = fc === 3 ? `<rect x="28" y="23" width="44" height="48" rx="15" fill="${skin}"/>` : `<ellipse cx="50" cy="${(T + B) / 2}" rx="${(R - L) / 2}" ry="${(B - T) / 2}" fill="${skin}"/>`;
    const ex = [41, 59], eyY = 47;
    let back = "", front = "";
    // hair behind the head
    if (hr === 6) back = `<circle cx="50" cy="${40 + dy}" r="31" fill="${hc}"/>`;
    if (hr === 7) back = `<path d="M24 46C20 12 80 12 76 46L79 88H62L64 52H36L38 88H21Z" fill="${hc}"/>`;
    if (hr === 9) back = `<ellipse cx="76" cy="62" rx="7" ry="17" transform="rotate(-14 76 62)" fill="${hc}"/><circle cx="72" cy="44" r="3.2" fill="${shirt}"/>`;
    if (hr === 11) back = `<path d="M23 48C20 14 80 14 77 48L78 70Q78 75 73 75H66V50H34V75H27Q22 75 22 70Z" fill="${hc}"/>`;
    // hair, hats in front
    const shortP = `<path d="M27 46C24 17 76 17 73 46C71 37 64 31 56 30C52 34 42 34 36 32C31 35 28 40 27 46Z" fill="${hc}"/>`;
    front = [
      `<ellipse cx="42" cy="${29 + dy}" rx="5" ry="2.4" fill="#fff" opacity=".22"/>`,
      `<path d="M28 44C27 20 73 20 72 44C67 33 33 33 28 44Z" fill="${hc}" opacity=".88"/>`,
      shortP,
      `<path d="M27 46C23 16 72 10 75 40L73 46C71 36 66 31 58 29C50 27 40 30 36 33C31 36 28 41 27 46Z" fill="${hc}"/><path d="M34 31C42 12 68 12 74 27C62 19 47 21 34 31Z" fill="${hc}"/><path d="M40 24C50 17 62 17 69 23" stroke="${hd}" stroke-width="1.4" fill="none"/>`,
      `<path d="M27 45L27 28L33 31L35 18L42 26L48 12L54 25L61 15L64 28L71 22L73 45C69 34 31 34 27 45Z" fill="${hc}"/>`,
      `<path d="M28 44C28 30 72 30 72 44C66 36 34 36 28 44Z" fill="${hc}"/>` + [[29, 41, 7], [31, 31, 7.5], [39, 24, 8], [50, 21, 8.5], [61, 24, 8], [69, 31, 7.5], [71, 41, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="${r * 0.4}" fill="${hd}" opacity=".35"/>`).join(""),
      `<path d="M27 42C30 26 70 26 73 42C64 34 36 34 27 42Z" fill="${hd}"/>`,
      `<path d="M27 48C24 16 76 16 73 48C70 38 60 30 50 31C42 31 33 37 27 48Z" fill="${hc}"/>`,
      shortP + `<circle cx="50" cy="14" r="8.5" fill="${hc}"/><path d="M43 19Q50 22 57 19" stroke="${hd}" stroke-width="2" fill="none"/>`,
      `<path d="M27 45C25 18 75 18 73 45C70 33 30 33 27 45Z" fill="${hc}"/><path d="M34 30Q50 23 66 30" stroke="${hd}" stroke-width="1.2" fill="none"/>`,
      `<path d="M28 44C27 20 73 20 72 44C67 33 33 33 28 44Z" fill="${hc}" opacity=".3"/><path d="M44 36L42 9Q50 2 58 9L56 36Z" fill="${hc}"/>`,
      `<path d="M25 43C24 17 76 17 75 43H72L70 37H30L28 43Z" fill="${hc}"/>`,
      `<path d="M26 41C26 11 74 11 74 41Z" fill="${shirt}"/><path d="M34 16V36M42 13V36M50 12V36M58 13V36M66 16V36" stroke="${shade(shirt, 0.82)}" stroke-width="1.6"/><rect x="24" y="34" width="52" height="10" rx="4.5" fill="${shade(shirt, 0.78)}"/><circle cx="50" cy="10" r="5.5" fill="#f4f4f4"/>`,
      `<path d="M27 41C27 15 73 15 73 41Z" fill="${shirt}"/><path d="M50 16V40" stroke="${shade(shirt, 0.8)}" stroke-width="1.2"/><path d="M73 40C60 37 30 37 12 43C14 47 30 46 50 43Z" fill="${shade(shirt, 0.72)}"/><circle cx="50" cy="16.5" r="2.2" fill="${shade(shirt, 0.72)}"/>`,
      shortP + `<path d="M33 30V37Q50 44 67 37V30L50 37Z" fill="#2a2e3e"/><path d="M20 25L50 13L80 25L50 37Z" fill="#1f2230"/><path d="M20 25L50 37L80 25" stroke="#363b50" stroke-width="1" fill="none"/><path d="M50 25L75 29.5V41" stroke="#ffc83d" stroke-width="1.6" fill="none"/><path d="M73 41h4l-.8 7h-2.4z" fill="#ffc83d"/><circle cx="50" cy="25" r="1.9" fill="#ffc83d"/>`,
      shortP + `<path d="M30 31L29 13L39.5 21L50 7L60.5 21L71 13L70 31Z" fill="#ffc83d" stroke="#b8860b" stroke-width="1.2" stroke-linejoin="round"/><rect x="29" y="26.5" width="42" height="5.5" rx="1.5" fill="#f0b429"/><circle cx="50" cy="29.2" r="2.1" fill="#ff4d6d"/><circle cx="39" cy="29.2" r="1.6" fill="#3fb6ff"/><circle cx="61" cy="29.2" r="1.6" fill="#3fb6ff"/><circle cx="29" cy="13" r="1.8" fill="#ffe27a"/><circle cx="50" cy="7" r="2" fill="#ffe27a"/><circle cx="71" cy="13" r="1.8" fill="#ffe27a"/>`,
      shortP + `<rect x="34" y="2" width="32" height="29" rx="3" fill="#17181f"/><rect x="34" y="23" width="32" height="5" fill="${shirt}"/><ellipse cx="50" cy="31" rx="26" ry="4.2" fill="#0d0e13"/><path d="M38 6V22" stroke="#fff" stroke-width="1.5" opacity=".12"/>`,
    ][hr];
    front = `<g transform="translate(0 ${dy})">${front}</g>`;
    back = back ? `<g transform="translate(0 ${dy})">${back}</g>` : "";
    // eyes
    const eye = (x, k, side) => {
      const y = eyY;
      switch (k) {
        case 0: return `<circle cx="${x}" cy="${y}" r="2.8" fill="${ink}"/>`;
        case 1: return `<ellipse cx="${x}" cy="${y}" rx="4.3" ry="4.7" fill="#fff"/><circle cx="${x}" cy="${y + 0.4}" r="2.9" fill="${ec}"/><circle cx="${x}" cy="${y + 0.4}" r="1.4" fill="#111"/><circle cx="${x + 1}" cy="${y - 0.9}" r="0.9" fill="#fff"/>`;
        case 2: return `<path d="M${x - 4} ${y + 1.5}Q${x} ${y - 3.5} ${x + 4} ${y + 1.5}" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
        case 3: return `<path d="M${x - 4.2} ${y}Q${x} ${y + 5} ${x + 4.2} ${y}Z" fill="#fff"/><circle cx="${x}" cy="${y + 1.6}" r="2" fill="${ec}"/><path d="M${x - 4.6} ${y}H${x + 4.6}" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/>`;
        case 4: return side ? `<path d="M${x - 4} ${y + 1}Q${x} ${y - 3} ${x + 4} ${y + 1}" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4" fill="#fff"/><circle cx="${x}" cy="${y + 0.3}" r="2.3" fill="${ec}"/><circle cx="${x}" cy="${y + 0.3}" r="1.1" fill="#111"/>`;
        case 5: return `<circle cx="${x}" cy="${y}" r="5.3" fill="#fff" stroke="${ink}" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2" fill="${ec}"/><circle cx="${x}" cy="${y}" r="1" fill="#111"/>`;
        case 6: return `<circle cx="${x}" cy="${y + 0.8}" r="2.6" fill="${ink}"/><path d="${side ? `M${x - 4} ${y - 1.6}L${x + 4.5} ${y - 4}` : `M${x - 4.5} ${y - 4}L${x + 4} ${y - 1.6}`}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
        case 7: { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.2 : 5; p.push(`${(x + r * Math.cos(a)).toFixed(2)},${(y + r * Math.sin(a)).toFixed(2)}`); } return `<polygon points="${p.join(" ")}" fill="#ffc83d" stroke="#b8860b" stroke-width=".7"/>`; }
        default: return `<path d="M${x - 4} ${y}Q${x} ${y + 3} ${x + 4} ${y}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      }
    };
    const browC = hr === 0 && hcI > 7 ? "#3b2516" : hd;
    const brow = (x, side) => {
      const y = 39;
      switch (br) {
        case 1: return `<path d="M${x - 5} ${y + 0.5}Q${x} ${y - 2} ${x + 5} ${y + 0.5}" stroke="${browC}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        case 2: return `<path d="M${x - 5.5} ${y + 0.5}Q${x} ${y - 2.4} ${x + 5.5} ${y + 0.5}" stroke="${browC}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;
        case 3: return `<path d="M${x - 5} ${y - 1}Q${x} ${y - 6} ${x + 5} ${y - 1}" stroke="${browC}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        case 4: return `<path d="${side ? `M${x - 4} ${y + 1.6}L${x + 5} ${y - 2}` : `M${x - 5} ${y - 2}L${x + 4} ${y + 1.6}`}" stroke="${browC}" stroke-width="2.6" stroke-linecap="round"/>`;
        default: return "";
      }
    };
    const brows = br === 5 ? `<path d="M35 39.5Q42 36 50 38.5Q58 36 65 39.5" stroke="${browC}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` : brow(ex[0], 0) + brow(ex[1], 1);
    const nose = [
      `<path d="M47.3 55Q50 58 52.7 55" stroke="${skinD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      `<path d="M50.5 47L48 56.2L51.6 56.6" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<ellipse cx="47" cy="56" rx="1.3" ry="1" fill="${skinD}"/><ellipse cx="53" cy="56" rx="1.3" ry="1" fill="${skinD}"/><path d="M44.5 54.5Q50 60 55.5 54.5" stroke="${skinD}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
      `<path d="M50 46L45.5 57H51.5" stroke="${skinD}" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<circle cx="50" cy="54.5" r="4.2" fill="${shade(skin, 0.9)}"/><circle cx="48.8" cy="53.2" r="1.2" fill="#fff" opacity=".35"/>`,
      `<circle cx="50" cy="55" r="1.7" fill="${skinD}"/>`,
    ][ns];
    const mouth = [
      `<path d="M43 61Q50 67 57 61" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      `<path d="M42 60Q50 71 58 60Z" fill="#5a1f1f"/><path d="M43.4 60.5H56.6L55.9 62.6H44.1Z" fill="#fff"/>`,
      `<path d="M44 63H56" stroke="${lip}" stroke-width="2.2" stroke-linecap="round"/>`,
      `<path d="M43.5 63Q52 64.5 57 59.5" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      `<ellipse cx="50" cy="63" rx="2.9" ry="3.6" fill="#5a1f1f"/>`,
      `<path d="M43 60Q50 67 57 60Z" fill="#5a1f1f"/><ellipse cx="52" cy="64.6" rx="3.3" ry="3" fill="#ff7a8a"/><path d="M52 62.5V65.5" stroke="#d9586a" stroke-width=".8"/>`,
      `<path d="M43 65Q50 59 57 65" stroke="${lip}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      `<rect x="42" y="60" width="16" height="6" rx="2" fill="#fff" stroke="${lip}" stroke-width="1.3"/><path d="M42.5 63H57.5M46 60.3V65.7M50 60.3V65.7M54 60.3V65.7" stroke="${lip}" stroke-width=".9"/>`,
      `<path d="M44 61Q47 64.5 50 61Q53 64.5 56 61" stroke="${lip}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    ][mo];
    const jaw = `M${L} 48C${L} 72 40 ${B + 9} 50 ${B + 9}C60 ${B + 9} ${R} 72 ${R} 48C${R - 3} 62 60 67 50 67C40 67 ${L + 3} 62 ${L} 48Z`;
    const stache = `<path d="M41 59.5C44 56.5 49 57.5 50 58.5C51 57.5 56 56.5 59 59.5C55 61 52 60.2 50 60.2C48 60.2 45 61 41 59.5Z" fill="${hc}"/>`;
    const beardUnder = bd === 1 ? `<path d="${jaw}" fill="${hd}" opacity=".28"/>` : bd === 4 ? `<path d="${jaw}" fill="${hc}"/>` : bd === 3 ? `<path d="M44.5 67Q50 77 55.5 67Q50 69.5 44.5 67Z" fill="${hc}"/>` : "";
    const beardOver = bd === 2 || bd === 3 || bd === 4 ? stache : bd === 5 ? `<path d="M39.5 56.5C42 61.5 46 59 50 58.5C54 59 58 61.5 60.5 56.5C61.5 60.5 58 63 55 61.8C53 61 51 60.6 50 60.6C49 60.6 47 61 45 61.8C42 63 38.5 60.5 39.5 56.5Z" fill="${hc}"/>` : "";
    const glassesArms = `<path d="M${ex[0] - 7} 46L${L - 1} 45M${ex[1] + 7} 46L${R + 1} 45" stroke="#222" stroke-width="1.6"/>`;
    const acc = [
      "",
      `${glassesArms}<circle cx="${ex[0]}" cy="${eyY}" r="6.6" fill="#fff" fill-opacity=".14" stroke="#222" stroke-width="1.8"/><circle cx="${ex[1]}" cy="${eyY}" r="6.6" fill="#fff" fill-opacity=".14" stroke="#222" stroke-width="1.8"/><path d="M47.6 46.5Q50 45 52.4 46.5" stroke="#222" stroke-width="1.6" fill="none"/>`,
      `${glassesArms}<rect x="${ex[0] - 7}" y="41.5" width="14" height="11" rx="2.4" fill="#fff" fill-opacity=".14" stroke="#222" stroke-width="2.2"/><rect x="${ex[1] - 7}" y="41.5" width="14" height="11" rx="2.4" fill="#fff" fill-opacity=".14" stroke="#222" stroke-width="2.2"/><path d="M48 46H52" stroke="#222" stroke-width="2"/>`,
      `${glassesArms}<path d="M${ex[0] - 8} 42.5H${ex[0] + 7}L${ex[0] + 6} 49Q${ex[0]} 54 ${ex[0] - 7} 49Z" fill="#111"/><path d="M${ex[1] - 7} 42.5H${ex[1] + 8}L${ex[1] + 7} 49Q${ex[1]} 54 ${ex[1] - 6} 49Z" fill="#111"/><path d="M48 44H52" stroke="#111" stroke-width="2.2"/><path d="M${ex[0] - 5} 44.5L${ex[0] - 2} 44.5M${ex[1] - 4} 44.5L${ex[1] - 1} 44.5" stroke="#fff" stroke-width="1.2" opacity=".6"/>`,
      `<circle cx="${L - 1}" cy="56.5" r="2" fill="#ffd34d" stroke="#b8860b" stroke-width=".6"/><circle cx="${R + 1}" cy="56.5" r="2" fill="#ffd34d" stroke="#b8860b" stroke-width=".6"/>`,
      `<path d="M${L - 3} 48C${L - 3} 10 ${R + 3} 10 ${R + 3} 48" stroke="#2b2b33" stroke-width="4" fill="none"/><rect x="${L - 8}" y="41" width="9" height="17" rx="4" fill="${shade(shirt, 0.85)}" stroke="#2b2b33" stroke-width="1.5"/><rect x="${R - 1}" y="41" width="9" height="17" rx="4" fill="${shade(shirt, 0.85)}" stroke="#2b2b33" stroke-width="1.5"/>`,
      `<path d="M${L - 1} 37L${R + 1} 52" stroke="#111" stroke-width="1.5"/><ellipse cx="${ex[1]}" cy="${eyY}" rx="6.2" ry="5.6" fill="#111"/>`,
      `<ellipse cx="36.5" cy="55.5" rx="4.6" ry="2.6" fill="#ff6b8a" opacity=".45"/><ellipse cx="63.5" cy="55.5" rx="4.6" ry="2.6" fill="#ff6b8a" opacity=".45"/>`,
      [[40, 53], [43, 55.5], [38, 56], [60, 53], [57, 55.5], [62, 56], [45, 52.5], [55, 52.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".95" fill="${skinD}" opacity=".85"/>`).join(""),
      `<path d="M50 81L40.5 75.5V86.5Z" fill="#e0233f"/><path d="M50 81L59.5 75.5V86.5Z" fill="#e0233f"/><path d="M42 78L47 80.5M42 84L47 81.5M58 78L53 80.5M58 84L53 81.5" stroke="#9e1027" stroke-width=".8"/><rect x="47.2" y="78.4" width="5.6" height="5.2" rx="1.6" fill="#b5172f"/>`,
      `<circle cx="${ex[1]}" cy="${eyY}" r="6.6" fill="#fff" fill-opacity=".16" stroke="#d4a017" stroke-width="1.9"/><path d="M${ex[1] + 4.5} ${eyY + 5}Q${ex[1] + 10} 64 ${ex[1] + 4} 79" stroke="#d4a017" stroke-width=".9" fill="none"/>`,
      `<g transform="rotate(-32 ${R} 41)"><path d="M${R - 8} 39H${R + 12}V43H${R - 8}Z" fill="#ffc83d"/><path d="M${R - 8} 40.3H${R + 12}" stroke="#e0a800" stroke-width=".7"/><path d="M${R + 12} 39H${R + 15.5}V43H${R + 12}Z" fill="#ff8fa3"/><path d="M${R + 11.2} 39H${R + 12.6}V43H${R + 11.2}Z" fill="#c9ccd6"/><path d="M${R - 8} 39L${R - 13} 41L${R - 8} 43Z" fill="#f1d3a8"/><path d="M${R - 11.3} 40.4L${R - 13} 41L${R - 11.3} 41.6Z" fill="#333"/></g>`,
      `<path d="M37 78Q50 94 63 78" stroke="#ffd34d" stroke-width="2.7" fill="none" stroke-dasharray="2.2 1.1"/><circle cx="50" cy="88.5" r="3.6" fill="#ffd34d" stroke="#b8860b" stroke-width=".8"/><text x="50" y="90.4" font-size="5" text-anchor="middle" fill="#8a6a00" font-family="Arial" font-weight="700">€</text>`,
    ][ac];
    const ears = `<ellipse cx="${L}" cy="49" rx="4.2" ry="6" fill="${skin}"/><ellipse cx="${R}" cy="49" rx="4.2" ry="6" fill="${skin}"/><ellipse cx="${L}" cy="49" rx="1.8" ry="3" fill="${skinD}" opacity=".45"/><ellipse cx="${R}" cy="49" rx="1.8" ry="3" fill="${skinD}" opacity=".45"/>`;
    const body = `<path d="M43 62H57V80H43Z" fill="${shade(skin, 0.88)}"/><path d="M13 101C13 84 29 77 50 77C71 77 87 84 87 101Z" fill="${shirt}"/><path d="M42 77.5L50 86L58 77.5" stroke="${shade(shirt, 0.72)}" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`;
    const onTop = ac >= 1 && ac <= 3 || ac === 6 || ac === 10 || ac === 11, over = onTop ? acc : "", under = onTop ? "" : acc;
    const headphonesOverHair = ac === 5;
    const bgDefs = bgI === 12 ? `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".55" stop-color="#f2b705"/><stop offset="1" stop-color="#b8860b"/></linearGradient>`
      : bgI === 13 ? `<radialGradient id="${id}g" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#7b4dff"/><stop offset=".6" stop-color="#1a0b3d"/><stop offset="1" stop-color="#05040f"/></radialGradient>`
      : bgI === 14 ? `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8f0ff"/><stop offset=".4" stop-color="#f3c8ff"/><stop offset=".7" stop-color="#fff6b8"/><stop offset="1" stop-color="#b8ffd9"/></linearGradient>` : "";
    const bgFill = bgI >= 12 ? `url(#${id}g)` : bg;
    return `<svg class="avatar" width="${size}" height="${size}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath>${bgDefs}</defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${bgFill}"/>${bgI === 13 ? STARS : ""}${back}${body}${ears}${head}${headphonesOverHair ? "" : under}${beardUnder}${brows}${eye(ex[0], ey, 0)}${eye(ex[1], ey, 1)}${nose}${mouth}${beardOver}${front}${over}${headphonesOverHair ? under : ""}</g></svg>`;
  }

  /* ---------- the maker ---------- */
  // earned items: LOCK["f:v"] = { name, need, got } from the server; anything past FREE without an entry counts as locked
  let LOCK = {};
  const lockOf = (f, v) => v < FREE[f] ? null : (LOCK[f + ":" + v] || { need: "the Daily 10", got: false });
  const tag = (f, v) => { const l = lockOf(f, v); return !l ? ["", ""] : l.got ? [" pr", `<em class="avbadge">✨</em>`] : [" lk", `<em class="avbadge">🔒</em>`]; };
  const SW = (list, f, cur) => list.map((c, i) => { const [cl, b] = tag(f, i), l = lockOf(f, i); return `<button class="avsw${i === cur ? " on" : ""}${cl}" data-f="${f}" data-v="${i}" style="background:${c}" aria-label="${l ? (l.got ? "Earned: " : "Locked: ") + esc(l.name || "") : "Colour " + (i + 1)}" title="${l && !l.got ? "Unlock: " + esc(l.need) : ""}">${b}</button>`; }).join("");
  const ZOOM = { 4: "26 30 48 48", 5: "26 30 48 48", 6: "26 28 48 48", 7: "28 36 44 44", 8: "28 40 44 44", 9: "22 36 56 56", 10: "14 18 72 72" };
  const TH = (f, names, av) => names.map((nm, i) => { const t = av.slice(); t[f] = i; const [cl, b] = tag(f, i), l = lockOf(f, i);
    return `<button class="avth${i === av[f] ? " on" : ""}${cl}" data-f="${f}" data-v="${i}" title="${nm}">${b}${svg(t, 62, ZOOM[f] || "0 0 100 100")}<span>${nm}${l && !l.got ? `<small>${esc(l.need)}</small>` : ""}</span></button>`; }).join("");
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TABS = [
    ["Face", av => `<h4>Skin</h4><div class="avsws">${SW(SKIN, 0, av[0])}</div><h4>Face shape</h4><div class="avths">${TH(1, NAMES.face, av)}</div>`],
    ["Hair", av => `<h4>Style</h4><div class="avths">${TH(2, NAMES.hair, av)}</div><h4>Colour <small>(also beard and brows)</small></h4><div class="avsws">${SW(HAIR, 3, av[3])}</div>`],
    ["Eyes", av => `<h4>Eyes</h4><div class="avths">${TH(4, NAMES.eyes, av)}</div><h4>Eye colour</h4><div class="avsws">${SW(EYEC, 5, av[5])}</div><h4>Eyebrows</h4><div class="avths">${TH(6, NAMES.brows, av)}</div>`],
    ["Nose", av => `<h4>Nose</h4><div class="avths">${TH(7, NAMES.nose, av)}</div>`],
    ["Mouth", av => `<h4>Mouth</h4><div class="avths">${TH(8, NAMES.mouth, av)}</div>`],
    ["Beard", av => `<h4>Facial hair</h4><div class="avths">${TH(9, NAMES.beard, av)}</div>`],
    ["Extras", av => `<h4>Extras</h4><div class="avths">${TH(10, NAMES.acc, av)}</div>`],
    ["Colours", av => `<h4>Top <small>(also hat and headphones)</small></h4><div class="avsws">${SW(SHIRT, 11, av[11])}</div><h4>Background</h4><div class="avsws">${SW(BG, 12, av[12])}</div>`],
  ];
  function editor(start, save, opts = {}) {
    LOCK = {}; (opts.unlocks || []).forEach(x => LOCK[x.f + ":" + x.v] = x);
    let av = ok(start) ? start.slice() : BASE.slice(), tab = 0, busy = false;
    const earned = (opts.unlocks || []).filter(x => x.got).length, total = Object.keys(LOCK).length || 10;
    const box = document.createElement("div"); box.className = "avmodal"; document.body.appendChild(box); document.body.style.overflow = "hidden";
    const close = () => { box.remove(); document.body.style.overflow = ""; };
    const draw = () => {
      box.innerHTML = `<div class="avpanel" role="dialog" aria-label="Profile picture maker">
        <div class="avtop"><div class="avbig">${svg(av, 120)}</div><div class="avside"><b>Your poker face</b><span class="note">Everyone at the table and on the leaderboard sees it.</span><span class="note avearn">🔒 ${earned}/${total} extras earned${opts.streak ? ` · 🔥 ${opts.streak}-day streak` : ""}. Earn the rest with the <strong style="font-family:inherit;font-size:inherit;font-weight:800;color:inherit">Daily 10</strong> in the study library.</span>
          <div class="avbtns"><button class="btn ghost sm" id="avrnd">🎲 Random</button><button class="btn up sm" id="avsave">Save</button><button class="btn ghost sm" id="avx">Cancel</button></div><span class="note" id="averr" style="color:var(--down)"></span></div></div>
        <div class="avtabs">${TABS.map(([t], i) => `<button class="${i === tab ? "on" : ""}" data-tab="${i}">${t}</button>`).join("")}</div>
        <div class="avbody">${TABS[tab][1](av)}</div></div>`;
      box.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = +b.dataset.tab; draw(); box.querySelector(".avbody").scrollTop = 0; });
      box.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
        const l = lockOf(+b.dataset.f, +b.dataset.v); if (l && !l.got) { box.querySelector("#averr").textContent = `🔒 ${l.name ? l.name + ": " : ""}unlock with ${l.need}.`; window.A && A.sfx("bad"); return; }
        av[+b.dataset.f] = +b.dataset.v; const st = box.querySelector(".avbody").scrollTop; draw(); box.querySelector(".avbody").scrollTop = st; window.A && A.sfx("click"); });
      box.querySelector("#avrnd").onclick = () => { av = random(); draw(); window.A && A.sfx("tick"); };
      box.querySelector("#avx").onclick = close;
      box.querySelector("#avsave").onclick = async () => { if (busy) return; busy = true; box.querySelector("#avsave").disabled = true;
        try { await save(av.slice()); close(); } catch (e) { busy = false; box.querySelector("#avsave").disabled = false; box.querySelector("#averr").textContent = e.message || "Couldn't save. Try again."; } };
    };
    box.onclick = e => { if (e.target === box) close(); };
    draw();
  }

  // styles for the maker and for avatars everywhere
  const css = document.createElement("style");
  css.textContent = `.avatar{display:block;border-radius:50%;flex:none}
.avmodal{position:fixed;inset:0;z-index:80;background:rgba(5,7,12,.72);display:grid;place-items:center;padding:12px;backdrop-filter:blur(4px)}
.avpanel{width:min(600px,100%);max-height:calc(100dvh - 24px);display:grid;grid-template-rows:auto auto minmax(0,1fr);border-radius:22px;background:linear-gradient(180deg,var(--panel2),var(--panel));border:1px solid var(--line2);box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}
.avtop{display:flex;gap:16px;align-items:center;padding:16px 16px 10px}.avbig{flex:none;line-height:0}
.avbig .avatar{box-shadow:0 0 0 4px var(--panel),0 0 0 6px var(--up)}
.avside{display:grid;gap:6px;min-width:0}.avside b{font:400 22px var(--display);color:var(--up)}
.avbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.avtabs{display:flex;gap:6px;overflow-x:auto;padding:4px 16px 10px;scrollbar-width:none}
.avtabs button{flex:none;padding:8px 14px;border-radius:99px;border:1px solid var(--line2);background:var(--bg2);font:700 13px var(--body);color:var(--mut)}
.avtabs button.on{background:var(--up);border-color:var(--up);color:#06140c}
.avbody{overflow-y:auto;padding:0 16px 18px;overscroll-behavior:contain}
.avbody h4{font:700 12px var(--mono);letter-spacing:1.5px;text-transform:uppercase;color:var(--mut);margin:12px 0 8px}.avbody h4 small{text-transform:none;letter-spacing:0;font-weight:600}
.avths{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:8px}
.avth{display:grid;justify-items:center;gap:4px;padding:8px 4px 6px;border-radius:14px;border:2px solid var(--line);background:var(--bg2);cursor:pointer}
.avth span{font:700 11px var(--body);color:var(--mut);text-align:center;line-height:1.15}
.avth.on{border-color:var(--up);background:var(--up2)}.avth.on span{color:var(--up)}
.avsws{display:flex;flex-wrap:wrap;gap:10px}
.avsw{width:38px;height:38px;border-radius:50%;border:3px solid var(--panel);box-shadow:0 0 0 1px var(--line2);cursor:pointer}
.avsw.on{box-shadow:0 0 0 3px var(--up)}
.avth,.avsw{position:relative}.avbadge{position:absolute;top:3px;right:4px;font-style:normal;font-size:13px;line-height:1;z-index:1}
.avsw .avbadge{top:-6px;right:-6px;font-size:12px}
.avth.lk .avatar{opacity:.5}.avsw.lk{opacity:.6}.avth.lk{border-style:dashed}
.avth span small{display:block;font:600 9.5px var(--mono);color:var(--amber);margin-top:2px}
.avth.pr{border-color:rgba(255,200,61,.45)}
.avearn{color:var(--amber)!important}
@media (max-width:520px){.avtop{padding:14px 14px 8px;gap:12px}.avbig .avatar{width:92px;height:92px}.avbody{padding:0 14px 16px}.avths{grid-template-columns:repeat(4,1fr)}}`;
  document.head.appendChild(css);

  window.AV = { svg, of, random, editor, ok, N };
})();
