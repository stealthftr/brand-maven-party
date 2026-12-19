/* Math Blast: questions and content */

/* ---------- the show ---------- */
const BASE_URL = location.origin + location.pathname;
const LET = ["A","B","C","D"];
const GR = ["1st","2nd","3rd","4th","5th","6th","7th","8th"];
const gClamp = g => Math.min(8, Math.max(1, +g||1));
const gName = g => `${GR[gClamp(g)-1]} grade`;
const TF = ["True","False"];
const Q = x => ({q:x[0], c:x[1], a:x[2], w:x[3]});
const LS = (q, str) => ({q, a:str.split(";").map(it => { const p = it.split("|").map(v=>v.trim()); const x = p[0], r = p.slice(1); return {x, k: r.length ? (x.includes(" ") ? r : [x, ...r]) : [x]}; })});
const qOf = (s, g) => s.g[gClamp(g)-1];
const R3 = "Level 3 · Fact or fib?";
const SHOW = [
 {t:"lobby"},

 {t:"title", h:"Level 1", n:"Race the Bot!", d:"Math facts for your grade, as fast as you can. Every right answer moves your racer. Get 3 in a row for turbo. Beat Bolt the robot to the finish line!"},
 {t:"race", id:"r1", r:"Level 1 · Race the Bot", d:60, fin:40},
 {t:"board"},

 {t:"title", h:"Level 2", n:"Tug of war", d:"Team against team! Every right answer pulls the rope your way. Pull hard!"},
 {t:"tug", id:"t1", r:"Level 2 · Tug of war", d:45},
 {t:"board"},

 {t:"title", h:"Level 3", n:"Fact or fib?", d:"Science facts for your grade. True or false? You get 10 seconds, and fast right answers score the most."},
 {t:"mc", id:"s1", r:R3, sub:"sci", d:10, spd:1, g:[
  ["Plants need sunlight to grow.", TF, 0, "True. Plants use sunlight to make their food."],
  ["A caterpillar turns into a butterfly.", TF, 0, "True. It's called metamorphosis."],
  ["Spiders are insects.", TF, 1, "False. Spiders have 8 legs; they're arachnids. Insects have 6."],
  ["Sound travels faster than light.", TF, 1, "False. Light is way faster. That's why you see lightning before you hear thunder."],
  ["Plants take in carbon dioxide and give off oxygen.", TF, 0, "True. That's photosynthesis at work."],
  ["Earth has seasons because it gets closer to and farther from the Sun.", TF, 1, "False. Seasons come from Earth's tilt, not its distance."],
  ["Every living thing is made of one or more cells.", TF, 0, "True. That's the first rule of cell theory."],
  ["An atom's nucleus holds protons and neutrons.", TF, 0, "True. Electrons zip around outside the nucleus."]
 ].map(Q)},
 {t:"mc", id:"s2", r:R3, sub:"sci", d:10, spd:1, g:[
  ["Penguins can fly.", TF, 1, "False. Penguins can't fly, but they're amazing swimmers."],
  ["Ice is water in its solid form.", TF, 0, "True. Solid = ice, liquid = water, gas = steam."],
  ["A magnet will stick to a plastic spoon.", TF, 1, "False. Magnets pull on some metals, like iron, not plastic."],
  ["The Moon makes its own light.", TF, 1, "False. Moonlight is sunlight bouncing off the Moon."],
  ["The Sun is a star.", TF, 0, "True. It's the closest star to Earth."],
  ["Bats are mammals.", TF, 0, "True. Bats have fur and feed their babies milk."],
  ["The human heart has four chambers.", TF, 0, "True. Two atria on top, two ventricles below."],
  ["Sound can travel through outer space.", TF, 1, "False. Space is a vacuum, and sound needs something to travel through."]
 ].map(Q)},
 {t:"mc", id:"s3", r:R3, sub:"sci", d:10, spd:1, g:[
  ["A baby dog is called a kitten.", TF, 1, "False. A baby dog is a puppy. Kittens are baby cats."],
  ["Frogs start life as tadpoles.", TF, 0, "True. Tadpoles grow legs and lose their tails."],
  ["Rocks are living things.", TF, 1, "False. Rocks don't eat, grow or have babies."],
  ["All metals stick to magnets.", TF, 1, "False. Aluminum, copper and gold don't stick."],
  ["Mars is the closest planet to the Sun.", TF, 1, "False. Mercury is closest. Mars is fourth."],
  ["Whales are fish.", TF, 1, "False. Whales are mammals that breathe air."],
  ["Earthquakes happen when tectonic plates move.", TF, 0, "True. Plates grind and slip, and the ground shakes."],
  ["With no air in the way, heavy objects fall faster than light ones.", TF, 1, "False. Without air resistance, everything falls at the same rate."]
 ].map(Q)},

 {t:"title", h:"Bonus level", n:"Scavenger hunt", d:"The host calls out something. First person to hold it up on camera wins 30 points!"},
 {t:"bring", id:"x1", item:"A stuffed animal"},
 {t:"bring", id:"x2", item:"Something red"},
 {t:"bring", id:"x3", item:"Your favorite book"},
 {t:"board"},

 {t:"title", h:"Boss level", n:"Turbo race", d:"One more race against Bolt, and every step counts double. This is where comebacks happen!", x2:true},
 {t:"race", id:"r2", r:"Boss level · Turbo race", d:60, fin:40, x2:true},
 {t:"final"},
 {t:"awards"},
 {t:"raffle"}
];

/* ---------- math facts, sized to each grade ---------- */
const ri = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pk = a => a[Math.floor(Math.random()*a.length)];
const fmt = n => n<0 ? "−"+(-n) : String(n);
const par = n => n<0 ? "(−"+(-n)+")" : String(n);
function factRaw(g){
  const r = Math.random();
  if(g===1){
    if(r<.6){ const a=ri(0,9), b=ri(0,10-a); return {q:`${a} + ${b}`, a:a+b}; }
    const a=ri(2,10), b=ri(0,a); return {q:`${a} − ${b}`, a:a-b};
  }
  if(g===2){
    if(r<.55){ const a=ri(3,12), b=ri(2,Math.max(2,20-a)); return {q:`${a} + ${b}`, a:a+b}; }
    const a=ri(6,20), b=ri(1,Math.min(a,10)); return {q:`${a} − ${b}`, a:a-b};
  }
  if(g===3){
    if(r<.65){ const a=ri(2,10), b=ri(1,10); return {q:`${a} × ${b}`, a:a*b}; }
    if(r<.85){ const a=ri(5,15), b=ri(4,15); return {q:`${a} + ${b}`, a:a+b}; }
    const a=ri(10,20), b=ri(2,9); return {q:`${a} − ${b}`, a:a-b};
  }
  if(g===4){
    if(r<.55){ const a=ri(2,12), b=ri(2,12); return {q:`${a} × ${b}`, a:a*b}; }
    const b=ri(2,12), c=ri(2,12); return {q:`${b*c} ÷ ${b}`, a:c};
  }
  if(g===5){
    if(r<.35){ const a=ri(3,12), b=ri(3,12); return {q:`${a} × ${b}`, a:a*b}; }
    if(r<.65){ const b=ri(3,12), c=ri(2,12); return {q:`${b*c} ÷ ${b}`, a:c}; }
    const a=ri(21,89), b=ri(3,9); return r<.83 ? {q:`${a} + ${b}`, a:a+b} : {q:`${a} − ${b}`, a:a-b};
  }
  if(g===6){
    if(r<.3){ const a=ri(6,12), b=ri(3,12); return {q:`${a} × ${b}`, a:a*b}; }
    if(r<.5){ const b=ri(4,12), c=ri(3,12); return {q:`${b*c} ÷ ${b}`, a:c}; }
    if(r<.7){ const n=ri(2,12); return {q:`${n}²`, a:n*n}; }
    const p=pk([10,25,50]), base = p===10 ? ri(2,12)*10 : p===25 ? ri(1,12)*4 : ri(2,20)*2;
    return {q:`${p}% of ${base}`, a:base*p/100};
  }
  if(g===7){
    if(r<.3){ const a=ri(-12,12), b=ri(-12,12); return {q:`${fmt(a)} + ${par(b)}`, a:a+b}; }
    if(r<.55){ const a=ri(-12,12), b=ri(-12,12); return {q:`${fmt(a)} − ${par(b)}`, a:a-b}; }
    if(r<.8){ const a=pk([-1,1])*ri(2,9), b=pk([-1,1])*ri(2,9); return {q:`${fmt(a)} × ${par(b)}`, a:a*b}; }
    const b=pk([-1,1])*ri(2,9), c=pk([-1,1])*ri(2,9); return {q:`${fmt(b*c)} ÷ ${par(b)}`, a:c};
  }
  if(r<.3){ const a=ri(2,9), x=ri(-9,12); return {q:`${a}x = ${fmt(a*x)}`, a:x, x:1}; }
  if(r<.5){ const b=ri(2,15), x=ri(-10,15); return {q:`x + ${b} = ${fmt(x+b)}`, a:x, x:1}; }
  if(r<.7){ const n=ri(2,15); return {q:`√${n*n}`, a:n}; }
  if(r<.85){ const b=pk([2,2,3]), n = b===2 ? ri(3,8) : ri(2,4); return {q:`${b}^${n}`.replace(/\^(\d)/, (m,d)=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]), a:b**n}; }
  const n=ri(11,15); return {q:`${n}²`, a:n*n};
}
function fact(g, prev){ g=gClamp(g); let f; for(let i=0;i<6;i++){ f=factRaw(g); if(!prev || f.q!==prev.q) break; } return f; }

/* ---------- bobblehead characters (costume body + big bouncing head; face = cartoon or the player's selfie) ---------- */
const SKINS = ["#f6d2b0","#e3ae82","#b97a4f","#7a4a2b"];
const armL = c => `<path d="M31 72 L17 96 L24 100 L36 80 Z" fill="${c}"/>`, armR = c => `<path d="M69 72 L83 96 L76 100 L64 80 Z" fill="${c}"/>`;
const hands = c => `<circle cx="19" cy="99" r="5" fill="${c}"/><circle cx="81" cy="99" r="5" fill="${c}"/>`;
const legs = (c, shoe) => `<rect x="38" y="108" width="9" height="21" fill="${c}"/><rect x="53" y="108" width="9" height="21" fill="${c}"/><rect x="35" y="127" width="13" height="8" rx="3" fill="${shoe}"/><rect x="52" y="127" width="13" height="8" rx="3" fill="${shoe}"/>`;
const STARP = (x,y,s,f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 L1.5 -1.6 5 -1.5 2.3 1 3.1 4.6 0 2.7 -3.1 4.6 -2.3 1 -5 -1.5 -1.5 -1.6Z" fill="${f}"/>`;
const CH = {
 astronaut:{n:"Astronaut", ring:"#eef3fb",
  body:`${legs("#eef3fb","#8a96b4")}${armL("#eef3fb")}${armR("#eef3fb")}${hands("#8a96b4")}<rect x="27" y="64" width="46" height="48" rx="12" fill="#eef3fb" stroke="#b8c4da" stroke-width="2"/><rect x="31" y="63" width="38" height="7" rx="3.5" fill="#b8c4da"/><rect x="37" y="78" width="26" height="17" rx="4" fill="#33407a"/><circle cx="43" cy="86.5" r="2.6" fill="#ff4d6d"/><circle cx="50" cy="86.5" r="2.6" fill="#ffd23f"/><circle cx="57" cy="86.5" r="2.6" fill="#3ee07a"/><rect x="27" y="100" width="46" height="5" fill="#ff7a1a"/>`,
  top:"", ears:"",
  front:`<circle cx="50" cy="46" r="29" fill="rgba(160,215,255,.16)" stroke="#dfe7f5" stroke-width="5"/><path d="M32 36 Q36 26 47 22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>`},
 ninja:{n:"Ninja", ring:"#23233a",
  body:`${legs("#23233a","#111122")}${armL("#23233a")}${armR("#23233a")}${hands("{SK}")}<path d="M28 65 H72 L75 112 H25Z" fill="#23233a"/><path d="M31 66 L50 90 L69 66" stroke="#3d3d62" stroke-width="4" fill="none"/><rect x="25" y="96" width="50" height="7" fill="#e02424"/><path d="M58 100 L66 113 L62 114Z M61 100 L74 108 L71 111Z" fill="#e02424"/>`,
  top:`<path d="M25 34 Q25 17 50 17 Q75 17 75 34Z" fill="#23233a"/><rect x="23" y="29" width="54" height="8" rx="3" fill="#e02424"/><path d="M76 31 Q90 28 93 40 Q85 35 76 37Z M76 34 Q87 40 87 51 Q80 42 75 38Z" fill="#e02424"/>`, ears:""},
 wizard:{n:"Wizard", ring:"#5a30c8",
  body:`<path d="M30 66 H70 L82 134 H18Z" fill="#6c3fd6"/>${STARP(38,92,1.2,"#ffd23f")}${STARP(60,110,1,"#ffd23f")}<circle cx="44" cy="120" r="1.8" fill="#ffd23f"/><circle cx="58" cy="84" r="1.6" fill="#ffd23f"/><rect x="29" y="96" width="42" height="5" fill="#ffd23f"/><path d="M31 70 L12 98 L24 104 L37 82Z" fill="#5a30c8"/><path d="M69 70 L88 98 L76 104 L63 82Z" fill="#5a30c8"/>${hands("{SK}")}<line x1="81" y1="99" x2="95" y2="78" stroke="#7a4a1f" stroke-width="3.5" stroke-linecap="round"/>${STARP(96,75,1.3,"#ffd23f")}`,
  top:`<path d="M27 35 L50 -14 Q57 -10 56 -2 L73 35Z" fill="#6c3fd6"/><path d="M16 35 Q50 26 84 35 Q88 40 81 41 Q50 34 19 41 Q12 40 16 35Z" fill="#4b26b0"/>${STARP(48,14,1.1,"#ffd23f")}${STARP(58,25,.8,"#ffd23f")}<circle cx="44" cy="27" r="1.6" fill="#ffd23f"/>`, ears:""},
 hero:{n:"Superhero", ring:"#3a2414",
  body:`<path d="M30 66 L16 130 Q50 138 84 130 L70 66Z" fill="#e02424"/>${legs("#2f6fe0","#e02424")}${armL("#2f6fe0")}${armR("#2f6fe0")}${hands("{SK}")}<path d="M29 65 H71 L73 110 H27Z" fill="#2f6fe0"/><circle cx="50" cy="82" r="10" fill="#ffd23f"/><path d="M52 74 L45 84 L50 84 L47 91 L55 80 L50 80Z" fill="#e02424"/><rect x="27" y="100" width="46" height="6" fill="#ffd23f"/>`,
  top:`<path d="M25 40 Q22 17 46 16 Q68 15 76 32 Q72 25 62 25 Q66 31 57 28 Q50 22 41 28 Q33 31 25 40Z" fill="#3a2414"/>`, ears:""},
 pirate:{n:"Pirate", ring:"#c81d25",
  body:`${legs("#2b2b45","#1b1b1b")}${armL("#fff")}${armR("#fff")}${hands("{SK}")}<path d="M28 65 H72 L74 110 H26Z" fill="#fff"/>${[72,80,88].map(y=>`<rect x="27" y="${y}" width="46" height="4" fill="#e02424"/>`).join("")}<path d="M28 65 H40 L42 110 H26Z M72 65 H60 L58 110 H74Z" fill="#2b2b45"/><rect x="26" y="98" width="48" height="7" fill="#6b3d1a"/><rect x="45" y="97" width="10" height="9" rx="1" fill="none" stroke="#ffd23f" stroke-width="2.4"/>`,
  top:`<path d="M24 37 Q24 16 50 16 Q76 16 76 37Z" fill="#c81d25"/><circle cx="38" cy="25" r="2.2" fill="#fff"/><circle cx="52" cy="21" r="2.2" fill="#fff"/><circle cx="64" cy="27" r="2.2" fill="#fff"/><path d="M25 32 L11 36 L14 45 L28 37Z M24 34 L10 46 L18 50 L28 38Z" fill="#c81d25"/>`, ears:`<circle cx="74" cy="56" r="3.5" fill="none" stroke="#ffd23f" stroke-width="2"/>`},
 gamer:{n:"Gamer", ring:"#2a1a10",
  body:`${legs("#2f5fb0","#fff")}<rect x="35" y="132" width="13" height="3" fill="#ff4d6d"/><rect x="52" y="132" width="13" height="3" fill="#ff4d6d"/>${armL("#14b8a6")}${armR("#14b8a6")}${hands("{SK}")}<path d="M27 66 H73 L76 112 H24Z" fill="#14b8a6"/><rect x="35" y="92" width="30" height="13" rx="5" fill="#0e9384"/><path d="M44 66 L44 80 M56 66 L56 80" stroke="#fff" stroke-width="2"/><path d="M44 74 h4 v4 h4 v-4 h4 v4 h-4 v4 h-4 v-4 h-4Z" fill="#ffd23f" transform="translate(-2 -4) scale(1)"/>`,
  top:`<path d="M26 38 Q25 18 50 18 Q75 18 74 38 Q66 27 50 28 Q34 27 26 38Z" fill="#2a1a10"/><path d="M23 46 Q23 12 50 12 Q77 12 77 46" stroke="#2a2a40" stroke-width="6" fill="none"/>`,
  ears:`<rect x="15" y="37" width="13" height="19" rx="6" fill="#ff4fa3" stroke="#2a2a40" stroke-width="2"/><rect x="72" y="37" width="13" height="19" rx="6" fill="#ff4fa3" stroke="#2a2a40" stroke-width="2"/>`},
 robot:{n:"Robot", ring:"#c9d3ee",
  body:`<rect x="38" y="108" width="9" height="21" fill="#8f9cc4"/><rect x="53" y="108" width="9" height="21" fill="#8f9cc4"/><path d="M38 114 h9 M38 120 h9 M53 114 h9 M53 120 h9" stroke="#6b789f" stroke-width="2"/><rect x="34" y="127" width="15" height="8" rx="2" fill="#6b789f"/><rect x="51" y="127" width="15" height="8" rx="2" fill="#6b789f"/>${armL("#8f9cc4")}${armR("#8f9cc4")}${hands("#6b789f")}<rect x="25" y="63" width="50" height="48" rx="7" fill="#c9d3ee" stroke="#7b88b3" stroke-width="2.5"/><rect x="34" y="72" width="32" height="20" rx="4" fill="#1f2a55"/><path d="M44 77 q-4 0 -4 4 q0 4 10 9 q10 -5 10 -9 q0 -4 -4 -4 q-4 0 -6 4 q-2 -4 -6 -4Z" fill="#ff4d6d" transform="translate(0 -1) scale(1)"/><circle cx="38" cy="101" r="3" fill="#ffd23f"/><circle cx="48" cy="101" r="3" fill="#3ee07a"/><rect x="55" y="98" width="13" height="6" rx="3" fill="#7b88b3"/>`,
  top:`<path d="M26 33 Q50 14 74 33" stroke="#7b88b3" stroke-width="6" fill="none"/><line x1="50" y1="22" x2="50" y2="6" stroke="#7b88b3" stroke-width="3.5"/><circle cx="50" cy="5" r="5" fill="#ff4d6d"/>`,
  ears:`<rect x="18" y="39" width="9" height="15" rx="2.5" fill="#7b88b3"/><rect x="73" y="39" width="9" height="15" rx="2.5" fill="#7b88b3"/>`},
 dino:{n:"Dino", ring:"#3ccf6f",
  body:`<path d="M68 100 Q94 104 98 126 Q85 114 66 113Z" fill="#3ccf6f"/>${legs("#3ccf6f","#2fa85a")}${armL("#3ccf6f")}${armR("#3ccf6f")}${hands("#3ccf6f")}<path d="M28 65 H72 L75 112 H25Z" fill="#3ccf6f"/><ellipse cx="50" cy="92" rx="15" ry="18" fill="#fff3b0"/><path d="M42 82 h16 M41 92 h18 M42 102 h16" stroke="#e8d27a" stroke-width="2"/>`,
  top:`<path d="M22 46 Q21 12 50 12 Q79 12 78 46 L72 46 Q73 22 50 22 Q27 22 28 46Z" fill="#3ccf6f"/><path d="M33 24 l3 6 3-6Z M42 21 l3 6 3-6Z M52 21 l3 6 3-6Z M61 24 l3 6 3-6Z" fill="#fff"/><circle cx="38" cy="13" r="5" fill="#fff"/><circle cx="62" cy="13" r="5" fill="#fff"/><circle cx="38" cy="13" r="2.5" fill="#1b1430"/><circle cx="62" cy="13" r="2.5" fill="#1b1430"/>`, ears:""}
};
const CHK = Object.keys(CH);
const FACE_RE=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+(\|data:image\/png;base64,[A-Za-z0-9+\/=]+)?$/;
const skinOf = sk => SKINS[Math.min(SKINS.length-1, Math.max(0, +sk||0))];
const faceArt = sk => `<rect width="44" height="44" fill="${skinOf(sk)}"/><circle cx="11.5" cy="28" r="3.6" fill="#f59a9a" opacity=".7"/><circle cx="32.5" cy="28" r="3.6" fill="#f59a9a" opacity=".7"/><circle cx="15" cy="20" r="2.8" fill="#2a1800"/><circle cx="29" cy="20" r="2.8" fill="#2a1800"/><circle cx="16" cy="19" r="1" fill="#fff"/><circle cx="30" cy="19" r="1" fill="#fff"/><path d="M15 28 Q22 36 29 28" stroke="#8a2b1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const faceInner = (face, sk) => face ? (face.includes("|") ? (([im,m])=>`<img class="cutimg" src="${im}" alt="" style="-webkit-mask-image:url('${m}');mask-image:url('${m}')">`)(face.split("|")) : `<img src="${face}" alt="">`) : `<svg class="art" viewBox="0 0 44 44">${faceArt(sk)}</svg>`;
const sub = (s, sk) => (s||"").replace(/\{SK\}/g, skinOf(sk));
/* full bobblehead */
function charX(ch, face, w, sk, extra=""){
  const c = CH[ch] || CH[CHK[0]]; if(face && !FACE_RE.test(face)) face=null;
  return `<span class="chf big ${face?"sfx":""} ${extra}" style="--w:${w}px" aria-hidden="true"><svg viewBox="0 0 100 140">${sub(c.body,sk)}</svg><span class="hd"><svg viewBox="0 0 100 140">${c.ears||""}${face?"":`<circle cx="50" cy="46" r="25" fill="${c.ring}"/>`}</svg><span class="fc ${face?"sf":""} ${face&&face.includes("|")?"cut":""}">${faceInner(face, sk)}</span><svg class="tp" viewBox="0 0 100 140">${c.top||""}</svg>${c.front?`<svg class="tp tf" viewBox="0 0 100 140">${c.front}</svg>`:""}</span></span>`;
}
/* head only (for small spots) */
function headX(ch, face, sz, sk){
  const c = CH[ch] || CH[CHK[0]]; if(face && !FACE_RE.test(face)) face=null;
  return `<span class="hx ${face?"sfx":""}" style="--s:${sz}px" aria-hidden="true"><span class="hd"><svg viewBox="0 0 100 140">${c.ears||""}${face?"":`<circle cx="50" cy="46" r="25" fill="${c.ring}"/>`}</svg><span class="fc ${face?"sf":""} ${face&&face.includes("|")?"cut":""}">${faceInner(face, sk)}</span><svg class="tp" viewBox="0 0 100 140">${c.top||""}</svg>${c.front?`<svg class="tp tf" viewBox="0 0 100 140">${c.front}</svg>`:""}</span></span>`;
}
const chSvg = (k, cls="") => charX(k, null, cls==="lg"?90:cls==="sm"?26:40, 0);

/* mix up answer positions the same way on every screen (true/false stays in order) */
(() => {
  let seed = 20261222;
  const r = () => { seed = (seed*1103515245 + 12345) % 2147483648; return seed/2147483648; };
  for(const st of SHOW){ if(st.t!=="mc") continue; for(const q of st.g){ if(q.c===TF) continue;
    const idx = q.c.map((_,i)=>i); for(let i=idx.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [idx[i],idx[j]]=[idx[j],idx[i]]; }
    q.c = idx.map(i=>q.c[i]); q.a = idx.indexOf(q.a); } }
})();
const JOKES = [
 "Why was the math book sad? It had too many problems.",
 "Why was 6 afraid of 7? Because 7 ate 9.",
 "What do you call a number that can't sit still? A roamin' numeral.",
 "Why did the robot go on vacation? To recharge its batteries.",
 "Why are fish so smart? They live in schools.",
 "What did the triangle say to the circle? You're pointless.",
 "How do you know the ocean is friendly? It waves.",
 "What did the paper say to the pencil? You've got a good point.",
 "Why did the student bring a ladder to school? She wanted to go to high school.",
 "What's a math teacher's favorite dessert? Pi."
]
const SUR = [
 {k:"dbl", h:"Double XP!", d:"The next round is worth double points.", tone:"gold2"},
 {k:"jack", h:"Treasure chest!", d:"One lucky player just found 50 bonus points.", tone:"good"},
 {k:"stop", h:"Glitch!", d:"The leading team hit a glitch. Minus 40 points.", tone:""},
 {k:"appr", h:"Power-up party!", d:"Everybody gets 25 points!", tone:"good"},
 {k:"under", h:"Comeback boost!", d:"Whoever is in last place gets 60 bonus points.", tone:"gold2"},
 {k:"swap", h:"Team swap!", d:"One random player just switched teams, points and all.", tone:"gold2"},
 {k:"audit", h:"Shield boost!", d:"Everyone on the team that's behind gets 15 points.", tone:"good"}
]

