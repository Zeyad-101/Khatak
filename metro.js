// ---------- Station data (English name, Arabic name) ----------
const LINE1 = [
  ["Helwan","حلوان"],["Ain Helwan","عين حلوان"],["Helwan University","جامعة حلوان"],
  ["Wadi Hof","وادي حوف"],["Hadayek Helwan","حدائق حلوان"],["El-Maasara","المعصرة"],
  ["Tora El-Asmant","طرة الأسمنت"],["Kozzika","كوتسيكا"],["Tora El-Balad","طرة البلد"],
  ["Sakanat El-Maadi","ثكنات المعادي"],["Maadi","المعادي"],["Hadayek El-Maadi","حدائق المعادي"],
  ["Dar El-Salam","دار السلام"],["El-Zahraa","الزهراء"],["Mar Girgis","مار جرجس"],
  ["El-Malek El-Saleh","الملك الصالح"],["Al-Sayeda Zeinab","السيدة زينب"],["Saad Zaghloul","سعد زغلول"],
  ["Sadat","السادات"],["Nasser","جمال عبدالناصر"],["Orabi","عرابي"],["Al-Shohadaa","الشهداء"],
  ["Ghamra","غمرة"],["El-Demerdash","الدمرداش"],["Manshiet El-Sadr","منشية الصدر"],
  ["Kobri El-Qobba","كوبري القبة"],["Hammamat El-Qobba","حمامات القبة"],["Saray El-Qobba","ساراي القبة"],
  ["Hadayeq El-Zaitoun","حدائق الزيتون"],["Helmeyet El-Zaitoun","حلمية الزيتون"],["El-Matareyya","المطرية"],
  ["Ain Shams","عين شمس"],["Ezbet El-Nakhl","عزبة النخل"],["El-Marg","المرج"],["New El-Marg","المرج الجديدة"]
];
const LINE2 = [
  ["El-Mounib","المنيب"],["Sakiat Mekky","ساقية مكي"],["Omm El-Masryeen","أم المصريين"],
  ["El Giza","الجيزة"],["Faisal","فيصل"],["Cairo University","جامعة القاهرة"],
  ["El Bohoth","البحوث"],["Dokki","الدقي"],["Opera","الأوبرا"],["Sadat","السادات"],
  ["Mohamed Naguib","محمد نجيب"],["Attaba","العتبة"],["Al-Shohadaa","الشهداء"],["Masarra","مسرة"],
  ["Road El-Farag","روض الفرج"],["St. Teresa","سانتا تريزا"],["Khalafawy","الخلفاوي"],
  ["Mezallat","المظلات"],["Kolleyyet El-Zeraa","كلية الزراعة"],["Shubra El-Kheima","شبرا الخيمة"]
];
const LINE3_TRUNK = [
  ["Adly Mansour","عدلي منصور"],["El Haykestep","الهايكستب"],["Omar Ibn El-Khattab","عمر بن الخطاب"],
  ["Qobaa","قباء"],["Hesham Barakat","هشام بركات"],["El-Nozha","النزهة"],["Nadi El-Shams","نادي الشمس"],
  ["Alf Maskan","ألف مسكن"],["Heliopolis Square","ميدان هليوبوليس"],["Haroun","هارون"],
  ["Al-Ahram","الأهرام"],["Koleyet El-Banat","كلية البنات"],["Stadium","الإستاد"],["Fair Zone","أرض المعارض"],
  ["Abbassia","العباسية"],["Abdou Pasha","عبده باشا"],["El Geish","الجيش"],["Bab El Shaaria","باب الشعرية"],
  ["Attaba","العتبة"],["Nasser","جمال عبدالناصر"],["Maspero","ماسبيرو"],["Safaa Hegazy","صفاء حجازي"],
  ["Kit Kat","الكيت كات"]
];
const LINE3_BRANCH_A = [
  ["Sudan","السودان"],["Imbaba","إمبابة"],["El-Bohy","البوهي"],["El-Qawmia","القومية"],
  ["Ring Road","الطريق الدائري"],["Rod al-Farag Corridor","محور روض الفرج"]
];
const LINE3_BRANCH_B = [
  ["Tawfikia","التوفيقية"],["Wadi El Nile","وادي النيل"],["Gamat El Dowal","جامعة الدول العربية"],
  ["Boulak El Dakrour","بولاق الدكرور"],["Cairo University","جامعة القاهرة"]
];

// ---------- Build graph ----------
const arabicOf = {};
[LINE1, LINE2, LINE3_TRUNK, LINE3_BRANCH_A, LINE3_BRANCH_B].forEach(list=>{
  list.forEach(([en,ar])=>{ arabicOf[en]=ar; });
});
const englishOf = {};
Object.entries(arabicOf).forEach(([en,ar])=>{ englishOf[ar]=en; });

const graph = {};
function ensure(name){ if(!graph[name]) graph[name]=[]; }
function addEdge(a,b,line){ ensure(a); ensure(b); graph[a].push({to:b, line}); graph[b].push({to:a, line}); }
function addChain(list, line){ for(let i=0;i<list.length-1;i++){ addEdge(list[i][0], list[i+1][0], line); } }
addChain(LINE1, "L1");
addChain(LINE2, "L2");
addChain(LINE3_TRUNK, "L3");
addEdge(LINE3_TRUNK[LINE3_TRUNK.length-1][0], LINE3_BRANCH_A[0][0], "L3");
addChain(LINE3_BRANCH_A, "L3");
addEdge(LINE3_TRUNK[LINE3_TRUNK.length-1][0], LINE3_BRANCH_B[0][0], "L3");
addChain(LINE3_BRANCH_B, "L3");

const linesOf = {};
function markLine(list, line){ list.forEach(([en])=>{ linesOf[en]=linesOf[en]||new Set(); linesOf[en].add(line); }); }
markLine(LINE1,"L1"); markLine(LINE2,"L2");
markLine(LINE3_TRUNK,"L3"); markLine(LINE3_BRANCH_A,"L3"); markLine(LINE3_BRANCH_B,"L3");

const STATION_NAMES = Object.keys(graph).sort((a,b)=>a.localeCompare(b));

// Fewest stops first. Between Sadat and Al-Shohadaa, Lines 1 and 2 are equally
// long, so among equal trips the one with the fewest changes wins. That means
// searching over "at this station, on this line" rather than over stations.
function shortestPath(start, end){
  if(start===end) return {path:[start], lines:[]};
  let layer = [{at:start, line:null, changes:0, prev:null}];
  const visited = new Set();
  while(layer.length){
    const next = new Map();
    for(const step of layer){
      for(const edge of graph[step.at]){
        const key = edge.to + "|" + edge.line;
        if(visited.has(key)) continue;
        const changes = step.changes + (step.line && step.line !== edge.line ? 1 : 0);
        const known = next.get(key);
        if(!known || changes < known.changes) next.set(key, {at:edge.to, line:edge.line, changes, prev:step});
      }
    }
    layer = [...next.values()];
    next.forEach((_, key)=> visited.add(key));
    const best = layer.filter(s=> s.at===end).sort((a,b)=> a.changes - b.changes)[0];
    if(best){
      const path = [], lines = [];
      for(let s=best; s; s=s.prev){ path.unshift(s.at); if(s.line) lines.unshift(s.line); }
      return {path, lines};
    }
  }
  return null;
}
function fareFor(stops){ if(stops<=9) return 10; if(stops<=16) return 12; if(stops<=23) return 15; return 20; }
function buildSegments(path, lines){
  const segs = []; let segStart = 0;
  for(let i=1;i<=lines.length;i++){
    if(i===lines.length || lines[i]!==lines[i-1]){
      segs.push({ line: lines[segStart], from: path[segStart], to: path[i], stops: i - segStart });
      segStart = i;
    }
  }
  return segs;
}

// Lets the tests load this file in Node; browsers skip it.
if(typeof module !== "undefined"){
  module.exports = { LINE1, LINE2, LINE3_TRUNK, LINE3_BRANCH_A, LINE3_BRANCH_B, STATION_NAMES, arabicOf, englishOf, linesOf, shortestPath, fareFor, buildSegments };
}
