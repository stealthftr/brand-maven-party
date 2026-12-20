/* Brain Blast: lessons, picture models, item generators (grades 1 and 3) */
const BB_GRADES = [1, 3];
const bbGrade = g => (+g || 1) <= 2 ? 1 : 3;

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- picture models (SVG strings, dark on light) ---------- */
const RED = "#ef4444", BLUE = "#3b82f6", INK = "#14204f", MUTE = "#8a8fa8", GOLD = "#f59e0b";
const svgWrap = (w, h, body) => `<svg class="vis" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${body}</svg>`;
function frameCells(x0, y0, fills) { let s = ""; for (let i = 0; i < 10; i++) { const c = i % 5, r = Math.floor(i / 5), x = x0 + c * 30, y = y0 + r * 30; s += `<rect x="${x}" y="${y}" width="30" height="30" fill="#fff" stroke="${INK}" stroke-width="2"/>`; if (fills[i]) s += `<circle cx="${x + 15}" cy="${y + 15}" r="10" fill="${fills[i]}"/>`; } return s; }
/* a red dots then b blue dots across ten-frames; makeTen splits b to fill the first frame */
function tenFrame(a, b = 0) {
  const all = [...Array(a).fill(RED), ...Array(b).fill(BLUE)];
  const f1 = all.slice(0, 10), f2 = all.slice(10, 20);
  const two = all.length > 10;
  return svgWrap(two ? 330 : 160, 70, frameCells(5, 5, f1) + (two ? frameCells(175, 5, f2) : ""));
}
function numberLine(lo, hi, opts = {}) {
  const W = 320, x = v => 16 + (v - lo) / (hi - lo) * (W - 32), y = 52;
  let s = `<line x1="10" y1="${y}" x2="${W - 10}" y2="${y}" stroke="${INK}" stroke-width="3"/>`;
  const step = opts.step || 1;
  for (let v = lo; v <= hi; v += step) { const big = opts.label ? opts.label(v) : (v === lo || v === hi || v % 5 === 0); s += `<line x1="${x(v)}" y1="${y - (big ? 9 : 6)}" x2="${x(v)}" y2="${y + (big ? 9 : 6)}" stroke="${INK}" stroke-width="2"/>`; if (big) s += `<text x="${x(v)}" y="${y + 27}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${opts.fmt ? opts.fmt(v) : v}</text>`; }
  (opts.hops || []).forEach(([a, b]) => { const mx = (x(a) + x(b)) / 2; s += `<path d="M${x(a)} ${y - 4} Q${mx} ${y - 30} ${x(b)} ${y - 4}" fill="none" stroke="${GOLD}" stroke-width="3"/>`; });
  (opts.marks || []).forEach(m => { s += `<circle cx="${x(m.v)}" cy="${y}" r="8" fill="${m.c || RED}"/>`; if (m.t) s += `<text x="${x(m.v)}" y="${y - 16}" text-anchor="middle" font-size="15" font-weight="800" fill="${m.c || RED}">${m.t}</text>`; });
  return svgWrap(W, 90, s);
}
function blocks(t, o) {
  let s = ""; for (let i = 0; i < t; i++) { const x = 6 + i * 22; s += `<rect x="${x}" y="6" width="16" height="100" fill="${BLUE}" stroke="${INK}" stroke-width="1.5"/>`; for (let k = 1; k < 10; k++) s += `<line x1="${x}" y1="${6 + k * 10}" x2="${x + 16}" y2="${6 + k * 10}" stroke="${INK}" stroke-width="1"/>`; }
  const ox = 12 + t * 22; for (let i = 0; i < o; i++) { const c = i % 3, r = Math.floor(i / 3); s += `<rect x="${ox + c * 18}" y="${70 + r * 18 - (o > 6 ? 36 : 0)}" width="14" height="14" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`; }
  return svgWrap(Math.max(80, ox + 60), 112, s);
}
function arrayM(r, c) { let s = ""; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${16 + j * 26}" cy="${16 + i * 26}" r="9" fill="${i % 2 ? BLUE : RED}"/>`; return svgWrap(8 + c * 26, 8 + r * 26, s); }
function groupsM(g, n) { const per = Math.min(5, g), rows = Math.ceil(g / per), cw = 70; let s = ""; for (let i = 0; i < g; i++) { const gx = 6 + (i % per) * cw, gy = 6 + Math.floor(i / per) * 70; s += `<circle cx="${gx + 30}" cy="${gy + 30}" r="29" fill="#fff" stroke="${INK}" stroke-width="2"/>`; for (let k = 0; k < n; k++) { const a = k / Math.max(1, n) * 6.283, rr = n === 1 ? 0 : 15; s += `<circle cx="${gx + 30 + Math.cos(a) * rr}" cy="${gy + 30 + Math.sin(a) * rr}" r="6" fill="${RED}"/>`; } } return svgWrap(per * cw + 6, rows * 70 + 6, s); }
function fracBar(n, d) { const W = 300; let s = ""; for (let i = 0; i < d; i++) s += `<rect x="${6 + i * W / d}" y="8" width="${W / d}" height="50" fill="${i < n ? BLUE : "#fff"}" stroke="${INK}" stroke-width="2.5"/>`; return svgWrap(W + 12, 66, s); }
function fracLine(n, d, mark = true) { return numberLine(0, d, { label: () => true, fmt: v => v === 0 ? "0" : v === d ? "1" : `${v}/${d}`, marks: mark ? [{ v: n, t: "" }] : [] }); }
const FRAC = (n, d) => `${n}/${d}`;

/* ---------- items ----------
 item = {k, sk, t:'num'|'pick'|'tiles'|'sort'|'pairs'|'pop', q, say, vis, a, c:[{t,e}], why:{t, vis}} */
const SK = {};
/* grade 1 */
SK.g1make10 = {
  g: 1, n: "Make 10 to add", gen(lv, p) {
    const a = p ? p[0] : ri(7, 9), b = p ? p[1] : ri(11 - a, 9), give = 10 - a, left = b - give;
    return { k: `g1make10:${a}:${b}`, sk: "g1make10", t: "num", q: `${a} + ${b}`, say: `${a} plus ${b}`, a: a + b, vis: lv < 3 ? tenFrame(a, lv < 2 ? b : 0) : "",
      why: { t: `${a} needs ${give} more to make 10. ${b} is ${give} and ${left}. So 10 + ${left} = ${a + b}.`, vis: tenFrame(a, b) } };
  }
};
SK.g1sub = {
  g: 1, n: "Count back to subtract", gen(lv, p) {
    const a = p ? p[0] : ri(11, lv < 2 ? 15 : 20), b = p ? p[1] : ri(2, lv < 2 ? 4 : 7), lo = a - b - 2 < 0 ? 0 : a - b - 2;
    const hops = []; for (let i = 0; i < b; i++) hops.push([a - i, a - i - 1]);
    return { k: `g1sub:${a}:${b}`, sk: "g1sub", t: "num", q: `${a} − ${b}`, say: `${a} minus ${b}`, a: a - b, vis: lv < 3 ? numberLine(lo, a + 2, { marks: [{ v: a, t: a }] }) : "",
      why: { t: `Start at ${a} and hop back ${b}: you land on ${a - b}.`, vis: numberLine(lo, a + 2, { hops, marks: [{ v: a, t: a }, { v: a - b, t: a - b, c: BLUE }] }) } };
  }
};
SK.g1place = {
  g: 1, n: "Tens and ones", gen(lv, p) {
    const n = p ? p[0] : ri(lv < 2 ? 11 : 21, lv < 3 ? 49 : 99), t = Math.floor(n / 10), o = n % 10, f = p ? p[1] : ri(0, 1);
    const base = { k: `g1place:${n}:${f}`, sk: "g1place", why: { t: `${t} tens is ${t * 10}. ${o} ones more makes ${n}.`, vis: blocks(t, o) } };
    if (f === 0 && t <= 5) return { ...base, t: "num", q: "How many?", say: "How many blocks? Count the tens, then the ones.", a: n, vis: blocks(t, o) };
    return { ...base, t: "num", q: `${t} tens and ${o} ones`, say: `${t} tens and ${o} ones. What number is that?`, a: n, vis: lv < 2 && t <= 5 ? blocks(t, o) : "" };
  }
};
SK.g1cmp = {
  g: 1, n: "Which is bigger?", gen(lv, p) {
    let a = p ? p[0] : ri(11, 59), b = p ? p[1] : ri(11, 59); if (a === b) b = a + ri(1, 9);
    const big = Math.max(a, b), c = [{ t: String(a) }, { t: String(b) }];
    const ta = Math.floor(a / 10), tb = Math.floor(b / 10);
    const t = ta !== tb ? `Look at the tens first: ${Math.max(ta, tb)} tens beats ${Math.min(ta, tb)} tens. ${big} is bigger.` : `Same tens, so look at the ones: ${big % 10} ones beats ${Math.min(a, b) % 10}. ${big} is bigger.`;
    return { k: `g1cmp:${a}:${b}`, sk: "g1cmp", t: "pick", q: "Which number is bigger?", say: `Which is bigger, ${a} or ${b}?`, c, a: a > b ? 0 : 1, why: { t, vis: lv < 3 ? `<div class="vrow">${blocks(ta, a % 10)}${blocks(tb, b % 10)}</div>` : "" } };
  }
};
/* grade 3 */
SK.g3mul = {
  g: 3, n: "Multiply with arrays", gen(lv, p) {
    const r = p ? p[0] : ri(2, lv < 2 ? 5 : 9), c = p ? p[1] : ri(2, lv < 2 ? 5 : 9);
    const skip = Array.from({ length: r }, (_, i) => c * (i + 1)).join(", ");
    return { k: `g3mul:${r}:${c}`, sk: "g3mul", t: "num", q: `${r} × ${c}`, say: `${r} times ${c}`, a: r * c, vis: lv < 2 ? arrayM(r, c) : "",
      why: { t: `${r} rows of ${c}. Skip count by ${c}: ${skip}.`, vis: arrayM(r, c) } };
  }
};
SK.g3div = {
  g: 3, n: "Divide by sharing", gen(lv, p) {
    const g = p ? p[0] : ri(2, lv < 2 ? 5 : 9), n = p ? p[1] : ri(2, lv < 2 ? 5 : 9), tot = g * n;
    return { k: `g3div:${g}:${n}`, sk: "g3div", t: "num", q: `${tot} ÷ ${g}`, say: `${tot} divided by ${g}`, a: n, vis: lv < 2 && g <= 5 ? groupsM(g, 0) : "",
      why: { t: `Share ${tot} into ${g} equal groups: each group gets ${n}. Check: ${g} × ${n} = ${tot}.`, vis: g <= 5 ? groupsM(g, n) : arrayM(g, n) } };
  }
};
SK.g3frac = {
  g: 3, n: "Fractions", gen(lv, p) {
    const d = p ? p[0] : pk([2, 3, 4, 6, 8]), n = p ? p[1] : ri(1, d - 1), f = p ? p[2] : ri(0, lv < 2 ? 0 : 1);
    const opts = shuffle([...new Set([FRAC(n, d), FRAC(d - n === n ? Math.max(1, n - 1) : d - n, d), FRAC(n, d + (d < 8 ? 1 : -1)), FRAC(n + 1 <= d ? n + 1 : 1, d)])]).slice(0, 4);
    if (!opts.includes(FRAC(n, d))) opts[0] = FRAC(n, d);
    const c = shuffle(opts).map(t => ({ t }));
    const why = { t: `The whole is cut into ${d} equal parts. ${n} ${n === 1 ? "part is" : "parts are"} taken: ${n}/${d}.`, vis: fracBar(n, d) };
    if (f === 0) return { k: `g3frac:${d}:${n}:0`, sk: "g3frac", t: "pick", q: "What fraction is blue?", say: "What fraction of the bar is blue?", vis: fracBar(n, d), c, a: c.findIndex(x => x.t === FRAC(n, d)), why };
    return { k: `g3frac:${d}:${n}:1`, sk: "g3frac", t: "pick", q: "What fraction is at the dot?", say: "What fraction is at the red dot?", vis: fracLine(n, d), c, a: c.findIndex(x => x.t === FRAC(n, d)), why: { t: `From 0 to 1 is cut into ${d} equal jumps. The dot is ${n} jumps along: ${n}/${d}.`, vis: fracLine(n, d) } };
  }
};
SK.g3round = {
  g: 3, n: "Round to the nearest 10", gen(lv, p) {
    let n = p ? p[0] : ri(11, lv < 2 ? 59 : 99); if (n % 10 === 0) n += ri(1, 9);
    const lo = Math.floor(n / 10) * 10, hi = lo + 10, r = n % 10 >= 5 ? hi : lo;
    return { k: `g3round:${n}`, sk: "g3round", t: "num", q: `Round ${n}`, say: `Round ${n} to the nearest ten`, a: r, vis: lv < 3 ? numberLine(lo, hi, { marks: [{ v: n, t: n }] }) : "",
      why: { t: n % 10 === 5 ? `${n} is right in the middle, and 5 rounds up to ${hi}.` : `${n} is closer to ${r} than to ${r === lo ? hi : lo}.`, vis: numberLine(lo, hi, { marks: [{ v: n, t: n }, { v: r, t: r, c: BLUE }] }) } };
  }
};
const SKILLS = { 1: ["g1make10", "g1sub", "g1place", "g1cmp"], 3: ["g3mul", "g3div", "g3frac", "g3round"] };
function regenItem(key) { const [sk, ...ps] = String(key).split(":"); if (!SK[sk]) return null; try { return SK[sk].gen(1, ps.map(Number)); } catch (e) { return null; } }

/* ---------- words, science and fun (non-math) ---------- */
const WORDS = {
  1: [["cat", "🐱"], ["dog", "🐶"], ["sun", "☀️"], ["bus", "🚌"], ["pig", "🐷"], ["hat", "🎩"], ["bed", "🛏️"], ["fox", "🦊"], ["hen", "🐔"], ["bug", "🐛"], ["fish", "🐟"], ["frog", "🐸"], ["duck", "🦆"], ["ship", "🚢"], ["moon", "🌙"], ["star", "⭐"], ["tree", "🌳"], ["cake", "🎂"], ["bike", "🚲"], ["boat", "⛵"], ["nest", "🪺"], ["crab", "🦀"], ["drum", "🥁"], ["milk", "🥛"]],
  3: [["rabbit", "🐰"], ["turtle", "🐢"], ["pencil", "✏️"], ["rocket", "🚀"], ["basket", "🧺"], ["dolphin", "🐬"], ["monkey", "🐒"], ["pumpkin", "🎃"], ["spider", "🕷️"], ["peach", "🍑"], ["train", "🚆"], ["snowman", "⛄"], ["rainbow", "🌈"], ["cheese", "🧀"], ["sheep", "🐑"], ["whale", "🐋"], ["candle", "🕯️"], ["garden", "🪴"], ["thunder", "⛈️"], ["octopus", "🐙"], ["volcano", "🌋"], ["penguin", "🐧"], ["bridge", "🌉"], ["giraffe", "🦒"]]
};
const SORTS = {
  1: [
    { q: "Living or not living?", b: ["Living", "Not living"], i: [["🐶", 0, "dog"], ["🌳", 0, "tree"], ["🌻", 0, "flower"], ["🐟", 0, "fish"], ["🪨", 1, "rock"], ["🚗", 1, "car"], ["⚽", 1, "ball"], ["🪑", 1, "chair"]], why: "Living things grow, need food and water, and have babies." },
    { q: "Even or odd?", b: ["Even", "Odd"], num: 1, why: "Even numbers can be split into pairs with none left over: they end in 0, 2, 4, 6 or 8." },
    { q: "Lives on land or in water?", b: ["Land", "Water"], i: [["🐄", 0, "cow"], ["🦒", 0, "giraffe"], ["🐇", 0, "rabbit"], ["🐘", 0, "elephant"], ["🐙", 1, "octopus"], ["🐠", 1, "fish"], ["🦈", 1, "shark"], ["🐳", 1, "whale"]], why: "Fish, sharks, whales and octopuses live in water." },
    { q: "Hot or cold?", b: ["Hot", "Cold"], i: [["☀️", 0, "sun"], ["🔥", 0, "fire"], ["☕", 0, "cocoa"], ["🌶️", 0, "pepper"], ["🧊", 1, "ice"], ["⛄", 1, "snowman"], ["🍦", 1, "ice cream"], ["❄️", 1, "snow"]], why: "" }
  ],
  3: [
    { q: "Solid or liquid?", b: ["Solid", "Liquid"], i: [["🧊", 0, "ice"], ["🪨", 0, "rock"], ["🍎", 0, "apple"], ["🧱", 0, "brick"], ["🥛", 1, "milk"], ["💧", 1, "water"], ["🧃", 1, "juice"], ["🍯", 1, "honey"]], why: "A solid keeps its shape. A liquid takes the shape of its container." },
    { q: "Mammal or not?", b: ["Mammal", "Not a mammal"], i: [["🐬", 0, "dolphin"], ["🦇", 0, "bat"], ["🐄", 0, "cow"], ["🐋", 0, "whale"], ["🐍", 1, "snake"], ["🦈", 1, "shark"], ["🐸", 1, "frog"], ["🦅", 1, "eagle"]], why: "Mammals have hair and feed milk to their babies. Dolphins, whales and bats are mammals." },
    { q: "Noun or verb?", b: ["Noun", "Verb"], i: [["", 0, "garden"], ["", 0, "teacher"], ["", 0, "rocket"], ["", 0, "city"], ["", 1, "jump"], ["", 1, "swim"], ["", 1, "build"], ["", 1, "laugh"]], why: "A noun is a person, place or thing. A verb is an action." },
    { q: "Multiple of 5 or not?", b: ["Yes", "No"], m5: 1, why: "Multiples of 5 end in 0 or 5." }
  ]
};
const PAIRS = {
  1: [
    { q: "Match the rhymes", p: [["cat", "hat"], ["sun", "fun"], ["dog", "log"], ["bee", "tree"], ["cake", "lake"], ["star", "car"]] },
    { q: "Match the number words", p: [["3", "three"], ["7", "seven"], ["5", "five"], ["10", "ten"], ["8", "eight"], ["12", "twelve"]] },
    { q: "Match the animal to its baby", p: [["🐄 cow", "calf"], ["🐕 dog", "puppy"], ["🐈 cat", "kitten"], ["🐔 hen", "chick"], ["🐸 frog", "tadpole"], ["🦆 duck", "duckling"]] }
  ],
  3: [
    { q: "Match the facts", math: 1 },
    { q: "Match the opposites", p: [["hot", "cold"], ["early", "late"], ["empty", "full"], ["loud", "quiet"], ["float", "sink"], ["shallow", "deep"]] },
    { q: "Match the animal group", p: [["wolves", "pack"], ["fish", "school"], ["cows", "herd"], ["bees", "swarm"], ["lions", "pride"], ["whales", "pod"]] }
  ]
};
const POPS = {
  1: [
    { q: "Pop the even numbers!", rule: n => n % 2 === 0, nums: [1, 20], why: "Even numbers end in 0, 2, 4, 6 or 8." },
    { q: "Pop numbers bigger than 10!", rule: n => n > 10, nums: [2, 19], why: "Bigger than 10 means 11 or more." },
    { q: "Pop the animals!", em: [["🐶", 1], ["🐱", 1], ["🐸", 1], ["🦊", 1], ["🍎", 0], ["🚗", 0], ["⚽", 0], ["🎈", 0], ["🌳", 0], ["🐢", 1]], why: "" }
  ],
  3: [
    { q: "Pop multiples of 3!", rule: n => n % 3 === 0, nums: [2, 30], why: "Multiples of 3: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30." },
    { q: "Pop multiples of 4!", rule: n => n % 4 === 0, nums: [2, 40], why: "Multiples of 4: 4, 8, 12, 16, 20, 24, 28, 32, 36, 40." },
    { q: "Pop the mammals!", em: [["🐬", 1], ["🦇", 1], ["🐘", 1], ["🐒", 1], ["🐍", 0], ["🦈", 0], ["🐸", 0], ["🐢", 0], ["🐧", 0], ["🐻", 1]], why: "Mammals have hair and feed milk to their babies." }
  ]
};
function tilesItem(g) {
  const [w, e] = pk(WORDS[g]); const extra = shuffle("abcdefghilmnoprstu".split("").filter(x => !w.includes(x))).slice(0, g === 1 ? 2 : 3);
  return { k: `w:${w}`, sk: "words", t: "tiles", q: "Spell it!", say: `Spell ${w}`, word: w, e, tiles: shuffle([...w.split(""), ...extra]), why: { t: `${e} ${w}: ${w.split("").join(" - ")}`, vis: "" } };
}
function sortItem(g) {
  const s = pk(SORTS[g]); let items;
  if (s.num) items = shuffle(Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, 6).map(n => ["", n % 2 ? 1 : 0, String(n)]);
  else if (s.m5) items = shuffle(Array.from({ length: 50 }, (_, i) => i + 1)).slice(0, 6).map(n => ["", n % 5 ? 1 : 0, String(n)]);
  else items = shuffle(s.i).slice(0, 6);
  return { k: `s:${s.q}`, sk: "sort", t: "sort", q: s.q, say: s.q, b: s.b, items: items.map(([e, b, t]) => ({ e, b, t })), why: { t: s.why || "", vis: "" } };
}
function pairsItem(g) {
  const s = pk(PAIRS[g]); let pairs;
  if (s.math) pairs = shuffle([[2, 6], [3, 4], [4, 5], [3, 7], [5, 6], [2, 9], [4, 4], [6, 3]]).slice(0, 4).map(([a, b]) => [`${a} × ${b}`, String(a * b)]);
  else pairs = shuffle(s.p).slice(0, 4);
  return { k: `p:${s.q}`, sk: "pairs", t: "pairs", q: s.q, say: s.q, pairs, right: shuffle(pairs.map(p => p[1])), why: { t: pairs.map(p => `${p[0]} → ${p[1]}`).join(" · "), vis: "" } };
}
function popItem(g) {
  const s = pk(POPS[g]); let bub;
  if (s.em) bub = shuffle(s.em).slice(0, 8).map(([e, ok]) => ({ t: e, ok: !!ok }));
  else { const pool = shuffle(Array.from({ length: s.nums[1] - s.nums[0] + 1 }, (_, i) => i + s.nums[0])); const yes = pool.filter(s.rule).slice(0, 4), no = pool.filter(n => !s.rule(n)).slice(0, 4); bub = shuffle([...yes, ...no]).map(n => ({ t: String(n), ok: s.rule(n) })); }
  return { k: `pop:${s.q}`, sk: "pop", t: "pop", q: s.q, say: s.q, bub, why: { t: s.why || "", vis: "" } };
}
function pickItem(g, mix) {
  const m = (mix || ALLMIX).filter(k => k !== "math"); const f = quest(g === 1 ? 1 : 3, m.length ? m : ["science", "animals", "fun"]);
  if (!f || !f.c) return tilesItem(g);
  return { k: `q:${f.q}`.slice(0, 80), sk: "facts", t: "pick", q: f.q, say: f.q, c: f.c.map(t => ({ t })), a: f.a, why: { t: f.w || "", vis: "" } };
}
function mixItem(g, mix, n) { const kinds = [tilesItem, pickItem, sortItem, popItem, tilesItem, pairsItem]; return kinds[n % kinds.length](g, mix); }

/* ---------- Learn It lessons ---------- */
const LESSONS = {
  g1make10: { hook: { q: "8 + 5 = ?", c: ["12", "13", "14"], a: 1 }, frames: [
    { vis: tenFrame(8, 0), say: "Here is 8. The ten-frame has 2 empty spots." },
    { vis: tenFrame(8, 2), say: "Take 2 from the 5 to fill it up. Now it's a full 10!" },
    { vis: tenFrame(8, 5), say: "5 was 2 and 3. So 10 and 3 more makes 13." }], try: { q: "9 + 4: 9 + 1 = 10, then 10 + 3 =", a: 13, vis: tenFrame(9, 4) } },
  g1sub: { hook: { q: "13 − 4 = ?", c: ["8", "9", "10"], a: 1 }, frames: [
    { vis: numberLine(7, 15, { marks: [{ v: 13, t: 13 }] }), say: "Start at the big number, 13." },
    { vis: numberLine(7, 15, { hops: [[13, 12], [12, 11], [11, 10], [10, 9]], marks: [{ v: 13, t: 13 }] }), say: "Minus 4 means hop back 4: 12, 11, 10, 9." },
    { vis: numberLine(7, 15, { hops: [[13, 12], [12, 11], [11, 10], [10, 9]], marks: [{ v: 13, t: 13 }, { v: 9, t: 9, c: BLUE }] }), say: "We landed on 9. So 13 minus 4 is 9." }], try: { q: "15 − 3: hop back 3 from 15. You land on", a: 12, vis: numberLine(10, 17, { marks: [{ v: 15, t: 15 }] }) } },
  g1place: { hook: { q: "How many tens are in 34?", c: ["3", "4", "34"], a: 0 }, frames: [
    { vis: blocks(1, 0), say: "A long block is 10 little cubes stuck together. That's one ten." },
    { vis: blocks(3, 0), say: "3 tens: 10, 20, 30." },
    { vis: blocks(3, 4), say: "3 tens and 4 ones: 30 and 4 is 34." }], try: { q: "2 tens and 6 ones =", a: 26, vis: blocks(2, 6) } },
  g1cmp: { hook: { q: "Which is bigger?", c: ["41", "38"], a: 0 }, frames: [
    { vis: `<div class="vrow">${blocks(4, 1)}${blocks(3, 8)}</div>`, say: "Here are 41 and 38 in blocks." },
    { vis: `<div class="vrow">${blocks(4, 1)}${blocks(3, 8)}</div>`, say: "Look at the tens first. 4 tens beats 3 tens." },
    { vis: `<div class="vrow">${blocks(4, 1)}${blocks(3, 8)}</div>`, say: "So 41 is bigger, even though 8 ones is more than 1 one." }], try: { q: "Which is bigger: 52 or 49? Type it", a: 52, vis: "" } },
  g3mul: { hook: { q: "3 × 4 = ?", c: ["7", "12", "34"], a: 1 }, frames: [
    { vis: arrayM(1, 4), say: "Times means groups of. Here is one row of 4." },
    { vis: arrayM(3, 4), say: "3 times 4 means 3 rows of 4." },
    { vis: arrayM(3, 4), say: "Skip count the rows: 4, 8, 12. So 3 times 4 is 12." }], try: { q: "2 × 5: skip count 5, 10. So 2 × 5 =", a: 10, vis: arrayM(2, 5) } },
  g3div: { hook: { q: "12 ÷ 3 = ?", c: ["4", "9", "15"], a: 0 }, frames: [
    { vis: groupsM(3, 0), say: "Divide means share equally. 12 divided by 3: share 12 into 3 groups." },
    { vis: groupsM(3, 2), say: "Deal them out one at a time, like cards." },
    { vis: groupsM(3, 4), say: "Each group gets 4. So 12 divided by 3 is 4, because 3 times 4 is 12." }], try: { q: "10 ÷ 2: share 10 into 2 groups. Each gets", a: 5, vis: groupsM(2, 0) } },
  g3frac: { hook: { q: "What fraction is blue?", vis: fracBar(1, 4), c: ["1/4", "1/3", "4/1"], a: 0 }, frames: [
    { vis: fracBar(0, 4), say: "This bar is cut into 4 equal parts. The bottom number of a fraction counts the parts." },
    { vis: fracBar(1, 4), say: "1 part is blue. The top number counts the parts we take: 1 fourth." },
    { vis: fracLine(1, 4), say: "On a number line, 0 to 1 is cut into 4 equal jumps. One jump lands on 1 fourth." }], try: { q: "3 of 4 equal parts are blue. That's ?/4", a: 3, vis: fracBar(3, 4) } },
  g3round: { hook: { q: "Round 47 to the nearest 10", c: ["40", "50", "47"], a: 1 }, frames: [
    { vis: numberLine(40, 50, { marks: [{ v: 47, t: 47 }] }), say: "47 sits between 40 and 50." },
    { vis: numberLine(40, 50, { marks: [{ v: 47, t: 47 }, { v: 45, t: "45", c: MUTE }] }), say: "The middle is 45. 47 is past the middle." },
    { vis: numberLine(40, 50, { marks: [{ v: 47, t: 47 }, { v: 50, t: 50, c: BLUE }] }), say: "So 47 is closer to 50. 47 rounds to 50. Ending in 5 or more rounds up." }], try: { q: "Round 62 to the nearest 10", a: 60, vis: numberLine(60, 70, { marks: [{ v: 62, t: 62 }] }) } }
};

/* ---------- creatures (original art) ---------- */
const RAR = [{ k: "common", n: "Common", c: "#9ca3af", w: 60 }, { k: "rare", n: "Rare", c: "#3b82f6", w: 28 }, { k: "epic", n: "Epic", c: "#a855f7", w: 10 }, { k: "legend", n: "Legendary", c: "#f59e0b", w: 2 }];
function rollRarity(correct) { const boost = Math.min(1, (correct || 0) / 40); const w = RAR.map((r, i) => r.w * (i ? 1 + boost * (1 + i) : 1 - boost * 0.5)); let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; } return 0; }
const CR_A = ["Zib", "Mo", "Flo", "Kip", "Bix", "Lu", "Pom", "Tav", "Wix", "Rum", "Jel", "Nox"], CR_B = ["bert", "zle", "ster", "pip", "doodle", "kins", "mop", "nugget", "wump", "fizz"];
function makeCreature(correct) { const r = rollRarity(correct), seed = Math.floor(Math.random() * 1e9); return { r, seed, n: CR_A[seed % CR_A.length] + CR_B[Math.floor(seed / 13) % CR_B.length] }; }
function creatureSVG(cr, size = 120) {
  const s = cr.seed, hue = (s % 360), body = `hsl(${hue} 75% 62%)`, dark = `hsl(${hue} 60% 35%)`, eyes = 1 + (Math.floor(s / 7) % 3), shape = Math.floor(s / 17) % 3, top = Math.floor(s / 31) % 4, spots = Math.floor(s / 53) % 2, ring = RAR[cr.r].c;
  const bodyEl = shape === 0 ? `<ellipse cx="60" cy="68" rx="38" ry="34" fill="${body}" stroke="${dark}" stroke-width="3"/>` : shape === 1 ? `<path d="M22 96 Q22 30 60 28 Q98 30 98 96 Z" fill="${body}" stroke="${dark}" stroke-width="3"/>` : `<rect x="24" y="34" width="72" height="64" rx="24" fill="${body}" stroke="${dark}" stroke-width="3"/>`;
  const topEl = [`<path d="M40 38 L34 14 L52 32Z M80 38 L86 14 L68 32Z" fill="${dark}"/>`, `<line x1="60" y1="30" x2="60" y2="10" stroke="${dark}" stroke-width="3"/><circle cx="60" cy="9" r="6" fill="${ring}"/>`, `<ellipse cx="34" cy="38" rx="10" ry="16" fill="${body}" stroke="${dark}" stroke-width="3"/><ellipse cx="86" cy="38" rx="10" ry="16" fill="${body}" stroke="${dark}" stroke-width="3"/>`, `<path d="M44 30 Q60 6 76 30" fill="none" stroke="${dark}" stroke-width="4"/>`][top];
  const xs = eyes === 1 ? [60] : eyes === 2 ? [48, 72] : [42, 60, 78];
  const eyeEl = xs.map(x => `<circle cx="${x}" cy="60" r="9" fill="#fff" stroke="${dark}" stroke-width="2"/><circle cx="${x + 2}" cy="62" r="4" fill="#111"/>`).join("");
  const spotEl = spots ? `<circle cx="38" cy="84" r="5" fill="${dark}" opacity=".35"/><circle cx="82" cy="80" r="6" fill="${dark}" opacity=".35"/><circle cx="70" cy="92" r="4" fill="${dark}" opacity=".35"/>` : "";
  const glow = cr.r >= 2 ? `<circle cx="60" cy="62" r="56" fill="none" stroke="${ring}" stroke-width="4" stroke-dasharray="6 8"/>` : "";
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${RAR[cr.r].n} creature">${glow}${topEl}${bodyEl}${spotEl}${eyeEl}<path d="M50 80 Q60 88 70 80" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/></svg>`;
}

/* ---------- host cards and move breaks ---------- */
const HOST_CARDS = {
  learn: ["Walk around and peek at a phone: ask \"What did the picture show you?\"", "If someone is stuck, ask them to say the steps out loud."],
  grab: ["Ask a kid who just got one right: \"How did you know?\"", "Ask someone who missed one: \"What did the picture show?\"", "Cheer the team that's behind: one chest can turn it around!"],
  boss: ["When Bolt charges, count down out loud with the kids!", "Ask: \"What trick are you using to go fast?\""],
  review: ["Ask: \"What tricked us on this one?\"", "Ask a volunteer to explain it using the picture.", "Ask: \"How could you check your answer?\""],
  reveal: ["Ask: \"What did we get better at today?\""]
};
const MOVES = ["Stand up! Do 5 jumping jacks and count them out loud!", "Stand up and touch your toes 5 times!", "Stand up! Do 10 arm circles!", "Stand up and hop on one foot 5 times!", "Stand up! Reach for the sky, then touch the floor, 5 times!"];
