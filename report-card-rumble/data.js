/* Report Card Rumble: questions and content */

/* ---------- the show ---------- */
const BASE_URL = location.origin + location.pathname;
const joinUrl = () => BASE_URL + "?room=" + (S && S.code || "");
const LET = ["A","B","C","D"];
const GR = ["1st","2nd","3rd","4th","5th","6th","7th","8th"];
const gClamp = g => Math.min(8, Math.max(1, +g||1));
const gName = g => `${GR[gClamp(g)-1]} grade`;
const SUBJ = {math:"Math", read:"Reading", sci:"Science", world:"Social St.", final:"Final"};
const TF = ["True","False"];
const Q = x => ({q:x[0], c:x[1], a:x[2], w:x[3]});
const LS = (q, str) => ({q, a:str.split(";").map(it => { const p = it.split("|").map(v=>v.trim()); const x = p[0], r = p.slice(1); return {x, k: r.length ? (x.includes(" ") ? r : [x, ...r]) : [x]}; })});
const qOf = (s, g) => s.g[gClamp(g)-1];
const R1 = "Round 1 · Speed math";
const R2 = "Round 2 · Word wizards";
const R3 = "Round 3 · True or false?";
const R4 = "Round 4 · Brain dump";
const R5 = "Round 5 · Around the world";
const R6 = "Final exam · Double points";
const STATES = "Alabama;Alaska;Arizona;Arkansas;California;Colorado;Connecticut;Delaware;Florida;Georgia;Hawaii;Idaho;Illinois;Indiana;Iowa;Kansas;Kentucky;Louisiana;Maine;Maryland;Massachusetts;Michigan;Minnesota;Mississippi;Missouri;Montana;Nebraska;Nevada;New Hampshire;New Jersey;New Mexico;New York;North Carolina;North Dakota;Ohio;Oklahoma;Oregon;Pennsylvania;Rhode Island;South Carolina;South Dakota;Tennessee;Texas;Utah;Vermont;Virginia;Washington;West Virginia;Wisconsin;Wyoming";
const SHOW = [
 {t:"lobby"},

 {t:"title", h:"Round 1", n:"Speed math", d:"Everyone gets a problem for their own grade. Right answers score, and fast right answers score a lot more."},
 {t:"mc", id:"m1", r:R1, sub:"math", d:15, spd:1, g:[
  ["7 + 5 = ?", ["11","12","13","14"], 1, "7 + 3 makes 10, plus 2 more is 12."],
  ["46 + 27 = ?", ["63","73","72","83"], 1, "40 + 20 = 60, and 6 + 7 = 13. 60 + 13 = 73."],
  ["6 × 7 = ?", ["36","42","48","49"], 1, "6 × 7 = 42."],
  ["24 × 5 = ?", ["100","110","120","125"], 2, "24 × 5 is half of 24 × 10, so 240 ÷ 2 = 120."],
  ["0.6 + 0.25 = ?", ["0.31","0.85","0.625","8.5"], 1, "Line up the decimals: 0.60 + 0.25 = 0.85."],
  ["What is 25% of 80?", ["16","20","25","40"], 1, "25% is one quarter, and 80 ÷ 4 = 20."],
  ["−8 + 13 = ?", ["−21","−5","5","21"], 2, "Start at −8 and move 13 to the right: you land on 5."],
  ["Solve: 3x + 4 = 19", ["x = 3","x = 5","x = 6","x = 7.67"], 1, "Subtract 4 to get 3x = 15, then divide by 3: x = 5."]
 ].map(Q)},
 {t:"mc", id:"m2", r:R1, sub:"math", d:15, spd:1, g:[
  ["Which number has 4 tens and 3 ones?", ["34","43","7","403"], 1, "4 tens is 40, plus 3 ones makes 43."],
  ["3 dimes and 2 nickels make how many cents?", ["32","35","40","50"], 2, "3 dimes = 30¢ and 2 nickels = 10¢, so 40¢."],
  ["56 ÷ 8 = ?", ["6","7","8","9"], 1, "8 × 7 = 56, so 56 ÷ 8 = 7."],
  ["Which fraction is equal to 1/2?", ["2/3","3/6","4/6","2/5"], 1, "3 is half of 6, so 3/6 = 1/2."],
  ["1/2 + 1/4 = ?", ["2/6","2/4","3/4","1/8"], 2, "1/2 is 2/4, and 2/4 + 1/4 = 3/4."],
  ["2⁴ = ?", ["6","8","16","24"], 2, "2 × 2 × 2 × 2 = 16."],
  ["A $40 shirt is 25% off. What's the sale price?", ["$10","$15","$30","$35"], 2, "25% of $40 is $10 off, so it costs $30."],
  ["What is the slope of y = 3x − 2?", ["−2","2/3","3","−3"], 2, "In y = mx + b, the slope is m, which is 3."]
 ].map(Q)},
 {t:"mc", id:"m3", r:R1, sub:"math", d:15, spd:1, g:[
  ["How many sides does a triangle have?", ["2","3","4","5"], 1, "Tri means three: three sides, three corners."],
  ["Count by 5s: 15, 20, 25, ___", ["26","30","35","40"], 1, "Add 5 each time: 25 + 5 = 30."],
  ["A rug is 4 feet by 6 feet. What is its area?", ["10 sq ft","20 sq ft","24 sq ft","46 sq ft"], 2, "Area = length × width = 4 × 6 = 24 square feet."],
  ["Which number is a factor of 36?", ["5","7","8","9"], 3, "9 × 4 = 36, so 9 is a factor."],
  ["2 + 3 × 4 = ?", ["14","20","24","9"], 0, "Multiply first: 3 × 4 = 12, then add 2 to get 14."],
  ["Which number is the smallest?", ["−2","−9","0","4"], 1, "The further left on the number line, the smaller. −9 wins."],
  ["A bag has 3 red and 5 blue marbles. What's the chance of pulling red?", ["3/5","3/8","5/8","1/3"], 1, "3 red out of 8 marbles total: 3/8."],
  ["A right triangle's legs are 6 and 8. How long is the hypotenuse?", ["10","12","14","48"], 0, "6² + 8² = 36 + 64 = 100, and √100 = 10."]
 ].map(Q)},
 {t:"mc", id:"m4", r:R1, sub:"math", d:15, spd:1, g:[
  ["The short hand is on 3 and the long hand is on 12. What time is it?", ["12:03","3:00","3:12","12:15"], 1, "Long hand on 12 means o'clock. Short hand on 3: 3:00."],
  ["100 − 35 = ?", ["55","65","75","135"], 1, "100 − 30 = 70, then take away 5 more: 65."],
  ["Which fraction is the biggest?", ["1/8","1/4","1/6","1/3"], 3, "Fewer pieces means bigger pieces. 1/3 is the biggest slice."],
  ["How many degrees are in a right angle?", ["45","90","180","360"], 1, "A right angle, like the corner of a page, is 90°."],
  ["What's the volume of a box that is 2 × 3 × 5?", ["10","15","30","60"], 2, "Volume = length × width × height = 30 cubic units."],
  ["Write the ratio 12:18 in simplest form.", ["2:3","3:4","4:6","6:9"], 0, "Divide both by 6: 12:18 becomes 2:3."],
  ["Circumference of a circle with diameter 10? (Use π ≈ 3.14)", ["15.7","31.4","62.8","314"], 1, "C = π × d = 3.14 × 10 = 31.4."],
  ["Write 45,000 in scientific notation.", ["45 × 10³","4.5 × 10⁴","4.5 × 10³","0.45 × 10⁵"], 1, "The first number must be between 1 and 10: 4.5 × 10⁴."]
 ].map(Q)},
 {t:"board"},

 {t:"title", h:"Round 2", n:"Word wizards", d:"Spelling, grammar and vocabulary, sized for your grade. You get a little more time to think."},
 {t:"mc", id:"w1", r:R2, sub:"read", d:20, g:[
  ["Which word rhymes with “cat”?", ["cup","hat","cot","can"], 1, "Cat and hat both end in -at."],
  ["Which word is spelled correctly?", ["frend","freind","friend","frind"], 2, "Friend: remember “I'll be your friEND to the END.”"],
  ["What is the plural of “mouse”?", ["mouses","mice","meese","mousies"], 1, "One mouse, two mice."],
  ["Which word is spelled correctly?", ["beleive","believe","beleeve","belive"], 1, "Believe: never beLIEve a LIE."],
  ["Which word is spelled correctly?", ["neccessary","necesary","necessary","neccesary"], 2, "Necessary: one Collar, two Sleeves (one C, two S's)."],
  ["Which word is spelled correctly?", ["definately","definitely","definitly","defanitely"], 1, "Definitely has “finite” hiding inside it."],
  ["Which word is spelled correctly?", ["accomodate","acommodate","accommodate","acomodate"], 2, "Accommodate is big enough to fit two C's and two M's."],
  ["Which word is spelled correctly?", ["conscience","concience","consciense","conshience"], 0, "Conscience is “con” plus “science.”"]
 ].map(Q)},
 {t:"mc", id:"w2", r:R2, sub:"read", d:20, g:[
  ["Which word is a noun (a person, place or thing)?", ["run","happy","dog","fast"], 2, "A dog is a thing you can point to, so it's a noun."],
  ["What is the opposite of “tall”?", ["big","short","long","high"], 1, "Tall and short are opposites."],
  ["Which word is a verb (an action)?", ["jump","blue","table","soft"], 0, "You can jump. That's an action word."],
  ["Pick the right word: ___ going to the park.", ["Their","There","They're","Thier"], 2, "They're = they are. “They are going to the park.”"],
  ["What is a synonym for “enormous”?", ["tiny","huge","quiet","early"], 1, "Synonyms mean the same thing. Enormous = huge."],
  ["In “She sang beautifully,” which word is the adverb?", ["She","sang","beautifully"], 2, "Beautifully tells how she sang. Adverbs often end in -ly."],
  ["What does the prefix “pre-” mean?", ["after","before","against","again"], 1, "Pre- means before, like a preview or pregame."],
  ["“The wind whispered through the trees” is an example of…", ["simile","personification","hyperbole","alliteration"], 1, "Wind can't really whisper. Giving it a human action is personification."]
 ].map(Q)},
 {t:"mc", id:"w3", r:R2, sub:"read", d:20, g:[
  ["Which word starts with the same sound as “ball”?", ["dog","bat","pat","ten"], 1, "Ball and bat both start with the B sound."],
  ["Which of these is a compound word?", ["sunshine","running","happy","yellow"], 0, "Sun + shine = sunshine. Two words glued together."],
  ["Which word means “very happy”?", ["glum","joyful","tired","angry"], 1, "Joyful means full of joy."],
  ["What does “reluctant” mean?", ["eager","unwilling","loud","lucky"], 1, "Reluctant means you don't really want to, like on a Monday morning."],
  ["Which sentence is a simile?", ["The sun smiled at us.","He's as fast as a cheetah.","Boom went the drum!","I've told you a million times."], 1, "A simile compares using “like” or “as.”"],
  ["What is an antonym for “generous”?", ["kind","selfish","giving","rich"], 1, "Antonyms are opposites. Generous shares; selfish doesn't."],
  ["“Benevolent” most nearly means…", ["kind","angry","confused","lazy"], 0, "Benevolent means kind and well-meaning. “Bene” means good."],
  ["The Greek root “chrono” means…", ["color","time","sound","life"], 1, "Chrono means time, as in chronological or chronometer."]
 ].map(Q)},
 {t:"mc", id:"w4", r:R2, sub:"read", d:20, g:[
  ["What goes at the end of a question?", [".","!","?",","], 2, "Questions end with a question mark."],
  ["Which word should start with a capital letter?", ["dog","monday","apple","tree"], 1, "Days of the week are names, so Monday gets a capital M."],
  ["What is the past tense of “run”?", ["runned","ran","runs","running"], 1, "Today I run. Yesterday I ran."],
  ["Which one is a complete sentence?", ["Under the big tree.","The cat slept.","Running very fast.","And then the"], 1, "“The cat slept” has a subject (cat) and a verb (slept)."],
  ["Pick the right word: The dog wagged ___ tail.", ["it's","its","its'","it is"], 1, "Its (no apostrophe) shows ownership. It's means “it is.”"],
  ["Which sentence uses a semicolon correctly?", ["I like pizza; and pasta.","I was tired; I went to bed early.","Because; it rained.","We left; at noon."], 1, "A semicolon joins two complete sentences that belong together."],
  ["Which is correct?", ["Him and I went to the store.","He and I went to the store.","Me and he went to the store.","Him and me went to the store."], 1, "Drop the other person: “He went” and “I went.” So: He and I."],
  ["What is the subject of: “After the game, the tired players rested.”", ["the game","the tired players","rested","After"], 1, "Who rested? The tired players. That's the subject."]
 ].map(Q)},
 {t:"board"},

 {t:"title", h:"Round 3", n:"True or false?", d:"Science facts, rapid fire. Only 10 seconds each, and the fastest right answers earn the most."},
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
 {t:"mc", id:"s4", r:R3, sub:"sci", d:10, spd:1, g:[
  ["A fish breathes with gills.", TF, 0, "True. Gills pull oxygen out of the water."],
  ["A butterfly is a kind of bird.", TF, 1, "False. Butterflies are insects."],
  ["Bees help flowers by spreading pollen.", TF, 0, "True. That's called pollination."],
  ["Water boils at 212 °F (100 °C) at sea level.", TF, 0, "True. That's the boiling point of water."],
  ["An adult human has 206 bones.", TF, 0, "True. Babies start with more, and some fuse as they grow."],
  ["The mitochondria is known as the powerhouse of the cell.", TF, 0, "True. It turns food into energy the cell can use."],
  ["Diamonds and pencil lead (graphite) are both made of carbon.", TF, 0, "True. Same element, arranged differently."],
  ["Sunlight takes about 8 minutes to reach Earth.", TF, 0, "True. About 8 minutes and 20 seconds."]
 ].map(Q)},
 {t:"board"},

 {t:"title", h:"Round 4", n:"Brain dump", d:"Type up to 3 answers that fit your grade's list. Every answer on the list earns points. Typos are forgiven."},
 {t:"list", id:"b1", r:R4, d:40, g:[
  LS("Name an animal that lives on a farm.", "Cow|cow|cattle|calf;Pig|hog|piglet;Horse|pony|foal;Chicken|hen|rooster|chick;Sheep|lamb;Goat;Duck;Turkey;Donkey|mule;Cat|kitten;Dog|puppy;Goose;Rabbit|bunny;Llama|alpaca;Mouse|mice"),
  LS("Name a planet in our solar system.", "Mercury;Venus;Earth;Mars;Jupiter;Saturn;Uranus;Neptune"),
  LS("Name a continent.", "Africa;Antarctica;Asia;Australia|oceania;Europe;North America|north;South America|south"),
  LS("Name one of the 50 U.S. states.", STATES),
  LS("Name a part of a plant.", "Root|roots;Stem|stalk;Leaf|leaves;Flower|blossom;Seed;Fruit;Petal;Stamen|anther|filament;Pistil|stigma|style|ovary|carpel;Bud;Bark;Branch;Trunk;Thorn;Pollen"),
  LS("Name an ancient civilization.", "Egypt|egyptian;Rome|roman;Greece|greek;Maya|mayan;Aztec;Inca|incan;Mesopotamia|sumer|sumerian|babylon|babylonian;Ancient China|china|chinese|shang|zhou;Indus Valley|indus|harappa;Persia|persian;Phoenicia|phoenician;Olmec;Kush|nubia|kushite;Mali|ghana|songhai"),
  LS("Name an organ in the human body.", "Heart;Lungs|lung;Brain;Liver;Kidneys|kidney;Stomach;Skin;Intestines|intestine|bowel|colon;Pancreas;Spleen;Bladder;Gallbladder|gall bladder;Esophagus;Appendix;Thyroid;Eyes|eye"),
  LS("Name a chemical element.", "Hydrogen;Helium;Lithium;Beryllium;Boron;Carbon;Nitrogen;Oxygen;Fluorine;Neon;Sodium;Magnesium;Aluminum|aluminium;Silicon;Phosphorus;Sulfur|sulphur;Chlorine;Argon;Potassium;Calcium;Titanium;Chromium;Manganese;Iron;Cobalt;Nickel;Copper;Zinc;Arsenic;Bromine;Krypton;Silver;Tin;Iodine;Xenon;Tungsten;Platinum;Gold;Mercury;Lead;Radon;Radium;Uranium;Plutonium")
 ]},
 {t:"list", id:"b2", r:R4, d:40, g:[
  LS("Name a color of the rainbow.", "Red;Orange;Yellow;Green;Blue;Indigo;Violet|purple"),
  LS("Name a shape.", "Circle;Square;Triangle;Rectangle;Oval;Star;Heart;Diamond|rhombus;Hexagon;Pentagon;Octagon;Trapezoid;Cube;Sphere|ball;Cone;Cylinder"),
  LS("Name an insect.", "Ant;Bee|bumblebee|honeybee;Butterfly;Beetle;Fly|housefly;Mosquito;Grasshopper;Ladybug|ladybird;Dragonfly;Moth;Cricket;Wasp|hornet;Termite;Cockroach|roach;Flea;Firefly|lightning bug"),
  LS("Name a type of energy.", "Solar|sun|light;Heat|thermal;Electrical|electric|electricity;Wind;Sound;Chemical;Nuclear|atomic;Kinetic|motion|moving;Potential|stored;Mechanical;Hydroelectric|hydro|water;Geothermal"),
  LS("Name one of the original 13 colonies.", "New Hampshire|hampshire;Massachusetts;Rhode Island|rhode;Connecticut;New York|york;New Jersey|jersey;Pennsylvania;Delaware;Maryland;Virginia;North Carolina;South Carolina;Georgia"),
  LS("Name a part of a cell.", "Nucleus;Cell membrane|membrane;Cytoplasm;Mitochondria|mitochondrion;Ribosome;Cell wall|wall;Chloroplast;Vacuole;Golgi|golgi body|golgi apparatus;Endoplasmic reticulum|er|reticulum;Lysosome;Nucleolus"),
  LS("Name a type of rock.", "Igneous;Sedimentary;Metamorphic;Granite;Basalt;Marble;Limestone;Sandstone;Obsidian;Pumice;Shale;Slate;Quartzite|quartz;Coal;Gneiss;Conglomerate"),
  LS("Name a right protected by the Bill of Rights.", "Freedom of speech|speech;Freedom of religion|religion|worship;Freedom of the press|press;Right to assemble|assembly|assemble|protest;Right to petition|petition;Right to bear arms|bear arms|arms|guns|gun;No quartering of soldiers|quartering|soldiers;No unreasonable searches|search|seizure|warrant;Due process|due process;Right to remain silent|silent|self incrimination|plead the fifth|fifth;No double jeopardy|double jeopardy|jeopardy;Speedy, public trial|speedy|public trial;Trial by jury|jury;Right to a lawyer|lawyer|attorney|counsel;No cruel and unusual punishment|cruel|unusual punishment;No excessive bail|bail|fines")
 ]},

 {t:"title", h:"Recess!", n:"The camera scramble", d:"The host calls out an item. First person to hold it up on camera wins 30 points. No grade levels here, just speed."},
 {t:"bring", id:"x1", item:"A book (any book counts)"},
 {t:"bring", id:"x2", item:"Something shaped like a circle"},
 {t:"bring", id:"x3", item:"Something with a number on it"},
 {t:"board"},

 {t:"title", h:"Round 5", n:"Around the world", d:"Geography, history and civics for your grade."},
 {t:"mc", id:"g1", r:R5, sub:"world", d:20, g:[
  ["What do we call a model of the Earth shaped like a ball?", ["Globe","Compass","Calendar","Ruler"], 0, "A globe is a round map of the whole Earth."],
  ["In which direction does the Sun rise?", ["North","South","East","West"], 2, "The Sun rises in the east and sets in the west."],
  ["What is the capital of the United States?", ["New York City","Washington, D.C.","Los Angeles","Philadelphia"], 1, "Washington, D.C. is home to the White House and Congress."],
  ["Which ocean is on the west coast of the U.S.?", ["Atlantic","Pacific","Indian","Arctic"], 1, "The Pacific Ocean touches California, Oregon and Washington."],
  ["Who wrote most of the Declaration of Independence?", ["George Washington","Benjamin Franklin","Thomas Jefferson","John Adams"], 2, "Thomas Jefferson wrote the first draft in 1776."],
  ["The Pyramids of Giza are in which country?", ["Mexico","Egypt","Peru","Greece"], 1, "Egypt. They were built more than 4,500 years ago."],
  ["What is the largest ocean on Earth?", ["Atlantic","Indian","Arctic","Pacific"], 3, "The Pacific is bigger than all of Earth's land put together."],
  ["Which document begins with “We the People”?", ["Declaration of Independence","U.S. Constitution","Bill of Rights","Gettysburg Address"], 1, "Those are the first words of the Constitution's preamble."]
 ].map(Q)},
 {t:"mc", id:"g2", r:R5, sub:"world", d:20, g:[
  ["Which season comes after fall?", ["Spring","Summer","Winter"], 2, "Fall, then winter. Hello, holiday season!"],
  ["What do we call a huge body of salt water?", ["Lake","Ocean","Pond","River"], 1, "Oceans are salty. Most lakes and rivers are fresh water."],
  ["Which is the largest continent?", ["Africa","Asia","Europe","Australia"], 1, "Asia is the biggest by land and by people."],
  ["How many states are in the United States?", ["48","50","52","13"], 1, "50. Hawaii and Alaska were the last two, in 1959."],
  ["In the American Revolution, the colonies fought for…", ["More land in Canada","Independence from Britain","Freedom from Spain","Gold"], 1, "The colonies wanted to rule themselves, not be ruled by Britain."],
  ["Which ancient civilization built Machu Picchu?", ["Aztec","Maya","Inca","Romans"], 2, "The Inca built it high in the Andes Mountains of Peru."],
  ["Which imaginary line splits Earth into Northern and Southern Hemispheres?", ["Prime Meridian","Equator","Tropic of Cancer","International Date Line"], 1, "The Equator runs around Earth's middle."],
  ["How many branches does the U.S. government have?", ["2","3","4","5"], 1, "Three: legislative, executive and judicial."]
 ].map(Q)},
 {t:"mc", id:"g3", r:R5, sub:"world", d:20, g:[
  ["What does a compass help you find?", ["The time","Direction","Your weight","The temperature"], 1, "A compass needle points north, so you can find your way."],
  ["Who was the first President of the United States?", ["Abraham Lincoln","George Washington","Thomas Jefferson","John Adams"], 1, "George Washington, starting in 1789."],
  ["On a map, what does the key (or legend) tell you?", ["What the symbols mean","Who drew it","How old it is","The weather"], 0, "The key explains the map's symbols and colors."],
  ["Which U.S. state is made up entirely of islands?", ["Alaska","Florida","Hawaii","Maine"], 2, "Hawaii is a chain of islands in the Pacific."],
  ["What did Lewis and Clark explore?", ["The Louisiana Territory and the West","Antarctica","The Amazon","Canada's Arctic"], 0, "They mapped the West, all the way to the Pacific."],
  ["Democracy was first developed in which ancient city?", ["Rome","Athens","Sparta","Babylon"], 1, "Athens, in ancient Greece. “Demos” means people."],
  ["Mount Everest sits on the border of Nepal and…", ["India","China","Pakistan","Bhutan"], 1, "China (Tibet). It's the tallest mountain above sea level."],
  ["Which President issued the Emancipation Proclamation?", ["George Washington","Abraham Lincoln","Ulysses S. Grant","Andrew Jackson"], 1, "Abraham Lincoln, in 1863."]
 ].map(Q)},
 {t:"mc", id:"g4", r:R5, sub:"world", d:20, g:[
  ["Where does Santa live in the story?", ["The North Pole","The beach","The Moon","The desert"], 0, "The North Pole, according to every holiday movie ever."],
  ["Which of these is a continent?", ["Canada","Africa","Texas","Paris"], 1, "Africa is a continent. The others are a country, a state and a city."],
  ["Which country is directly north of the United States?", ["Mexico","Canada","Brazil","Russia"], 1, "Canada is our neighbor to the north."],
  ["What is the capital of California?", ["Los Angeles","San Francisco","Sacramento","San Diego"], 2, "Sacramento. Not the biggest city, but it's the capital."],
  ["In what year was the Declaration of Independence signed?", ["1492","1776","1812","1865"], 1, "1776. That's why the 4th of July is a holiday."],
  ["Which ocean lies between Africa and Australia?", ["Atlantic","Pacific","Indian","Arctic"], 2, "The Indian Ocean."],
  ["The Silk Road connected China with…", ["The Americas","The Mediterranean and Europe","Antarctica","Australia"], 1, "Traders carried silk, spices and ideas between Asia and Europe."],
  ["Which amendment ended slavery in the United States?", ["1st","13th","19th","21st"], 1, "The 13th Amendment, ratified in 1865."]
 ].map(Q)},
 {t:"board"},

 {t:"title", h:"Final exam", n:"Double points", d:"A little bit of everything, worth twice as much. This is where comebacks happen.", x2:true},
 {t:"mc", id:"f1", r:R6, sub:"final", d:15, x2:true, g:[
  ["You have 3 cookies and Santa eats 1. How many are left?", ["1","2","3","4"], 1, "3 − 1 = 2. Santa owes you a cookie."],
  ["Which is heavier: a pound of feathers or a pound of rocks?", ["Feathers","Rocks","They weigh the same"], 2, "A pound is a pound. Gotcha!"],
  ["How many legs do 3 reindeer have in all?", ["9","12","15","16"], 1, "Each reindeer has 4 legs. 3 × 4 = 12."],
  ["A snowflake usually has how many sides or points?", ["4","5","6","8"], 2, "Snowflakes form in six-sided shapes because of how water molecules link up."],
  ["Steam is which state of matter?", ["Solid","Liquid","Gas","Plasma"], 2, "Steam is water as a gas."],
  ["If 4 gifts cost $28, how much do 7 gifts cost?", ["$35","$42","$49","$56"], 2, "Each gift costs $7, and 7 × $7 = $49."],
  ["Solve: 2(x − 3) = 10", ["x = 2","x = 5","x = 8","x = 13"], 2, "Divide by 2 to get x − 3 = 5, so x = 8."],
  ["What comes next? 2, 6, 18, 54, …", ["108","162","216","72"], 1, "Each number is 3 times the last: 54 × 3 = 162."]
 ].map(Q)},
 {t:"mc", id:"f2", r:R6, sub:"final", d:15, x2:true, g:[
  ["Which word is a color?", ["purple","jump","sock","under"], 0, "Purple! The others are an action, a thing and a direction word."],
  ["How many days are in a year that isn't a leap year?", ["300","360","365","366"], 2, "365. Leap years get one extra day: 366."],
  ["Water freezes at what temperature in Fahrenheit?", ["0°","32°","100°","212°"], 1, "32 °F, which is 0 °C."],
  ["What is the largest planet in our solar system?", ["Earth","Saturn","Jupiter","Neptune"], 2, "Jupiter. More than 1,000 Earths could fit inside."],
  ["Which gas do people need to breathe in to live?", ["Oxygen","Carbon dioxide","Helium","Nitrogen"], 0, "Oxygen. We breathe out carbon dioxide."],
  ["What is the Roman numeral for 50?", ["V","X","L","C"], 2, "L = 50. V = 5, X = 10, C = 100."],
  ["What is the chemical symbol for gold?", ["Go","Gd","Au","Ag"], 2, "Au, from the Latin “aurum.” Ag is silver."],
  ["What is the square root of 144?", ["11","12","14","72"], 1, "12 × 12 = 144."]
 ].map(Q)},
 {t:"mc", id:"f3", r:R6, sub:"final", d:15, x2:true, g:[
  ["What comes next? 2, 4, 6, 8, …", ["9","10","11","12"], 1, "Counting by 2s: 8 + 2 = 10."],
  ["Which animal hibernates through the winter?", ["Bear","Penguin","Reindeer","Owl"], 0, "Bears sleep through most of the winter."],
  ["Which planet is called the Red Planet?", ["Venus","Mars","Jupiter","Mercury"], 1, "Mars. Its rusty, iron-rich dust makes it look red."],
  ["What is 3/4 written as a decimal?", ["0.34","0.75","0.43","7.5"], 1, "3 ÷ 4 = 0.75, like 75 cents out of a dollar."],
  ["What is the main job of the heart?", ["Digest food","Pump blood","Make bones","Help you think"], 1, "The heart pumps blood all around your body."],
  ["What is the mean (average) of 4, 8 and 12?", ["6","8","10","24"], 1, "Add them (24) and divide by 3: 8."],
  ["How do plants make food from sunlight?", ["Respiration","Photosynthesis","Digestion","Evaporation"], 1, "Photosynthesis: “photo” means light, “synthesis” means putting together."],
  ["Who came up with the theory of relativity?", ["Isaac Newton","Albert Einstein","Marie Curie","Galileo"], 1, "Albert Einstein, in the early 1900s."]
 ].map(Q)},
 {t:"mc", id:"f4", r:R6, sub:"final", d:15, x2:true, g:[
  ["How many legs does a spider have?", ["4","6","8","10"], 2, "Eight legs. Insects have six."],
  ["Which one is a mammal?", ["Shark","Dolphin","Penguin","Lizard"], 1, "Dolphins breathe air and feed their babies milk."],
  ["How many sides does a hexagon have?", ["5","6","7","8"], 1, "Six, like the cells in a honeycomb."],
  ["What part of speech is “quickly”?", ["Noun","Verb","Adjective","Adverb"], 3, "It tells how something is done, so it's an adverb."],
  ["12 × 12 = ?", ["124","132","144","154"], 2, "12 × 12 = 144, also called a gross."],
  ["In the water cycle, what is the opposite of evaporation?", ["Precipitation","Condensation","Collection","Melting"], 1, "Condensation: water vapor cools back into liquid, like drops on a cold glass."],
  ["If x ÷ 4 = 9, what is x?", ["13","27","36","49"], 2, "Multiply both sides by 4: x = 36."],
  ["Which kind of cell division makes egg and sperm cells?", ["Mitosis","Meiosis","Fission","Osmosis"], 1, "Meiosis halves the chromosome count to make sex cells."]
 ].map(Q)},
 {t:"final"},
 {t:"reports"},
 {t:"raffle"}
];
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

