/* Report Card Rumble: questions and content */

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
const R3 = "Round 3 · Fact or fib?";
const SHOW = [
 {t:"lobby"},

 {t:"title", h:"Round 1", n:"Race Penny!", d:"Math facts for your grade, as fast as you can. Every right answer moves your racer. Get 3 in a row for turbo. Beat Penny the pencil to the finish line!"},
 {t:"race", id:"r1", r:"Round 1 · Race Penny", d:60, fin:30},
 {t:"board"},

 {t:"title", h:"Round 2", n:"Tug of war", d:"Team against team! Every right answer pulls the rope your way. Pull hard!"},
 {t:"tug", id:"t1", r:"Round 2 · Tug of war", d:45},
 {t:"board"},

 {t:"title", h:"Round 3", n:"Fact or fib?", d:"Science facts for your grade. True or false? You get 10 seconds, and fast right answers score the most."},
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

 {t:"title", h:"Recess!", n:"The camera scramble", d:"The host calls out something. First person to hold it up on camera wins 30 points!"},
 {t:"bring", id:"x1", item:"A stuffed animal"},
 {t:"bring", id:"x2", item:"Something red"},
 {t:"bring", id:"x3", item:"Your favorite book"},
 {t:"board"},

 {t:"title", h:"Final lap", n:"Turbo race", d:"One more race, and every step counts double. This is where comebacks happen!", x2:true},
 {t:"race", id:"r2", r:"Final lap · Turbo race", d:60, fin:30, x2:true},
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

/* ---------- racers ---------- */
const CH = {
 reindeer:{n:"Reindeer", s:`<path d="M18 16 L12 4 M14 9 L8 8 M42 16 L48 4 M46 9 L52 8" stroke="#8a5a2b" stroke-width="3.5" stroke-linecap="round" fill="none"/><ellipse cx="30" cy="34" rx="17" ry="19" fill="#a0672f"/><ellipse cx="30" cy="44" rx="10" ry="8" fill="#d9a46b"/><circle cx="23" cy="30" r="3.2" fill="#1b1430"/><circle cx="37" cy="30" r="3.2" fill="#1b1430"/><circle cx="30" cy="41" r="5" fill="#ff3b3b"/><circle cx="28.5" cy="39.5" r="1.5" fill="#fff" opacity=".8"/>`},
 penguin:{n:"Penguin", s:`<ellipse cx="30" cy="32" rx="19" ry="22" fill="#1d2440"/><ellipse cx="30" cy="37" rx="13" ry="16" fill="#fff"/><circle cx="24" cy="28" r="3.2" fill="#1b1430"/><circle cx="36" cy="28" r="3.2" fill="#1b1430"/><path d="M26 34 L34 34 L30 40Z" fill="#ff9d2e"/><circle cx="21" cy="35" r="2.6" fill="#ff9aa2" opacity=".8"/><circle cx="39" cy="35" r="2.6" fill="#ff9aa2" opacity=".8"/>`},
 snowman:{n:"Snowman", s:`<rect x="17" y="10" width="26" height="4" rx="2" fill="#1b1430"/><rect x="21" y="0" width="18" height="12" rx="2" fill="#1b1430"/><rect x="21" y="8" width="18" height="3" fill="#e23b3b"/><circle cx="30" cy="34" r="19" fill="#fff"/><circle cx="23" cy="30" r="3" fill="#1b1430"/><circle cx="37" cy="30" r="3" fill="#1b1430"/><path d="M30 35 L44 38 L30 39Z" fill="#ff8a1e"/><path d="M22 44 Q30 49 38 44" stroke="#1b1430" stroke-width="2.4" fill="none" stroke-linecap="round"/>`},
 elf:{n:"Elf", s:`<path d="M14 24 Q30 -6 50 6 L44 24Z" fill="#20a35a"/><circle cx="50" cy="6" r="4" fill="#ffd23f"/><path d="M12 30 L4 24 L12 38Z M48 30 L56 24 L48 38Z" fill="#f2c9a0"/><circle cx="30" cy="36" r="18" fill="#f2c9a0"/><rect x="12" y="21" width="36" height="7" rx="3.5" fill="#e23b3b"/><circle cx="24" cy="35" r="3" fill="#1b1430"/><circle cx="36" cy="35" r="3" fill="#1b1430"/><path d="M23 43 Q30 49 37 43" stroke="#1b1430" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="41" r="2.6" fill="#ff8a8a" opacity=".8"/><circle cx="40" cy="41" r="2.6" fill="#ff8a8a" opacity=".8"/>`},
 bear:{n:"Polar bear", s:`<circle cx="15" cy="16" r="7" fill="#f4f7ff"/><circle cx="45" cy="16" r="7" fill="#f4f7ff"/><circle cx="15" cy="16" r="3.5" fill="#cfd8ee"/><circle cx="45" cy="16" r="3.5" fill="#cfd8ee"/><circle cx="30" cy="33" r="20" fill="#f4f7ff"/><ellipse cx="30" cy="41" rx="9" ry="7" fill="#dfe6f7"/><circle cx="23" cy="30" r="3" fill="#1b1430"/><circle cx="37" cy="30" r="3" fill="#1b1430"/><ellipse cx="30" cy="38" rx="4" ry="3" fill="#1b1430"/>`},
 ginger:{n:"Gingerbread", s:`<circle cx="30" cy="31" r="21" fill="#c7782e"/><path d="M14 31 Q16 14 30 11 Q44 14 46 31" stroke="#fff" stroke-width="2.5" fill="none" stroke-dasharray="3 4" stroke-linecap="round"/><circle cx="23" cy="28" r="3.2" fill="#fff"/><circle cx="37" cy="28" r="3.2" fill="#fff"/><circle cx="23" cy="28" r="1.6" fill="#1b1430"/><circle cx="37" cy="28" r="1.6" fill="#1b1430"/><path d="M21 38 Q30 46 39 38" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="18" cy="36" r="2.8" fill="#ff6b8a"/><circle cx="42" cy="36" r="2.8" fill="#ff6b8a"/>`}
};
const CHK = Object.keys(CH);
const chSvg = (k, cls="") => `<svg class="ch ${cls}" viewBox="0 0 60 60" aria-hidden="true">${(CH[k]||CH.reindeer).s}</svg>`;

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
 "Why did the pencil win the game show? It always got straight to the point.",
 "What's an elf's favorite subject? The elf-abet.",
 "Why did Santa sign up for music class? To work on his wrapping.",
 "Why was 6 afraid of 7? Because 7 ate 9.",
 "What do you call a snowman with a six-pack? An abdominal snowman.",
 "How do you know the ocean is friendly? It waves.",
 "What did the paper say to the pencil? You've got a good point.",
 "Why did the student bring a ladder to school? She wanted to go to high school.",
 "What's a math teacher's favorite holiday dessert? Pumpkin pi."
];
const SUR = [
 {k:"dbl", h:"Pop quiz!", d:"The next question is worth double points.", tone:"gold2"},
 {k:"jack", h:"Gold star!", d:"One lucky student just earned 50 bonus points.", tone:"good"},
 {k:"stop", h:"Detention!", d:"The leading team got caught passing notes. Minus 40 points.", tone:""},
 {k:"appr", h:"Snow day!", d:"School's out! Everyone gets 25 points.", tone:"good"},
 {k:"under", h:"Extra credit!", d:"Whoever is in last place earns 60 extra credit points.", tone:"gold2"},
 {k:"swap", h:"Transfer student!", d:"One random player just switched teams, points and all. Be nice to the new kid.", tone:"gold2"},
 {k:"audit", h:"Study hall!", d:"Everyone on the trailing team gets 15 points for hitting the books.", tone:"good"}
];

