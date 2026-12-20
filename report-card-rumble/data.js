/* Brain Blast: questions and content */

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
 {t:"learn"},
 {t:"grab"},
 {t:"move"},
 {t:"boss"},
 {t:"review"},
 {t:"reveal"},
 {t:"final"},
 {t:"awards"}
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


/* ---------- questions beyond math, sized by grade band (1-2, 3-4, 5-6, 7-8) ---------- */
const band = g => g<=2 ? 1 : g<=4 ? 2 : g<=6 ? 3 : 4;
const shuf = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pickN = (a, n, not=[]) => shuf([...new Set(a)].filter(x=>!not.includes(x))).slice(0,n);
const MCQ = (q, right, wrong) => { const c=shuf([right, ...wrong.slice(0,3)]); return {q, c, a:c.indexOf(right)}; };
const NUMQ = (q, a) => ({q, a, t:1});
const AN = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
const fromRows = rows => { const r=pk(rows); return typeof r[1]==="number" ? NUMQ(r[0], r[1]) : MCQ(r[0], r[1], r.slice(2)); };

const OPP = [["hot","cold"],["big","little"],["up","down"],["happy","sad"],["fast","slow"],["day","night"],["open","closed"],["wet","dry"],["full","empty"],["loud","quiet"],["hard","soft"],["light","dark"],["old","new"],["in","out"],["top","bottom"],["first","last"],["push","pull"],["win","lose"],["early","late"],["yes","no"],["front","back"],["clean","dirty"],["thick","thin"]];
const OPP2 = [["arrive","leave"],["always","never"],["borrow","lend"],["buy","sell"],["remember","forget"],["noisy","quiet"],["shallow","deep"],["smooth","rough"],["friend","enemy"],["question","answer"],["giant","tiny"],["asleep","awake"],["inside","outside"],["sweet","sour"]];
const RHY = [["cat","hat","bat","mat"],["dog","log","frog","hog"],["sun","fun","run","bun"],["cake","lake","snake","rake"],["bee","tree","knee"],["star","car","jar"],["king","ring","sing","wing"],["bed","red","sled"],["goat","boat","coat"],["fish","dish","wish"],["moon","spoon","balloon"],["pig","wig","dig"],["bear","chair","pear"],["nose","rose","hose"]];
const SYN2 = [["big","large"],["happy","glad"],["fast","quick"],["tiny","small"],["angry","mad"],["begin","start"],["shout","yell"],["scared","afraid"],["smart","clever"],["jump","leap"],["close","shut"],["silly","goofy"],["sick","ill"],["gift","present"]];
const SYN3 = [["enormous","huge"],["ancient","very old"],["brave","courageous"],["exhausted","very tired"],["furious","very angry"],["delicious","tasty"],["rapid","fast"],["silent","quiet"],["vanish","disappear"],["assist","help"],["purchase","buy"],["observe","watch"],["fragile","easy to break"],["gloomy","dark and sad"]];
const VOC4 = [["benevolent","kind and generous"],["candid","honest and direct"],["frugal","careful with money"],["ominous","threatening"],["meticulous","very careful about details"],["reluctant","unwilling"],["tenacious","never giving up"],["ambiguous","unclear"],["verbose","using too many words"],["lethargic","sluggish and tired"],["obsolete","out of date"],["ephemeral","lasting a short time"],["gregarious","very social"],["diligent","hardworking"],["eloquent","well-spoken"],["arduous","very difficult"]];
const SP2 = [["because","becuase","becaus","beacuse"],["friend","freind","frend","frind"],["said","sed","siad","saide"],["again","agin","agian","agen"],["people","peeple","poeple","pepole"],["school","skool","shcool","scool"],["beautiful","beutiful","beautifull","butiful"],["favorite","favrite","faverite","favorit"],["different","diffrent","diferent","differant"],["animal","animel","aminal","anamal"],["answer","anser","answar","ansewr"],["Wednesday","Wensday","Wednsday","Wendesday"],["February","Febuary","Februrary","Febrary"],["library","libary","liberry","librery"]];
const SP3 = [["necessary","neccessary","necesary","neccesary"],["separate","seperate","separete","seperete"],["definitely","definately","definitly","defanitely"],["believe","beleive","belive","beleeve"],["receive","recieve","receeve","recive"],["government","goverment","govermant","governmint"],["environment","enviroment","envirnment","enviromant"],["restaurant","restaraunt","resturant","restuarant"],["tomorrow","tommorow","tomorow","tommorrow"],["immediately","immediatly","imediately","immedietly"],["calendar","calender","calandar","calander"],["occasion","occassion","ocasion","ocassion"]];
const SP4 = [["accommodate","accomodate","acommodate","acomodate"],["conscience","concience","consciense","conshience"],["rhythm","rythm","rhythym","rhytm"],["embarrass","embarass","embarras","embaress"],["occurrence","occurence","ocurrence","occurrance"],["mischievous","mischievious","mischevous","mischeivous"],["millennium","millenium","milenium","millenneum"],["privilege","priviledge","privelege","privilage"],["questionnaire","questionaire","questionnair","questionnare"],["liaison","liason","liasion","laison"],["guarantee","guarentee","garantee","guarante"],["conscientious","consciencious","conscientous","consientious"]];

const EASY = {mammal:["dog","cat","cow","horse","lion","bear","monkey","elephant"], bird:["eagle","owl","parrot","duck","chicken","robin"], fish:["goldfish","shark","salmon","tuna","clownfish"], insect:["ant","bee","butterfly","ladybug","grasshopper"]};
const ALLC = {...EASY, reptile:["snake","lizard","turtle","crocodile","iguana"], amphibian:["frog","toad","salamander","newt"]};
const TRICKY = [["whale","mammal"],["bat","mammal"],["dolphin","mammal"],["platypus","mammal"],["penguin","bird"],["ostrich","bird"],["seahorse","fish"],["shark","fish"],["turtle","reptile"],["crocodile","reptile"],["salamander","amphibian"],["frog","amphibian"]];
const BABY = [["dog","puppy"],["cat","kitten"],["cow","calf"],["horse","foal"],["bear","cub"],["sheep","lamb"],["pig","piglet"],["duck","duckling"],["frog","tadpole"],["kangaroo","joey"],["goat","kid"],["chicken","chick"]];
const GROUPS = [["lions","pride"],["whales","pod"],["fish","school"],["wolves","pack"],["bees","swarm"],["cows","herd"],["crows","murder"],["geese","gaggle"],["owls","parliament"],["kittens","litter"]];

const SCI = {
 1:[["What do plants need to grow?","Sunlight and water","Candy","Darkness","Snow"],["Which one is a solid?","Ice","Water","Steam","Juice"],["What do bees make?","Honey","Milk","Cheese","Bread"],["What gives Earth light and heat?","The Sun","The Moon","Clouds","Rain"],["Which body part do you hear with?","Ears","Eyes","Nose","Tongue"],["Which season is usually the coldest?","Winter","Summer","Spring","Fall"],["What does a caterpillar turn into?","A butterfly","A bee","A spider","A bird"],["Where do fish live?","In water","In trees","In the sky","In sand"],["What falls from clouds when it rains?","Water","Sand","Leaves","Milk"],["Which animal lays eggs?","Chicken","Dog","Cow","Cat"],["Which part of a plant grows underground?","Roots","Flowers","Leaves","Fruit"],["What do you use to see?","Eyes","Ears","Hands","Feet"]],
 2:[["What is the closest star to Earth?","The Sun","The Moon","Mars","The North Star"],["Which planet do we live on?","Earth","Mars","Venus","Jupiter"],["What gas do plants give off?","Oxygen","Smoke","Helium","Steam"],["What is the biggest planet?","Jupiter","Earth","Mars","Mercury"],["What pulls things down to the ground?","Gravity","Magnets","Wind","Light"],["What do we call animals that eat only plants?","Herbivores","Carnivores","Omnivores","Predators"],["Which organ pumps blood?","Heart","Lungs","Brain","Stomach"],["What does a thermometer measure?","Temperature","Weight","Length","Time"],["Which planet is called the Red Planet?","Mars","Venus","Saturn","Neptune"],["What is water called when it's a gas?","Water vapor","Ice","Snow","Dew"],["What do magnets stick to?","Iron","Plastic","Wood","Glass"],["What is a scientist who studies rocks called?","Geologist","Biologist","Astronomer","Chef"]],
 3:[["What is the powerhouse of the cell?","Mitochondria","Nucleus","Cell wall","Ribosome"],["How do plants make food from sunlight?","Photosynthesis","Digestion","Evaporation","Erosion"],["What is the center of an atom called?","Nucleus","Electron","Shell","Orbit"],["Which planet has the most famous rings?","Saturn","Mars","Venus","Mercury"],["What is H₂O better known as?","Water","Salt","Air","Sugar"],["What kind of rock forms from cooled lava?","Igneous","Sedimentary","Metamorphic","Fossil"],["What force slows things down when they rub together?","Friction","Gravity","Magnetism","Inertia"],["Which blood cells fight germs?","White blood cells","Red blood cells","Platelets","Plasma"],["What is the hardest natural material?","Diamond","Gold","Iron","Granite"],["Which layer of Earth do we live on?","Crust","Mantle","Outer core","Inner core"],["What do we call animals that are active at night?","Nocturnal","Diurnal","Migratory","Dormant"],["What is the nearest planet to the Sun?","Mercury","Venus","Earth","Mars"]],
 4:[["What is the chemical symbol for gold?","Au","Go","Gd","Ag"],["What gas makes up most of Earth's air?","Nitrogen","Oxygen","Carbon dioxide","Hydrogen"],["What carries genetic information in cells?","DNA","ATP","Glucose","Chlorophyll"],["Which particle has a negative charge?","Electron","Proton","Neutron","Nucleus"],["Who explained evolution by natural selection?","Charles Darwin","Isaac Newton","Albert Einstein","Marie Curie"],["Which part of a plant cell makes food?","Chloroplast","Mitochondria","Vacuole","Ribosome"],["What unit measures electrical resistance?","Ohm","Volt","Watt","Newton"],["Which planet spins on its side?","Uranus","Neptune","Saturn","Venus"],["What is it called when a gas turns into a liquid?","Condensation","Evaporation","Sublimation","Melting"],["Newton's first law is also called the law of…","Inertia","Gravity","Friction","Energy"],["What is the pH of pure water?",7],["How many chromosomes do most humans have?",46]]
};
const WLD = {
 1:[["Which one is an ocean?","Pacific","Texas","Paris","Canada"],["Which way does a compass needle point?","North","South","East","Down"],["What is a round model of the Earth called?","Globe","Ruler","Clock","Box"],["Which one is a continent?","Africa","Canada","Florida","London"],["Where do polar bears live?","The Arctic","The desert","The jungle","The beach"],["Which country is just north of the United States?","Canada","Mexico","Brazil","China"],["Which is the biggest?","A continent","A country","A city","A street"],["How many continents are there?",7],["What do we call land with water all around it?","An island","A mountain","A valley","A desert"]],
 4:[["Which river is the longest in Africa?","The Nile","The Amazon","The Thames","The Danube"],["What is the largest ocean?","Pacific","Atlantic","Indian","Arctic"],["Which country has the most people?","India","United States","Russia","Brazil"],["What is the largest country by area?","Russia","Canada","China","United States"],["Which mountain is the tallest above sea level?","Mount Everest","K2","Kilimanjaro","Denali"],["Which desert is the largest hot desert?","Sahara","Gobi","Mojave","Atacama"]]
};
const STCAP = [["California","Sacramento"],["Texas","Austin"],["Florida","Tallahassee"],["New York","Albany"],["Arizona","Phoenix"],["Washington","Olympia"],["Oregon","Salem"],["Nevada","Carson City"],["Colorado","Denver"],["Illinois","Springfield"],["Georgia","Atlanta"],["Massachusetts","Boston"],["Ohio","Columbus"],["Hawaii","Honolulu"],["Alaska","Juneau"],["Utah","Salt Lake City"],["Tennessee","Nashville"],["Michigan","Lansing"],["Pennsylvania","Harrisburg"],["Virginia","Richmond"]];
const CAP3 = [["France","Paris"],["Japan","Tokyo"],["Italy","Rome"],["Spain","Madrid"],["Germany","Berlin"],["the United Kingdom","London"],["Canada","Ottawa"],["Mexico","Mexico City"],["China","Beijing"],["Egypt","Cairo"],["Russia","Moscow"],["India","New Delhi"],["Kenya","Nairobi"],["Greece","Athens"],["Ireland","Dublin"],["South Korea","Seoul"],["Argentina","Buenos Aires"],["Peru","Lima"],["the Philippines","Manila"],["Honduras","Tegucigalpa"],["Sweden","Stockholm"],["Thailand","Bangkok"]];
const CAP4 = [["Australia","Canberra","Sydney"],["Canada","Ottawa","Toronto"],["Brazil","Brasília","Rio de Janeiro"],["Turkey","Ankara","Istanbul"],["Switzerland","Bern","Zurich"],["Nigeria","Abuja","Lagos"],["New Zealand","Wellington","Auckland"],["Morocco","Rabat","Casablanca"],["Vietnam","Hanoi"],["Pakistan","Islamabad"],["Colombia","Bogotá"],["Chile","Santiago"],["Portugal","Lisbon"],["Honduras","Tegucigalpa"],["the Philippines","Manila"],["Kenya","Nairobi"]];
const CONT = [["Brazil","South America"],["Egypt","Africa"],["Japan","Asia"],["France","Europe"],["Canada","North America"],["Kenya","Africa"],["India","Asia"],["Argentina","South America"],["Italy","Europe"],["Mexico","North America"],["China","Asia"],["Peru","South America"],["Germany","Europe"],["Nigeria","Africa"]];
const CONTS = ["Africa","Asia","Europe","North America","South America","Australia","Antarctica"];
const FUN = {
 1:[["How many legs does a spider have?",8],["How many days are in a week?",7],["How many legs does a dog have?",4],["How many wheels does a tricycle have?",3],["How many sides does a triangle have?",3],["How many colors are in a rainbow?",7],["How many months are in a year?",12],["How many legs does an insect have?",6],["Which one is a fruit?","Apple","Carrot","Bread","Cheese"],["Which dinosaur had three horns?","Triceratops","T. rex","Stegosaurus","Brachiosaurus"],["Which one can fly?","Butterfly","Fish","Snail","Worm"],["What shape is a wheel?","Circle","Square","Triangle","Star"]],
 2:[["How many hours are in a day?",24],["How many minutes are in an hour?",60],["How many planets are in our solar system?",8],["How many eggs are in a dozen?",12],["How many cents is a quarter?",25],["How many letters are in the alphabet?",26],["How many sides does a stop sign have?",8],["Which dinosaur had plates on its back?","Stegosaurus","Triceratops","T. rex","Velociraptor"],["What do you call a person who travels to space?","An astronaut","A pilot","A captain","A sailor"],["Which instrument has 88 keys?","Piano","Guitar","Drum","Violin"],["Which sport uses a hoop and a net?","Basketball","Soccer","Tennis","Golf"],["What is a group of stars that makes a picture called?","A constellation","A galaxy","A comet","A planet"]],
 3:[["How many states are in the USA?",50],["How many stripes are on the U.S. flag?",13],["How many players does a soccer team have on the field?",11],["How many inches are in a foot?",12],["How many years are in a century?",100],["How many bones does an adult human have?",206],["What is the tallest animal?","Giraffe","Elephant","Ostrich","Horse"],["What is the fastest land animal?","Cheetah","Lion","Horse","Greyhound"],["Which bird can't fly?","Ostrich","Eagle","Parrot","Owl"],["How do bats find their way in the dark?","Echolocation","Night vision","Smell","Magnets"],["What is the largest organ of the human body?","Skin","Heart","Liver","Brain"],["Which planet has the Great Red Spot?","Jupiter","Mars","Saturn","Neptune"]],
 4:[["How many degrees are in a circle?",360],["How many seconds are in an hour?",3600],["At what °F does water boil at sea level?",212],["How many keys are on a standard piano?",88],["How many years are in a millennium?",1000],["How many sides does a dodecagon have?",12],["Who painted the Mona Lisa?","Leonardo da Vinci","Michelangelo","Picasso","Van Gogh"],["What is the largest mammal?","Blue whale","Elephant","Giraffe","Hippo"],["Which language has the most native speakers?","Mandarin Chinese","English","Spanish","Hindi"],["What is the smallest prime number?","2","1","0","3"],["Which element has the symbol Fe?","Iron","Fluorine","Lead","Silver"],["In what year did people first walk on the Moon?","1969","1959","1979","1989"]]
};
const COLORMIX = [["blue","yellow","green"],["red","yellow","orange"],["red","blue","purple"],["red","white","pink"],["black","white","gray"]];
const QG = {
 words: b => {
  const r=Math.random();
  if(b===1){
    if(r<.5){ const p=pk(OPP); return MCQ(`What's the opposite of "${p[0]}"?`, p[1], pickN(OPP.map(x=>x[1]),3,[p[1]])); }
    const f=pk(RHY), w=pk(f), right=pk(f.filter(x=>x!==w)); return MCQ(`Which word rhymes with "${w}"?`, right, shuf(RHY.filter(x=>x!==f)).slice(0,3).map(pk));
  }
  if(b===2){
    if(r<.35){ const p=pk(SYN2); return MCQ(`Which word means the same as "${p[0]}"?`, p[1], pickN(SYN2.map(x=>x[1]),3,[p[1]])); }
    if(r<.7){ const s=pk(SP2); return MCQ("Which word is spelled right?", s[0], s.slice(1)); }
    const p=pk(OPP2); return MCQ(`What's the opposite of "${p[0]}"?`, p[1], pickN(OPP2.map(x=>x[1]),3,[p[1]]));
  }
  if(b===3){
    if(r<.5){ const p=pk(SYN3); return MCQ(`What does "${p[0]}" mean?`, p[1], pickN(SYN3.map(x=>x[1]),3,[p[1]])); }
    const s=pk(SP3); return MCQ("Which word is spelled right?", s[0], s.slice(1));
  }
  if(r<.5){ const p=pk(VOC4); return MCQ(`What does "${p[0]}" mean?`, p[1], pickN(VOC4.map(x=>x[1]),3,[p[1]])); }
  const s=pk(SP4); return MCQ("Which word is spelled right?", s[0], s.slice(1));
 },
 animals: b => {
  const r=Math.random();
  if(b===1){
    if(r<.45){ const p=pk(BABY); return MCQ(`What is a baby ${p[0]} called?`, p[1], pickN(BABY.map(x=>x[1]),3,[p[1]])); }
    const cls=pk(Object.keys(EASY)); return MCQ(`Which one is ${AN(cls)}?`, pk(EASY[cls]), shuf(Object.keys(EASY).filter(c=>c!==cls)).map(c=>pk(EASY[c])));
  }
  if(b===2){
    if(r<.3){ const p=pk(BABY); return MCQ(`What is a baby ${p[0]} called?`, p[1], pickN(BABY.map(x=>x[1]),3,[p[1]])); }
    if(r<.6){ const p=pk(TRICKY); return MCQ(`${AN(p[0]).replace(/^a/,"A")} is…`, AN(p[1]), pickN(Object.keys(ALLC),3,[p[1]]).map(AN)); }
    const cls=pk(Object.keys(ALLC)); return MCQ(`Which one is ${AN(cls)}?`, pk(ALLC[cls]), shuf(Object.keys(ALLC).filter(c=>c!==cls)).slice(0,3).map(c=>pk(ALLC[c])));
  }
  if(r<.45){ const p=pk(GROUPS); return MCQ(`A group of ${p[0]} is called a…`, p[1], pickN(GROUPS.map(x=>x[1]),3,[p[1]])); }
  if(r<.8){ const p=pk(TRICKY); return MCQ(`${AN(p[0]).replace(/^a/,"A")} is…`, AN(p[1]), pickN(Object.keys(ALLC),3,[p[1]]).map(AN)); }
  return MCQ("A spider is…", "an arachnid", ["an insect","a reptile","a mammal"]);
 },
 science: b => fromRows(SCI[b]),
 world: b => {
  const r=Math.random();
  if(b===1) return fromRows(WLD[1]);
  if(b===2){ if(r<.7){ const p=pk(STCAP); return MCQ(`What is the capital of ${p[0]}?`, p[1], pickN(STCAP.map(x=>x[1]),3,[p[1]])); } return fromRows(WLD[1]); }
  if(b===3){ if(r<.6){ const p=pk(CAP3); return MCQ(`What is the capital of ${p[0]}?`, p[1], pickN(CAP3.map(x=>x[1]),3,[p[1]])); }
    const p=pk(CONT); return MCQ(`Which continent is ${p[0]} in?`, p[1], pickN(CONTS,3,[p[1]])); }
  if(r<.65){ const p=pk(CAP4); const traps=p[2]?[p[2]]:[]; return MCQ(`What is the capital of ${p[0]}?`, p[1], [...traps, ...pickN(CAP4.map(x=>x[1]),3,[p[1],...traps])]); }
  if(r<.8){ const p=pk(CONT); return MCQ(`Which continent is ${p[0]} in?`, p[1], pickN(CONTS,3,[p[1]])); }
  return fromRows(WLD[4]);
 },
 fun: b => {
  if(b===1 && Math.random()<.25){ const m=pk(COLORMIX); return MCQ(`What color do you get when you mix ${m[0]} and ${m[1]}?`, m[2], pickN(COLORMIX.map(x=>x[2]),3,[m[2]])); }
  return fromRows(FUN[b]);
 }
};
const SUBJECTS = [["math","Math"],["words","Words"],["science","Science"],["animals","Animals"],["world","World"],["fun","Fun facts"]];
const ALLMIX = SUBJECTS.map(x=>x[0]);
function quest(g, mix, prev, recent){
  g=gClamp(g); const b=band(g), m=(Array.isArray(mix) && mix.length ? mix : ALLMIX).filter(k=>k==="math" || QG[k]);
  let f; for(let i=0;i<12;i++){ const k=pk(m.length?m:ALLMIX); f = k==="math" ? fact(g, prev) : QG[k](b); f.k=k; if((!prev || f.q!==prev.q) && !(recent||[]).includes(f.q)) break; }
  return f;
}


/* ---------- board game: worlds, spaces, story events ---------- */
const BN = 45;
const STYPES = {
 quiz:{n:"Quiz", c:"#3b82f6", d:"Answer 1 question. Right = move ahead 2 spaces!"},
 zap:{n:"Lightning", c:"#facc15", d:"20 seconds! Answer as many as you can. Coins for each right answer."},
 trap:{n:"Trap", c:"#ef4444", d:"Answer right to escape, or slide back 3 spaces."},
 jump:{n:"Shortcut", c:"#22c55e", d:"A harder question. Get it right and jump ahead 5!"},
 chest:{n:"Treasure", c:"#f59e0b", d:"Free surprise reward! Tap to open it."},
 bot:{n:"Beat the Bot", c:"#a855f7", d:"Get 3 right before Bolt the robot finishes."},
 story:{n:"Story", c:"#ec4899", d:"Something happens! Answer to see how it turns out."},
 start:{n:"Start", c:"#ffffff", d:""}, finish:{n:"Finish", c:"#ffd23f", d:""}
};
const BOARD = (() => {
  const L = {q:"quiz", z:"zap", t:"trap", j:"jump", c:"chest", b:"bot", s:"story"};
  const pat = "qzqcqjtqbszqctqjqzbqsctqzjqcbtqsqzqjtqcbqzs".slice(0, BN-2).split("").map(ch=>L[ch]);
  const types = ["start", ...pat, "finish"];
  return types.map((t,i) => { const row=Math.floor(i/9), col=i%9, c = row%2 ? 8-col : col; return {t, x:70+c*107.5, y:76+row*118}; });
})();
const WORLDS = {
 space:{n:"Space Quest", goal:"the Star Gate", intro:"Your rocket is fueled up! Race across the galaxy to reach the Star Gate first. Watch out for asteroid fields, and look for wormholes!",
   names:{quiz:"Star quiz", zap:"Hyperspeed", trap:"Asteroid field", jump:"Wormhole", chest:"Alien gift", bot:"Beat the Bot", story:"Space mail"},
   bg:["#0b0730","#2a1070"], path:"#8b7cff",
   ev:["A friendly alien asks you a riddle. Get it right and she beams you ahead 3 spaces!","Meteor shower! Answer right to dodge it, or get bumped back 2.","You found a fuel station. Answer right to fill up: +200 coins!","Your rocket's computer needs help. Answer right for a turbo boost: +2 spaces!","A comet zooms by! Answer right to hitch a ride ahead 4, or get knocked back 1."]},
 jungle:{n:"Jungle Temple", goal:"the Golden Idol", intro:"Deep in the jungle, a temple hides the Golden Idol. Swing on vines, dodge quicksand, and get there first!",
   names:{quiz:"Jungle quiz", zap:"River rapids", trap:"Quicksand", jump:"Vine swing", chest:"Hidden treasure", bot:"Beat the Bot", story:"Jungle news"},
   bg:["#0b3b23","#14653a"], path:"#c9a46b",
   ev:["A parrot squawks a riddle. Answer right and it shows you a secret path: +3 spaces!","A snake blocks the trail! Answer right to tiptoe past, or go back 2.","You found an old map. Answer right to read it: +200 coins!","A friendly monkey offers a ride. Answer right for +2 spaces!","The river is rising! Answer right to hop across the stones (+4), or slip back 1."]},
 candy:{n:"Candy Kingdom", goal:"the Candy Castle", intro:"The Candy Castle is throwing a party, and the first one there wins! Slide down rainbows, but don't get stuck in the gum!",
   names:{quiz:"Sweet quiz", zap:"Sugar rush", trap:"Sticky gum", jump:"Rainbow slide", chest:"Gumdrop prize", bot:"Beat the Bot", story:"Royal message"},
   bg:["#6b1f5c","#b0367f"], path:"#ffd1e8",
   ev:["The Gumdrop King asks a riddle. Answer right for a royal boost: +3 spaces!","Chocolate river! Answer right to jump across, or float back 2.","A cookie shop is giving out samples. Answer right: +200 coins!","Hop on a cotton candy cloud! Answer right for +2 spaces!","Lollipop launch pad! Answer right to fly ahead 4, or bounce back 1."]},
 ocean:{n:"Ocean Dive", goal:"the Sunken Treasure", intro:"Somewhere on the ocean floor is a sunken treasure. Ride the currents, steer clear of sharks, and dive to it first!",
   names:{quiz:"Bubble quiz", zap:"Turbo fins", trap:"Shark zone", jump:"Fast current", chest:"Pearl clam", bot:"Beat the Bot", story:"Message in a bottle"},
   bg:["#06305a","#0b5f8f"], path:"#7fe3ff",
   ev:["A wise old turtle asks a riddle. Answer right and she carries you 3 spaces!","An octopus blocks the reef! Answer right to sneak past, or drift back 2.","You found a pirate's coin purse. Answer right: +200 coins!","A dolphin wants to race. Answer right for +2 spaces!","A whale's spout launches you! Answer right to fly ahead 4, or tumble back 1."]}
};
const WK = Object.keys(WORLDS);
const EVFX = [{ok:{d:3}, no:{}}, {ok:{c:75}, no:{d:-2}}, {ok:{c:200}, no:{c:25}}, {ok:{d:2}, no:{}}, {ok:{d:4}, no:{d:-1}}];
const CHESTS = [{c:150, t:"150 coins!"}, {c:250, t:"250 coins!"}, {d:2, t:"Move ahead 2!"}, {d:3, t:"Move ahead 3!"}, {c:100, d:1, t:"100 coins and 1 space!"}];
const sName = (w, t) => (WORLDS[w]||WORLDS.space).names[t] || STYPES[t].n;
/* small icons for board spaces (24x24) */
const SICON = {
 quiz:`<text x="12" y="18" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#fff">?</text>`,
 zap:`<path d="M13 2 L5 14 L11 14 L9 22 L19 9 L13 9Z" fill="#3b1d00"/>`,
 trap:`<path d="M12 3 L22 21 H2Z" fill="#fff"/><rect x="11" y="9" width="2.4" height="6" fill="#ef4444"/><circle cx="12.2" cy="18" r="1.4" fill="#ef4444"/>`,
 jump:`<path d="M12 3 L20 12 H15 V21 H9 V12 H4Z" fill="#fff"/>`,
 chest:`<rect x="3" y="9" width="18" height="11" rx="2" fill="#7a3d00"/><path d="M3 9 Q12 1 21 9Z" fill="#b8650a"/><rect x="10" y="10" width="4" height="5" rx="1" fill="#ffd23f"/>`,
 bot:`<rect x="5" y="6" width="14" height="12" rx="3" fill="#fff"/><circle cx="9.5" cy="12" r="1.8" fill="#a855f7"/><circle cx="14.5" cy="12" r="1.8" fill="#a855f7"/><line x1="12" y1="6" x2="12" y2="2" stroke="#fff" stroke-width="2"/>`,
 story:`<path d="M4 5 Q8 3 12 5 Q16 3 20 5 V19 Q16 17 12 19 Q8 17 4 19Z" fill="#fff"/><line x1="12" y1="5" x2="12" y2="19" stroke="#ec4899" stroke-width="1.5"/>`,
 start:`<path d="M6 3 V21" stroke="#2a1070" stroke-width="2.4"/><path d="M7 4 H19 L16 8 L19 12 H7Z" fill="#22c55e"/>`,
 finish:`<path d="M12 2 L14.6 8.6 21.6 9 16.2 13.4 18 20.2 12 16.4 6 20.2 7.8 13.4 2.4 9 9.4 8.6Z" fill="#fff" stroke="#b07a00" stroke-width="1"/>`
};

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

