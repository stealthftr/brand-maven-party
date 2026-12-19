/* Brain Blast: game engine */
{
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const rnd = a => a[Math.floor(Math.random()*a.length)];
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const sing = w => w.length>3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0,-1) : w;
function lev(a,b){ if(a===b) return 0; const m=a.length,n=b.length; if(!m||!n) return m||n; let p=Array.from({length:n+1},(_,j)=>j); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
function score(guess, keys){
  const g = norm(guess); if(!g) return 0;
  const toks = g.split(" ").map(sing);
  const gs = toks.join(" ");
  let best = 0;
  for(const k0 of keys){
    const k = norm(k0).split(" ").map(sing).join(" ");
    if(!k) continue;
    let s = 0;
    if(k.length<=3){ if(toks.includes(k)) s = k.length+.5; }
    else if(gs.includes(k)) s = k.length+.5;
    else if(gs.length>=4 && k.includes(gs)) s = gs.length;
    else if(!k.includes(" ")){ const tol = k.length>=7 ? 2 : 1; if(toks.some(t => t.length>=4 && lev(t,k)<=tol)) s = k.length-1; }
    if(s>best) best=s;
  }
  return best;
}
function bestTile(guess, answers){ let bi=-1, bs=0; answers.forEach((a,i)=>{ const s=score(guess,a.k); if(s>bs){ bs=s; bi=i; } }); return bi; }
const fresh = () => ({v:1, rev:0, step:0, ph:"ready", at:0, dur:0, mult:1, pend:1,
  teams:{A:"Team Blaze", B:"Team Splash"},
  ro:{}, pts:{}, adj:{A:0,B:0}, res:{}, hist:{}, hm:{}, tiles:{}, wrong:[], sur:null, used:[], kick:{}, bw:{}, ok:{}, race:{}, tugWin:null, mix:ALLMIX.slice(),
  raf:{d:[], spin:null},
  prize:{base:0, team:0, budget:0, raf:[{l:"Prize 1",c:0},{l:"Prize 2",c:0},{l:"Grand prize",c:0}]},
  world:"space", turns:12, turn:0, pos:{}, bs:{}, fin:[], bp:"", roll:{}, sp:{}, cr:{}, out:{}, chest:{}, ev:{}, sub:null, over:false, winner:null, partyDone:0});
const OBJ_KEYS = ["ro","pts","adj","res","hist","hm","tiles","kick","prize","teams","bw","raf","ok","race","pos","bs","roll","sp","cr","out","chest","ev"];
const ARR_KEYS = ["wrong","used","fin"];
function fill(o){ const f=fresh(); if(!Array.isArray(o.mix) || !o.mix.length) o.mix=ALLMIX.slice(); for(const k of OBJ_KEYS) if(!o[k] || typeof o[k]!=="object" || Array.isArray(o[k])) o[k]=f[k]; for(const k of ARR_KEYS) if(!Array.isArray(o[k])) o[k]=[]; if(!Array.isArray(o.raf.d)) o.raf.d=[]; for(const k of Object.keys(f.prize)) if(o.prize[k]==null) o.prize[k]=f.prize[k]; if(!Array.isArray(o.prize.raf)) o.prize.raf=f.prize.raf; if(!WORLDS[o.world]) o.world="space"; if(![9,12,15].includes(+o.turns)) o.turns=12; if(o.sub && typeof o.sub!=="object") o.sub=null; return o; }
const tickets = p => 1 + Math.floor(Math.max(0,p)/100);
const rafItems = pr => (Array.isArray(pr.raf)?pr.raf:[]).filter(x=>x && String(x.l||"").trim()).map(x=>({l:String(x.l).slice(0,60), c:Math.max(0,Math.round(+x.c||0))}));

/* ---------- sound ---------- */
let AC=null, muted=false;
function audioInit(){ try{ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(e){ AC=null; } }
function tone(f,t0,d,type="sine",v=.18){ if(!AC||muted) return; const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(v,AC.currentTime+t0); g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+d); o.connect(g).connect(AC.destination); o.start(AC.currentTime+t0); o.stop(AC.currentTime+t0+d+.05); }
function sfx(k){ if(isHost && stageLive()){ toStage({t:"fx", k}); return; } if(isStage) return; sfxPlay(k); }
function sfxPlay(k){ if(!AC||muted) return; ({
  ding:()=>{tone(880,0,.25,"triangle");tone(1320,.12,.4,"triangle")},
  buzz:()=>{tone(110,0,.6,"square",.12);tone(116,0,.6,"square",.12)},
  tick:()=>tone(1200,0,.05,"square",.06),
  turbo:()=>{[660,880,1100,1320].forEach((f,i)=>tone(f,i*.06,.14,"sawtooth",.07))},
  go:()=>{tone(523,0,.12);tone(659,.1,.12);tone(784,.2,.25)},
  lock:()=>{tone(392,0,.15,"triangle");tone(262,.12,.3,"triangle")},
  join:()=>tone(988,0,.12,"triangle",.1),
  click:()=>tone(660,0,.06,"triangle",.1),
  bell:()=>{[1047,1319,1047,1319].forEach((f,i)=>tone(f,i*.14,.25,"triangle",.14))},
  fan:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.11,.22,"triangle",.16))}
 }[k]||(()=>{}))(); }

/* ---------- mascot ---------- */
function mascot(mood){
  const mouth = mood==="sad" ? "M48 78 Q60 70 72 78" : "M47 72 Q60 82 73 72";
  return `<svg class="mascot" viewBox="0 0 120 150" role="img" aria-label="Bolt the robot">
  <line x1="60" y1="22" x2="60" y2="8" stroke="#8f9cc4" stroke-width="5"/><circle cx="60" cy="8" r="7" fill="#ff4d6d"/>
  <rect x="22" y="22" width="76" height="70" rx="20" fill="#d5ddf5" stroke="#7b88b3" stroke-width="3"/>
  <rect x="10" y="44" width="14" height="26" rx="6" fill="#8f9cc4"/><rect x="96" y="44" width="14" height="26" rx="6" fill="#8f9cc4"/>
  <rect x="32" y="34" width="56" height="46" rx="12" fill="#1f2a55"/>
  <circle cx="47" cy="52" r="7" fill="#22d3ee"/><circle cx="73" cy="52" r="7" fill="#22d3ee"/><circle cx="49" cy="50" r="2.4" fill="#fff"/><circle cx="75" cy="50" r="2.4" fill="#fff"/>
  <path d="${mouth}" stroke="#22d3ee" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="34" y="96" width="52" height="40" rx="12" fill="#c3cdea" stroke="#7b88b3" stroke-width="3"/>
  <path d="M63 102 L50 120 L59 120 L55 132 L70 112 L61 112Z" fill="#ffd23f" stroke="#e59b00" stroke-width="1.5"/>
  </svg>`;
}

/* ---------- state ---------- */
let me=null, isHost=false;
let S=null, P=null, joined=false, pickGr=false;
const ANS = {};
let drawer=null, localStart=0, openKey="", lastTick=-1, seenSur=null, seenSpin=null, spinning=null, spinData=null, spinUntil=0, firstState=true, viewKey="";

const standings = () => Object.entries(S.ro).map(([id,r])=>({id, n:r.n, tm:r.tm, gr:gClamp(r.gr), p:S.pts[id]||0})).sort((a,b)=>b.p-a.p || a.n.localeCompare(b.n));
function teamTotals(){ const t={A:S.adj?.A||0, B:S.adj?.B||0}; for(const [id,r] of Object.entries(S.ro)) t[r.tm]=(t[r.tm]||0)+(S.pts[id]||0); return t; }
function prizes(){
  const st=standings(), tt=teamTotals(), pr=S.prize;
  const win = tt.A===tt.B ? "both" : (tt.A>tt.B ? "A" : "B");
  const won={}, wl={}; for(const d of S.raf.d){ won[d.id]=(won[d.id]||0)+(+d.c||0); (wl[d.id]=wl[d.id]||[]).push(d.l); }
  return st.map(x=>({...x, raf:won[x.id]||0, wl:wl[x.id]||[], amt:(+pr.base||0) + ((win==="both"||x.tm===win)?(+pr.team||0):0) + (won[x.id]||0)}));
}
function estTotal(){ const n=Object.keys(S.ro).length, tt=teamTotals(), pr=S.prize; const winners = tt.A===tt.B ? n : Object.values(S.ro).filter(r=>r.tm===(tt.A>tt.B?"A":"B")).length; return n*(+pr.base||0) + (n?winners:0)*(+pr.team||0) + rafItems(pr).reduce((a,v)=>a+v.c,0); }
function drawRaffle(){
  const items=rafItems(S.prize), k=S.raf.d.length; if(k>=items.length) return;
  const taken=new Set(S.raf.d.map(d=>d.id));
  let pool=standings().filter(x=>!taken.has(x.id)); if(!pool.length) pool=standings();
  if(!pool.length){ toast("Nobody has joined yet."); return; }
  const total=pool.reduce((a,x)=>a+tickets(x.p),0); let r=Math.random()*total, pick=pool[0];
  for(const x of pool){ r-=tickets(x.p); if(r<=0){ pick=x; break; } }
  const it=items[k];
  S.raf={d:[...S.raf.d, {id:pick.id, n:pick.n, l:it.l, c:it.c}], spin:{n:Date.now(), id:pick.id, nm:pick.n, l:it.l, k}};
  seenSpin=S.raf.spin.n; spinning=S.raf.spin;
  save();
}
function startSpin(){ if(!spinning) return; spinData=spinning; spinning=null; spinUntil=Date.now()+3400; }
setInterval(()=>{
  if(!spinData) return;
  const el=$("#drum"); const names=Object.values(S.ro).map(r=>r.n);
  if(Date.now()<spinUntil){ if(el && names.length) el.textContent=rnd(names); sfx("tick"); }
  else { const d=spinData; spinData=null; sfx("fan"); render(); if(!isHost && !isStage && d.id===me) showSurprise({k:"_win", l:d.l}); }
}, 110);
const pendingDraw = () => spinData ? spinData.k : -1;
function rafList(){ const hide=pendingDraw(); return S.raf.d.map((d,i)=> i===hide ? "" : `<div class="rk"><span class="nm">${esc(d.n)}</span><b style="text-align:right">${esc(d.l)}</b></div>`).join(""); }
const baseStep = () => SHOW[Math.min(Math.max(S.step,0),SHOW.length-1)];
const stepOf = () => { const b=baseStep(); return (b.t==="game" && S.sub && typeof S.sub==="object") ? S.sub : b; };
const isQ = s => s.t==="mc" || s.t==="list" || s.t==="race" || s.t==="tug";
function remaining(){ if(!S || S.ph!=="open") return null; const start = hostView() ? S.at : localStart; return Math.max(0, S.dur - (Date.now()-start)/1000); }
function didAnswer(s, id){ const q=ANS[id]?.q; return !!q && q.id===s.id && (s.t==="mc" ? q.c!=null : (q.g||[]).length>0); }
function answeredIds(s){ return Object.keys(S.ro).filter(id => !S.ro[id].m && didAnswer(s,id)); }
function gradesShown(){ const g=[...new Set(Object.values(S.ro).map(r=>gClamp(r.gr)))].sort((a,b)=>a-b); return g.length ? g : [1,2,3,4,5,6,7,8]; }
const idsInGrade = g => Object.keys(S.ro).filter(id=>gClamp(S.ro[id].gr)===g);

/* report cards */
function card(pid){ const r={}; for(const s of SHOW){ if(s.t!=="mc") continue; const o=S.ok[s.id]; if(!o || !(pid in o)) continue; const k=s.sub; r[k]=r[k]||[0,0]; r[k][0]+=o[pid]; r[k][1]++; } return r; }
const letter = (a,b) => { if(!b) return "–"; const p=a/b; return p>=1?"A+":p>=.75?"A":p>=.5?"B":p>=.25?"C":p>0?"D":"F"; };
function comment(r){ let a=0,b=0; for(const v of Object.values(r)){ a+=v[0]; b+=v[1]; } if(!b) return "Was absent on picture day."; const p=a/b; return p>=.9?"Top of the class. Please let someone else raise their hand.": p>=.75?"Gold star student. Teacher's pet material.": p>=.5?"Solid work. Talks a little too much in class.": p>=.25?"Shows great promise, mostly at recess.":"Perfect attendance. We'll leave it there."; }
function rcHTML(id){ const r=card(id), ro=S.ro[id]; if(!ro) return ""; return `<div class="rc"><div class="rh"><h3>${esc(ro.n)}</h3><span>${esc(gName(ro.gr))}</span></div><div class="rg">${Object.keys(SUBJ).map(k=>`<div><b>${letter(...(r[k]||[0,0]))}</b>${SUBJ[k]}</div>`).join("")}</div><p class="cm">Teacher's note: “${esc(comment(r))}”</p></div>`; }

/* ---------- network ---------- */
const SB_URL="https://zekyxurmzxfwwpqrbjbe.supabase.co", SB_KEY="sb_publishable_9nl5L9ZunKyKR0nA-5-lJQ_fhjR0PR3";
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
let sb=null, chn=null, connected=false, dirtyT=null;
function connect(c, onReady){
  if(!window.supabase){ bootMsg("Couldn't load the live connection. Check your internet and refresh."); return; }
  if(!sb) sb=window.supabase.createClient(SB_URL,SB_KEY,{realtime:{params:{eventsPerSecond:20}}});
  if(chn){ try{ sb.removeChannel(chn); }catch(e){} }
  const ch = chn = sb.channel("rcr-"+c,{config:{broadcast:{self:false}}});
  ch.on("broadcast",{event:"s"},m=>{ if(!isHost && ch===chn) applyState(m.payload); });
  ch.on("broadcast",{event:"a"},m=>{ if(isHost && ch===chn){ const d=m.payload||{}; ingest(d.pid, d); } });
  ch.subscribe(st=>{ if(ch!==chn) return; connected = st==="SUBSCRIBED"; netBadge(); if(connected && onReady) onReady(); if(st==="CHANNEL_ERROR"||st==="TIMED_OUT") setTimeout(()=>{ if(ch===chn) connect(c,onReady); },2500); });
}
function send(event,payload){ if(chn) chn.send({type:"broadcast",event,payload}).catch(()=>{}); }
function netBadge(){ const b=$("#net"); if(b) b.hidden = connected || (!isHost && !joined); }
function pub(){ return {...pub0(), hf:Object.keys(FACES)}; }
function pub0(){
  const t=stepOf().t, o={...S, left: S.ph==="open" ? Math.max(0, S.dur*1000-(Date.now()-S.at)) : 0};
  delete o.hist; delete o.hm; delete o.kick;
  if(t!=="reports" && t!=="raffle") delete o.ok;
  return o;
}


/* ---------- races and tug of war (host) ---------- */
const isDrill = s => s.t==="race" || s.t==="tug";
let liveDirty=false;
setInterval(()=>{ if(isHost && S && liveDirty){ liveDirty=false; store.set("rcr-host",S); toStage({t:"S", S}); if(connected) send("s",pub()); patchDrill(); } }, 250);
const finOf = s => s.fin || 40;
function pennySteps(s){ if(!S) return 0; if(S.ph==="reveal") return S.pen ?? Math.floor(S.dur/3); if(S.ph!=="open") return 0; return Math.max(0, Math.floor((Date.now()-(hostView()?S.at:localStart))/3000)); }
const lanePct = (n, fin) => Math.min(100, n/fin*100);
const laneLeft = p => `calc(${p.toFixed(2)}% - ${(p/100).toFixed(3)} * var(--rw, 56px))`;
function racers(){ return Object.entries(S.ro).filter(([,r])=>!r.m).sort((a,b)=>a[1].n.localeCompare(b[1].n)); }
function raceOrder(id){ const R=S.race[id]||{}; return Object.keys(R).filter(p=>S.ro[p]).sort((a,b)=>R[b].s-R[a].s || R[b].c-R[a].c); }
function tugState(id){
  const R=S.race[id]||{}, t={A:0,B:0}, n={A:0,B:0};
  for(const [pid,r] of Object.entries(S.ro)){ if(r.m) continue; n[r.tm]++; t[r.tm]+=(R[pid]?.s||0); }
  const A=t.A/Math.max(1,n.A), B=t.B/Math.max(1,n.B);
  return {A:Math.round(A*10)/10, B:Math.round(B*10)/10, off:Math.max(-40, Math.min(40, (A-B)*2.5))};
}
const FLAME = `<svg class="flame" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1 C14 8 21 11 21 19 A9 9 0 0 1 3 19 C3 13 7 11 8 6 C10 9 11 10 12 1Z" fill="#ff7a1a"/><path d="M12 12 C13 16 16 17 16 21 A4 4 0 0 1 8 21 C8 18 10 17 12 12Z" fill="#ffd23f"/></svg>`;
const TROPHY = `<svg class="trophy" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6 H46 V22 A14 14 0 0 1 18 22Z" fill="#ffc53d" stroke="#b07a00" stroke-width="2"/><path d="M18 10 H8 Q8 26 20 26 M46 10 H56 Q56 26 44 26" stroke="#ffc53d" stroke-width="4" fill="none"/><rect x="28" y="36" width="8" height="10" fill="#e5a21c"/><rect x="18" y="46" width="28" height="8" rx="2" fill="#b07a00"/><path d="M27 14 L30 20 L24 17 H31 L25 20Z" fill="#fff6c8"/></svg>`;
function cdText(){ if(!S || S.ph!=="open") return ""; const st=hostView()?S.at:localStart, d=st-Date.now(); if(d>0) return String(Math.ceil(d/1000)); if(d>-900) return "GO!"; return ""; }
const laneRw = n => Math.round(Math.max(64, Math.min(110, 470/(n+1))));
const laneW = () => Math.round(laneRw(racers().length)/1.95);
function hRace(s){
  const fin=finOf(s), R=S.race[s.id]||{}, rev=S.ph==="reveal", list=racers();
  const lane = (id, r) => { const v=R[id]||{s:0,k:0}; const p=lanePct(v.s,fin);
    return `<div class="lane" data-pid="${esc(id)}"><span class="ln">${esc(r.n)}<small>${GR[gClamp(r.gr)-1]}</small></span><div class="tk"><div class="rcr ${v.k>=3?"fast":""}" style="left:${laneLeft(p)}">${who(id, laneW())}<i class="fl" ${v.k>=3?"":"hidden"}>${FLAME}</i></div></div><b class="lsc">${v.s}</b></div>`; };
  const pp=lanePct(pennySteps(s),fin);
  const top = rev ? (()=>{ const o=raceOrder(s.id).slice(0,3), pen=S.pen ?? Math.floor(S.dur/3), beat=raceOrder(s.id).filter(id=>R[id].s>pen).length;
      const pod=i=>o[i]?`<div class="pod p${i+1}">${who(o[i],62)}<div class="pl">${i+1}</div>${esc(S.ro[o[i]].n)}<div>${R[o[i]].s} steps</div></div>`:`<div class="pod p${i+1}"><div class="pl">${i+1}</div>—</div>`;
      return `<div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><p class="why" style="text-align:center">${beat} racer${beat===1?"":"s"} beat Bolt the robot! Top 3 get bonus points, and beating Bolt is worth 50 more.</p>`; })() : "";
  return `<section class="stage q">${qHead(s)}
   ${rev ? top : `${timerHTML()}<div class="cd" id="cd"></div>`}
   <div class="track" id="track" style="--rw:${laneRw(list.length)}px">
    <div class="lane pen"><span class="ln">Bolt<small>robot</small></span><div class="tk"><div class="rcr" id="penny" style="left:${laneLeft(pp)}">${mascot()}</div></div><b class="lsc" id="pensc">${pennySteps(s)}</b></div>
    ${list.map(([id,r])=>lane(id,r)).join("") || '<p class="mute">Nobody has joined yet.</p>'}
   </div>
   ${rev?"":'<p class="cnt">3 right in a row turns on turbo: every answer moves you 2 spaces until you miss.</p>'}
  </section>`;
}
function hTug(s){
  const rev=S.ph==="reveal", tg=tugState(s.id);
  const crew = t => racers().filter(([,r])=>r.tm===t).map(([id])=>who(id,60)).join("");
  const win = rev ? (S.tugWin==="both" ? "It's a tie! Both teams get bonus points." : `${S.teams[S.tugWin]||""} wins the tug of war!`) : "";
  return `<section class="stage q">${qHead(s)}
   ${rev ? `<p class="win disp">${esc(win)}</p>` : `${timerHTML()}<div class="cd" id="cd"></div>`}
   <div class="tugfield"><div class="ctr"></div>
    <div class="rg" id="rg" style="transform:translateX(${(-tg.off).toFixed(1)}%)"><div class="crew A">${crew("A")}</div><div class="rope"><i class="flag"></i></div><div class="crew B">${crew("B")}</div></div>
   </div>
   <div class="tugsc"><div class="A"><b>${esc(S.teams.A)}</b><span id="tgA">${tg.A}</span></div><div class="B"><b>${esc(S.teams.B)}</b><span id="tgB">${tg.B}</span></div></div>
   ${rev?"":'<p class="cnt">Every right answer pulls the rope. Turbo streaks pull twice as hard.</p>'}
  </section>`;
}
const HK={};
function lanePop(el,t){ const r=el.querySelector(".rcr"); if(!r) return; const e=document.createElement("b"); e.className="lpop"; e.textContent=t; r.appendChild(e); setTimeout(()=>e.remove(),1250); }
function patchDrill(){
  if(!S || !hostView()) return; const s=stepOf(); if(!isDrill(s)) return;
  const cd=$("#cd"); if(cd){ const t=cdText(); cd.textContent=t; cd.hidden=!t; }
  if(s.t==="race"){
    const tr=$("#track"); if(!tr) return; const fin=finOf(s), R=S.race[s.id]||{};
    if(tr.querySelectorAll(".lane[data-pid]").length!==racers().length){ render(); return; }
    tr.querySelectorAll(".lane[data-pid]").forEach(el=>{ const v=R[el.dataset.pid]||{s:0,k:0}, pid=el.dataset.pid, pk0=HK[pid]||0;
      if(v.k>=3 && pk0<3) lanePop(el,"Turbo!"); else if(v.k>=10 && pk0<10) lanePop(el,"Unstoppable!"); else if(v.k>=5 && pk0<5) lanePop(el,"On fire!"); HK[pid]=v.k; el.querySelector(".rcr").style.left=laneLeft(lanePct(v.s,fin)); el.querySelector(".lsc").textContent=v.s; el.querySelector(".fl").hidden=!(v.k>=3); el.querySelector(".rcr").classList.toggle("fast", v.k>=3); });
    const pn=$("#penny"); if(pn){ const n=pennySteps(s); pn.style.left=laneLeft(lanePct(n,fin)); $("#pensc").textContent=n; }
  } else {
    const tg=tugState(s.id), rg=$("#rg"); if(!rg) return;
    rg.style.transform=`translateX(${(-tg.off).toFixed(1)}%)`; $("#tgA").textContent=tg.A; $("#tgB").textContent=tg.B;
  }
}


/* ---------- board game (host) ---------- */
const W = () => WORLDS[S.world] || WORLDS.space;
const livePlayers = () => Object.keys(S.ro).filter(id=>!S.ro[id].m);
const allPlayers = () => Object.keys(S.ro);
const lastIx = BN-1;
function gameSub(){ return S.sub && typeof S.sub==="object" ? S.sub : null; }
function startGame(){ S.gid=Date.now(); S.partyDone=0; S.turn=0; S.pos={}; S.bs={}; S.fin=[]; S.over=false; S.winner=null; S.sub=null; for(const id of allPlayers()) S.pos[id]=0; startTurn(); }
function startTurn(){
  S.turn=(S.turn||0)+1; S.bp="roll"; S.roll={}; S.sp={}; S.cr={}; S.out={}; S.chest={}; S.ev={};
  S.ph="open"; S.at=Date.now(); S.dur=15; sfx("bell"); save();
}
function endRoll(){
  if(S.bp!=="roll") return;
  for(const id of allPlayers()){ if(S.pos[id]==null) S.pos[id]=0; if(!S.roll[id]) S.roll[id]=1+Math.floor(Math.random()*6); }
  for(const id of allPlayers()){
    S.pos[id]=Math.min(lastIx, S.pos[id]+S.roll[id]);
    const t = S.pos[id]>=lastIx ? "finish" : BOARD[S.pos[id]].t; S.sp[id]=t;
    if(t==="chest"){ const r=pk(CHESTS); S.chest[id]=r; S.cr[id]={ok:true}; }
    if(t==="finish") S.cr[id]={ok:true, fin:true};
    if(t==="story") S.ev[id]=Math.floor(Math.random()*EVFX.length);
    if(S.ro[id].m && !S.cr[id]) S.cr[id]={ok:Math.random()<.6, sc:Math.floor(Math.random()*6)};
  }
  S.bp="move"; S.ph="ready"; sfx("go"); save();
  clearTimeout(endRoll.t); endRoll.t=setTimeout(()=>{ if(S.bp==="move") startPlay(); }, 3400);
}
function startPlay(){ if(S.bp!=="move") return; S.bp="play"; S.ph="open"; S.at=Date.now(); S.dur=25; save(); maybeEndPlay(); }
function maybeEndPlay(){ if(S.bp==="play" && allPlayers().filter(id=>S.sp[id]).every(id=>S.cr[id])){ clearTimeout(maybeEndPlay.t); maybeEndPlay.t=setTimeout(endPlay, 900); } }
const bstat = id => S.bs[id] || (S.bs[id]={right:0, wrong:0, esc:0, jump:0, chest:0, bot:0});
function endPlay(){
  if(S.bp!=="play") return;
  const fxSum = (a,b) => ({d:(a.d||0)+(b.d||0), c:(a.c||0)+(b.c||0)});
  const newly=[];
  for(const id of allPlayers()){
    const t=S.sp[id], r=S.cr[id]||{ok:false, sc:0}, ok=!!r.ok, st=bstat(id); let o={d:0,c:0}, msg="";
    if(t==="quiz"){ o = ok ? {d:2,c:100} : {c:0}; msg = ok ? "Right! +2 spaces" : "Missed it"; }
    else if(t==="zap"){ const n=Math.max(0,Math.min(40,+r.sc||0)); o={c:n*40, d:n>=6?2:n>=3?1:0}; msg=`${n} right! +${n*40} coins${o.d?`, +${o.d} space${o.d>1?"s":""}`:""}`; st.right+=n; }
    else if(t==="trap"){ o = ok ? {c:50} : {d:-3}; msg = ok ? "Escaped the trap!" : "Trapped! Back 3"; if(ok) st.esc++; }
    else if(t==="jump"){ o = ok ? {d:5,c:50} : {}; msg = ok ? "Shortcut! +5 spaces" : "Shortcut missed"; if(ok) st.jump++; }
    else if(t==="bot"){ o = ok ? {d:3,c:100} : {c:25}; msg = ok ? "Beat Bolt! +3 spaces" : "Bolt won this time"; if(ok) st.bot++; }
    else if(t==="chest"){ const ch=S.chest[id]||CHESTS[0]; o={d:ch.d||0, c:ch.c||0}; msg="Treasure: "+ch.t; st.chest++; }
    else if(t==="story"){ const e=EVFX[S.ev[id]||0]; o = fxSum({}, ok ? e.ok : e.no); msg = (ok?"Right! ":"Oops! ")+([o.d>0?`+${o.d} spaces`:o.d<0?`Back ${-o.d}`:"", o.c?`+${o.c} coins`:""].filter(Boolean).join(", ") || "Nothing happened this time"); }
    else if(t==="finish"){ msg="Made it to the finish!"; }
    if(t!=="zap" && t!=="chest" && t!=="finish" && t){ if(ok) st.right++; else st.wrong++; }
    S.pos[id]=Math.max(0, Math.min(lastIx, (S.pos[id]||0)+(o.d||0)));
    if(o.c) S.pts[id]=(S.pts[id]||0)+o.c;
    if(S.pos[id]>=lastIx && !S.fin.includes(id)) newly.push(id);
    S.out[id]={d:o.d||0, c:o.c||0, msg};
  }
  newly.sort((a,b)=>(S.pts[b]||0)-(S.pts[a]||0)).forEach(id=>S.fin.push(id));
  if(S.fin.length || S.turn>=S.turns){ S.over=true; S.winner = S.fin[0] || boardRank()[0] || null; }
  S.bp="result"; S.ph="ready"; sfx("lock"); save();
}
function boardRank(){ return allPlayers().sort((a,b)=> (S.fin.indexOf(a)<0?99:S.fin.indexOf(a)) - (S.fin.indexOf(b)<0?99:S.fin.indexOf(b)) || (S.pos[b]||0)-(S.pos[a]||0) || (S.pts[b]||0)-(S.pts[a]||0)); }
function finishGame(){
  const r=boardRank(); [500,300,200].forEach((c,i)=>{ if(r[i]) S.pts[r[i]]=(S.pts[r[i]]||0)+c; });
  S.sub=null; goStep(S.step+1);
}
function nextTurn(){
  if(S.over){ finishGame(); return; }
  if(S.turn%3===0 && S.partyDone!==S.turn){ startParty(); return; }
  startTurn();
}
function startParty(){ S.sub={t:"race", id:"pr"+S.turn, r:`Party round · Race the Bot`, d:40, fin:30}; S.bp="party"; S.ph="ready"; S.res={}; sfx("fan"); save(); }
function endParty(){
  const s=gameSub(); if(!s) return;
  const order=raceOrder(s.id), R=S.race[s.id]||{};
  S.out={}; order.forEach((id,i)=>{ const d=[4,3,2][i] || (R[id].c>0?1:0); S.pos[id]=Math.min(lastIx,(S.pos[id]||0)+d); if(S.pos[id]>=lastIx && !S.fin.includes(id)) S.fin.push(id); S.out[id]={d, c:0, msg:`Party bonus +${d}`}; });
  S.sub=null; S.ph="ready"; S.sp={}; S.partyDone=S.turn; S.bp="result";
  if(S.fin.length || S.turn>=S.turns){ S.over=true; S.winner=S.fin[0] || boardRank()[0] || null; }
  sfx("fan"); save();
}
function ingestBoard(pid, x){
  if(baseStep().t!=="game" || !S.ro[pid]) return;
  if(x.br && typeof x.br==="object" && S.bp==="roll" && +x.br.turn===S.turn && +x.br.gid===(S.gid||0) && !S.roll[pid]){ const n=Math.round(+x.br.n); if(n>=1 && n<=6){ S.roll[pid]=n; save(); if(allPlayers().every(id=>S.roll[id] || S.ro[id].m)){ clearTimeout(ingestBoard.t); ingestBoard.t=setTimeout(endRoll, 1300); } } }
  if(x.bc && typeof x.bc==="object" && S.bp==="play" && +x.bc.turn===S.turn && +x.bc.gid===(S.gid||0) && !S.cr[pid]){ S.cr[pid]={ok:!!x.bc.ok, sc:Math.max(0,Math.min(40,Math.round(+x.bc.sc||0)))}; save(); maybeEndPlay(); }
}

/* ---------- board drawing (host + show screen) ---------- */
const DP={};
function boardSVG(){
  const w=W(), pts=BOARD.map(b=>`${b.x},${b.y}`).join(" ");
  const deco = {
    space:`${Array.from({length:40},(_,i)=>`<circle cx="${(i*137)%1000}" cy="${(i*89)%620}" r="${i%3?1.5:2.5}" fill="#fff" opacity=".6"/>`).join("")}<circle cx="930" cy="70" r="42" fill="#ff9f1c"/><ellipse cx="930" cy="70" rx="68" ry="14" fill="none" stroke="#ffd23f" stroke-width="5"/><circle cx="60" cy="560" r="30" fill="#22d3ee" opacity=".7"/>`,
    jungle:`${Array.from({length:14},(_,i)=>`<ellipse cx="${(i*151)%1000}" cy="${(i*97)%620}" rx="40" ry="16" fill="#1f8a4c" opacity=".55" transform="rotate(${i*37} ${(i*151)%1000} ${(i*97)%620})"/>`).join("")}`,
    candy:`${Array.from({length:12},(_,i)=>`<g transform="translate(${(i*163)%1000} ${(i*113)%620})"><line x1="0" y1="0" x2="0" y2="40" stroke="#fff" stroke-width="4"/><circle cx="0" cy="0" r="16" fill="${["#ff5fa2","#ffd23f","#22d3ee","#7cf05a"][i%4]}" opacity=".7"/></g>`).join("")}`,
    ocean:`${Array.from({length:24},(_,i)=>`<circle cx="${(i*131)%1000}" cy="${(i*71)%620}" r="${4+i%6}" fill="none" stroke="#bff3ff" stroke-width="2" opacity=".5"/>`).join("")}${Array.from({length:8},(_,i)=>`<path d="M${40+i*130} 620 Q${20+i*130} 580 ${45+i*130} 550 Q${70+i*130} 520 ${50+i*130} 490" stroke="#1fae7a" stroke-width="6" fill="none" opacity=".6"/>`).join("")}`
  }[S.world] || "";
  return `<svg class="bsvg" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" aria-label="${esc(w.n)} game board">
   <defs><linearGradient id="bgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${w.bg[0]}"/><stop offset="1" stop-color="${w.bg[1]}"/></linearGradient></defs>
   <rect width="1000" height="620" rx="28" fill="url(#bgg)"/>${deco}
   <polyline points="${pts}" fill="none" stroke="${w.path}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>
   <polyline points="${pts}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity=".6"/>
   ${BOARD.map((b,i)=>{ const st=STYPES[b.t], big=(b.t==="finish"||b.t==="start"); const r=big?40:31;
     return `<g><circle cx="${b.x}" cy="${b.y}" r="${r}" fill="${st.c}" stroke="#fff" stroke-width="4"/><svg x="${b.x-(big?19:15)}" y="${b.y-(big?19:15)}" width="${big?38:30}" height="${big?38:30}" viewBox="0 0 24 24">${SICON[b.t]||""}</svg>${big?"":`<text x="${b.x}" y="${b.y+r+15}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13" fill="#fff" opacity=".75">${i}</text>`}</g>`; }).join("")}
   <text x="${BOARD[lastIx].x}" y="${BOARD[lastIx].y-52}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" fill="#ffd23f">${esc(w.goal.replace(/^the /,"").replace(/^./,c=>c.toUpperCase()))}</text>
  </svg>`;
}
function tokenPos(id){
  const p=Math.max(0,Math.min(lastIx, DP[id] ?? (S.pos?.[id]||0))), same=allPlayers().filter(x=>Math.round(DP[x] ?? (S.pos?.[x]||0))===Math.round(p)).sort(), k=same.indexOf(id);
  const b=BOARD[Math.round(p)], n=same.length, ang = n>1 ? (k/n)*Math.PI*2 : 0, rad = n>1 ? 26 : 0;
  return {x:(b.x + Math.cos(ang)*rad)/10, y:(b.y + Math.sin(ang)*rad*.7)/6.2};
}
function tokensHTML(){ return allPlayers().map(id=>{ const t=tokenPos(id), o=S.bp==="result" ? S.out?.[id] : null;
  return `<div class="tok" data-tok="${esc(id)}" style="left:${t.x}%;top:${t.y}%">${head(id,40)}<b class="tn">${esc(S.ro[id].n)}</b>${o && (o.d||o.c) ? `<i class="tb ${o.d<0?"neg":""}">${o.d>0?"+"+o.d:o.d<0?o.d:"+"+o.c+"¢"}</i>`:""}</div>`; }).join(""); }
setInterval(()=>{
  if(!S || !hostView() || !S.pos) return;
  let moved=false;
  for(const id of allPlayers()){ const want=S.pos[id]||0; if(DP[id]==null){ DP[id]=want; continue; } if(DP[id]!==want){ DP[id] += DP[id]<want ? 1 : -1; moved=true; } }
  if(moved){ document.querySelectorAll("[data-tok]").forEach(el=>{ const t=tokenPos(el.dataset.tok); el.style.left=t.x+"%"; el.style.top=t.y+"%"; el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); }); if(isStage ? stageArmed : !stageLive()) sfxPlay("tick"); }
}, 280);
function phaseText(){
  if(S.bp==="roll") return "Everyone: tap your die!";
  if(S.bp==="move") return "Moving…";
  if(S.bp==="play") return "Challenges! Answer on your phone.";
  if(S.bp==="result") return S.over ? `${esc(S.ro[S.winner]?.n||"Someone")} wins the game!` : "Turn results";
  return "";
}
function statusCell(id){
  const t=S.sp?.[id];
  if(!t && S.bp==="result") return `<span class="st">${esc(S.out?.[id]?.msg||"")}</span>`;
  if(S.bp==="roll") return S.roll?.[id] ? `<span class="st ok">Rolled ${S.roll[id]}</span>` : `<span class="st">Rolling…</span>`;
  if(!t) return "";
  const badge=`<span class="sb" style="background:${STYPES[t].c}">${esc(sName(S.world,t))}</span>`;
  if(S.bp==="play") return badge + (S.cr?.[id] ? `<span class="st ok">Done</span>` : `<span class="st">Playing…</span>`);
  if(S.bp==="result") return badge + `<span class="st">${esc(S.out?.[id]?.msg||"")}</span>`;
  return badge;
}
function hGame(){
  const w=W(), list=allPlayers().sort((a,b)=>(S.pos[b]||0)-(S.pos[a]||0) || S.ro[a].n.localeCompare(S.ro[b].n));
  if(!S.turn) return `<section class="stage title"><p class="kick">${esc(w.n)}</p><h1>The adventure begins!</h1><p class="why" style="max-width:62ch">${esc(w.intro)}</p><p class="mute" style="font-weight:800">Everyone rolls at once. The space you land on picks your challenge. First to reach ${esc(w.goal)} wins!</p>${mascot()}</section>`;
  return `<section class="stage game">
   <div class="gbar"><span class="kick">${esc(w.n)} · Turn ${S.turn} of ${S.turns}</span><span class="phase">${phaseText()}</span></div>
   ${S.ph==="open" ? timerHTML() : ""}
   <div class="gwrap"><div class="board" id="board">${boardSVG()}${tokensHTML()}</div>
    <aside class="plist">${list.map(id=>`<div class="pr">${head(id,30)}<span class="pn">${esc(S.ro[id].n)}<small>Space ${S.pos[id]||0} · ${S.pts[id]||0} coins</small></span><span class="ps">${statusCell(id)}</span></div>`).join("") || '<p class="mute">No players yet.</p>'}</aside></div>
   <div class="legend">${["quiz","zap","trap","jump","chest","bot","story"].map(t=>`<span><i style="background:${STYPES[t].c}"></i>${esc(sName(S.world,t))}</span>`).join("")}</div>
  </section>`;
}

/* ---------- board game (player) ---------- */
let C=null, rollAnim=null;
function myRollSent(){ return !!(P?.br && P.br.turn===S.turn && P.br.gid===(S.gid||0)); }
function doRoll(){
  if(S.bp!=="roll" || myRollSent() || rollAnim) return;
  audioInit(); const n=1+Math.floor(Math.random()*6); let k=0;
  rollAnim=setInterval(()=>{ const d=$("#die"); if(d) d.innerHTML=dieFace(1+Math.floor(Math.random()*6)); sfx("tick"); if(++k>9){ clearInterval(rollAnim); rollAnim=null; P={...P, br:{turn:S.turn, gid:S.gid||0, n}}; sendAns(); sfx("ding"); vib(40); viewKey=""; render(); } }, 80);
}
const dieFace = n => { const P2={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]]}[n];
  return `<svg viewBox="0 0 100 100" aria-label="Die showing ${n}"><rect x="6" y="6" width="88" height="88" rx="20" fill="#fff" stroke="#2a1070" stroke-width="4"/>${P2.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#2a1070"/>`).join("")}</svg>`; };
function myType(){ return S.sp?.[me]; }
function ensureC(){
  const t=myType(); if(!t) return null;
  if(C && C.turn===S.turn && C.gid===(S.gid||0) && C.t===t) return C;
  const sv=store.get("rcr-c",null);
  if(sv && sv.turn===S.turn && sv.code===P.c && sv.t===t && (S.gid||0)===(sv.gid||0)) C=sv;
  else { const g = t==="jump" ? Math.min(8, myGr()+1) : myGr(); C={turn:S.turn, gid:S.gid||0, code:P.c, t, g, q:quest(g, S.mix, null, []), n:0, ok:null, done:false, t0:0, typed:"", show:"", rec:[]}; }
  return C;
}
function cSend(){ store.set("rcr-c", C); P={...P, bc:{turn:C.turn, gid:S.gid||0, ok:!!C.ok, sc:C.n}}; sendAns(); }
function cFinish(ok){ C.ok=ok; C.done=true; cSend(); viewKey=""; render(); }
function cAnswer(ok){
  if(!C || C.done || S.bp!=="play") return;
  const t=C.t, now=Date.now();
  if(ok){ flashProb("ok"); vib(15); coins(1); comboTone(C.n+1); } else { flashProb("no"); sfx("buzz"); vib([60,40,60]); }
  if(t==="zap" || t==="bot"){
    if(ok){ C.n++; const pz=PRAISE.find(x=>x[0]===C.n); if(pz){ praise(pz[1]); sfx("fan"); } }
    if(t==="bot" && C.n>=3){ praise("You beat Bolt!"); sfx("fan"); return cFinish(true); }
    if(!ok){ C.show = C.q.c ? `Answer: ${C.q.c[C.q.a]}` : `Answer: ${fmt(C.q.a)}`; C.hold=now+800; setTimeout(()=>{ if(C){ C.show=""; drawC(); } }, 800); }
    C.rec=[...C.rec, C.q.q].slice(-20); C.q=quest(C.g, S.mix, C.q, C.rec); C.typed=""; store.set("rcr-c", C); drawC(); return;
  }
  C.show = ok ? "" : (C.q.c ? `Answer: ${C.q.c[C.q.a]}` : `Answer: ${fmt(C.q.a)}`);
  if(ok){ praise(t==="trap" ? "Escaped!" : t==="jump" ? "Shortcut!" : "Right!"); sfx("fan"); }
  cFinish(ok);
}
function cPress(k){
  if(!C || C.done || S.bp!=="play" || C.q.c || Date.now()<(C.hold||0)) return;
  if(k==="del") C.typed=C.typed.slice(0,-1); else if(k==="-"){ if(!C.typed) C.typed="-"; } else if(digits(C.typed).length<4) C.typed+=k;
  const want=String(C.q.a);
  if(C.typed && C.typed!=="-" && digits(C.typed).length>=digits(want).length) cAnswer(C.typed===want); else drawC();
}
function cChoose(i){ if(!C || C.done || S.bp!=="play" || !C.q.c || Date.now()<(C.hold||0)) return; cAnswer(i===C.q.a); }
function openChest(){
  if(S.bp!=="play" || myType()!=="chest" || (C && C.turn===S.turn && C.opened)) return;
  C={turn:S.turn, gid:S.gid||0, code:P.c, t:"chest", opened:true, done:true, ok:true, n:0}; store.set("rcr-c", C);
  P={...P, bc:{turn:S.turn, gid:S.gid||0, ok:true, sc:0}}; sendAns(); sfx("fan"); vib([30,30,60]); viewKey=""; render(); coins(6);
}
setInterval(()=>{ if(!isHost && !isStage && joined && S && stepOf().t==="game" && S.bp==="play" && C && C.turn===S.turn && !C.done) drawC(); }, 200);
function cLimit(){ return C.t==="zap" ? 20 : C.t==="bot" ? 12 : 25; }
function drawC(){
  const pr=$("#prob"); if(!pr || !C) return;
  const left = Math.max(0, cLimit() - (Date.now()-localStart)/1000);
  const tb=$("#ctime"); if(tb){ tb.style.width=Math.max(0,left/cLimit()*100)+"%"; }
  const bb=$("#cbolt"); if(bb){ bb.style.left=`calc(${Math.min(100,(1-left/cLimit())*100)}% - ${Math.min(100,(1-left/cLimit())*100)/100} * 36px)`; }
  const sc=$("#cscore"); if(sc) sc.textContent = C.t==="bot" ? `${C.n} of 3` : `${C.n} right`;
  if(!C.done && (C.t==="zap" || C.t==="bot") && left<=0){ cFinish(C.t==="zap" ? C.n>0 : false); return; }
  const q=C.q, t=C.typed ? C.typed.replace("-","−") : "", pk2=[C.show,q.q,t].join("|");
  if(pr.dataset.k!==pk2){ pr.dataset.k=pk2; pr.innerHTML = C.show ? `<span class="pq md">${esc(C.show)}</span>` : q.c ? `<span class="pq sm">${esc(q.q)}</span>` : q.t ? `<span class="pq sm">${esc(q.q)}</span><span class="pq"><span class="ans">${esc(t)||"&nbsp;"}</span></span>` : q.x ? `<span class="pq">${esc(q.q).replace(/x/g,'<i class="v">x</i>')}</span><span class="pq"><i class="v">x</i> = <span class="ans">${esc(t)||"&nbsp;"}</span></span>` : `<span class="pq">${esc(q.q)} = <span class="ans">${esc(t)||"&nbsp;"}</span></span>`; }
  const kw=$("#kpw"), cw=$("#chw"), mc=!!q.c && !C.show;
  if(kw && cw){ kw.hidden=mc; cw.hidden=!mc; const key=mc ? q.q+"|"+q.c.join("|") : ""; if(cw.dataset.k!==key){ cw.dataset.k=key; cw.innerHTML = mc ? q.c.map((c,i)=>`<button type="button" class="cb c${i}" data-pick="${i}"><b>${["▲","◆","●","■"][i]}</b><span>${esc(c)}</span></button>`).join("") : ""; } }
}
function pGame(){
  const w=W(), t=myType(), keys=["1","2","3","4","5","6","7","8","9","-","0","del"];
  const pos=S.pos?.[me]||0, top=`<div class="dhud"><span class="kick">${esc(w.n)} · Turn ${S.turn||0}</span><span class="streak">Space ${pos} of ${lastIx}</span></div>`;
  if(!S.turn) return `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(w.n)}</p><h1>Get ready!</h1>${who(me,80)}<p style="font-weight:800">${esc(w.intro)}</p></div>`;
  if(gameSub()) return "";
  if(S.bp==="roll"){
    const r=myRollSent() ? P.br.n : 0;
    return `<div class="pcard drill" style="text-align:center;justify-items:center">${top}<h1>${r?`You rolled ${r}!`:"Your turn to roll!"}</h1><button type="button" class="die" id="die" ${r?"disabled":""} aria-label="Roll the die">${dieFace(r||6)}</button><p style="font-weight:800">${r?"Watch your character hop on the big screen.":"Tap the die!"}</p></div>`;
  }
  if(S.bp==="move"){ const st=t?STYPES[t]:null;
    return `<div class="pcard" style="text-align:center;justify-items:center">${top}<h1>Moving…</h1>${who(me,80,"fast")}${st?`<p class="land" style="background:${st.c}">You landed on: ${esc(sName(S.world,t))}</p><p style="font-weight:800">${esc(st.d)}</p>`:""}</div>`; }
  if(S.bp==="play"){
    if(!t) return `<div class="pcard">${top}<p>Waiting…</p></div>`;
    if(t==="chest"){ const ch=S.chest?.[me]||CHESTS[0]; return `<div class="pcard" style="text-align:center;justify-items:center">${top}<p class="land" style="background:${STYPES.chest.c}">${esc(sName(S.world,"chest"))}</p><button type="button" class="chestbtn" id="openchest" ${(C&&C.turn===S.turn&&C.opened)?"disabled":""}>${(C&&C.turn===S.turn&&C.opened)?`<span class="pq md">${esc(ch.t)}</span>`:`<svg viewBox="0 0 24 24" width="140" height="140">${SICON.chest}</svg><span>Tap to open!</span>`}</button></div>`; }
    if(t==="finish") return `<div class="pcard" style="text-align:center;justify-items:center">${top}<h1>You made it!</h1>${who(me,90)}<p style="font-weight:800">You reached ${esc(w.goal)}!</p></div>`;
    ensureC();
    if(C.done) return `<div class="pcard" style="text-align:center;justify-items:center">${top}<h1>${C.ok?"Nice!":"So close!"}</h1>${C.show?`<p class="res no" style="font-size:24px">${esc(C.show)}</p>`:""}<p style="font-weight:800">${C.t==="zap"?`You got ${C.n} right.`:"Watch the big screen for what happens next."}</p>${who(me,70)}</div>`;
    const st=STYPES[t], intro = t==="story" ? `<p class="storytxt">${esc(w.ev[S.ev?.[me]||0])}</p>` : `<p style="font-weight:800;text-align:center">${esc(st.d)}</p>`;
    const meter = (t==="zap"||t==="bot") ? `<div class="cmeter"><div class="ctrack"><i id="ctime"></i></div>${t==="bot"?`<div class="mtk" style="--rw:36px"><div class="rcr" id="cbolt" style="left:0">${mascot()}</div></div>`:""}<b id="cscore"></b></div>` : "";
    return `<div class="pcard drill">${top}<p class="land" style="background:${st.c}">${esc(sName(S.world,t))}</p>${intro}${meter}
     <div class="prob" id="prob"></div>
     <div class="kp" id="kpw">${keys.map(k=>`<button type="button" data-k="${k}" class="${k==="del"||k==="-"?"alt":""}" aria-label="${k==="del"?"Delete":k==="-"?"Minus":k}">${k==="del"?"⌫":k==="-"?"−":k}</button>`).join("")}</div>
     <div class="cg" id="chw" hidden></div></div>`;
  }
  if(S.bp==="result"){ const o=S.out?.[me]||{};
    return `<div class="pcard" style="text-align:center;justify-items:center">${top}<h1>${S.over ? (S.winner===me ? "You win!" : `${esc(S.ro[S.winner]?.n||"Someone")} wins!`) : esc(o.msg||"Turn over")}</h1>${who(me,80)}<p class="res ${o.d<0?"no":"ok"}" style="font-size:28px">${o.d>0?`+${o.d} spaces`:o.d<0?`Back ${-o.d}`:""}${o.c?` +${o.c} coins`:""}</p><p style="font-weight:800">You have ${S.pts[me]||0} coins.</p></div>`; }
  return `<div class="pcard">${top}</div>`;
}

/* ---------- trophies ---------- */
function awardList(){
  const st={}, get=id=>st[id]||(st[id]={c:0,w:0,b:0,f:0,tug:0,mc:0});
  for(const [sid,R] of Object.entries(S.race||{})){ for(const [pid,v] of Object.entries(R||{})){ const a=get(pid); a.c+=v.c||0; a.w+=v.w||0; a.b=Math.max(a.b,v.b||0); if(v.f && (!a.f || v.f<a.f)) a.f=v.f; if(sid[0]==="t") a.tug+=v.c||0; } }
  for(const [pid,v] of Object.entries(S.bs||{})){ const a=get(pid); a.esc=v.esc||0; a.jump=v.jump||0; a.chest=v.chest||0; a.bot=v.bot||0; a.c+=v.right||0; a.w+=v.wrong||0; }
  for(const s of SHOW){ if(s.t!=="mc") continue; for(const [pid,v] of Object.entries(S.ok[s.id]||{})) get(pid).mc+=v; }
  const ids=Object.keys(S.ro).filter(id=>(st[id] || id===S.winner) && !S.ro[id].m); for(const id of ids) get(id);
  const nMc=SHOW.filter(s=>s.t==="mc").length;
  const cats=[
   {t:"Champion", d:()=>`first to reach ${W().goal}`, sc:(v,id)=>id===S.winner ? 1e9 : 0},
   {t:"Trap escape artist", d:v=>`escaped ${v.esc} trap${v.esc===1?"":"s"}`, sc:v=>v.esc||0},
   {t:"Shortcut master", d:v=>`took ${v.jump} shortcut${v.jump===1?"":"s"}`, sc:v=>v.jump||0},
   {t:"Bot buster", d:v=>`beat Bolt ${v.bot} time${v.bot===1?"":"s"}`, sc:v=>v.bot||0},
   {t:"Treasure hunter", d:v=>`opened ${v.chest} treasure${v.chest===1?"":"s"}`, sc:v=>v.chest||0},
   {t:"Brainiac", d:v=>`${v.c} questions right`, sc:v=>v.c},
   {t:"On fire", d:v=>`${v.b} right in a row`, sc:v=>v.b},
   {t:"Sharpshooter", d:v=>`${Math.round(100*v.c/Math.max(1,v.c+v.w))}% right`, sc:v=>v.c+v.w>=8 ? v.c/(v.c+v.w) : 0},
   {t:"Lightning fingers", d:v=>`fastest answer: ${(v.f/1000).toFixed(1)} seconds`, sc:v=>v.f ? 100000/v.f : 0},
   {t:"Tug of war MVP", d:v=>`${v.tug} pulls on the rope`, sc:v=>v.tug},
   {t:"Fact or fib champ", d:v=>`${v.mc} of ${nMc} right`, sc:v=>v.mc}
  ];
  const out=[], has=new Set();
  const cnt={};
  for(const c of cats){ let best=null, bs=0; for(const id of ids){ if((cnt[id]||0)>=2) continue; const x=c.sc(st[id], id); if(x>bs){ bs=x; best=id; } } if(best){ out.push({id:best, t:c.t, d:c.d(st[best])}); has.add(best); cnt[best]=(cnt[best]||0)+1; } }
  for(const id of Object.keys(S.ro)){ if(has.has(id) || S.ro[id].m) continue; const v=st[id]||{c:0}; out.push({id, t:"Rising star", d: v.c ? `${v.c} facts right` : "showed up and had fun"}); }
  return out;
}
const awardCard = a => `<div class="aw">${TROPHY}<div><p class="awt">${esc(a.t)}</p><p class="awn">${head(a.id,34)}${esc(S.ro[a.id]?.n||"")}</p><p class="awd">${esc(a.d)}</p></div></div>`;
function hAwards(){
  return `<section class="stage">${confetti()}<h1 class="logo" style="font-size:clamp(40px,6vw,84px);text-align:center">Trophies unlocked!</h1>
   <div class="aws">${awardList().map(awardCard).join("") || '<p class="mute">No players yet.</p>'}</div></section>`;
}

/* ---------- races and tug of war (player) ---------- */
let D=null, rT=0, lastCd="";
function nextQ(prev){ const q=quest(myGr(), S?.mix, prev, D?.rec||[]); if(D){ D.rec=[...(D.rec||[]), q.q].slice(-30); } return q; }
function ensureD(s){
  if(D && D.id===s.id) return;
  const sv=store.get("rcr-d",null);
  D = (sv && sv.id===s.id && sv.code===P.c) ? sv : {id:s.id, code:P.c, s:0, c:0, w:0, k:0, b:0, fst:0, t:"", f:null, at0:0, hold:0};
  if(!D.f) D.f=nextQ(null);
  D.t=""; D.hold=0;
}
function reportRace(force){
  if(!D) return;
  P.r={id:D.id, s:D.s, c:D.c, w:D.w, b:D.b, k:D.k, f:D.fst};
  store.set("rcr-d", D);
  const now=Date.now(); if(!force && now-rT<150){ clearTimeout(reportRace.t); reportRace.t=setTimeout(()=>reportRace(true),160); return; }
  rT=now; sendAns();
}
const digits = v => String(v).replace("-","");
function canAnswer(){ const s=stepOf(); if(!S || !isDrill(s) || S.ph!=="open" || !D || D.id!==s.id) return false; const now=Date.now(); if(now<localStart || remaining()<=0 || now<D.hold) return false; if(!D.at0 || D.at0<localStart) D.at0=Math.max(localStart, D.at0||0); return true; }
function press(k){
  if(!canAnswer() || D.f.c) return;
  if(k==="del") D.t=D.t.slice(0,-1);
  else if(k==="-"){ if(!D.t) D.t="-"; }
  else if(digits(D.t).length<4) D.t+=k;
  const want=String(D.f.a);
  if(D.t && D.t!=="-" && (digits(D.t).length>=digits(want).length)) judge(D.t===want);
  drawDrill();
}
function choose(i){ if(!canAnswer() || !D.f.c) return; judge(i===D.f.a, i); drawDrill(); }
function judge(ok, picked){
  const now=Date.now();
  if(ok){
    const ms=now-D.at0; D.c++; D.k++; D.b=Math.max(D.b,D.k); D.s += D.k>=3 ? 2 : 1;
    const lucky = D.c>=3 && Math.random()<0.1; if(lucky) D.s+=3;
    if(ms>250 && (!D.fst || ms<D.fst)) D.fst=ms;
    flashProb("ok"); vib(15);
    const pz = PRAISE.find(x=>x[0]===D.k);
    if(lucky){ praise("Lucky star! +3","lucky"); sfx("fan"); coins(4); }
    else if(pz){ praise(pz[1]); sfx(D.k===3 ? "turbo" : "fan"); coins(3); }
    else { comboTone(D.k); coins(D.k>=3 ? 2 : 1); }
    D.f=nextQ(D.f); D.t=""; D.at0=now;
  } else {
    if(D.k>=3) praise("Streak lost","no");
    const f=D.f; D.w++; D.k=0; D.hold=now+1500;
    D.show = f.c ? `Answer: ${f.c[f.a]}` : f.t ? `Answer: ${fmt(f.a)}` : `${f.q}${f.x?",  x = ":" = "}${fmt(f.a)}`;
    D.showQ = (f.c || f.t) ? f.q : "";
    flashProb("no"); sfx("buzz"); vib([60,40,60]);
    setTimeout(()=>{ if(D){ D.show=""; D.showQ=""; D.t=""; D.f=nextQ(D.f); D.at0=Date.now(); drawDrill(); } }, 1500);
  }
  reportRace();
}
const PRAISE=[[3,"Sweet!"],[5,"Awesome!"],[8,"Unstoppable!"],[12,"Legendary!"],[16,"Math machine!"],[20,"Untouchable!"]];
function praise(txt, cls){ const host=$(".drill"); if(!host) return; const e=document.createElement("div"); e.className="praise "+(cls||""); e.textContent=txt; host.appendChild(e); setTimeout(()=>e.remove(),1150); }
function coins(n){ const pr=$("#prob"); if(!pr) return; for(let i=0;i<n*3;i++){ const c=document.createElement("i"); c.className="coin"; c.style.setProperty("--dx",(Math.random()*180-90).toFixed(0)+"px"); c.style.setProperty("--dy",(-50-Math.random()*90).toFixed(0)+"px"); c.style.animationDelay=(i*22)+"ms"; pr.appendChild(c); setTimeout(()=>c.remove(),950); } }
function comboTone(k){ if(!AC||muted) return; const f=523*Math.pow(2,Math.min(k,15)/12); tone(f,0,.1,"triangle",.14); tone(f*1.5,.05,.16,"triangle",.09); }
const STAR = on => `<svg class="${on?"on":""}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.1l1.4-7L2 9.3l7-.8z"/></svg>`;
function flashProb(c){ const p=$("#prob"); if(!p) return; p.classList.remove("ok","no"); void p.offsetWidth; p.classList.add(c); }
const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };
function drawDrill(){
  const s=stepOf(); if(!D || !isDrill(s)) return;
  const pr=$("#prob"); if(!pr) return;
  if(!D.show) pr.classList.remove("no");
  const cd=cdText(), wait = S.ph==="open" && cd && cd!=="GO!";
  if(S.ph==="ready"){ pr.innerHTML=`<span class="pq">Get ready!</span>`; }
  else if(wait){ pr.innerHTML=`<span class="pq big">${cd}</span>`; }
  else if(S.ph==="open" && remaining()<=0){ pr.innerHTML=`<span class="pq">Time!</span>`; }
  else if(D.show){ pr.innerHTML=`${D.showQ?`<span class="pq sm">${esc(D.showQ)}</span>`:""}<span class="pq ${D.showQ?"md":""}">${esc(D.show)}</span><span class="hint">Next one coming!</span>`; }
  else if(S.ph==="open"){ const f=D.f, t=D.t ? D.t.replace("-","−") : ""; const V = q => esc(q).replace(/x/g,'<i class="v">x</i>');
    pr.innerHTML = f.c ? `<span class="pq sm">${esc(f.q)}</span>` : f.t ? `<span class="pq sm">${esc(f.q)}</span><span class="pq"><span class="ans">${esc(t)||"&nbsp;"}</span></span>` : f.x ? `<span class="pq">${V(f.q)}</span><span class="pq"><i class="v">x</i> = <span class="ans">${esc(t)||"&nbsp;"}</span></span>` : `<span class="pq">${esc(f.q)} = <span class="ans">${esc(t)||"&nbsp;"}</span></span>`; }
  const kw=$("#kpw"), cw=$("#chw"), mc=!!(D.f && D.f.c) && S.ph==="open" && !wait && !D.show;
  if(kw && cw){ kw.hidden=mc; cw.hidden=!mc; const key=mc ? D.f.q+"|"+D.f.c.join("|") : ""; if(cw.dataset.k!==key){ cw.dataset.k=key; cw.innerHTML = mc ? D.f.c.map((c,i)=>`<button type="button" class="cb c${i}" data-pick="${i}"><b>${["▲","◆","●","■"][i]}</b><span>${esc(c)}</span></button>`).join("") : ""; } }
  const st=$("#dstreak"); if(st) st.innerHTML = D.k>=3 ? `${FLAME} Turbo! ${D.k} in a row` : (D.k ? `${D.k} in a row` : "");
  const me2=$("#dme"); if(me2) me2.textContent=D.s;
  patchDrillPlayer();
}
function patchDrillPlayer(){
  const s=stepOf(); if(!D || !isDrill(s)) return;
  if(s.t==="race"){ const fin=finOf(s), a=$("#bme"), b=$("#bpen"), pos=$("#dpos");
    const mine=Math.max(D.s, S.race[s.id]?.[me]?.s||0);
    if(a) a.style.left=laneLeft(lanePct(mine,fin)); if(b) b.style.left=laneLeft(lanePct(pennySteps(s),fin));
    if(pos){ const R=S.race[s.id]||{}, ahead=Object.keys(R).filter(id=>id!==me && R[id].s>mine).length; pos.textContent = `You're #${ahead+1}`; }
  } else { const rg=$("#prg"); if(rg){ const tg=tugState(s.id); rg.style.transform=`translateX(${(-tg.off).toFixed(1)}%)`; } }
}
function pDrill(s){
  ensureD(s);
  const rev=S.ph==="reveal", r=S.res?.[me];
  if(rev){
    if(s.t==="race"){ const pen=S.pen ?? Math.floor(S.dur/3), stars = !D.c ? 0 : (D.s>pen ? 3 : D.s>=pen*0.6 ? 2 : 1);
      return `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(s.r)}</p><div class="stars">${[1,2,3].map(n=>STAR(n<=stars)).join("")}</div>${who(me,96)}<h1>${r?.place?`You came in #${r.place}!`:"Race over!"}</h1><p class="res ok">${r?.p?`+${r.p} points`:""}</p><p style="font-weight:800">${D.c} right · best streak ${D.b}${r?.beat?" · You beat Bolt!":""}</p></div>`; }
    const won = S.tugWin==="both" || S.tugWin===myTeam();
    return `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(s.r)}</p><h1>${won?"Your team won!":"Good pulling!"}</h1><p class="res ok">${r?.p?`+${r.p} points`:""}</p><p style="font-weight:800">You pulled the rope ${D.c} time${D.c===1?"":"s"}.</p></div>`;
  }
  const hud = s.t==="race"
    ? `<div class="dhud"><span id="dpos" class="kick"></span><span id="dstreak" class="streak"></span></div><div class="mini"><div class="mtk"><div class="rcr" id="bpen">${mascot()}</div><div class="rcr" id="bme">${head(me,36)}</div></div></div>`
    : `<div class="dhud"><span class="kick">Pull for ${esc(S.teams[myTeam()]||"your team")}!</span><span id="dstreak" class="streak"></span></div><div class="mini tugm"><div class="ctr"></div><div class="rg" id="prg"><div class="rope"><i class="flag"></i></div></div></div>`;
  const keys=["1","2","3","4","5","6","7","8","9","-","0","del"];
  return `<div class="pcard drill">${hud}
   <div class="prob" id="prob"></div>
   <div class="kp" id="kpw">${keys.map(k=>`<button type="button" data-k="${k}" class="${k==="del"||k==="-"?"alt":""}" aria-label="${k==="del"?"Delete":k==="-"?"Minus":k}">${k==="del"?"⌫":k==="-"?"−":k}</button>`).join("")}</div>
   <div class="cg" id="chw" hidden></div>
   <p class="mute" style="font-weight:800;text-align:center">Steps: <b id="dme">0</b></p></div>`;
}
function pAwards(){
  const mine=awardList().filter(a=>a.id===me);
  return `<div class="pcard" style="text-align:center;justify-items:center;position:relative;overflow:hidden">${confetti()}<p class="kick">Trophies</p>${mine.length?mine.map(awardCard).join(""):"<h2>Thanks for playing!</h2>"}<p style="font-weight:800">The raffle is next. You have ${tickets(S.pts[me]||0)} ticket${tickets(S.pts[me]||0)===1?"":"s"}.</p></div>`;
}

/* ---------- bobbleheads ---------- */
let FACES={}, myFace=null, lastFaceSend=0;
const faceOf = id => hostView() ? (FACES[id]||null) : (id===me ? myFace : null);
const who = (id, w, extra="") => { const r=S?.ro?.[id] || (id===me && P ? P : {}); return charX(r.ch, faceOf(id), w, r.sk, extra); };
const head = (id, sz) => { const r=S?.ro?.[id] || (id===me && P ? P : {}); return headX(r.ch, faceOf(id), sz, r.sk); };
function sendFace(){ if(!joined || !connected) return; lastFaceSend=Date.now(); send("a",{t:"face", pid:me, img:myFace}); }

/* ---------- show screen (stage) ---------- */
let isStage=false, stageArmed=false, lastStage=0, stageArm=false;
const hostView = () => isHost || isStage;
const BC = (()=>{ try{ return new BroadcastChannel("rcr-stage"); }catch(e){ return null; } })();
function toStage(m){ if(BC && isHost) try{ BC.postMessage(m); }catch(e){} }
const stageView = () => (!isHost || Date.now()-lastStage>3500) ? "off" : (stageArm ? "on" : "wait");
const stageLive = () => stageView()==="on";
function stageHello(){ if(BC && isStage) try{ BC.postMessage({t:"hello", armed:stageArmed}); }catch(e){} }
if(BC) BC.onmessage = e => { const m=e.data||{};
  if(isHost && m.t==="hello"){ const was=stageView(); lastStage=Date.now(); stageArm=!!m.armed; if(was==="off"){ toStage({t:"F", F:FACES}); toStage({t:"S", S}); } if(was!==stageView() && !isStage) renderCtl(); }
  if(isStage && m.t==="S" && m.S){ if(S && (m.S.rev||0)<(S.rev||0) && m.S.code===S.code) return; const was=S; S=fill(clone(m.S)); afterState(was); }
  if(isStage && m.t==="fx" && stageArmed) sfxPlay(m.k);
  if(isStage && m.t==="F" && m.F && typeof m.F==="object"){ FACES=m.F; if(S) render(); }
};
setInterval(()=>{ if(isHost && S){ toStage({t:"S", S}); if(stageView()==="off" && lastStage && Date.now()-lastStage<5000){} } if(isStage) stageHello(); }, 1000);
setInterval(()=>{ if(isHost && S && lastStage && Date.now()-lastStage>3500 && $("#openstage") && $("#openstage").textContent!=="Open show screen") renderCtl(); }, 2000);

/* ---------- host: saving ---------- */
function save(){ S.rev=(S.rev||0)+1; store.set("rcr-host",S); render(); toStage({t:"S", S}); if(connected) send("s",pub()); }
function dirty(){ clearTimeout(dirtyT); dirtyT=setTimeout(save, 350); }
setInterval(()=>{ if(isHost && S && connected) send("s",pub()); }, 1000);

/* ---------- host: players ---------- */
function pickTeam(){
  const c={A:0,B:0}, s={A:0,B:0};
  for(const r of Object.values(S.ro)){ c[r.tm]++; s[r.tm]+=gClamp(r.gr); }
  if(c.A!==c.B) return c.A<c.B ? "A" : "B";
  if(s.A!==s.B) return s.A<s.B ? "A" : "B";
  return Math.random()<.5 ? "A" : "B";
}
function ingest(pid, x){
  if(!pid || !x || !S || (S.kick&&S.kick[pid])) return;
  const a = ANS[pid] || (ANS[pid]={});
  if(x.n) a.n = String(x.n).slice(0,24);
  const g=+x.gr; if(g>=1 && g<=8) a.gr=g;
  if(x.ch && CH[x.ch]) a.ch=x.ch;
  const sk=+x.sk; if(Number.isInteger(sk) && sk>=0 && sk<SKINS.length) a.sk=sk;
  if(x.t==="face"){ if(!S.ro[pid]) return; if(x.img==null) delete FACES[pid]; else if(typeof x.img==="string" && x.img.length<=90000 && FACE_RE.test(x.img)) FACES[pid]=x.img; else return; store.set("rcr-faces",FACES); toStage({t:"F", F:FACES}); render(); return; }
  if(x.q && typeof x.q==="object"){
    const q=x.q, cur=a.q, qg=+q.gr;
    if(!cur || cur.id!==q.id || (q.t||0)>=(cur.t||0)) a.q = {id:String(q.id), c:(typeof q.c==="number"?q.c:null), g:Array.isArray(q.g)?q.g.slice(0,3).map(v=>String(v).slice(0,40)):[], ms:+q.ms||0, t:+q.t||0, gr:(qg>=1&&qg<=8)?qg:null};
  }
  if(a.n && !S.ro[pid]){ S.ro[pid]={n:a.n, gr:a.gr||3, ch:a.ch||pk(CHK), sk:a.sk||0, tm:pickTeam()}; sfx("join"); dirty(); }
  else if(a.n && S.ro[pid] && (S.ro[pid].n!==a.n || (a.gr && S.ro[pid].gr!==a.gr) || (a.ch && S.ro[pid].ch!==a.ch) || (a.sk!=null && S.ro[pid].sk!==a.sk))){ S.ro[pid].n=a.n; if(a.gr) S.ro[pid].gr=a.gr; if(a.ch) S.ro[pid].ch=a.ch; if(a.sk!=null) S.ro[pid].sk=a.sk; dirty(); }
  if(S.ro[pid]) ingestBoard(pid, x);
  const st=stepOf();
  if(x.r && typeof x.r==="object" && S.ro[pid] && isDrill(st) && x.r.id===st.id && S.ph==="open"){
    const Rr=S.race[st.id]||(S.race[st.id]={}), cur=Rr[pid], v={s:+x.r.s||0, c:+x.r.c||0, w:+x.r.w||0, b:+x.r.b||0, k:+x.r.k||0, f:+x.r.f||0};
    if(!cur || v.c+v.w>=cur.c+cur.w){ Rr[pid]=v; liveDirty=true; }
  }
  patchLive();
}
/* ---------- host: game flow ---------- */
function goStep(i){
  if(i<0 || i>=SHOW.length) return;
  S.step=i; S.ph="ready"; S.res={}; S.tiles={}; S.wrong=[]; S.tugWin=null;
  const s=SHOW[i];
  if(s.t==="final") sfx("fan");
  if(s.t==="title") sfx("bell");
  save();
}
function bringToggle(id){
  const s=stepOf(); if(s.t!=="bring" || !S.ro[id]) return;
  const cur=S.bw[s.id]||[];
  if(cur.includes(id)){ S.bw={...S.bw, [s.id]:cur.filter(x=>x!==id)}; S.pts[id]=(S.pts[id]||0)-30; }
  else { S.bw={...S.bw, [s.id]:[...cur, id]}; S.pts[id]=(S.pts[id]||0)+30; sfx("ding"); }
  save();
}
function openQ(){
  const s=stepOf(); if(!isQ(s)) return;
  audioInit();
  S.ph="open"; S.at=Date.now() + (isDrill(s) ? 3000 : 0); S.dur = s.d || 20;
  if(isDrill(s)) S.race={...S.race, [s.id]:{}};
  S.mult = (s.x2?2:1) * (S.pend||1); S.pend=1;
  S.res={}; S.tiles={}; S.wrong=[];
  lastTick=-1; save(); sfx("go");
}
function lock(){
  const s=stepOf(); if(S.ph!=="open") return;
  const m=S.mult||1, prev=S.hist[s.id]||{};
  for(const [pid,p] of Object.entries(prev)) S.pts[pid]=(S.pts[pid]||0)-p;
  const res={}, hist={};
  if(s.t==="race"){
    const Rr=S.race[s.id]||{}, order=raceOrder(s.id), pen=Math.min(Math.floor(S.dur/3), Math.max(0, Math.floor((Date.now()-S.at)/3000))); S.pen=pen;
    order.forEach((pid,i)=>{ const v=Rr[pid], pb=v.s>pen?50:0, p=Math.round((v.s*10+([150,100,75][i]||0)+pb)*m); res[pid]={a:1, p, place:i+1, beat:pb>0, s:v.s}; if(p){ S.pts[pid]=(S.pts[pid]||0)+p; hist[pid]=p; } });
    for(const pid of Object.keys(S.ro)) if(!res[pid]) res[pid]={a:0};
  } else if(s.t==="tug"){
    const Rr=S.race[s.id]||{}, tg=tugState(s.id), win = tg.A===tg.B ? "both" : (tg.A>tg.B ? "A" : "B");
    for(const [pid,r] of Object.entries(S.ro)){ const v=Rr[pid]; if(!v){ res[pid]={a:0}; continue; }
      const bonus = v.c>0 ? (win==="both" ? 75 : (r.tm===win ? 150 : 0)) : 0, p=Math.round((v.c*5+bonus)*m);
      res[pid]={a:1, p, won:bonus>0}; if(p){ S.pts[pid]=(S.pts[pid]||0)+p; hist[pid]=p; } }
    S.tugWin=win;
  } else if(s.t==="mc"){
    const okm={};
    for(const [pid,r] of Object.entries(S.ro)){
      const a=ANS[pid]?.q;
      if(!a || a.id!==s.id || a.c==null){ res[pid]={a:0, gr:gClamp(r.gr)}; if(!r.m) okm[pid]=0; continue; }
      const gr=gClamp(a.gr||r.gr), qq=qOf(s,gr), ok=a.c===qq.a, frac=Math.max(0,Math.min(1,1-(a.ms||0)/(S.dur*1000)));
      const p = ok ? Math.round((100+(s.spd?100:50)*frac)*m) : 0;
      res[pid]={a:1, ok, p, c:a.c, gr}; okm[pid]=ok?1:0;
      if(p){ S.pts[pid]=(S.pts[pid]||0)+p; hist[pid]=p; }
    }
    S.ok={...S.ok, [s.id]:okm};
  } else {
    const found={}, wrong=[];
    for(const [pid,r] of Object.entries(S.ro)){
      const a=ANS[pid]?.q;
      if(!a || a.id!==s.id){ res[pid]={a:0, gr:gClamp(r.gr)}; continue; }
      const gr=gClamp(a.gr||r.gr), lst=qOf(s,gr).a, hit=new Set();
      for(const g of (a.g||[])){ const i=bestTile(g,lst); if(i<0) wrong.push(g); else hit.add(i); }
      const f=found[gr]||(found[gr]={});
      for(const i of hit) (f[i]=f[i]||[]).push(pid);
      const p=Math.round(40*hit.size*m);
      res[pid]={a:1, p, h:[...hit], gr};
      if(p){ S.pts[pid]=(S.pts[pid]||0)+p; hist[pid]=p; }
    }
    const seen=new Set(), w2=[];
    for(const g of wrong){ const k=norm(g); if(k && !seen.has(k)){ seen.add(k); w2.push(g); } }
    S.tiles=found; S.wrong=w2.sort(()=>Math.random()-.5).slice(0,12);
  }
  S.hist[s.id]=hist; S.hm[s.id]=m; S.res=res; S.ph="reveal"; S.mult=1;
  sfx("lock"); save();
}
function surprise(k){
  audioInit();
  const pool = SUR.filter(x=>!S.used.includes(x.k));
  const def = k ? SUR.find(x=>x.k===k) : rnd(pool.length?pool:SUR);
  const ids = Object.keys(S.ro), tt=teamTotals();
  let who="", extra="";
  if(def.k==="dbl"){ S.pend=2; extra="Applies to the next question."; }
  if(def.k==="jack"){ if(ids.length){ const id=rnd(ids); S.pts[id]=(S.pts[id]||0)+50; who=S.ro[id].n; } }
  if(def.k==="stop"){ if(tt.A===tt.B) extra="The teams are tied, so nobody gets detention. This time."; else { const t=tt.A>tt.B?"A":"B"; S.adj[t]=(S.adj[t]||0)-40; who=S.teams[t]; } }
  if(def.k==="appr"){ for(const id of ids) S.pts[id]=(S.pts[id]||0)+25; }
  if(def.k==="under"){ const st=standings(); if(st.length){ const last=st[st.length-1]; S.pts[last.id]=(S.pts[last.id]||0)+60; who=last.n; } }
  if(def.k==="swap"){ if(ids.length){ const id=rnd(ids); S.ro[id].tm = S.ro[id].tm==="A"?"B":"A"; who=`${S.ro[id].n} → ${S.teams[S.ro[id].tm]}`; } }
  if(def.k==="audit"){ if(tt.A===tt.B) extra="It's a tie, so both teams get to skip study hall."; else { const t=tt.A<tt.B?"A":"B"; for(const id of ids) if(S.ro[id].tm===t) S.pts[id]=(S.pts[id]||0)+15; who=S.teams[t]; } }
  S.sur={k:def.k, n:Date.now(), who, extra}; seenSur=S.sur.n; showSurprise(S.sur);
  if(!S.used.includes(def.k)) S.used=[...S.used, def.k];
  save();
}
function bump(id, d){ if(!S.ro[id]) return; S.pts[id]=(S.pts[id]||0)+d; dirty(); renderDrawer(); }
function swapTeam(id){ const r=S.ro[id]; if(!r) return; r.tm = r.tm==="A"?"B":"A"; dirty(); renderDrawer(); }
function removeP(id){ delete S.ro[id]; delete S.pts[id]; S.kick={...(S.kick||{}), [id]:1}; delete ANS[id]; dirty(); renderDrawer(); }
function shuffleTeams(){
  const ids=Object.keys(S.ro).sort(()=>Math.random()-.5).sort((a,b)=>gClamp(S.ro[b].gr)-gClamp(S.ro[a].gr));
  const first=Math.random()<.5?"A":"B", other=first==="A"?"B":"A";
  ids.forEach((id,i)=>{ S.ro[id].tm = (i%4===0||i%4===3) ? first : other; });
  save();
}

/* ---------- shared: apply state ---------- */
function applyState(d){
  if(!d || typeof d!=="object" || !joined || d.code!==P?.c) return;
  if(S && (d.rev||0)<(S.rev||0)) return;
  const was=S; S=fill(clone(d)); $("#rejoin").hidden=true;
  if(myFace && !(S.hf||[]).includes(me) && Date.now()-lastFaceSend>4000) setTimeout(sendFace, 300+Math.random()*900);
  afterState(was);
}
function afterState(was){
  if(S.ph==="open"){ const k=S.step+"@"+S.at; if(k!==openKey){ openKey=k; localStart = hostView() ? S.at : Date.now() - (S.dur*1000 - (S.left ?? S.dur*1000)); lastTick=-1; } }
  const sn = S.sur ? S.sur.n : null, rn = S.raf.spin ? S.raf.spin.n : null;
  if(firstState){ seenSur=sn; seenSpin=rn; firstState=false; }
  else {
    if(sn && sn!==seenSur){ seenSur=sn; showSurprise(S.sur); }
    if(rn && rn!==seenSpin){ seenSpin=rn; spinning=S.raf.spin; }
  }
  if(!isHost && !isStage && was && S.ph==="reveal" && was.ph!=="reveal"){ const r=S.res?.[me], s=stepOf(); if(r?.a){ if(s.t==="mc") sfx(r.ok?"ding":"buzz"); else sfx(r.p?"ding":"buzz"); } }
  if(!isHost && !isStage && was && was.step!==S.step){ const t=stepOf().t; if(t==="final") sfx("fan"); if(t==="title") sfx("bell"); }
  if(!isHost && pickGr && stepOf().t!=="lobby") pickGr=false;
  render();
}

/* ---------- overlay ---------- */
let ovlT=null;
function showSurprise(sur){
  const def = sur.k==="_win" ? {h:"You won the raffle!", d:`${sur.l||"A prize"} is yours. Nice!`, tone:"good"} : SUR.find(x=>x.k===sur.k);
  if(!def) return;
  const o=$("#ovl");
  o.innerHTML = `<div class="card ${def.tone}"><div class="k">Surprise!</div><h2>${esc(def.h)}</h2><p>${esc(def.d)}</p>${sur.who?`<div class="who">${esc(sur.who)}</div>`:""}${sur.extra?`<p style="margin-top:10px">${esc(sur.extra)}</p>`:""}</div>`;
  o.hidden=false; sfx("fan");
  clearTimeout(ovlT); ovlT=setTimeout(()=>{ o.hidden=true; }, 8000);
}
let toastT=null;
function toast(msg){ let t=$("#toast"); if(!t){ t=document.createElement("div"); t.id="toast"; t.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#5a1a24;color:#fff;padding:10px 16px;border-radius:12px;font-weight:800;z-index:60"; document.body.appendChild(t); } t.textContent=msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>{ t.hidden=true; }, 3500); }

/* ---------- render ---------- */
function render(){
  netBadge();
  if(!isHost && !isStage && !joined){ $("#boot").hidden=true; $("#top").hidden=true; $("#ctl").hidden=true; $("#drawer").hidden=true; if(viewKey!=="join"){ viewKey="join"; $("#app").innerHTML=pJoin(); bindPlayer(); } return; }
  if(!S) return;
  $("#boot").hidden = true;
  if(hostView()) renderHost(); else renderPlayer();
  startSpin();
}
function timerHTML(){
  const open=S.ph==="open";
  return `<div class="timer ${open?"":"off"}"><div class="tbar"><i id="tbar"></i></div><span id="tnum">${open?Math.ceil(remaining()):""}</span></div>`;
}
function stepLabel(){
  const s=stepOf();
  if(s.t==="lobby") return "Lobby";
  if(s.t==="game") return S.turn ? `${W().n} · Turn ${S.turn} of ${S.turns}` : W().n;
  if(s.t==="title") return `${s.h}: ${s.n}`;
  if(s.t==="board") return "Scoreboard";
  if(s.t==="final") return "Final results";
  if(s.t==="reports") return "Report cards";
  if(s.t==="awards") return "Trophies";
  if(s.t==="raffle") return "Grand raffle";
  if(s.t==="bring") return `Bring me: ${s.item}`;
  return s.r;
}
function multNow(s){ return S.ph==="ready" ? (s.x2?2:1)*(S.pend||1) : (S.ph==="reveal" ? (S.hm[s.id]||1) : S.mult); }
function qHead(s){ const m=multNow(s); return `<div><span class="kick">${esc(s.r)}</span>${m>1?`<span class="x2">${m}x points</span>`:""}${s.spd?'<span class="x2 spd">Speed bonus</span>':""}</div>`; }

/* host screens */
function renderHost(){
  $("#top").hidden=false; $("#ctl").hidden=isStage; $("#drawer").hidden=isStage||!drawer;
  const tt=teamTotals();
  $("#stepl").textContent = stepLabel();
  $("#tnA").textContent=S.teams.A; $("#tnB").textContent=S.teams.B;
  $("#tsA").textContent=tt.A; $("#tsB").textContent=tt.B; $("#rcode").textContent=S.code;
  const s=stepOf();
  const html = ({game:hGame, lobby:hLobby, title:hTitle, mc:hMC, list:hList, race:hRace, tug:hTug, board:hBoard, final:hFinal, bring:hBring, reports:hReports, awards:hAwards, raffle:hRaffle}[s.t])(s);
  $("#app").innerHTML = `<div class="host">${html}</div>`;
  if(s.t==="lobby") drawQR();
  qrOverlay();
  patchLive();
  if(isStage) return;
  renderCtl();
  if(drawer) renderDrawer();
}
function hLobby(){
  const ro=Object.entries(S.ro);
  const col = t => `<div class="team ${t}"><h3>${esc(S.teams[t])}</h3><div class="chips">${ro.filter(([,r])=>r.tm===t).map(([id,r])=>`<span class="chip pl">${who(id,40)}<span>${esc(r.n)}<small>${GR[gClamp(r.gr)-1]}</small></span></span>`).join("") || '<span class="mute">Waiting for players…</span>'}</div></div>`;
  const cc={}; for(const [,r] of ro){ const g=gClamp(r.gr); cc[g]=(cc[g]||0)+1; }
  const line = Object.keys(cc).sort((a,b)=>a-b).map(g=>`${gName(+g)}: ${cc[g]}`).join(" · ");
  return `<section class="stage lobby">
   <div class="lobbyL"><h1 class="logo">Brain<br>Blast!</h1><p class="sub">Grades 1 to 8 · Math, words, science, animals and more</p>${mascot()}</div>
   <div class="lobbyL">
    <div class="join"><div id="qr"></div><div><b>Scan this or open the game link</b><span class="mute">${esc(BASE_URL.replace(/^https?:\/\//,""))}</span><p style="margin-top:8px;font-weight:900">Room code <span class="disp" style="color:var(--gold);font-size:40px;letter-spacing:.08em">${esc(S.code)}</span></p><span class="mute">Type your name, the room code and your grade. No account needed.</span></div></div>
    <div class="teams">${col("A")}${col("B")}</div>
    <p class="mute" style="font-weight:800">${ro.length} joined${line?` · ${esc(line)}`:""}</p>
    ${isStage ? `<p class="kick">Today's adventure: ${esc(W().n)}</p>` : `<div class="wpick"><span class="kick">Pick today's adventure</span><div class="surs">${WK.map(k=>`<button data-world="${k}" class="${S.world===k?"gold":"ghost"}">${S.world===k?"✓ ":""}${esc(WORLDS[k].n)}</button>`).join("")}</div></div>`}
    <p class="joke">${esc(JOKES[S.rev%JOKES.length])}</p>
   </div></section>`;
}
function hTitle(s){
  return `<section class="stage title"><h1>${esc(s.h)}</h1><h2>${esc(s.n)}</h2>${s.x2?'<span class="x2" style="margin:0;font-size:22px">Double points</span>':""}<p class="why" style="max-width:60ch">${esc(s.d)}</p>${mascot()}<p class="joke">${esc(JOKES[S.step%JOKES.length])}</p></section>`;
}
function hMC(s){
  const rev=S.ph==="reveal";
  const cards = gradesShown().map(g=>{
    const qq=qOf(s,g), ids=idsInGrade(g);
    let foot;
    if(rev){ const right=ids.filter(id=>S.res[id]?.ok); foot=`<span class="ga">${esc(qq.c[qq.a])}</span><span class="gn">${right.length} of ${ids.length} right${right.length?": "+right.map(id=>esc(S.ro[id].n)).join(", "):""}</span>`; }
    else foot=`<span class="gn" data-gcnt="${g}"></span>`;
    return `<div class="gc"><div class="gh"><span>${gName(g)}</span></div><p class="gq">${esc(qq.q)}</p>${foot}</div>`;
  }).join("");
  const fast = rev ? Object.entries(S.res).filter(([,r])=>r.ok).sort((a,b)=>b[1].p-a[1].p).slice(0,3).map(([id,r])=>`${esc(S.ro[id]?.n||"Someone")} +${r.p}`).join(" · ") : "";
  return `<section class="stage q">${qHead(s)}
   <p class="qsub">${rev?"Here's what every grade got.":"Everyone gets a question for their own grade. Answer on your phone."}</p>
   <div class="gg">${cards}</div>
   ${rev ? `<p class="fast">${fast?`Top scores: ${fast}`:"Nobody got one right. Detention for everyone."}</p>` : `${timerHTML()}<p class="cnt" id="cnt"></p>`}
  </section>`;
}
function hList(s){
  const rev=S.ph==="reveal";
  const cards = gradesShown().map(g=>{
    const qq=qOf(s,g);
    let foot;
    if(rev){
      const f=S.tiles[g]||{}, hits=Object.keys(f).map(Number).sort((a,b)=>f[b].length-f[a].length);
      const miss=qq.a.map((a,i)=>i).filter(i=>!hits.includes(i)).sort(()=>Math.random()-.5).slice(0,3).map(i=>qq.a[i].x);
      foot=`<div class="gl">${hits.map(i=>`<span class="hit">${esc(qq.a[i].x)} ×${f[i].length}</span>`).join("") || "<span>No hits</span>"}</div>${miss.length?`<span class="gn">Also on the list: ${esc(miss.join(", "))}${qq.a.length-hits.length>3?" and more":""}</span>`:""}`;
    } else foot=`<span class="gn" data-gcnt="${g}"></span>`;
    return `<div class="gc"><div class="gh"><span>${gName(g)}</span></div><p class="gq">${esc(qq.q)}</p>${foot}</div>`;
  }).join("");
  const wall = rev && S.wrong.length ? `<div><p class="kick" style="margin-bottom:8px">Not on the list</p><div class="wall">${S.wrong.map(w=>`<span>${esc(w)}</span>`).join("")}</div></div>` : "";
  return `<section class="stage q">${qHead(s)}
   <p class="qsub">${rev?"Here's what every grade came up with.":"Type up to 3 answers for your grade's list. Every match scores."}</p>
   <div class="gg">${cards}</div>
   ${rev ? wall : `${timerHTML()}<p class="cnt" id="cnt"></p>`}
  </section>`;
}
function hBoard(){
  const tt=teamTotals(), max=Math.max(1,Math.abs(tt.A),Math.abs(tt.B)), st=standings().slice(0,10);
  const bar = t => `<div class="bar ${t}"><span>${esc(S.teams[t])}</span><div class="tr"><i style="width:${Math.max(2,Math.round(Math.max(0,tt[t])/max*100))}%"></i></div><b>${tt[t]}</b></div>`;
  return `<section class="stage"><h1 class="logo" style="font-size:clamp(40px,6vw,80px)">Scoreboard</h1>
   <div class="bars">${bar("A")}${bar("B")}</div>
   <div class="ranks">${st.map((x,i)=>`<div class="rk"><span class="n">${i+1}</span><span class="tm ${x.tm}"></span><span class="nm">${head(x.id,28)}${esc(x.n)}<small>${GR[x.gr-1]}</small></span><b>${x.p}</b></div>`).join("") || '<p class="mute">No players yet.</p>'}</div></section>`;
}
function confetti(){ const cols=["#ffc53d","#ff6b4a","#2ec4b6","#36d27f","#fff"]; let h=""; for(let i=0;i<60;i++) h+=`<i style="left:${Math.random()*100}%;background:${cols[i%5]};animation-duration:${3+Math.random()*4}s;animation-delay:${-Math.random()*6}s"></i>`; return `<div class="confetti" aria-hidden="true">${h}</div>`; }
function winLine(){ if(S.turn && S.winner && S.ro[S.winner]) return `${S.ro[S.winner].n} reached ${W().goal} first!`; const tt=teamTotals(); return tt.A===tt.B ? "It's a tie! Both teams win." : `${S.teams[tt.A>tt.B?"A":"B"]} wins!`; }
function prizeLine(){ const pr=S.prize, n=rafItems(pr).length, out=[]; if(+pr.base>0) out.push(`Everybody gets $${pr.base}.`); if(+pr.team>0) out.push(`Every member of the winning team gets another $${pr.team}.`); out.push(`Next up: trophies, then the grand raffle${n?` (${n} prize${n===1?"":"s"}; more points means more tickets)`:""}.`); return out.join(" "); }
function hFinal(){
  const top = S.turn ? boardRank().slice(0,3).map(id=>({id, n:S.ro[id].n, p:S.pts[id]||0})) : standings().slice(0,3);
  const pod = i => top[i] ? `<div class="pod p${i+1}"><div class="pl">${i+1}</div>${esc(top[i].n)}<div>${top[i].p} ${S.turn?"coins":"pts"}</div></div>` : `<div class="pod p${i+1}"><div class="pl">${i+1}</div>—</div>`;
  return `<section class="stage">${confetti()}
   <h1 class="logo" style="font-size:clamp(40px,6vw,84px);text-align:center">Final results</h1>
   <p class="win disp">${esc(winLine())}</p>
   <div class="podium">${pod(1)}${pod(0)}${pod(2)}</div>
   <p class="why" style="text-align:center">${esc(prizeLine())}</p>
  </section>`;
}
function hReports(){
  return `<section class="stage"><h1 class="logo" style="font-size:clamp(40px,6vw,84px);text-align:center">Report cards</h1>
   <p class="why" style="text-align:center">Letter grades by subject, based on right answers. Very official. Do not show your parents.</p>
   <div class="rcs">${standings().map(x=>rcHTML(x.id)).join("") || '<p class="mute">No players yet.</p>'}</div></section>`;
}
function hBring(s){
  const won=S.bw[s.id]||[], ro=Object.entries(S.ro).sort((a,b)=>a[1].n.localeCompare(b[1].n));
  return `<section class="stage"><p class="kick">Bring me! First one on camera wins 30 points</p>
   <h1 class="logo" style="font-size:clamp(40px,7vw,100px)">${esc(s.item)}</h1>
   <p class="mute" style="font-weight:800">Click the winner's name to give them 30 points. Click again to take it back.</p>
   <div class="chips">${ro.map(([id,r])=>`<button class="${won.includes(id)?"gold":""}" data-bw="${esc(id)}">${esc(r.n)}</button>`).join("") || '<span class="mute">Nobody has joined yet.</span>'}</div>
   ${mascot()}</section>`;
}
function hRaffle(){
  const items=rafItems(S.prize), k=S.raf.d.length, done=k>=items.length && !spinData;
  const totalT=standings().reduce((a,x)=>a+tickets(x.p),0);
  const pz=prizes(), total=pz.reduce((a,x)=>a+x.amt,0), cash=total>0;
  const last = S.raf.d.length && !spinData ? S.raf.d[S.raf.d.length-1] : null;
  return `<section class="stage">
   <h1 class="logo" style="font-size:clamp(40px,6vw,84px);text-align:center">Grand raffle</h1>
   <p class="why" style="text-align:center">${totalT} tickets in the drum. Everyone has at least one; every 100 points earned another.</p>
   <div style="background:var(--gold);color:#2b1b00;border-radius:24px;padding:clamp(18px,3vw,36px);text-align:center;border:6px solid #fff">
     <p style="font-weight:900">${spinData?`Drawing: ${esc(spinData.l)}…`:(k<items.length?`Next up: ${esc(items[k].l)}`:"All prizes drawn!")}</p>
     <h2 id="drum" style="font-size:clamp(36px,6vw,80px);margin-top:8px">${spinData?"…":(last?esc(last.n):"?")}</h2>
   </div>
   <div class="ranks">${rafList()}</div>
   ${done ? `<div style="background:var(--deep);border-radius:18px;padding:16px">
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:8px"><h3 style="color:var(--gold)">Prize sheet</h3>${cash?`<span class="mute" style="font-weight:800">Total $${total}${+S.prize.budget>0?` of $${esc(S.prize.budget)}`:""}</span>`:""}<button class="gold" id="copyp">Copy prize list</button></div>
    <table class="ptab"><thead><tr><th>Player</th><th>Grade</th><th>Points</th><th>Raffle win</th>${cash?"<th>Cash</th>":""}</tr></thead><tbody>${pz.map(x=>`<tr><td>${esc(x.n)}</td><td>${GR[x.gr-1]}</td><td>${x.p}</td><td>${esc(x.wl.join(", "))}</td>${cash?`<td>$${x.amt}</td>`:""}</tr>`).join("")}</tbody></table>
    <textarea id="copyfb" hidden readonly style="width:100%;min-height:120px;margin-top:10px;font:14px monospace;background:var(--deep);color:var(--ink)"></textarea>
   </div>${confetti()}` : ""}
  </section>`;
}
function payoutText(){ return ["Name\tGrade\tPoints\tRaffle win\tCash"].concat(prizes().map(x=>`${x.n}\t${gName(x.gr)}\t${x.p}\t${x.wl.join(", ")}\t$${x.amt}`)).join("\n"); }

function primary(){
  const s=stepOf();
  if(s.t==="lobby") return {l:"Ring the bell", f:()=>goStep(S.step+1)};
  if(s.t==="game"){
    if(!S.turn) return {l:"Start the adventure!", f:startGame};
    if(S.bp==="roll") return {l:"Move everyone now", f:endRoll};
    if(S.bp==="move") return {l:"Start the challenges", f:startPlay};
    if(S.bp==="play") return {l:"Show the results", f:endPlay};
    if(S.bp==="result") return S.over ? {l:"See final results", f:finishGame} : {l: (S.turn%3===0 && S.partyDone!==S.turn) ? "Party round!" : "Next turn", f:nextTurn};
    return {l:"Next turn", f:startTurn};
  }
  if(isQ(s)){
    if(S.ph==="ready") return {l: s.t==="race" ? "Start the race!" : s.t==="tug" ? "Start the tug!" : "Start timer", f:openQ};
    if(S.ph==="open") return {l: isDrill(s) ? "Stop early" : "Pencils down", f:lock};
  }
  if(gameSub() && S.ph==="reveal") return {l:"Back to the board", f:endParty};
  if(s.t==="final") return {l:"Hand out trophies", f:()=>goStep(S.step+1)};
  if(s.t==="awards" || s.t==="reports") return {l:"Start the raffle", f:()=>goStep(S.step+1)};
  if(s.t==="raffle"){ const items=rafItems(S.prize); if(spinData) return {l:"Drawing…", f:()=>{}}; return S.raf.d.length<items.length ? {l:`Draw: ${items[S.raf.d.length].l}`, f:drawRaffle} : null; }
  return {l:"Next", f:()=>goStep(S.step+1)};
}
function renderCtl(){
  const p=primary();
  $("#ctl").innerHTML = `<button class="ghost" id="bk" ${S.step===0?"disabled":""}>Back</button>
   <button class="gold prim" id="pr" ${p?"":"disabled"}>${esc(p?p.l:"Class dismissed")}</button>
   <span class="grow"></span>
   <button class="sur" id="bsur">Surprise!</button>
   <button id="bqr" class="${S.qr?"gold":""}">${S.qr?"Hide join QR":"Join QR"}</button>
   <button data-dr="mix">Questions</button><button data-dr="players">Players</button><button data-dr="surprises">Pick a surprise</button><button data-dr="prizes">Prizes</button><button data-dr="tips">Host tips</button><button data-dr="reset">Reset</button>
   <button class="ghost mutebtn" id="mute">${muted?"Sound off":"Sound on"}</button>
   <button class="pink" id="openstage">${stageView()==="on"?"Show screen is on":stageView()==="wait"?"Show screen: click Start on it":"Open show screen"}</button>`;
}
function patchLive(){
  if(!S || !hostView()) return;
  const h=$("#here"); if(h) h.textContent = `${Object.keys(S.ro).length} joined`;
  const s=stepOf(), c=isStage ? null : $("#cnt");
  if(c && isQ(s)){ const total=Object.values(S.ro).filter(r=>!r.m).length, n=answeredIds(s).length; c.textContent = S.ph==="open" ? `${n} of ${total} answered` : (S.ph==="ready" ? "Give everyone a second to see their question, then start the timer." : ""); }
  if(isQ(s) && !isStage) document.querySelectorAll("[data-gcnt]").forEach(el=>{ const g=+el.dataset.gcnt, ids=idsInGrade(g).filter(id=>!S.ro[id].m); const n=ids.filter(id=>didAnswer(s,id)).length; el.textContent = S.ph==="open" ? `${n} of ${ids.length} answered` : `${ids.length} player${ids.length===1?"":"s"}`; });
}

/* host drawer */
const grOpts = sel => GR.map((g,i)=>`<option value="${i+1}" ${sel===i+1?"selected":""}>${g} grade</option>`).join("");
function renderDrawer(){
  const d=$("#drawer");
  if(!drawer){ d.hidden=true; d.innerHTML=""; return; }
  d.hidden=false;
  const cb=$("#ctl"); d.style.bottom = ((cb && !cb.hidden ? cb.offsetHeight : 0) + 10) + "px";
  if(drawer==="players"){
    const st=standings();
    d.innerHTML = `<h3>Players and points</h3>
     <div id="plist">${st.map(x=>`<div class="prow"><span class="who">${esc(x.n)}<small>${S.ro[x.id].m?`<select data-gsel="${esc(x.id)}" aria-label="Grade" style="min-height:32px;padding:2px 6px;width:auto">${grOpts(x.gr)}</select> · added by host`:esc(gName(x.gr))}</small></span><button class="tsw ${x.tm}" data-sw="${esc(x.id)}" aria-label="Switch team">${x.tm}</button><b>${x.p}</b><button data-bp="${esc(x.id)}" data-v="10">+10</button><button data-bp="${esc(x.id)}" data-v="25" class="xtra">+25</button><button data-bp="${esc(x.id)}" data-v="-10">−10</button><button class="ghost xtra" data-rm="${esc(x.id)}">Remove</button></div>`).join("") || '<p class="mute">Nobody has joined yet.</p>'}</div>
     <div class="form">
      <label>Team A name<input id="tnameA" maxlength="28" value="${esc(S.teams.A)}"></label>
      <label>Team B name<input id="tnameB" maxlength="28" value="${esc(S.teams.B)}"></label>
      <button id="shuf">Shuffle teams (balances grades)</button>
     </div>
     <div class="form">
      <label>Add someone who can't get in<input id="mname" maxlength="24" placeholder="Name"></label>
      <label>Grade<select id="mgr">${grOpts(3)}</select></label>
      <button class="gold" id="madd">Add player</button>
     </div><p class="err" id="merr"></p>`;
  } else if(drawer==="mix"){
    d.innerHTML = `<h3>Game board</h3><p class="mute" style="font-weight:700;margin-bottom:8px">Pick the storyline and how long the game runs. The storyline locks once the adventure starts.</p>
     <div class="surs">${WK.map(k=>`<button data-world="${k}" class="${S.world===k?"gold":"ghost"}" ${S.turn?"disabled":""}>${S.world===k?"✓ ":""}${esc(WORLDS[k].n)}</button>`).join("")}</div>
     <div class="surs" style="margin-top:8px">${[9,12,15].map(n=>`<button data-turns="${n}" class="${S.turns===n?"gold":"ghost"}">${S.turns===n?"✓ ":""}${n} turns${n===9?" (about 15 min)":n===12?" (about 20 min)":" (about 25 min)"}</button>`).join("")}</div>
     <h3 style="margin-top:16px">Question mix</h3><p class="mute" style="font-weight:700;margin-bottom:10px">Turn subjects on or off. Every kid still gets questions for their own grade. Math is typed on a number pad; the rest are big tap buttons.</p>
     <div class="surs">${SUBJECTS.map(([k,l])=>`<button data-mx="${k}" class="${S.mix.includes(k)?"gold":"ghost"}">${S.mix.includes(k)?"✓ ":""}${l}</button>`).join("")}</div>
     <div class="surs" style="margin-top:10px"><button class="ghost" data-mxall="1">Everything</button><button class="ghost" data-mxall="math">Math only</button><button class="ghost" data-mxall="nomath">No math</button></div>`;
  } else if(drawer==="surprises"){
    d.innerHTML = `<h3>Pick a surprise</h3><div class="surs">${SUR.map(x=>`<button data-su="${x.k}" ${S.used.includes(x.k)?'class="ghost"':""}>${esc(x.h)}${S.used.includes(x.k)?" (used)":""}</button>`).join("")}</div><p class="mute" style="margin-top:10px">The red Surprise! button picks one you haven't used yet.</p>`;
  } else if(drawer==="prizes"){
    const n=Object.keys(S.ro).length, pr=S.prize;
    d.innerHTML = `<h3>Prize settings</h3>
     <p class="mute" style="font-weight:700">Leave the dollar amounts at 0 if prizes aren't cash. The raffle still works with prize names only.</p>
     <div class="form">${[["base","Everyone gets"],["team","Winning team bonus, each"],["budget","Budget"]].map(([k,l])=>`<label>${l} ($)<input type="number" min="0" step="1" inputmode="numeric" data-pz="${k}" value="${esc(pr[k])}"></label>`).join("")}</div>
     <h3 style="margin-top:16px">Raffle prizes, drawn top to bottom (save the best for last)</h3>
     <div id="rafed">${(pr.raf||[]).map((x,i)=>`<div class="form" style="grid-template-columns:minmax(0,3fr) minmax(0,1fr) auto;margin-top:6px"><label>Prize ${i+1}<input maxlength="60" data-rl="${i}" value="${esc(x.l)}"></label><label>Cash part ($)<input type="number" min="0" step="1" inputmode="numeric" data-rc="${i}" value="${esc(x.c)}"></label><button class="ghost" data-rdel="${i}" aria-label="Remove prize ${i+1}">Remove</button></div>`).join("")}</div>
     <button style="margin-top:10px" id="radd" ${(pr.raf||[]).length>=8?"disabled":""}>Add a raffle prize</button>
     <p style="margin-top:12px;font-weight:800">With ${n} player${n===1?"":"s"} and the current team scores: <span id="pzt">$${estTotal()}</span> in cash${+pr.budget>0?` of $${esc(pr.budget)}`:""}. <span class="mute">If the teams tie, both get the bonus.</span></p>`;
  } else if(drawer==="tips"){
    d.innerHTML = `<h3>Host tips</h3><ol class="tips">
     <li>On a video call, share this browser window and switch on the option to include sound, or click Open show screen and share that window instead (it has no buttons on it).</li>
     <li>Players open the link or scan the QR code, then type their name, the 4-letter room code and their grade, and pick a character. No account needed. Join QR (or the Q key) puts the QR code back on screen any time.</li>
     <li>Pick the storyline on the lobby screen: Space Quest, Jungle Temple, Candy Kingdom or Ocean Dive. Set the length under Questions (9, 12 or 15 turns).</li>
     <li>Each turn: everyone taps the die on their phone at the same time, the characters hop along the board, and the space each kid lands on is their challenge. Quiz (right = +2), Lightning (20-second speed burst for coins), Trap (miss = back 3), Shortcut (harder question, right = +5), Treasure (free prize), Beat the Bot (3 right before Bolt) and Story (a twist from the storyline).</li>
     <li>The game moves on by itself when everyone is done or the timer runs out. The gold button skips ahead if someone is slow.</li>
     <li>Every 3rd turn is a party round: everyone races Bolt at once. 1st, 2nd and 3rd jump ahead 4, 3 and 2 spaces.</li>
     <li>First to the finish wins. If nobody gets there by the last turn, whoever is furthest wins. Coins break ties and buy raffle tickets.</li>
     <li>Every kid gets questions for their own grade: math on a number pad, and words, science, animals, world and fun facts as tap buttons. Pick the subjects under Questions.</li>
     <li>Keep this host tab open the whole game: the game lives here. If it closes, reopen the host link on the same computer and everything comes back.</li>
     <li>Players can fix their grade with the gold grade button until you start; after that it's locked. For someone you added by hand, change their grade under Players.</li>
     <li>Keyboard: Space = big gold button, S = surprise, Q = join QR, arrow keys = next / back, Esc = close a panel.</li>
     <li>After a test run, use Reset → “Clear everything.” That also makes a new room code, so test players can’t wander back in.</li></ol>`;
  } else if(drawer==="reset"){
    d.innerHTML = `<h3>Reset</h3><p style="margin-bottom:12px">Use this after your test run. Scores, report cards and progress go back to zero.</p>
     <div class="surs"><button id="rs1">New game, keep the players</button><button class="sur" id="rs2">Clear everything, new room code</button><button class="ghost" data-dr="reset">Cancel</button></div>`;
  }
  d.insertAdjacentHTML("afterbegin", `<button class="ghost dclose" data-dr="${drawer}" aria-label="Close this panel">Close ✕</button>`);
}
function qrSVG(text, px){ try{ if(!window.qrcode) return ""; const q=qrcode(0,"M"); q.addData(text); q.make(); const n=q.getModuleCount(), m=2; let d=""; for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(q.isDark(y,x)) d+=`M${x+m} ${y+m}h1v1h-1z`; return `<svg viewBox="0 0 ${n+2*m} ${n+2*m}" width="${px}" height="${px}" role="img" aria-label="QR code: scan to join the game" shape-rendering="crispEdges" style="background:#fff;display:block"><path d="${d}" fill="#071033"/></svg>`; }catch(e){ return ""; } }
const joinLink = () => BASE_URL + "?room=" + S.code;
let qrCache={k:"",v:""};
function drawQR(){ const q=$("#qr"); if(!q || !S) return; const k=joinLink(); if(qrCache.k!==k) qrCache={k, v:qrSVG(k,170)}; q.innerHTML=qrCache.v; }
function qrOverlay(){
  let o=$("#qrov"); if(!o){ o=document.createElement("div"); o.id="qrov"; document.body.appendChild(o); }
  if(!S.qr){ o.hidden=true; o.innerHTML=""; o.dataset.code=""; return; }
  o.hidden=false; if(o.dataset.code===S.code && o.innerHTML) return; o.dataset.code=S.code;
  o.innerHTML=`<div class="qrcard">${qrSVG(joinLink(), 300)}<div><p class="kick">Scan to join</p><p class="disp" style="font-size:clamp(40px,6vw,80px);color:var(--gold);letter-spacing:.08em">${esc(S.code)}</p><p style="font-weight:800">${esc(BASE_URL.replace(/^https?:\/\//,""))}</p><p class="mute" style="font-weight:800;margin-top:8px">Type your name, the room code, your grade, and pick a racer.</p></div></div>`;
}

/* player screens */
const myGr = () => gClamp(P?.gr || S?.ro?.[me]?.gr || 3);
const gpickHTML = sel => `<div class="gpick">${GR.map((g,i)=>`<button type="button" data-gr="${i+1}" aria-pressed="${sel===i+1}">${g}</button>`).join("")}</div>`;
function renderPlayer(){
  $("#top").hidden=true; $("#ctl").hidden=true; $("#drawer").hidden=true;
  const s=stepOf();
  const mineAns = P?.q && P.q.id===s.id;
  const extra = s.t==="game" ? [S.turn, S.bp, myRollSent()?P.br.n:0, (C&&C.turn===S.turn)?(C.done?"d":"p")+(C.opened?"o":""):"", S.over?1:0].join(",") : s.t==="raffle" ? S.raf.d.length+":"+(!!spinData) : (s.t==="bring" ? String((S.bw[s.id]||[]).includes(me)) : "");
  const key = [joined, S.step, S.ph, mineAns?(s.t==="mc"?"a":"f"):"", extra, P?.gr, pickGr, P?.ch, P?.sk, (myFace||"").length].join("|");
  if(key!==viewKey){ viewKey=key; $("#app").innerHTML = pHTML(s); bindPlayer(); }
  patchPlayer();
}
function myTeam(){ return S.ro[me]?.tm; }
function pHead(){
  const tm=myTeam(), st=standings(), rank=st.findIndex(x=>x.id===me), s=stepOf(), lockG=s.t!=="lobby";
  return `<div class="phead"><span class="nm">${esc(P?.n||"")}</span><button class="grbtn" id="pgr" ${lockG?"disabled":""} aria-label="Change grade">${esc(gName(myGr()))}</button>${tm?`<span class="tchip ${tm}" id="ptm">${esc(S.teams[tm])}</span>`:'<span class="mute" id="ptm">Joining…</span>'}<span class="pscore" id="psc">${S.pts[me]||0}</span><span class="mute" id="prk" style="font-weight:800">${rank>=0?`#${rank+1}`:""}</span><button class="ghost mutebtn" id="pmute">${muted?"Sound off":"Sound on"}</button></div>`;
}
function pHTML(s){
  if(!joined) return pJoin();
  const warn = "";
  if(pickGr) return `<div class="pv">${pHead()}<div class="pcard"><h2>Pick your grade</h2><p class="mute" style="font-weight:800">Picked the wrong grade? Fix it here before the show starts.</p>${gpickHTML(myGr())}<button class="ghost" id="pgx">Keep ${esc(gName(myGr()))}</button></div></div>`;
  let body="";
  if(s.t==="lobby") body = `<div class="pcard" style="text-align:center;justify-items:center"><h1>You're in!</h1><div class="me-big">${who(me,92)}</div>
     <p style="font-weight:800">Put your face on your character!</p>
     <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="gold" id="cam">Take a selfie</button><label class="ghost filebtn">Use a photo<input type="file" accept="image/*" id="selfie"></label>${myFace?'<button class="ghost" id="noface">Remove my face</button>':""}</div>
     <p class="mute" style="font-weight:800">Watch the big screen. The game starts soon.</p></div>
     <div class="pcard"><h2>Change your look</h2>${pickerHTML(P.ch, P.sk||0)}</div>`;
  else if(s.t==="title") body = `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(s.h)}</p><h1>${esc(s.n)}</h1>${s.x2?'<span class="x2" style="margin:0">Double points</span>':""}<p style="font-weight:800">${esc(s.d)}</p><p class="joke">${esc(JOKES[S.step%JOKES.length])}</p></div>`;
  else if(s.t==="game") body = pGame();
  else if(s.t==="mc") body = pMC(s);
  else if(isDrill(s)) body = pDrill(s);
  else if(s.t==="awards") body = pAwards();
  else if(s.t==="list") body = pList(s);
  else if(s.t==="board") body = pBoard();
  else if(s.t==="final") body = pFinal();
  else if(s.t==="reports") body = `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">Your report card</p>${rcHTML(me) || '<p>No report card this time.</p>'}<p style="font-weight:800">The raffle starts next. You have ${tickets(S.pts[me]||0)} ticket${tickets(S.pts[me]||0)===1?"":"s"}.</p></div>`;
  else if(s.t==="raffle") body = pRaffle();
  else if(s.t==="bring"){ const won=(S.bw[s.id]||[]).includes(me); body = `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">Bring me!</p><h1>${esc(s.item)}</h1><p style="font-weight:800">Grab it and hold it up to your camera. First one the host sees wins 30 points.</p>${won?'<p class="res ok">+30! Nice grab.</p>':mascot()}</div>`; }
  return `<div class="pv">${pHead()}${warn}${body}</div>`;
}
function pickerHTML(ch, sk){ return `<div class="picker"><div class="chpick">${CHK.map(k=>`<button type="button" data-ch="${k}" aria-pressed="${ch===k}" aria-label="${CH[k].n}">${charX(k,null,40,sk)}<small>${CH[k].n}</small></button>`).join("")}</div><div class="skins"><span>Skin</span>${SKINS.map((c,i)=>`<button type="button" data-sk="${i}" aria-pressed="${(+sk||0)===i}" aria-label="Skin tone ${i+1}" style="background:${c}"></button>`).join("")}</div></div>`; }
let JD=null;
function jd(){ if(!JD){ const s=store.get("rcr-me",{})||{}, qc=(new URLSearchParams(location.search).get("room")||"").toUpperCase(); JD={n:s.n||"", c:qc||s.c||"", gr:+s.gr||0, ch:s.ch||"", sk:+s.sk||0}; } return JD; }
const joinFace = () => `<div class="joinface"><div class="joinme" id="joinme">${charX(jd().ch||CHK[0], myFace, 64, jd().sk)}</div><div style="display:grid;gap:8px;justify-items:start"><span style="font-weight:800">Put your face on your character <span class="mute">(optional)</span></span><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="gold" id="cam">Take a selfie</button><label class="ghost filebtn">Use a photo<input type="file" accept="image/*" id="selfie"></label>${myFace?'<button type="button" class="ghost" id="noface">Remove</button>':""}</div></div></div>`;
function pJoin(){
  const J=jd(), n=J.n, c=J.c, saved={gr:J.gr, ch:J.ch, sk:J.sk};
  return `<div class="pv"><div class="pcard" style="justify-items:center;text-align:center"><h1>Brain Blast</h1>${mascot()}<p style="font-weight:800">A board game adventure for grades 1 to 8. Pick your grade so your questions are made for you. Every question is worth the same.</p></div>
   <form class="pcard" id="jf" novalidate>
    <label style="display:grid;gap:6px;font-weight:800">Your name<input id="jn" maxlength="24" autocomplete="off" data-1p-ignore data-lpignore="true" value="${esc(n)}"></label>
    <label style="display:grid;gap:6px;font-weight:800">Room code<input id="jc" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="4 letters from the host's screen" value="${esc(c)}" style="text-transform:uppercase;letter-spacing:.1em"></label>
    <div style="display:grid;gap:6px"><span style="font-weight:800">Your grade</span>${gpickHTML(+saved.gr||0)}</div>
    <div style="display:grid;gap:6px"><span style="font-weight:800">Pick your character</span>${pickerHTML(saved.ch||"", +saved.sk||0)}</div>
    ${joinFace()}
    <p class="err" id="jerr"></p>
    <button class="gold" type="submit" style="font-size:20px">Join the game</button>
   </form></div>`;
}
function pMC(s){
  const open=S.ph==="open", rev=S.ph==="reveal", mine=P.q&&P.q.id===s.id?P.q.c:null, r=S.res?.[me];
  const gr = gClamp((rev && r?.gr) || (P.q && P.q.id===s.id && P.q.gr) || myGr()), qq=qOf(s,gr);
  const cls = i => rev ? (i===qq.a?"right":(i===mine?"wrong":"")) : (i===mine?"mine":"");
  let foot="";
  if(S.ph==="ready") foot = `<p class="mute" style="font-weight:800;text-align:center">Read it now. The timer starts in a moment.</p>`;
  if(open) foot = mine!=null ? `<p style="font-weight:900;text-align:center">Locked in: ${LET[mine]}. Fingers crossed.</p>` : "";
  if(rev){
    const ok = r ? r.ok : (mine===qq.a);
    foot = mine==null ? `<p class="res no">Too slow!</p>` : `<p class="res ${ok?"ok":"no"}">${ok?`Correct! +${r?.p ?? "…"}`:"Not quite"}</p>`;
    foot += `<p style="font-weight:800">${esc(qq.w)}</p>`;
  }
  return `<div class="pcard"><p class="kick">${esc(s.r)} · ${esc(gName(gr))}</p><h2>${esc(qq.q)}</h2>
   ${open?timerHTML():""}
   <div class="pch">${qq.c.map((c,i)=>`<button data-c="${i}" class="${cls(i)}" ${open&&mine==null?"":"disabled"}><b>${LET[i]}</b>${esc(c)}</button>`).join("")}</div>${foot}</div>`;
}
function pList(s){
  const open=S.ph==="open", rev=S.ph==="reveal", r=S.res?.[me];
  const gr = gClamp((rev && r?.gr) || (P.q && P.q.id===s.id && P.q.gr) || myGr()), qq=qOf(s,gr);
  let mid="";
  if(S.ph==="ready") mid = `<p class="mute" style="font-weight:800">Get ready to type up to 3 answers. Every answer on the list scores.</p>`;
  if(open) mid = `${timerHTML()}<form class="grow2" id="gf" novalidate><input id="gi" maxlength="40" placeholder="Type an answer" autocomplete="off" enterkeyhint="send"><button class="gold" type="submit">Send</button></form><p class="err" id="gerr"></p><div class="gl" id="myg"></div>`;
  if(rev){
    const hits = new Set(r?.h||[]);
    const others = qq.a.map((a,i)=>i).filter(i=>!hits.has(i)).sort(()=>Math.random()-.5).slice(0,6).map(i=>qq.a[i].x);
    mid = `<p class="res ${r?.p?"ok":"no"}">${r?.p?`+${r.p} points`:(r?.a?"No matches this time":"You sat this one out")}</p><div class="gl" id="myg"></div>${others.length?`<p style="font-weight:800">Other answers on the list: ${esc(others.join(", "))}${qq.a.length-hits.size>6?", and more":""}.</p>`:""}`;
  }
  return `<div class="pcard"><p class="kick">${esc(s.r)} · ${esc(gName(gr))}</p><h2>${esc(qq.q)}</h2>${mid}</div>`;
}
function pBoard(){
  const tt=teamTotals(), st=standings(), rank=st.findIndex(x=>x.id===me);
  return `<div class="pcard" style="text-align:center"><p class="kick">Scoreboard</p><h1>${rank>=0?`You're #${rank+1}`:"Scoreboard"}</h1>
   <div class="bars" style="text-align:left">${["A","B"].map(t=>`<div class="bar ${t}"><span>${esc(S.teams[t])}</span><b>${tt[t]}</b></div>`).join("")}</div>
      <p class="joke">${esc(JOKES[(S.step+3)%JOKES.length])}</p></div>`;
}
function pFinal(){
  const st = S.turn ? boardRank().map(id=>({id})) : standings(), i=st.findIndex(x=>x.id===me), tk=tickets(S.pts[me]||0), b=+S.prize.base||0;
  return `<div class="pcard" style="text-align:center;justify-items:center;position:relative;overflow:hidden">${confetti()}<p class="kick">Final results</p><h1>${i>=0?`You finished #${i+1}`:"Thanks for playing!"}</h1>
   <p class="win disp" style="font-size:clamp(22px,6vw,30px)">${esc(winLine())}</p>${mascot()}
   <p style="font-weight:800">${b>0?`You're taking home at least $${esc(b)}. `:""}Trophies are next, then the grand raffle. You have ${tk} raffle ticket${tk===1?"":"s"}.</p></div>`;
}
function pRaffle(){
  const items=rafItems(S.prize), done=S.raf.d.length>=items.length && !spinData;
  const x=prizes().find(v=>v.id===me), tk=tickets(S.pts[me]||0);
  const last = S.raf.d.length && !spinData ? S.raf.d[S.raf.d.length-1] : null;
  return `<div class="pcard" style="text-align:center;justify-items:center;position:relative;overflow:hidden">${done?confetti():""}<p class="kick">Grand raffle · you have ${tk} ticket${tk===1?"":"s"}</p>
   <div style="background:var(--gold);color:#2b1b00;border-radius:18px;padding:16px;width:100%"><p style="font-weight:900">${spinData?`Drawing: ${esc(spinData.l)}…`:(done?"All prizes drawn!":"Waiting for the next draw…")}</p><h2 id="drum" style="font-size:clamp(28px,8vw,44px)">${spinData?"…":(last?esc(last.n):"?")}</h2></div>
   <div class="ranks" style="width:100%;text-align:left">${rafList()}</div>
   ${done && x ? `${x.wl.length?`<p style="font-weight:900">You won: ${esc(x.wl.join(", "))}</p>`:""}${x.amt>0?`<p class="res ok">Your cash: $${x.amt}</p>`:""}<p style="font-weight:800">Game over. GG!</p>` : ""}</div>`;
}
function patchPlayer(){
  if(!joined || pickGr) return;
  drawDrill(); if(stepOf().t==="game" && S.bp==="play") drawC();
  const tm=myTeam(), e=$("#ptm");
  if(e && tm){ e.className=`tchip ${tm}`; e.textContent=S.teams[tm]; }
  const sc=$("#psc"); if(sc) sc.textContent = S.pts[me]||0;
  const st=standings(), rank=st.findIndex(x=>x.id===me), rk=$("#prk"); if(rk) rk.textContent = rank>=0?`#${rank+1}`:"";
  const s=stepOf(), g=$("#myg");
  if(g && s.t==="list"){
    const mine = P.q && P.q.id===s.id ? (P.q.g||[]) : [];
    const gr = gClamp((S.ph==="reveal" && S.res?.[me]?.gr) || (P.q && P.q.id===s.id && P.q.gr) || myGr());
    const hits = S.ph==="reveal" ? mine.map(v=>bestTile(v,qOf(s,gr).a)>=0) : [];
    g.innerHTML = mine.map((v,i)=>`<span class="${hits[i]?"hit":""}">${esc(v)}</span>`).join("") + (S.ph==="open" ? `<span class="mute" style="background:none">${3-mine.length} left</span>` : "");
    const gi=$("#gi"); if(gi && mine.length>=3){ gi.disabled=true; gi.placeholder="All 3 answers in!"; }
  }
  if(S.ph==="reveal" && s.t==="mc"){ const r=S.res?.[me], resEl=document.querySelector(".res.ok"); if(resEl && r?.p!=null) resEl.textContent=`Correct! +${r.p}`; }
}

/* ---------- selfie heads (same engine as the party game) ---------- */
let CR=null,CAM=null;const OV={x:74,y:36,w:372,h:447};
function stopCam(){if(CAM){try{CAM.getTracks().forEach(t=>t.stop());}catch(e){}CAM=null;}}
function closeCrop(){stopCam();const d=$("#crop");if(d)d.remove();if(CR&&CR.url)URL.revokeObjectURL(CR.url);CR=null;["selfie","selfie2"].forEach(id=>{const i=$("#"+id);if(i)i.value="";});}
function cropShell(inner){closeCrop();const d=document.createElement("div");d.id="crop";d.innerHTML=`<div class="box">${inner}</div>`;document.body.appendChild(d);return d;}
const pickLabel=t=>`<label class="ghost" style="display:inline-grid;place-items:center;border-radius:16px;padding:8px 14px;font-weight:900;font-size:17px;min-height:46px;cursor:pointer;border:3px solid rgba(255,255,255,.4)">${t}<input type="file" accept="image/*" id="selfie2" style="position:absolute;width:1px;height:1px;opacity:0"></label>`;
async function openCam(){loadSeg().catch(()=>{});cropShell(`<h2 style="text-align:center">Put your face in the circle</h2><p style="text-align:center;margin:-4px 0 8px;font-size:20px;font-weight:900;color:var(--gold)">Crazy faces encouraged! 🤪</p><div class="camwrap"><video id="camv" playsinline muted autoplay></video><div class="camring"></div></div><p id="camerr" style="font-size:17px;text-align:center;min-height:1.2em"></p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="ghost" id="cropx">Cancel</button><button class="gold bigbtn" id="camshot" style="font-size:22px">Take photo</button></div>${pickLabel("Use a photo instead")}`);
 try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("no camera");CAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:720},height:{ideal:720}},audio:false});const v=$("#camv");if(!v){stopCam();return;}v.srcObject=CAM;await v.play().catch(()=>{});}
 catch(e){const m=$("#camerr");if(m)m.textContent="The camera didn't open. Allow the camera for this page, or tap Use a photo instead.";const b=$("#camshot");if(b)b.disabled=true;}}
function camShot(){const v=$("#camv");if(!v||!v.videoWidth){toast("The camera isn't ready yet. Try again in a second.");return;}const m=Math.min(v.videoWidth,v.videoHeight),c=document.createElement("canvas");c.width=c.height=m;const x=c.getContext("2d");x.translate(m,0);x.scale(-1,1);x.drawImage(v,(v.videoWidth-m)/2,(v.videoHeight-m)/2,m,m,0,0,m,m);stopCam();sfx("click");startCut(c,null);}
function openCrop(file){const url=URL.createObjectURL(file),img=new Image();img.onload=()=>startCut(img,url);img.onerror=()=>{URL.revokeObjectURL(url);toast("That photo didn't load. Try another one.");};img.src=url;}
function cropStart(img,url,z0){cropShell(`<h2 style="text-align:center">Looking good?</h2><div class="cropwrap"><canvas id="cropc" width="520" height="520"></canvas><div class="ovl"></div></div><p style="font-size:17px;text-align:center">Drag and zoom so your face fills the oval.</p><input type="range" id="cropz" min="100" max="300" value="${Math.round(z0*100)}"><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="ghost" id="camagain">Retake</button><button class="gold bigbtn" id="cropok" style="font-size:22px">Use this photo</button></div>`);
 CR={img,url,z:z0,ox:0,oy:0,base:520/Math.min(img.width,img.height)};drawCrop();
 const c=$("#cropc");let drag=null;c.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,ox:CR.ox,oy:CR.oy};try{c.setPointerCapture(e.pointerId);}catch(_){}});c.addEventListener("pointermove",e=>{if(!drag||!CR)return;const k=520/c.getBoundingClientRect().width;CR.ox=drag.ox+(e.clientX-drag.x)*k;CR.oy=drag.oy+(e.clientY-drag.y)*k;drawCrop();});c.addEventListener("pointerup",()=>drag=null);c.addEventListener("pointercancel",()=>drag=null);
 $("#cropz").addEventListener("input",e=>{if(CR){CR.z=+e.target.value/100;drawCrop();}});
 $("#cropok").addEventListener("click",ev=>{ev.stopPropagation();finishCrop();});}
function cropGeom(){const sc=CR.base*CR.z,w=CR.img.width*sc,h=CR.img.height*sc,mx=Math.max(0,(w-520)/2),my=Math.max(0,(h-520)/2);CR.ox=Math.max(-mx,Math.min(mx,CR.ox));CR.oy=Math.max(-my,Math.min(my,CR.oy));return {x:(520-w)/2+CR.ox,y:(520-h)/2+CR.oy,w,h};}
function drawCrop(){const c=$("#cropc");if(!c||!CR)return;const x=c.getContext("2d"),g=cropGeom();x.fillStyle="#000";x.fillRect(0,0,520,520);x.drawImage(CR.img,g.x,g.y,g.w,g.h);}
const MP_CDN="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/",SEG_MODEL="https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite";
let segP=null,PENDING=null;
function loadSeg(){if(segP)return segP;segP=(async()=>{const v=await import(MP_CDN+"vision_bundle.mjs");const fs=await v.FilesetResolver.forVisionTasks(MP_CDN+"wasm");return await v.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:SEG_MODEL,delegate:"CPU"},runningMode:"IMAGE",outputCategoryMask:false,outputConfidenceMasks:true});})();segP.catch(()=>{segP=null;});return segP;}
async function cutHead(cv){const seg=await Promise.race([loadSeg(),new Promise((_,rj)=>setTimeout(()=>rj(new Error("slow")),40000))]);
 const res=seg.segment(cv),cm=res.confidenceMasks;const W=cm[0].width,Hh=cm[0].height,hair=cm[1].getAsFloat32Array(),fc=cm[3].getAsFloat32Array(),acc=cm[5]?cm[5].getAsFloat32Array():null;
 let fx0=W,fy0=Hh,fx1=-1,fy1=-1,fn=0;for(let i=0;i<W*Hh;i++){if(fc[i]>.5){const x=i%W,y=(i/W)|0;if(x<fx0)fx0=x;if(x>fx1)fx1=x;if(y<fy0)fy0=y;if(y>fy1)fy1=y;fn++;}}
 if(fn<W*Hh*.006||fx1<0){try{cm.forEach(m=>m.close());}catch(e){}throw new Error("noface");}
 const fw=fx1-fx0+1,fh=fy1-fy0+1,hx0=fx0-.38*fw,hx1=fx1+.38*fw,hy0=fy0-.6*fh,hy1=fy1+.1*fh,ecx=(hx0+hx1)/2,ecy=(hy0+hy1)/2,erx=(hx1-hx0)/2,ery=(hy1-hy0)/2;
 const al=new Uint8ClampedArray(W*Hh*4);
 for(let i=0;i<W*Hh;i++){const x=i%W,y=(i/W)|0;let p=hair[i]+fc[i]+(acc?acc[i]*.6:0);p=Math.max(0,Math.min(1,(p-.3)/.35));const d=Math.hypot((x-ecx)/erx,(y-ecy)/ery);const e=d<.9?1:d>1.08?0:(1.08-d)/.18;al[i*4+3]=Math.round(p*e*255);}
 try{cm.forEach(m=>m.close());}catch(e){}
 let bw=(hx1-hx0)*.98,bh=(hy1-hy0)*.98,cx=ecx,cy=ecy;if(bw/bh>5/6)bh=bw*6/5;else bw=bh*5/6;
 const kx=cv.width/W,ky=cv.height/Hh,sx=(cx-bw/2)*kx,sy=(cy-bh/2)*ky,sw=bw*kx,sh=bh*ky;
 const mc=document.createElement("canvas");mc.width=W;mc.height=Hh;mc.getContext("2d").putImageData(new ImageData(al,W,Hh),0,0);
 const o=document.createElement("canvas");o.width=160;o.height=192;const ox=o.getContext("2d");ox.fillStyle="#c9a27e";ox.fillRect(0,0,160,192);ox.drawImage(cv,sx,sy,sw,sh,0,0,160,192);
 const m=document.createElement("canvas");m.width=160;m.height=192;const mx=m.getContext("2d");mx.imageSmoothingQuality="high";mx.drawImage(mc,(cx-bw/2),(cy-bh/2),bw,bh,0,0,160,192);
 let q=.8,j=o.toDataURL("image/jpeg",q);while(j.length>30000&&q>.4){q-=.1;j=o.toDataURL("image/jpeg",q);}
 const mk=m.toDataURL("image/png");if(mk.length>40000)throw new Error("mask too big");return j+"|"+mk;}
function applyFace(d){myFace=d;store.set("rcr-face",d);sendFace();vib(60);sfx("ding");toast("Looking good! Check the big screen.");viewKey="";render();}
function showCut(face){PENDING=face;
 cropShell(`<h2 style="text-align:center">Here's you!</h2><div class="cutprev">${charX((P||jd()).ch||CHK[0], face, 110, (P||jd()).sk)}</div><p style="font-size:17px;text-align:center">Your head goes on your character.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="ghost" id="camagain">Retake</button><button class="gold bigbtn" id="cutok" style="font-size:22px">Use it!</button></div>`);}
async function startCut(src,url){cropShell(`<h2 style="text-align:center">Cutting out your head…</h2><div class="spin" aria-hidden="true"></div><p style="font-size:17px;text-align:center">This takes a few seconds the first time.</p><button class="ghost" id="cropx">Cancel</button>`);
 const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height,k=Math.min(1,720/Math.max(sw,sh)),cv=document.createElement("canvas");cv.width=Math.round(sw*k);cv.height=Math.round(sh*k);cv.getContext("2d").drawImage(src,0,0,cv.width,cv.height);
 let cut=null;try{cut=await cutHead(cv);}catch(e){cut=null;}
 if(!$("#crop"))return;
 if(cut&&FACE_RE.test(cut)&&cut.length<88000){if(url)URL.revokeObjectURL(url);showCut(cut);return;}
 toast("We couldn't find a face. Frame it in the oval instead.");cropStart(src,url,1.25);}
function finishCrop(){finishOval();}
function finishOval(){if(!CR)return;let d="";try{const g=cropGeom(),o=document.createElement("canvas");o.width=160;o.height=192;const x=o.getContext("2d"),k=160/OV.w;x.fillStyle="#fff";x.fillRect(0,0,160,192);x.drawImage(CR.img,(g.x-OV.x)*k,(g.y-OV.y)*k,g.w*k,g.h*k);let q=.82;d=o.toDataURL("image/jpeg",q);while(d.length>45000&&q>.4){q-=.12;d=o.toDataURL("image/jpeg",q);}}catch(e){d="";}
 closeCrop();if(!FACE_RE.test(d)){toast("Sorry, that photo didn't work. Try again.");return;}applyFace(d);}
document.addEventListener("change",ev=>{if(ev.target&&(ev.target.id==="selfie"||ev.target.id==="selfie2")&&ev.target.files&&ev.target.files[0])openCrop(ev.target.files[0]);});

/* ---------- player actions ---------- */
function sendAns(){
  if(!P) return;
  store.set("rcr-me", P);
  if(connected) send("a", {pid:me, n:P.n, gr:P.gr, ch:P.ch, sk:P.sk||0, q:P.q, r:P.r, br:P.br, bc:P.bc});
}
setInterval(()=>{ if(!isHost && joined && connected) sendAns(); }, 3000);
function joinWait(){
  if(S) return;
  $("#boot").hidden=false; $("#app").innerHTML=""; bootMsg(`Joining room ${P.c}…`);
  setTimeout(()=>{ if(joined && !S){ bootMsg(`Can't find room ${P.c} yet. Check the 4-letter code on the host's screen.`); $("#rejoin").hidden=false; } }, 7000);
}
function doJoin(n, gr, c, ch, sk){
  audioInit();
  const old=store.get("rcr-me",{})||{};
  P = {n, gr, c, ch, sk:sk||0, q:(old.c===c && old.q)||null};
  joined = true; S=null; viewKey="";
  store.set("rcr-me", P);
  connect(c, ()=>{ sendAns(); if(myFace) setTimeout(sendFace, 600); }); sfx("join"); joinWait(); render();
}
function setGrade(gr){
  if(!P) return;
  P = {...P, gr:gClamp(gr)}; pickGr=false;
  sendAns(); sfx("click"); viewKey=""; render();
}
function pickChoice(i){
  const s=stepOf(); if(S.ph!=="open" || (P.q && P.q.id===s.id && P.q.c!=null)) return;
  if(remaining()<=0) return;
  P.q = {id:s.id, c:i, g:[], ms:Date.now()-localStart, t:Date.now(), gr:myGr()};
  sfx("click"); sendAns(); render();
}
function addGuess(txt){
  const s=stepOf(), err=$("#gerr");
  txt = String(txt||"").trim().slice(0,40);
  if(!txt){ if(err) err.textContent="Type an answer first."; return false; }
  if(S.ph!=="open"){ if(err) err.textContent="Time's up for this one."; return false; }
  if(!P.q || P.q.id!==s.id) P.q = {id:s.id, c:null, g:[], ms:0, t:0, gr:myGr()};
  const g = P.q.g || [];
  if(g.length>=3){ if(err) err.textContent="That's all 3 answers."; return false; }
  if(g.some(v=>norm(v)===norm(txt))){ if(err) err.textContent="You already said that one."; return false; }
  P.q = {...P.q, g:[...g, txt], t:Date.now()};
  if(err) err.textContent="";
  sfx("click"); sendAns(); patchPlayer();
  return true;
}
function bindPlayer(){
  const jf=$("#jf");
  if(jf){
    const J=jd(); let gr=J.gr, ch=J.ch, sk=J.sk;
    const redraw=()=>{ J.ch=ch; J.sk=sk; const w=jf.querySelector(".picker"); if(w) w.outerHTML=pickerHTML(ch,sk); const m=$("#joinme"); if(m) m.innerHTML=charX(ch||CHK[0], myFace, 64, sk); bindPick(); };
    const bindPick=()=>{ jf.querySelectorAll("[data-ch]").forEach(b=>b.addEventListener("click",()=>{ ch=b.dataset.ch; $("#jerr").textContent=""; sfx("click"); redraw(); }));
      jf.querySelectorAll("[data-sk]").forEach(b=>b.addEventListener("click",()=>{ sk=+b.dataset.sk; sfx("click"); redraw(); })); };
    bindPick();
    jf.querySelectorAll("[data-gr]").forEach(b=>b.addEventListener("click",()=>{ gr=+b.dataset.gr; J.gr=gr; jf.querySelectorAll("[data-gr]").forEach(x=>x.setAttribute("aria-pressed", String(x===b))); $("#jerr").textContent=""; }));
    $("#jn").addEventListener("input",e=>{ J.n=e.target.value; $("#jerr").textContent=""; });
    $("#jc").addEventListener("input",e=>{ J.c=e.target.value; $("#jerr").textContent=""; });
    jf.addEventListener("submit",ev=>{ ev.preventDefault(); const n=$("#jn").value.trim(), c=$("#jc").value.replace(/^\s*room\s*/i,"").replace(/[^A-Za-z]/g,"").toUpperCase();
      if(!n){ $("#jerr").textContent="Type your name first."; return; }
      if(!/^[A-Z]{4}$/.test(c)){ $("#jerr").textContent="The room code is 4 letters. It's on the host's screen."; return; }
      if(!(gr>=1&&gr<=8)){ $("#jerr").textContent="Pick your grade."; return; }
      if(!CH[ch]){ $("#jerr").textContent="Pick your racer."; return; }
      doJoin(n.slice(0,24), gr, c, ch, sk); });
  }
  const gf=$("#gf");
  if(gf){ const gi=$("#gi"); gi.addEventListener("input",()=>{ const e=$("#gerr"); if(e) e.textContent=""; }); gf.addEventListener("submit",ev=>{ ev.preventDefault(); if(addGuess(gi.value)){ gi.value=""; gi.focus(); } }); }
}

/* ---------- clicks ---------- */
document.addEventListener("click", ev => {
  const t = ev.target.closest("button"); if(!t) return;
  if(t.id==="rejoin"){ joined=false; S=null; P=null; if(chn){ try{ sb.removeChannel(chn); }catch(e){} chn=null; } connected=false; $("#rejoin").hidden=true; viewKey=""; render(); return; }
  if(t.id==="gostart"){ audioInit(); stageArmed=true; $("#gate").hidden=true; stageHello(); sfxPlay("fan"); return; }
  if(isStage) return;
  if(t.id==="pmute" || t.id==="mute"){ muted=!muted; t.textContent = muted?"Sound off":"Sound on"; if(!muted) audioInit(); return; }
  if(!isHost){
    if(t.id==="die"){ doRoll(); return; }
    if(t.id==="openchest"){ openChest(); return; }
    if(t.dataset.k){ if(S && stepOf().t==="game") cPress(t.dataset.k); else press(t.dataset.k); return; }
    if(t.dataset.pick!=null){ if(S && stepOf().t==="game") cChoose(+t.dataset.pick); else choose(+t.dataset.pick); return; }
    if(t.id==="cam" || t.id==="camagain"){ openCam(); return; }
    if(t.id==="camshot"){ camShot(); return; }
    if(t.id==="cropx"){ closeCrop(); return; }
    if(t.id==="cropok"){ return; }
    if(t.id==="cutok"){ const f=PENDING; PENDING=null; closeCrop(); if(f) applyFace(f); return; }
    if(t.id==="noface"){ myFace=null; store.del("rcr-face"); sendFace(); viewKey=""; render(); return; }
    if(joined && S && stepOf().t==="lobby" && !t.closest("#jf")){
      if(t.dataset.ch && CH[t.dataset.ch]){ P={...P, ch:t.dataset.ch}; sendAns(); sfx("click"); vib(20); viewKey=""; render(); return; }
      if(t.dataset.sk!=null){ P={...P, sk:+t.dataset.sk}; sendAns(); sfx("click"); viewKey=""; render(); return; }
    }
    if(t.dataset.c!=null){ pickChoice(+t.dataset.c); return; }
    if(t.id==="pgr"){ if(stepOf().t!=="lobby") return; pickGr=!pickGr; viewKey=""; render(); return; }
    if(t.id==="pgx"){ pickGr=false; viewKey=""; render(); return; }
    if(pickGr && t.dataset.gr){ setGrade(+t.dataset.gr); return; }
    return;
  }
  audioInit();
  if(t.id==="pr"){ const p=primary(); if(p) p.f(); return; }
  if(t.id==="bk"){ goStep(S.step-1); return; }
  if(t.id==="bsur"){ surprise(); return; }
  if(t.id==="bqr"){ S.qr=!S.qr; save(); return; }
  if(t.id==="openstage"){ const w=window.open(location.pathname+"#stage","rcrstage","width=1280,height=760"); if(!w) toast("Your browser blocked the pop-up. Allow pop-ups for this site, then click again."); return; }
  if(t.dataset.dr){ drawer = drawer===t.dataset.dr ? null : t.dataset.dr; renderDrawer(); return; }
  if(t.dataset.su){ surprise(t.dataset.su); return; }
  if(t.dataset.world){ if(WORLDS[t.dataset.world] && !S.turn){ S.world=t.dataset.world; save(); renderDrawer(); } return; }
  if(t.dataset.turns){ S.turns=+t.dataset.turns; save(); renderDrawer(); return; }
  if(t.dataset.mx){ const k=t.dataset.mx, on=S.mix.includes(k); if(on && S.mix.length===1){ toast("Keep at least one subject on."); return; } S.mix = on ? S.mix.filter(x=>x!==k) : [...S.mix, k]; save(); renderDrawer(); return; }
  if(t.dataset.mxall){ const v=t.dataset.mxall; S.mix = v==="math" ? ["math"] : v==="nomath" ? ALLMIX.filter(x=>x!=="math") : ALLMIX.slice(); save(); renderDrawer(); return; }
  if(t.dataset.bw){ bringToggle(t.dataset.bw); return; }
  if(t.dataset.rdel!=null){ const r=[...(S.prize.raf||[])]; r.splice(+t.dataset.rdel,1); S.prize.raf=r; save(); renderDrawer(); return; }
  if(t.id==="radd"){ S.prize.raf=[...(S.prize.raf||[]), {l:"New prize",c:0}]; save(); renderDrawer(); return; }
  if(t.dataset.bp){ bump(t.dataset.bp, +t.dataset.v); return; }
  if(t.dataset.sw){ swapTeam(t.dataset.sw); return; }
  if(t.dataset.rm){ removeP(t.dataset.rm); return; }
  if(t.id==="shuf"){ shuffleTeams(); renderDrawer(); return; }
  if(t.id==="madd"){
    const n=$("#mname").value.trim(), gr=gClamp($("#mgr").value);
    if(!n){ $("#merr").textContent="Type a name first."; return; }
    const id="m-"+Date.now().toString(36);
    S.ro[id]={n:n.slice(0,24), gr, tm:pickTeam(), m:true}; save(); renderDrawer(); return;
  }
  if(t.id==="copyp"){
    const txt=payoutText();
    navigator.clipboard.writeText(txt).then(()=>toast("Prize list copied.")).catch(()=>{ const fb=$("#copyfb"); fb.hidden=false; fb.value=txt; fb.select(); toast("Copy blocked here. Select the text below and copy it."); });
    return;
  }
  if(t.id==="rs1"){ const keep={teams:S.teams, prize:S.prize, ro:S.ro, rev:S.rev, kick:S.kick, code:S.code}; S={...fresh(), ...keep}; for(const k in ANS) delete ANS[k].q; drawer=null; save(); return; }
  if(t.id==="rs2"){ hardReset(); return; }
});
document.addEventListener("input", ev => {
  if(!isHost) return;
  const t=ev.target;
  if(t.id==="mname"){ $("#merr").textContent=""; }
  if(t.dataset.gsel){ const r=S.ro[t.dataset.gsel]; if(r){ r.gr=gClamp(t.value); dirty(); } return; }
  if(t.id==="tnameA"||t.id==="tnameB"){ const k=t.id.slice(-1); S.teams[k]=t.value.trim().slice(0,28)||(k==="A"?"Team A":"Team B"); $("#tnA").textContent=S.teams.A; $("#tnB").textContent=S.teams.B; dirty(); }
  if(t.dataset.rl!=null || t.dataset.rc!=null){ const i=+(t.dataset.rl ?? t.dataset.rc); const r=[...(S.prize.raf||[])]; if(!r[i]) return; r[i]={...r[i]}; if(t.dataset.rl!=null) r[i].l=t.value.slice(0,60); else r[i].c=Math.max(0,Math.round(+t.value||0)); S.prize.raf=r; const e=$("#pzt"); if(e) e.textContent="$"+estTotal(); dirty(); return; }
  if(t.dataset.pz){ const v=Math.max(0,Math.round(+t.value||0)); S.prize[t.dataset.pz]=v; const e=$("#pzt"); if(e) e.textContent="$"+estTotal(); dirty(); }
});
document.addEventListener("keydown", ev => {
  if(!S || isStage) return;
  if(!isHost){ if(ev.target.closest("input,select,textarea")) return; const k = /^[0-9]$/.test(ev.key) ? ev.key : ev.key==="-" ? "-" : ev.key==="Backspace" ? "del" : null; if(k && stepOf().t==="game" && S.bp==="play" && C && !C.done){ ev.preventDefault(); if(C.q && C.q.c){ if(/^[1-4]$/.test(k)) cChoose(+k-1); } else cPress(k); return; }
    if(k && isDrill(stepOf())){ ev.preventDefault(); if(D && D.f && D.f.c){ if(/^[1-4]$/.test(k)) choose(+k-1); } else press(k); } return; }
  if(ev.target.closest("input,select,textarea")) return;
  if(ev.key==="Escape" && drawer){ drawer=null; renderDrawer(); return; }
  if(ev.key===" " || ev.key==="Enter"){ if(ev.target.closest("button")) return; ev.preventDefault(); audioInit(); const p=primary(); if(p) p.f(); }
  else if(ev.key==="ArrowRight"){ goStep(S.step+1); }
  else if(ev.key==="ArrowLeft"){ goStep(S.step-1); }
  else if(ev.key==="s"||ev.key==="S"){ surprise(); }
  else if(ev.key==="q"||ev.key==="Q"){ S.qr=!S.qr; save(); }
});
$("#ovl").addEventListener("click", ()=>{ $("#ovl").hidden=true; });
document.addEventListener("click", ev=>{ if(isHost && S && S.qr && ev.target.closest("#qrov")){ S.qr=false; save(); } });
function hardReset(){
  const keep={teams:S.teams, prize:S.prize, rev:S.rev};
  S={...fresh(), ...keep, kick:{}, code:newCode()}; FACES={}; store.set("rcr-faces",FACES); toStage({t:"F", F:FACES});
  for(const k in ANS) delete ANS[k];
  drawer=null; connected=false; connect(S.code, ()=>send("s",pub())); save();
  toast(`Everything cleared. New room code: ${S.code}`);
}
function newCode(){ const A="ABCDEFGHJKLMNPQRSTUVWXYZ"; let c=""; for(let i=0;i<4;i++) c+=A[Math.floor(Math.random()*A.length)]; return c; }

/* ---------- clock ---------- */
setInterval(()=>{
  if(!S || S.ph!=="open") return;
  const r=remaining(), n=$("#tnum"), b=$("#tbar");
  if(n) n.textContent = Math.ceil(Math.min(r, S.dur));
  if(b){ b.style.width = Math.min(100, r/S.dur*100)+"%"; b.classList.toggle("low", r<=5); }
  if(isDrill(stepOf())){ if(isStage) patchDrill(); else if(isHost){ patchDrill(); const c=cdText(); if(c!==lastCd){ lastCd=c; if(c) sfx(c==="GO!"?"go":"tick"); } } else { drawDrill(); if(cdText()==="GO!" && !D?.went){ if(D) D.went=1; sfx("go"); } } }
  const sec=Math.ceil(r);
  if(isStage) return;
  if(isHost){
    if(sec!==lastTick){ lastTick=sec; if(sec<=5 && sec>0) sfx("tick"); }
    if(r<=0){ if(stepOf().t==="game"){ if(S.bp==="roll") endRoll(); else if(S.bp==="play") endPlay(); } else lock(); return; }
    const s=stepOf(), live=Object.keys(S.ro).filter(id=>!S.ro[id].m);
    if(s.t==="mc" && live.length>0 && answeredIds(s).length>=live.length && Date.now()-S.at>1500) lock();
    if(s.t==="list" && live.length>0 && live.every(id=>ANS[id]?.q?.id===s.id && (ANS[id].q.g||[]).length>=3)) lock();
  } else {
    const s=stepOf();
    if(r<=0 && s.t==="mc"){ document.querySelectorAll(".pch button").forEach(x=>x.disabled=true); }
    if(r<=0 && s.t==="list"){ const gi=$("#gi"); if(gi) gi.disabled=true; }
  }
}, 200);

/* ---------- boot ---------- */
function bootMsg(m){ const e=$("#bootmsg"); if(e) e.textContent=m; }
function boot(){
  isHost = location.hash==="#host"; isStage = location.hash==="#stage";
  if(isStage){
    document.body.classList.add("stagemode"); document.title="Brain Blast · Show screen";
    S = store.get("rcr-host", null);
    FACES = store.get("rcr-faces", {}) || {};
    if(S){ fill(S); firstState=false; render(); } else bootMsg("Waiting for the host screen. Open the host link in this browser first.");
    $("#gate").hidden=false; stageHello();
    return;
  }
  me = store.get("rcr-pid", null); if(!me){ me="p"+Math.random().toString(36).slice(2,12); store.set("rcr-pid", me); }
  if(isHost){
    S = store.get("rcr-host", null); FACES = store.get("rcr-faces", {}) || {};
    if(!S || !S.code){ S=fresh(); S.code=newCode(); }
    fill(S); firstState=false;
    connect(S.code, ()=>send("s",pub()));
    save();
    return;
  }
  myFace = store.get("rcr-face", null); if(myFace && !FACE_RE.test(myFace)) myFace=null;
  const saved=store.get("rcr-me",null), qc=(new URLSearchParams(location.search).get("room")||"").toUpperCase();
  if(saved && saved.n && saved.c && saved.gr && (!qc || qc===saved.c)){ P=saved; joined=true; connect(P.c, ()=>{ sendAns(); if(myFace) setTimeout(sendFace, 600); }); joinWait(); }
  render();
}
window.addEventListener("hashchange", ()=>location.reload());
window.__rcr={get D(){return D;}, get S(){return S;}, get C(){return C;}, get P(){return P;}};
boot();
}
