/* Report Card Rumble: game engine */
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
  teams:{A:"Team Gold Stars", B:"Team Honor Roll"},
  ro:{}, pts:{}, adj:{A:0,B:0}, res:{}, hist:{}, hm:{}, tiles:{}, wrong:[], sur:null, used:[], kick:{}, bw:{}, ok:{}, race:{}, tugWin:null,
  raf:{d:[], spin:null},
  prize:{base:0, team:0, budget:0, raf:[{l:"Prize 1",c:0},{l:"Prize 2",c:0},{l:"Grand prize",c:0}]}});
const OBJ_KEYS = ["ro","pts","adj","res","hist","hm","tiles","kick","prize","teams","bw","raf","ok","race"];
const ARR_KEYS = ["wrong","used"];
function fill(o){ const f=fresh(); for(const k of OBJ_KEYS) if(!o[k] || typeof o[k]!=="object" || Array.isArray(o[k])) o[k]=f[k]; for(const k of ARR_KEYS) if(!Array.isArray(o[k])) o[k]=[]; if(!Array.isArray(o.raf.d)) o.raf.d=[]; for(const k of Object.keys(f.prize)) if(o.prize[k]==null) o.prize[k]=f.prize[k]; if(!Array.isArray(o.prize.raf)) o.prize.raf=f.prize.raf; return o; }
const tickets = p => 1 + Math.floor(Math.max(0,p)/100);
const rafItems = pr => (Array.isArray(pr.raf)?pr.raf:[]).filter(x=>x && String(x.l||"").trim()).map(x=>({l:String(x.l).slice(0,60), c:Math.max(0,Math.round(+x.c||0))}));

/* ---------- sound ---------- */
let AC=null, muted=false;
function audioInit(){ try{ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(e){ AC=null; } }
function tone(f,t0,d,type="sine",v=.18){ if(!AC||muted) return; const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(v,AC.currentTime+t0); g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+d); o.connect(g).connect(AC.destination); o.start(AC.currentTime+t0); o.stop(AC.currentTime+t0+d+.05); }
function sfx(k){ if(!AC||muted) return; ({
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
  const mouth = mood==="sad" ? "M50 92 Q60 84 70 92" : "M49 86 Q60 97 71 86";
  return `<svg class="mascot" viewBox="0 0 120 160" role="img" aria-label="Penny the pencil in a Santa hat">
  <rect x="34" y="44" width="52" height="80" rx="4" fill="#ffc53d" stroke="#8a5a00" stroke-width="3"/>
  <path d="M51 46 V122 M69 46 V122" stroke="#e5a21c" stroke-width="3"/>
  <path d="M34 122 L60 156 L86 122 Z" fill="#f3d9b1" stroke="#8a5a00" stroke-width="3" stroke-linejoin="round"/>
  <path d="M53 147 L60 156 L67 147 Z" fill="#071033"/>
  <rect x="32" y="36" width="56" height="12" rx="3" fill="#c0c7d8" stroke="#6f7790" stroke-width="2"/>
  <circle cx="50" cy="72" r="6.5" fill="#071033"/><circle cx="70" cy="72" r="6.5" fill="#071033"/>
  <circle cx="52" cy="70" r="2.2" fill="#fff"/><circle cx="72" cy="70" r="2.2" fill="#fff"/>
  <circle cx="42" cy="84" r="5" fill="#ff9aa2" opacity=".75"/><circle cx="78" cy="84" r="5" fill="#ff9aa2" opacity=".75"/>
  <path d="${mouth}" stroke="#071033" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M32 38 Q50 0 96 12 L90 36 Q60 28 34 40Z" fill="#e23b3b"/>
  <rect x="28" y="30" width="66" height="11" rx="5.5" fill="#fff"/>
  <circle cx="97" cy="13" r="8" fill="#fff"/>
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
  else { const d=spinData; spinData=null; sfx("fan"); render(); if(!isHost && d.id===me) showSurprise({k:"_win", l:d.l}); }
}, 110);
const pendingDraw = () => spinData ? spinData.k : -1;
function rafList(){ const hide=pendingDraw(); return S.raf.d.map((d,i)=> i===hide ? "" : `<div class="rk"><span class="nm">${esc(d.n)}</span><b style="text-align:right">${esc(d.l)}</b></div>`).join(""); }
const stepOf = () => SHOW[Math.min(Math.max(S.step,0),SHOW.length-1)];
const isQ = s => s.t==="mc" || s.t==="list" || s.t==="race" || s.t==="tug";
function remaining(){ if(!S || S.ph!=="open") return null; const start = isHost ? S.at : localStart; return Math.max(0, S.dur - (Date.now()-start)/1000); }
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
function pub(){
  const t=stepOf().t, o={...S, left: S.ph==="open" ? Math.max(0, S.dur*1000-(Date.now()-S.at)) : 0};
  delete o.hist; delete o.hm; delete o.kick;
  if(t!=="reports" && t!=="raffle") delete o.ok;
  return o;
}


/* ---------- races and tug of war (host) ---------- */
const isDrill = s => s.t==="race" || s.t==="tug";
let liveDirty=false;
setInterval(()=>{ if(isHost && S && liveDirty){ liveDirty=false; store.set("rcr-host",S); if(connected) send("s",pub()); patchDrill(); } }, 250);
const finOf = s => s.fin || 40;
function pennySteps(s){ if(!S) return 0; if(S.ph==="reveal") return S.pen ?? Math.floor(S.dur/3); if(S.ph!=="open") return 0; return Math.max(0, Math.floor((Date.now()-(isHost?S.at:localStart))/3000)); }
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
function cdText(){ if(!S || S.ph!=="open") return ""; const st=isHost?S.at:localStart, d=st-Date.now(); if(d>0) return String(Math.ceil(d/1000)); if(d>-900) return "GO!"; return ""; }
function hRace(s){
  const fin=finOf(s), R=S.race[s.id]||{}, rev=S.ph==="reveal", list=racers();
  const lane = (id, r) => { const v=R[id]||{s:0,k:0}; const p=lanePct(v.s,fin);
    return `<div class="lane" data-pid="${esc(id)}"><span class="ln">${esc(r.n)}<small>${GR[gClamp(r.gr)-1]}</small></span><div class="tk"><div class="rcr" style="left:${laneLeft(p)}">${chSvg(r.ch)}<i class="fl" ${v.k>=3?"":"hidden"}>${FLAME}</i></div></div><b class="lsc">${v.s}</b></div>`; };
  const pp=lanePct(pennySteps(s),fin);
  const top = rev ? (()=>{ const o=raceOrder(s.id).slice(0,3), pen=S.pen ?? Math.floor(S.dur/3), beat=raceOrder(s.id).filter(id=>R[id].s>pen).length;
      const pod=i=>o[i]?`<div class="pod p${i+1}">${chSvg(S.ro[o[i]].ch)}<div class="pl">${i+1}</div>${esc(S.ro[o[i]].n)}<div>${R[o[i]].s} steps</div></div>`:`<div class="pod p${i+1}"><div class="pl">${i+1}</div>—</div>`;
      return `<div class="podium">${pod(1)}${pod(0)}${pod(2)}</div><p class="why" style="text-align:center">${beat} racer${beat===1?"":"s"} beat Penny! Top 3 get bonus points, and beating Penny is worth 50 more.</p>`; })() : "";
  return `<section class="stage q">${qHead(s)}
   ${rev ? top : `${timerHTML()}<div class="cd" id="cd"></div>`}
   <div class="track" id="track" style="--rw:${Math.round(Math.max(52, Math.min(96, 430/(list.length+1))))}px">
    <div class="lane pen"><span class="ln">Penny<small>pace</small></span><div class="tk"><div class="rcr" id="penny" style="left:${laneLeft(pp)}">${mascot()}</div></div><b class="lsc" id="pensc">${pennySteps(s)}</b></div>
    ${list.map(([id,r])=>lane(id,r)).join("") || '<p class="mute">Nobody has joined yet.</p>'}
   </div>
   ${rev?"":'<p class="cnt">3 right in a row turns on turbo: every answer moves you 2 spaces until you miss.</p>'}
  </section>`;
}
function hTug(s){
  const rev=S.ph==="reveal", tg=tugState(s.id);
  const crew = t => racers().filter(([,r])=>r.tm===t).map(([,r])=>chSvg(r.ch)).join("");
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
function patchDrill(){
  if(!S || !isHost) return; const s=stepOf(); if(!isDrill(s)) return;
  const cd=$("#cd"); if(cd){ const t=cdText(); cd.textContent=t; cd.hidden=!t; }
  if(s.t==="race"){
    const tr=$("#track"); if(!tr) return; const fin=finOf(s), R=S.race[s.id]||{};
    if(tr.querySelectorAll(".lane[data-pid]").length!==racers().length){ render(); return; }
    tr.querySelectorAll(".lane[data-pid]").forEach(el=>{ const v=R[el.dataset.pid]||{s:0,k:0}; el.querySelector(".rcr").style.left=laneLeft(lanePct(v.s,fin)); el.querySelector(".lsc").textContent=v.s; el.querySelector(".fl").hidden=!(v.k>=3); });
    const pn=$("#penny"); if(pn){ const n=pennySteps(s); pn.style.left=laneLeft(lanePct(n,fin)); $("#pensc").textContent=n; }
  } else {
    const tg=tugState(s.id), rg=$("#rg"); if(!rg) return;
    rg.style.transform=`translateX(${(-tg.off).toFixed(1)}%)`; $("#tgA").textContent=tg.A; $("#tgB").textContent=tg.B;
  }
}

/* ---------- trophies ---------- */
function awardList(){
  const st={}, get=id=>st[id]||(st[id]={c:0,w:0,b:0,f:0,tug:0,mc:0});
  for(const s of SHOW){ if(!isDrill(s)) continue; for(const [pid,v] of Object.entries(S.race[s.id]||{})){ const a=get(pid); a.c+=v.c||0; a.w+=v.w||0; a.b=Math.max(a.b,v.b||0); if(v.f && (!a.f || v.f<a.f)) a.f=v.f; if(s.t==="tug") a.tug+=v.c||0; } }
  for(const s of SHOW){ if(s.t!=="mc") continue; for(const [pid,v] of Object.entries(S.ok[s.id]||{})) get(pid).mc+=v; }
  const ids=Object.keys(S.ro).filter(id=>st[id] && !S.ro[id].m);
  const nMc=SHOW.filter(s=>s.t==="mc").length;
  const cats=[
   {t:"Speed demon", d:v=>`${v.c} facts right`, sc:v=>v.c},
   {t:"On fire", d:v=>`${v.b} right in a row`, sc:v=>v.b},
   {t:"Sharpshooter", d:v=>`${Math.round(100*v.c/Math.max(1,v.c+v.w))}% right`, sc:v=>v.c+v.w>=8 ? v.c/(v.c+v.w) : 0},
   {t:"Lightning fingers", d:v=>`fastest answer: ${(v.f/1000).toFixed(1)} seconds`, sc:v=>v.f ? 100000/v.f : 0},
   {t:"Tug of war MVP", d:v=>`${v.tug} pulls on the rope`, sc:v=>v.tug},
   {t:"Fact or fib champ", d:v=>`${v.mc} of ${nMc} right`, sc:v=>v.mc}
  ];
  const out=[], has=new Set();
  const cnt={};
  for(const c of cats){ let best=null, bs=0; for(const id of ids){ if((cnt[id]||0)>=2) continue; const x=c.sc(st[id]); if(x>bs){ bs=x; best=id; } } if(best){ out.push({id:best, t:c.t, d:c.d(st[best])}); has.add(best); cnt[best]=(cnt[best]||0)+1; } }
  for(const id of Object.keys(S.ro)){ if(has.has(id) || S.ro[id].m) continue; const v=st[id]||{c:0}; out.push({id, t:"Rising star", d: v.c ? `${v.c} facts right` : "showed up and had fun"}); }
  return out;
}
const awardCard = a => `<div class="aw">${TROPHY}<div><p class="awt">${esc(a.t)}</p><p class="awn">${chSvg(S.ro[a.id]?.ch,"sm")}${esc(S.ro[a.id]?.n||"")}</p><p class="awd">${esc(a.d)}</p></div></div>`;
function hAwards(){
  return `<section class="stage">${confetti()}<h1 class="logo" style="font-size:clamp(40px,6vw,84px);text-align:center">Trophies!</h1>
   <div class="aws">${awardList().map(awardCard).join("") || '<p class="mute">No players yet.</p>'}</div></section>`;
}

/* ---------- races and tug of war (player) ---------- */
let D=null, rT=0, lastCd="";
function ensureD(s){
  if(D && D.id===s.id) return;
  const sv=store.get("rcr-d",null);
  D = (sv && sv.id===s.id && sv.code===P.c) ? sv : {id:s.id, code:P.c, s:0, c:0, w:0, k:0, b:0, fst:0, t:"", f:null, at0:0, hold:0};
  if(!D.f) D.f=fact(myGr());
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
function press(k){
  const s=stepOf(); if(!S || !isDrill(s) || S.ph!=="open" || !D || D.id!==s.id) return;
  const now=Date.now(); if(now<localStart || remaining()<=0 || now<D.hold) return;
  if(!D.at0 || D.at0<localStart) D.at0=Math.max(localStart, D.at0||0);
  if(k==="del") D.t=D.t.slice(0,-1);
  else if(k==="-"){ if(!D.t) D.t="-"; }
  else if(digits(D.t).length<4) D.t+=k;
  const want=String(D.f.a);
  if(D.t && D.t!=="-" && (digits(D.t).length>=digits(want).length)){
    if(D.t===want){
      const ms=now-D.at0; D.c++; D.k++; D.b=Math.max(D.b,D.k); D.s += D.k>=3 ? 2 : 1;
      if(ms>250 && (!D.fst || ms<D.fst)) D.fst=ms;
      flashProb("ok"); sfx(D.k===3 ? "turbo" : "ding"); vib(15);
      D.f=fact(myGr(), D.f); D.t=""; D.at0=now;
    } else {
      D.w++; D.k=0; D.hold=now+1300; D.show=`${D.f.q}${D.f.x?",  x = ":" = "}${fmt(D.f.a)}`;
      flashProb("no"); sfx("buzz"); vib([60,40,60]);
      setTimeout(()=>{ if(D){ D.show=""; D.t=""; D.at0=Date.now(); drawDrill(); } }, 1300);
    }
    reportRace();
  }
  sfx("tick"); drawDrill();
}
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
  else if(D.show){ pr.innerHTML=`<span class="pq">${esc(D.show)}</span><span class="hint">Try the next one!</span>`; }
  else if(S.ph==="open"){ const f=D.f, t=D.t ? D.t.replace("-","−") : ""; const V = q => esc(q).replace(/x/g,'<i class="v">x</i>');
    pr.innerHTML = f.x ? `<span class="pq">${V(f.q)}</span><span class="pq"><i class="v">x</i> = <span class="ans">${esc(t)||"&nbsp;"}</span></span>` : `<span class="pq">${esc(f.q)} = <span class="ans">${esc(t)||"&nbsp;"}</span></span>`; }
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
    if(s.t==="race") return `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(s.r)}</p>${chSvg(S.ro[me]?.ch,"lg")}<h1>${r?.place?`You came in #${r.place}!`:"Race over!"}</h1><p class="res ok">${r?.p?`+${r.p} points`:""}</p><p style="font-weight:800">${D.c} right · best streak ${D.b}${r?.beat?" · You beat Penny!":""}</p></div>`;
    const won = S.tugWin==="both" || S.tugWin===myTeam();
    return `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(s.r)}</p><h1>${won?"Your team won!":"Good pulling!"}</h1><p class="res ok">${r?.p?`+${r.p} points`:""}</p><p style="font-weight:800">You pulled the rope ${D.c} time${D.c===1?"":"s"}.</p></div>`;
  }
  const hud = s.t==="race"
    ? `<div class="dhud"><span id="dpos" class="kick"></span><span id="dstreak" class="streak"></span></div><div class="mini"><div class="mtk"><div class="rcr" id="bpen">${mascot()}</div><div class="rcr" id="bme">${chSvg(S.ro[me]?.ch)}</div></div></div>`
    : `<div class="dhud"><span class="kick">Pull for ${esc(S.teams[myTeam()]||"your team")}!</span><span id="dstreak" class="streak"></span></div><div class="mini tugm"><div class="ctr"></div><div class="rg" id="prg"><div class="rope"><i class="flag"></i></div></div></div>`;
  const keys=["1","2","3","4","5","6","7","8","9","-","0","del"];
  return `<div class="pcard drill">${hud}
   <div class="prob" id="prob"></div>
   <div class="kp">${keys.map(k=>`<button type="button" data-k="${k}" class="${k==="del"||k==="-"?"alt":""}" aria-label="${k==="del"?"Delete":k==="-"?"Minus":k}">${k==="del"?"⌫":k==="-"?"−":k}</button>`).join("")}</div>
   <p class="mute" style="font-weight:800;text-align:center">Steps: <b id="dme">0</b></p></div>`;
}
function pAwards(){
  const mine=awardList().filter(a=>a.id===me);
  return `<div class="pcard" style="text-align:center;justify-items:center;position:relative;overflow:hidden">${confetti()}<p class="kick">Trophies</p>${mine.length?mine.map(awardCard).join(""):"<h2>Thanks for playing!</h2>"}<p style="font-weight:800">The raffle is next. You have ${tickets(S.pts[me]||0)} ticket${tickets(S.pts[me]||0)===1?"":"s"}.</p></div>`;
}

/* ---------- host: saving ---------- */
function save(){ S.rev=(S.rev||0)+1; store.set("rcr-host",S); render(); if(connected) send("s",pub()); }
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
  if(x.q && typeof x.q==="object"){
    const q=x.q, cur=a.q, qg=+q.gr;
    if(!cur || cur.id!==q.id || (q.t||0)>=(cur.t||0)) a.q = {id:String(q.id), c:(typeof q.c==="number"?q.c:null), g:Array.isArray(q.g)?q.g.slice(0,3).map(v=>String(v).slice(0,40)):[], ms:+q.ms||0, t:+q.t||0, gr:(qg>=1&&qg<=8)?qg:null};
  }
  if(a.n && !S.ro[pid]){ S.ro[pid]={n:a.n, gr:a.gr||3, ch:a.ch||pk(CHK), tm:pickTeam()}; sfx("join"); dirty(); }
  else if(a.n && S.ro[pid] && (S.ro[pid].n!==a.n || (a.gr && S.ro[pid].gr!==a.gr) || (a.ch && S.ro[pid].ch!==a.ch))){ S.ro[pid].n=a.n; if(a.gr) S.ro[pid].gr=a.gr; if(a.ch) S.ro[pid].ch=a.ch; dirty(); }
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
  S.sur={k:def.k, n:Date.now(), who, extra};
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
  const was=S; S=fill(clone(d)); $("#rejoin").hidden=true; afterState(was);
}
function afterState(was){
  if(S.ph==="open"){ const k=S.step+"@"+S.at; if(k!==openKey){ openKey=k; localStart = isHost ? S.at : Date.now() - (S.dur*1000 - (S.left ?? S.dur*1000)); lastTick=-1; } }
  const sn = S.sur ? S.sur.n : null, rn = S.raf.spin ? S.raf.spin.n : null;
  if(firstState){ seenSur=sn; seenSpin=rn; firstState=false; }
  else {
    if(sn && sn!==seenSur){ seenSur=sn; showSurprise(S.sur); }
    if(rn && rn!==seenSpin){ seenSpin=rn; spinning=S.raf.spin; }
  }
  if(!isHost && was && S.ph==="reveal" && was.ph!=="reveal"){ const r=S.res?.[me], s=stepOf(); if(r?.a){ if(s.t==="mc") sfx(r.ok?"ding":"buzz"); else sfx(r.p?"ding":"buzz"); } }
  if(!isHost && was && was.step!==S.step){ const t=stepOf().t; if(t==="final") sfx("fan"); if(t==="title") sfx("bell"); }
  if(!isHost && pickGr && stepOf().t!=="lobby") pickGr=false;
  render();
}

/* ---------- overlay ---------- */
let ovlT=null;
function showSurprise(sur){
  const def = sur.k==="_win" ? {h:"You won the raffle!", d:`${sur.l||"A prize"} is yours. Happy holidays!`, tone:"good"} : SUR.find(x=>x.k===sur.k);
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
  if(!isHost && !joined){ $("#boot").hidden=true; $("#top").hidden=true; $("#ctl").hidden=true; $("#drawer").hidden=true; if(viewKey!=="join"){ viewKey="join"; $("#app").innerHTML=pJoin(); bindPlayer(); } return; }
  if(!S) return;
  $("#boot").hidden = true;
  if(isHost) renderHost(); else renderPlayer();
  startSpin();
}
function timerHTML(){
  const open=S.ph==="open";
  return `<div class="timer ${open?"":"off"}"><div class="tbar"><i id="tbar"></i></div><span id="tnum">${open?Math.ceil(remaining()):""}</span></div>`;
}
function stepLabel(){
  const s=stepOf();
  if(s.t==="lobby") return "Lobby";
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
  $("#top").hidden=false; $("#ctl").hidden=false;
  const tt=teamTotals();
  $("#stepl").textContent = stepLabel();
  $("#tnA").textContent=S.teams.A; $("#tnB").textContent=S.teams.B;
  $("#tsA").textContent=tt.A; $("#tsB").textContent=tt.B; $("#rcode").textContent=S.code;
  const s=stepOf();
  const html = ({lobby:hLobby, title:hTitle, mc:hMC, list:hList, race:hRace, tug:hTug, board:hBoard, final:hFinal, bring:hBring, reports:hReports, awards:hAwards, raffle:hRaffle}[s.t])(s);
  $("#app").innerHTML = `<div class="host">${html}</div>`;
  if(s.t==="lobby") drawQR();
  patchLive();
  renderCtl();
  if(drawer) renderDrawer();
}
function hLobby(){
  const ro=Object.entries(S.ro);
  const col = t => `<div class="team ${t}"><h3>${esc(S.teams[t])}</h3><div class="chips">${ro.filter(([,r])=>r.tm===t).map(([,r])=>`<span class="chip">${chSvg(r.ch,"xs")}${esc(r.n)}<small>${GR[gClamp(r.gr)-1]}</small></span>`).join("") || '<span class="mute">Waiting for players…</span>'}</div></div>`;
  const cc={}; for(const [,r] of ro){ const g=gClamp(r.gr); cc[g]=(cc[g]||0)+1; }
  const line = Object.keys(cc).sort((a,b)=>a-b).map(g=>`${gName(+g)}: ${cc[g]}`).join(" · ");
  return `<section class="stage lobby">
   <div class="lobbyL"><h1 class="logo">Report<br>Card<br>Rumble</h1><p class="sub">Grades 1 to 8 · Holiday Edition</p>${mascot()}</div>
   <div class="lobbyL">
    <div class="join"><div id="qr"></div><div><b>Scan this or open the game link</b><span class="mute">${esc(BASE_URL.replace(/^https?:\/\//,""))}</span><p style="margin-top:8px;font-weight:900">Room code <span class="disp" style="color:var(--gold);font-size:40px;letter-spacing:.08em">${esc(S.code)}</span></p><span class="mute">Type your name, the room code and your grade. No account needed.</span></div></div>
    <div class="teams">${col("A")}${col("B")}</div>
    <p class="mute" style="font-weight:800">${ro.length} joined${line?` · ${esc(line)}`:""}</p>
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
   <div class="ranks">${st.map((x,i)=>`<div class="rk"><span class="n">${i+1}</span><span class="tm ${x.tm}"></span><span class="nm">${chSvg(S.ro[x.id]?.ch,"xs")}${esc(x.n)}<small>${GR[x.gr-1]}</small></span><b>${x.p}</b></div>`).join("") || '<p class="mute">No players yet.</p>'}</div></section>`;
}
function confetti(){ const cols=["#ffc53d","#ff6b4a","#2ec4b6","#36d27f","#fff"]; let h=""; for(let i=0;i<60;i++) h+=`<i style="left:${Math.random()*100}%;background:${cols[i%5]};animation-duration:${3+Math.random()*4}s;animation-delay:${-Math.random()*6}s"></i>`; return `<div class="confetti" aria-hidden="true">${h}</div>`; }
function winLine(){ const tt=teamTotals(); return tt.A===tt.B ? "It's a tie! Both teams win." : `${S.teams[tt.A>tt.B?"A":"B"]} wins!`; }
function prizeLine(){ const pr=S.prize, n=rafItems(pr).length, out=[]; if(+pr.base>0) out.push(`Everybody gets $${pr.base}.`); if(+pr.team>0) out.push(`Every member of the winning team gets another $${pr.team}.`); out.push(`Next up: trophies, then the grand raffle${n?` (${n} prize${n===1?"":"s"}; more points means more tickets)`:""}.`); return out.join(" "); }
function hFinal(){
  const top=standings().slice(0,3);
  const pod = i => top[i] ? `<div class="pod p${i+1}"><div class="pl">${i+1}</div>${esc(top[i].n)}<div>${top[i].p} pts</div></div>` : `<div class="pod p${i+1}"><div class="pl">${i+1}</div>—</div>`;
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
  if(isQ(s)){
    if(S.ph==="ready") return {l: s.t==="race" ? "Start the race!" : s.t==="tug" ? "Start the tug!" : "Start timer", f:openQ};
    if(S.ph==="open") return {l: isDrill(s) ? "Stop early" : "Pencils down", f:lock};
  }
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
   <button data-dr="players">Players</button><button data-dr="surprises">Pick a surprise</button><button data-dr="prizes">Prizes</button><button data-dr="tips">Host tips</button><button data-dr="reset">Reset</button>
   <button class="ghost mutebtn" id="mute">${muted?"Sound off":"Sound on"}</button>`;
}
function patchLive(){
  if(!S || !isHost) return;
  const h=$("#here"); if(h) h.textContent = `${Object.keys(S.ro).length} joined`;
  const s=stepOf(), c=$("#cnt");
  if(c && isQ(s)){ const total=Object.values(S.ro).filter(r=>!r.m).length, n=answeredIds(s).length; c.textContent = S.ph==="open" ? `${n} of ${total} answered` : (S.ph==="ready" ? "Give everyone a second to see their question, then start the timer." : ""); }
  if(isQ(s)) document.querySelectorAll("[data-gcnt]").forEach(el=>{ const g=+el.dataset.gcnt, ids=idsInGrade(g).filter(id=>!S.ro[id].m); const n=ids.filter(id=>didAnswer(s,id)).length; el.textContent = S.ph==="open" ? `${n} of ${ids.length} answered` : `${ids.length} player${ids.length===1?"":"s"}`; });
}

/* host drawer */
const grOpts = sel => GR.map((g,i)=>`<option value="${i+1}" ${sel===i+1?"selected":""}>${g} grade</option>`).join("");
function renderDrawer(){
  const d=$("#drawer");
  if(!drawer){ d.hidden=true; d.innerHTML=""; return; }
  d.hidden=false;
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
     <li>On a video call, share this browser window and switch on the option to include sound so everyone hears the bells and dings.</li>
     <li>Drop the player link in the chat. Players open it on a phone or a second browser tab, then type their name, the 4-letter room code and their grade. No account needed.</li>
     <li>Keep this host tab open the whole game: the scores live here. If it closes, reopen the host link on the same computer and everything comes back.</li>
     <li>Races and tug of war: players get endless math facts for their own grade on a number pad. Each right answer moves them 1 space; 3 in a row turns on turbo (2 spaces each) until they miss. Penny the pencil runs at one answer every 3 seconds. Beat her!</li>
     <li>A wrong answer shows the right one for a second, then the game moves on. No one gets stuck.</li>
     <li>Players pick their grade when they join. They can fix a wrong pick with the gold grade button until you start the show; after that it's locked. For someone you added by hand, change their grade under Players.</li>
     <li>Your screen shows every grade's question at once. On the reveal, read a few out loud: hearing the 1st grade question next to the 8th grade one is half the fun.</li>
     <li>Brain dump answers are matched automatically and typos are forgiven. If a fair answer got missed, give points by hand under Players.</li>
     <li>Keyboard: Space = big gold button, S = surprise, arrow keys = next / back.</li>
     <li>Set the prizes under Prizes before the show. They start blank.</li>
     <li>Anyone who can't get in: add them under Players with a grade and give points by hand.</li>
     <li>After a test run, use Reset → “Clear everything.” That also makes a new room code, so test players can’t wander back in.</li></ol>`;
  } else if(drawer==="reset"){
    d.innerHTML = `<h3>Reset</h3><p style="margin-bottom:12px">Use this after your test run. Scores, report cards and progress go back to zero.</p>
     <div class="surs"><button id="rs1">New game, keep the players</button><button class="sur" id="rs2">Clear everything, new room code</button><button class="ghost" data-dr="reset">Cancel</button></div>`;
  }
}
function drawQR(){ const q=$("#qr"); if(!q || !window.QRCode || !S) return; q.innerHTML=""; try{ new window.QRCode(q,{text:BASE_URL + "?room=" + S.code,width:170,height:170,colorDark:"#071033",colorLight:"#ffffff"}); }catch(e){} }

/* player screens */
const myGr = () => gClamp(P?.gr || S?.ro?.[me]?.gr || 3);
const gpickHTML = sel => `<div class="gpick">${GR.map((g,i)=>`<button type="button" data-gr="${i+1}" aria-pressed="${sel===i+1}">${g}</button>`).join("")}</div>`;
function renderPlayer(){
  $("#top").hidden=true; $("#ctl").hidden=true; $("#drawer").hidden=true;
  const s=stepOf();
  const mineAns = P?.q && P.q.id===s.id;
  const extra = s.t==="raffle" ? S.raf.d.length+":"+(!!spinData) : (s.t==="bring" ? String((S.bw[s.id]||[]).includes(me)) : "");
  const key = [joined, S.step, S.ph, mineAns?(s.t==="mc"?"a":"f"):"", extra, P?.gr, pickGr].join("|");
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
  if(s.t==="lobby") body = `<div class="pcard" style="text-align:center;justify-items:center"><h1>You're in!</h1>${mascot()}<p style="font-weight:800">You're playing at ${esc(gName(myGr()))} level. Watch the host's screen: class starts soon.</p><p class="joke">${esc(rnd(JOKES))}</p></div>`;
  else if(s.t==="title") body = `<div class="pcard" style="text-align:center;justify-items:center"><p class="kick">${esc(s.h)}</p><h1>${esc(s.n)}</h1>${s.x2?'<span class="x2" style="margin:0">Double points</span>':""}<p style="font-weight:800">${esc(s.d)}</p><p class="joke">${esc(JOKES[S.step%JOKES.length])}</p></div>`;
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
function pJoin(){
  const saved=store.get("rcr-me",{})||{}, qc=(new URLSearchParams(location.search).get("room")||"").toUpperCase();
  const n = saved.n || "", c = qc || saved.c || "";
  return `<div class="pv"><div class="pcard" style="justify-items:center;text-align:center"><h1>Report Card Rumble</h1>${mascot()}<p style="font-weight:800">A quiz show for grades 1 to 8. Pick your grade so your questions are made for you. Every question is worth the same.</p></div>
   <form class="pcard" id="jf" novalidate>
    <label style="display:grid;gap:6px;font-weight:800">Your name<input id="jn" maxlength="24" autocomplete="off" data-1p-ignore data-lpignore="true" value="${esc(n)}"></label>
    <label style="display:grid;gap:6px;font-weight:800">Room code<input id="jc" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="4 letters from the host's screen" value="${esc(c)}" style="text-transform:uppercase;letter-spacing:.1em"></label>
    <div style="display:grid;gap:6px"><span style="font-weight:800">Your grade</span>${gpickHTML(+saved.gr||0)}</div>
    <div style="display:grid;gap:6px"><span style="font-weight:800">Pick your racer</span><div class="chpick">${CHK.map(k=>`<button type="button" data-ch="${k}" aria-pressed="${saved.ch===k}" aria-label="${CH[k].n}">${chSvg(k)}<small>${CH[k].n}</small></button>`).join("")}</div></div>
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
  const st=standings(), i=st.findIndex(x=>x.id===me), tk=tickets(S.pts[me]||0), b=+S.prize.base||0;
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
   ${done && x ? `${x.wl.length?`<p style="font-weight:900">You won: ${esc(x.wl.join(", "))}</p>`:""}${x.amt>0?`<p class="res ok">Your cash: $${x.amt}</p>`:""}<p style="font-weight:800">Class dismissed. Happy holidays!</p>` : ""}</div>`;
}
function patchPlayer(){
  if(!joined || pickGr) return;
  drawDrill();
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

/* ---------- player actions ---------- */
function sendAns(){
  if(!P) return;
  store.set("rcr-me", P);
  if(connected) send("a", {pid:me, n:P.n, gr:P.gr, ch:P.ch, q:P.q, r:P.r});
}
setInterval(()=>{ if(!isHost && joined && connected) sendAns(); }, 3000);
function joinWait(){
  if(S) return;
  $("#boot").hidden=false; $("#app").innerHTML=""; bootMsg(`Joining room ${P.c}…`);
  setTimeout(()=>{ if(joined && !S){ bootMsg(`Can't find room ${P.c} yet. Check the 4-letter code on the host's screen.`); $("#rejoin").hidden=false; } }, 7000);
}
function doJoin(n, gr, c, ch){
  audioInit();
  const old=store.get("rcr-me",{})||{};
  P = {n, gr, c, ch, q:(old.c===c && old.q)||null};
  joined = true; S=null; viewKey="";
  store.set("rcr-me", P);
  connect(c, sendAns); sfx("join"); joinWait(); render();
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
    let gr=+(store.get("rcr-me",{})||{}).gr||0, ch=(store.get("rcr-me",{})||{}).ch||"";
    jf.querySelectorAll("[data-ch]").forEach(b=>b.addEventListener("click",()=>{ ch=b.dataset.ch; jf.querySelectorAll("[data-ch]").forEach(x=>x.setAttribute("aria-pressed", String(x===b))); $("#jerr").textContent=""; sfx("click"); }));
    jf.querySelectorAll("[data-gr]").forEach(b=>b.addEventListener("click",()=>{ gr=+b.dataset.gr; jf.querySelectorAll("[data-gr]").forEach(x=>x.setAttribute("aria-pressed", String(x===b))); $("#jerr").textContent=""; }));
    ["#jn","#jc"].forEach(s=>$(s).addEventListener("input",()=>{ $("#jerr").textContent=""; }));
    jf.addEventListener("submit",ev=>{ ev.preventDefault(); const n=$("#jn").value.trim(), c=$("#jc").value.replace(/^\s*room\s*/i,"").replace(/[^A-Za-z]/g,"").toUpperCase();
      if(!n){ $("#jerr").textContent="Type your name first."; return; }
      if(!/^[A-Z]{4}$/.test(c)){ $("#jerr").textContent="The room code is 4 letters. It's on the host's screen."; return; }
      if(!(gr>=1&&gr<=8)){ $("#jerr").textContent="Pick your grade."; return; }
      if(!CH[ch]){ $("#jerr").textContent="Pick your racer."; return; }
      doJoin(n.slice(0,24), gr, c, ch); });
  }
  const gf=$("#gf");
  if(gf){ const gi=$("#gi"); gi.addEventListener("input",()=>{ const e=$("#gerr"); if(e) e.textContent=""; }); gf.addEventListener("submit",ev=>{ ev.preventDefault(); if(addGuess(gi.value)){ gi.value=""; gi.focus(); } }); }
}

/* ---------- clicks ---------- */
document.addEventListener("click", ev => {
  const t = ev.target.closest("button"); if(!t) return;
  if(t.id==="rejoin"){ joined=false; S=null; P=null; if(chn){ try{ sb.removeChannel(chn); }catch(e){} chn=null; } connected=false; $("#rejoin").hidden=true; viewKey=""; render(); return; }
  if(t.id==="pmute" || t.id==="mute"){ muted=!muted; t.textContent = muted?"Sound off":"Sound on"; if(!muted) audioInit(); return; }
  if(!isHost){
    if(t.dataset.k){ press(t.dataset.k); return; }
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
  if(t.dataset.dr){ drawer = drawer===t.dataset.dr ? null : t.dataset.dr; renderDrawer(); return; }
  if(t.dataset.su){ surprise(t.dataset.su); return; }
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
  if(!S) return;
  if(!isHost){ if(ev.target.closest("input,select,textarea")) return; const k = /^[0-9]$/.test(ev.key) ? ev.key : ev.key==="-" ? "-" : ev.key==="Backspace" ? "del" : null; if(k && isDrill(stepOf())){ ev.preventDefault(); press(k); } return; }
  if(ev.target.closest("input,select,textarea")) return;
  if(ev.key===" " || ev.key==="Enter"){ if(ev.target.closest("button")) return; ev.preventDefault(); audioInit(); const p=primary(); if(p) p.f(); }
  else if(ev.key==="ArrowRight"){ goStep(S.step+1); }
  else if(ev.key==="ArrowLeft"){ goStep(S.step-1); }
  else if(ev.key==="s"||ev.key==="S"){ surprise(); }
});
$("#ovl").addEventListener("click", ()=>{ $("#ovl").hidden=true; });
function hardReset(){
  const keep={teams:S.teams, prize:S.prize, rev:S.rev};
  S={...fresh(), ...keep, kick:{}, code:newCode()};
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
  if(isDrill(stepOf())){ if(isHost){ patchDrill(); const c=cdText(); if(c!==lastCd){ lastCd=c; if(c) sfx(c==="GO!"?"go":"tick"); } } else { drawDrill(); if(cdText()==="GO!" && !D?.went){ if(D) D.went=1; sfx("go"); } } }
  const sec=Math.ceil(r);
  if(isHost){
    if(sec!==lastTick){ lastTick=sec; if(sec<=5 && sec>0) sfx("tick"); }
    if(r<=0){ lock(); return; }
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
  isHost = location.hash==="#host";
  me = store.get("rcr-pid", null); if(!me){ me="p"+Math.random().toString(36).slice(2,12); store.set("rcr-pid", me); }
  if(isHost){
    S = store.get("rcr-host", null);
    if(!S || !S.code){ S=fresh(); S.code=newCode(); }
    fill(S); firstState=false;
    connect(S.code, ()=>send("s",pub()));
    save();
    return;
  }
  const saved=store.get("rcr-me",null), qc=(new URLSearchParams(location.search).get("room")||"").toUpperCase();
  if(saved && saved.n && saved.c && saved.gr && (!qc || qc===saved.c)){ P=saved; joined=true; connect(P.c, sendAns); joinWait(); }
  render();
}
window.addEventListener("hashchange", ()=>location.reload());
window.__rcr={get D(){return D;}, get S(){return S;}};
boot();
}
