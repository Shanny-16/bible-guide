
{
const $=s=>document.querySelector(s);
const C=Math.cos(37*Math.PI/180),K=53.662956778123956;
const X=lon=>(lon-10.5)*C*K, Y=lat=>(44.2-lat)*K;

const J=[
 {k:"all",n:"All journeys",c:""},
 {k:"e",n:"Conversion & early years",c:"--c0",d:"c. AD 33–45",r:"Acts 9–12; Gal 1"},
 {k:"j1",n:"1st journey",c:"--c1",d:"c. AD 46–48",r:"Acts 13–14"},
 {k:"j2",n:"2nd journey",c:"--c2",d:"c. AD 49–52",r:"Acts 15:36–18:22"},
 {k:"j3",n:"3rd journey",c:"--c3",d:"c. AD 52–57",r:"Acts 18:23–21:16"},
 {k:"r",n:"Voyage to Rome",c:"--c4",d:"c. AD 59–60",r:"Acts 27–28"},
 {k:"l",n:"Later years (uncertain)",c:"--c5",d:"c. AD 62–67",r:"1–2 Tim; Titus"}
];
const JC=k=>`var(${(J.find(j=>j.k==k)||{}).c})`;

// ----- Bible references: turn a structured reference string into ranges (or null if we are not sure)
const BOOKS=[["Acts",28,["acts"]],["Luke",24,["luke"]],["Romans",16,["rom","romans"]],["1 Corinthians",16,["1 cor","1 corinthians"]],["2 Corinthians",13,["2 cor","2 corinthians"]],["Galatians",6,["gal","galatians"]],["Ephesians",6,["eph","ephesians"]],["Philippians",4,["phil","philippians"]],["Colossians",4,["col","colossians"]],["1 Thessalonians",5,["1 thess","1 thessalonians"]],["2 Thessalonians",3,["2 thess","2 thessalonians"]],["1 Timothy",6,["1 tim","1 timothy"]],["2 Timothy",4,["2 tim","2 timothy"]],["Titus",3,["titus"]],["Philemon",1,["phm","philemon"]]];
const BK={};BOOKS.forEach(([n,c,al])=>{const o={name:n,n:c,one:c==1,q:n.toLowerCase().replace(/ /g,"+"),slug:n.toLowerCase().replace(/ /g,"-")};al.forEach(a=>{BK[a]=o})});
const refMemo=new Map();
function parseRef(s){
  if(refMemo.has(s))return refMemo.get(s);
  let r=null;try{r=parseRef0(s)}catch(e){r=null}
  refMemo.set(s,r);return r;
}
function parseRef0(s){
  const parts=String(s).replace(/[\u2013\u2014]/g,"-").split(";").map(x=>x.trim()),out=[];let b=null;
  for(const p of parts){
    if(!p)return null;
    const m=p.match(/^((?:[123]\s*)?[A-Za-z]+)\.?(?:\s+(.*))?$/);
    let rest=p;
    if(m){b=BK[m[1].toLowerCase().replace(/^([123])\s*/,"$1 ")];if(!b)return null;rest=m[2]||""}
    else if(!b)return null;
    const t=rest.replace(/\s+/g,"");let q;
    if(!t){if(!m)return null;out.push({b,c1:1,c2:b.n,v1:null,v2:null});continue}
    if(q=t.match(/^(\d+)$/)){const a=+q[1];if(b.one){if(a<1)return null;out.push({b,c1:1,c2:1,v1:a,v2:a})}else{if(a<1||a>b.n)return null;out.push({b,c1:a,c2:a,v1:null,v2:null})}continue}
    if(q=t.match(/^(\d+)-(\d+)$/)){const a=+q[1],e=+q[2];if(a<1||e<a)return null;if(b.one)out.push({b,c1:1,c2:1,v1:a,v2:e});else{if(e>b.n)return null;out.push({b,c1:a,c2:e,v1:null,v2:null})}continue}
    if(q=t.match(/^(\d+):(\d+)$/)){const c=+q[1],v=+q[2];if(c<1||c>b.n||v<1)return null;out.push({b,c1:c,c2:c,v1:v,v2:v});continue}
    if(q=t.match(/^(\d+):(\d+)-(\d+)$/)){const c=+q[1],v=+q[2],e=+q[3];if(c<1||c>b.n||v<1||e<v)return null;out.push({b,c1:c,c2:c,v1:v,v2:e});continue}
    if(q=t.match(/^(\d+):(\d+)-(\d+):(\d+)$/)){const c=+q[1],v=+q[2],d=+q[3],e=+q[4];if(c<1||d>b.n||v<1||e<1||d<c||(d==c&&e<v))return null;out.push({b,c1:c,c2:d,v1:v,v2:e});continue}
    if(q=t.match(/^(\d+):(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)+)$/)){const c=+q[1];if(c<1||c>b.n)return null;const list=q[2].split(",").map(x=>{const y=x.split("-").map(Number);return [y[0],y.length>1?y[1]:y[0]]});if(list.some(([a,e])=>a<1||e<a))return null;out.push({b,c1:c,c2:c,list});continue}
    return null;
  }
  return out.length?out:null;
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// a reference that opens the verse pop-up (plain text when we cannot read it with confidence)
const refBtn=(s,cls)=>parseRef(s)?`<button type="button" class="rf${cls?" "+cls:""}" data-ref="${esc(s)}">${s}</button>`:(cls?`<span class="${cls}">${s}</span>`:s);

// id, name, lat, lon, modern, wiki, background, events [journey, text, ref]
const CT=[
["jer","Jerusalem",31.778,35.235,"Jerusalem","Jerusalem","The heart of Judaism and of the first church. The temple, rebuilt by Herod the Great, was one of the largest religious complexes in the Roman world. The apostles and James, the brother of Jesus, led the believers here.",[["e","Saul studies under Gamaliel and approves of Stephen's death","Acts 22:3; 8:1"],["e","First visit as a believer: 15 days with Peter","Gal 1:18"],["e","Brings famine relief with Barnabas","Acts 11:30"],["j2","The Jerusalem Council decides Gentiles need not be circumcised (just before this journey)","Acts 15"],["j3","Arrested in the temple after a riot","Acts 21:27–36"]]],
["dam","Damascus",33.513,36.292,"Damascus, Syria","Damascus","An ancient oasis city with a large Jewish community and several synagogues. It sat on trade routes to Arabia and Mesopotamia.",[["e","The risen Jesus appears to Saul on the road; Ananias prays for him","Acts 9:1–19"],["e","Escapes in a basket through the city wall","Acts 9:25; 2 Cor 11:33"]]],
["pet","Arabia (Nabataea)",30.33,35.44,"Petra, Jordan","Petra","The Nabataean kingdom, ruled from Petra by King Aretas IV. Paul says only that he 'went away into Arabia' after his conversion. We do not know whether he preached or spent the time in prayer.",[["e","Paul spends time in Arabia before returning to Damascus","Gal 1:17"]]],
["cae","Caesarea",32.50,34.89,"Caesarea, Israel","Caesarea_Maritima","Herod the Great built this port city with a huge artificial harbour and named it after Caesar Augustus. It was the Roman capital of Judea and home of the governor.",[["e","Believers send Paul home to Tarsus from here","Acts 9:30"],["j2","Lands here at the end of the journey","Acts 18:22"],["j3","Stays with Philip; Agabus warns him","Acts 21:8–14"],["r","Held two years under Felix and Festus; speaks before Agrippa","Acts 23–26"],["r","Sets sail for Rome","Acts 27:1"]]],
["tar","Tarsus",36.918,34.893,"Tarsus, Turkey","Tarsus,_Mersin","Paul's hometown, capital of Cilicia, and 'no ordinary city' (Acts 21:39). It was famous for its schools of philosophy and for tent-cloth made from goat hair, which may be how Paul learned his trade.",[["e","Born here; spends about ten quiet years here after his conversion","Acts 22:3; 9:30"],["j2","Passes through Cilicia","Acts 15:41"],["j3","Likely passes through again","Acts 18:23"]]],
["ant","Antioch (Syria)",36.202,36.160,"Antakya, Turkey","Antioch","The third-largest city of the empire, after Rome and Alexandria. Here Jews and Gentiles first worshipped together in large numbers, and believers were first called 'Christians'. It was Paul's home church and sending base.",[["e","Barnabas brings Paul to teach here for a year","Acts 11:25–26"],["j1","The church sends Paul and Barnabas out","Acts 13:1–3"],["j1","They return and report","Acts 14:26–28"],["j2","Starts from here with Silas","Acts 15:40"],["j3","Starts again from here","Acts 18:22–23"]]],
["sel","Seleucia",36.12,35.93,"Near Samandağ, Turkey","Seleucia_Pieria","The seaport of Antioch, about 25 km away.",[["j1","Sails from here to Cyprus","Acts 13:4"]]],
["sal","Salamis",35.18,33.90,"Near Famagusta, Cyprus","Salamis,_Cyprus","The main port of eastern Cyprus. Barnabas was a native of Cyprus (Acts 4:36).",[["j1","Preaches in the synagogues","Acts 13:5"]]],
["pap","Paphos",34.76,32.41,"Paphos, Cyprus","Paphos","The Roman capital of Cyprus and seat of the proconsul. From here on, Luke calls Saul by his Roman name, Paul.",[["j1","The proconsul Sergius Paulus believes; the sorcerer Elymas is struck blind","Acts 13:6–12"]]],
["per","Perga",36.96,30.85,"Near Antalya, Turkey","Perga","A city in Pamphylia on the south coast of Asia Minor, a little inland.",[["j1","John Mark leaves and returns to Jerusalem","Acts 13:13"],["j1","Preaches here on the way back","Acts 14:25"]]],
["att","Attalia",36.89,30.70,"Antalya, Turkey","Antalya","The harbour of Pamphylia.",[["j1","Sails home to Antioch from here","Acts 14:25–26"]]],
["pis","Antioch (Pisidia)",38.31,31.19,"Near Yalvaç, Turkey","Antioch_of_Pisidia","A Roman colony high on the plateau, reached by a hard climb over the Taurus mountains. Many veterans of the Roman army lived here.",[["j1","Paul's first recorded sermon, in the synagogue; he turns to the Gentiles","Acts 13:14–52"],["j2","Visits the churches again","Acts 16:6"],["j3","Strengthens the disciples","Acts 18:23"]]],
["ico","Iconium",37.87,32.49,"Konya, Turkey","Konya","A busy city on the main road across Asia Minor.",[["j1","Many believe; the city divides; a plot to stone them","Acts 14:1–6"],["j2","Timothy is well spoken of here","Acts 16:2"]]],
["lys","Lystra",37.60,32.33,"Near Hatunsaray, Turkey","Lystra","A small Roman colony where the local Lycaonian language was spoken. A local legend told of Zeus and Hermes visiting the region in human form, which helps explain the crowd's reaction.",[["j1","A lame man is healed; the crowd calls them Zeus and Hermes; Paul is stoned and left for dead","Acts 14:8–20"],["j2","Timothy joins Paul","Acts 16:1–3"]]],
["der","Derbe",37.35,33.36,"Near Karaman, Turkey","Derbe","The eastern edge of the region. Gaius of Derbe later travelled with Paul (Acts 20:4).",[["j1","Many disciples; the turning point of the journey","Acts 14:20–21"],["j2","Visits again","Acts 16:1"]]],
["tro","Troas",39.75,26.16,"Near Dalyan, Turkey","Alexandria_Troas","A Roman colony and port near ancient Troy, the main crossing point from Asia to Europe.",[["j2","The vision of the man from Macedonia; 'we' begins in Acts, so Luke joins","Acts 16:8–11"],["j3","A door opens for the gospel","2 Cor 2:12"],["j3","Eutychus falls from a window and is raised","Acts 20:6–12"],["l","Paul leaves his cloak and books here","2 Tim 4:13"]]],
["nea","Neapolis",40.94,24.41,"Kavala, Greece","Kavala","The port of Philippi, Paul's first step onto European soil.",[["j2","Lands here from Troas","Acts 16:11"]]],
["phi","Philippi",41.01,24.29,"Near Krinides, Greece","Philippi","A proud Roman colony, settled by army veterans after famous battles in 42 and 31 BC. Its people were Roman citizens. There seem to have been too few Jewish men for a synagogue, so women met by the river to pray.",[["j2","Lydia believes; a slave girl is freed; Paul and Silas are beaten, jailed and sing at midnight","Acts 16:12–40"],["j3","Passes through twice","Acts 20:1–6"]]],
["amp","Amphipolis",40.82,23.84,"Amfipoli, Greece","Amphipolis","A city on the Via Egnatia, the great Roman road across Macedonia.",[["j2","Passes through","Acts 17:1"]]],
["apo","Apollonia",40.63,23.49,"Apollonia, Greece","Apollonia_(Mygdonia)","A stopping place on the Via Egnatia.",[["j2","Passes through","Acts 17:1"]]],
["the","Thessalonica",40.64,22.94,"Thessaloniki, Greece","Thessaloniki","Capital of Macedonia and a free city with its own city officials, whom Luke correctly calls 'politarchs'. A major port on the Via Egnatia.",[["j2","Three Sabbaths in the synagogue; a riot at Jason's house","Acts 17:1–9"],["j3","Likely visits again","Acts 20:2"]]],
["ber","Berea",40.52,22.20,"Veria, Greece","Veria","A quieter town off the main road.",[["j2","The Bereans examine the Scriptures daily","Acts 17:10–14"]]],
["ath","Athens",37.98,23.73,"Athens, Greece","Areopagus_sermon","No longer politically powerful, but still the cultural and philosophical centre of the Greek world, full of temples and statues. Epicurean and Stoic philosophers debated in the marketplace.",[["j2","Paul is troubled by the idols and speaks at the Areopagus about the 'unknown god'","Acts 17:16–34"],["j2","Sends Timothy back to Thessalonica","1 Thess 3:1–2"]]],
["cor","Corinth",37.91,22.88,"Ancient Corinth, Greece","Ancient_Corinth","Capital of the province of Achaia, rebuilt as a Roman colony in 44 BC. A wealthy, mixed trading city between two harbours, known for its temples and the Isthmian Games. Paul stayed longer here than almost anywhere.",[["j2","18 months with Priscilla and Aquila; stands before Gallio","Acts 18:1–18"],["j2","Writes 1 and 2 Thessalonians","1 Thess 3:6"],["j3","Spends three winter months; writes Romans","Acts 20:2–3"]]],
["cen","Cenchreae",37.88,22.99,"Kechries, Greece","Cenchreae","The eastern port of Corinth. Phoebe, who probably carried the letter to the Romans, served the church here (Rom 16:1).",[["j2","Paul cuts his hair because of a vow","Acts 18:18"]]],
["eph","Ephesus",37.94,27.34,"Near Selçuk, Turkey","Ephesus","Capital of the province of Asia and one of the largest cities in the empire. The temple of Artemis here was one of the Seven Wonders of the ancient world, and making silver shrines for her was big business. The great theatre held about 25,000 people.",[["j2","Brief visit; leaves Priscilla and Aquila","Acts 18:19–21"],["j3","Nearly three years; daily teaching in the hall of Tyrannus","Acts 19:1–10; 20:31"],["j3","Writes 1 Corinthians","1 Cor 16:8"],["j3","The silversmiths' riot in the theatre","Acts 19:23–41"],["l","Leaves Timothy here to lead","1 Tim 1:3"]]],
["ass","Assos",39.49,26.34,"Behramkale, Turkey","Assos","A port town south of Troas. Paul walked here alone while the others sailed.",[["j3","Joins the ship here","Acts 20:13–14"]]],
["mit","Mitylene",39.11,26.55,"Mytilene, Lesbos","Mytilene","The main city of the island of Lesbos.",[["j3","Overnight stop","Acts 20:14"]]],
["chi","Chios",38.37,26.14,"Chios, Greece","Chios","An island along the coast.",[["j3","Sails past","Acts 20:15"]]],
["sam","Samos",37.69,26.94,"Samos, Greece","Samos","An island along the coast.",[["j3","Stops here","Acts 20:15"]]],
["mil","Miletus",37.53,27.28,"Near Balat, Turkey","Miletus","An old port city south of Ephesus.",[["j3","A moving farewell to the Ephesian elders","Acts 20:17–38"],["l","Leaves Trophimus here, sick","2 Tim 4:20"]]],
["cos","Cos",36.89,27.29,"Kos, Greece","Kos","An island known for its school of medicine.",[["j3","Stops here","Acts 21:1"]]],
["rho","Rhodes",36.43,28.22,"Rhodes, Greece","Rhodes","A famous island city, once home of the Colossus.",[["j3","Stops here","Acts 21:1"]]],
["pat","Patara",36.26,29.31,"Near Gelemiş, Turkey","Patara","A port of Lycia where ships left for Phoenicia.",[["j3","Changes ships","Acts 21:1–2"]]],
["tyr","Tyre",33.27,35.20,"Tyre, Lebanon","Tyre,_Lebanon","An ancient Phoenician port.",[["j3","A week with the disciples; they pray on the beach","Acts 21:3–6"]]],
["pto","Ptolemais",32.92,35.08,"Acre, Israel","Acre,_Israel","A port city south of Tyre.",[["j3","One day with the believers","Acts 21:7"]]],
["sid","Sidon",33.56,35.37,"Saida, Lebanon","Sidon","A Phoenician port north of Tyre.",[["r","Julius the centurion lets Paul visit friends","Acts 27:3"]]],
["myr","Myra",36.26,29.98,"Demre, Turkey","Myra","A Lycian port and stop for grain ships from Egypt to Rome.",[["r","Changes to an Alexandrian grain ship","Acts 27:5–6"]]],
["fhv","Fair Havens",34.93,24.80,"Kaloi Limenes, Crete","Fair_Havens","A small bay on the south coast of Crete. It was already past the Day of Atonement (late September or October), when sailing became dangerous.",[["r","Paul warns against sailing on","Acts 27:8–12"]]],
["mal","Malta",35.95,14.40,"Malta","St._Paul's_Bay","An island south of Sicily, called Melita. The traditional site of the shipwreck is St Paul's Bay.",[["r","Shipwreck; the viper; Publius's father healed; three months","Acts 27:39–28:10"]]],
["syr","Syracuse",37.07,15.29,"Syracuse, Sicily","Syracuse,_Sicily","The leading city of Sicily.",[["r","Three days here","Acts 28:12"]]],
["rhe","Rhegium",38.11,15.65,"Reggio Calabria, Italy","Reggio_Calabria","At the toe of Italy.",[["r","Waits for a south wind","Acts 28:13"]]],
["put","Puteoli",40.82,14.12,"Pozzuoli, Italy","Pozzuoli","The main port for grain ships arriving from Egypt.",[["r","Finds believers and stays a week","Acts 28:13–14"]]],
["app","Forum of Appius",41.40,13.05,"Near Latina, Italy","Appii_Forum","A market town on the Appian Way, about 65 km from Rome.",[["r","Believers from Rome come out to meet him","Acts 28:15"]]],
["rom","Rome",41.90,12.49,"Rome, Italy","Ancient_Rome","Capital of the empire, a city of perhaps a million people. A church already existed here before Paul arrived; he wrote Romans to it about three years earlier.",[["r","Two years under house arrest, preaching openly","Acts 28:16–31"],["r","Writes Ephesians, Colossians, Philemon and Philippians (traditional view)","Phil 1:13; Eph 6:20"],["l","Second imprisonment; writes 2 Timothy; martyred under Nero (church tradition)","2 Tim 4:6–8"]]],
["col","Colossae",37.79,29.26,"Near Honaz, Turkey","Colossae","A small town in the Lycus valley. Paul never visited; the church was planted by Epaphras (Col 1:7). Philemon lived here.",[["j3","The gospel reaches here from Ephesus","Acts 19:10; Col 1:7"]]],
["cre","Crete",35.24,25.10,"Crete, Greece","Crete","A large island. Paul left Titus here to organise the churches.",[["l","Titus left to appoint elders","Titus 1:5"]]],
["nic","Nicopolis",39.0,20.73,"Near Preveza, Greece","Nicopolis","A city on the west coast of Greece founded by Augustus.",[["l","Paul plans to spend the winter here","Titus 3:12"]]]
];
const CM=Object.fromEntries(CT.map(c=>[c[0],c]));
const RT={
 e:["jer","dam","pet","dam","jer","cae","tar","ant","jer","ant"],
 j1:["ant","sel","sal","pap","per","pis","ico","lys","der","lys","ico","pis","per","att","ant"],
 j2:["ant","tar","der","lys","ico","pis","tro","nea","phi","amp","apo","the","ber","ath","cor","cen","eph","cae","jer","ant"],
 j3:["ant","tar","der","lys","ico","pis","eph","tro","phi","the","ber","cor","ber","the","phi","tro","ass","mit","chi","sam","mil","cos","rho","pat","tyr","pto","cae","jer"],
 r:["cae","sid","myr","fhv","mal","syr","rhe","put","app","rom"],
 l:["rom","cre","mil","eph","tro","phi","nic","rom"]
};
const REG=[["MACEDONIA",40.9,22.4],["ACHAIA",38.3,22.0],["ASIA",38.6,28.6],["GALATIA",39.3,32.6],["CILICIA",37.3,35.3],["SYRIA",35.0,37.3],["JUDEA",31.2,34.6],["CYPRUS",35.45,33.0],["CRETE",35.45,24.4],["ITALY",41.2,15.6],["SICILY",37.6,14.0],["ARABIA",29.9,36.7],["ILLYRICUM",42.7,19.0],["PAMPHYLIA",37.35,30.6],["LYCAONIA",38.0,33.1]];
const SEAS=[["Mediterranean Sea",33.9,22.0],["Aegean Sea",39.2,25.0],["Black Sea",43.0,32.5],["Adriatic Sea",42.6,16.5]];

// ----- map
const svg=$("#svg"),NS="http://www.w3.org/2000/svg";
let vb=[0,0,1200,800],cur="all",sel=null,zoomed=false,tok=0,lastH=null;
const compactMQ=matchMedia("(max-width:759px)"),compact=()=>compactMQ.matches,reduce=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
$("#defs").innerHTML=J.slice(1).map(j=>`<marker id="m${j.k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:${JC(j.k)}"/></marker>`).join("");
$("#labels").innerHTML=REG.map(r=>`<text class="rg" data-fs="15" x="${X(r[2])}" y="${Y(r[1])}" text-anchor="middle">${r[0]}</text>`).join("")+SEAS.map(s=>`<text class="sea" data-fs="17" x="${X(s[2])}" y="${Y(s[1])}" text-anchor="middle">${s[0]}</text>`).join("");
const routeD=k=>RT[k].map((id,i)=>(i?"L":"M")+X(CM[id][3]).toFixed(1)+","+Y(CM[id][2]).toFixed(1)).join("");
$("#routes").innerHTML=J.slice(1).map(j=>`<path class="rt" id="r${j.k}" d="${routeD(j.k)}" style="stroke:${JC(j.k)}" marker-mid="url(#m${j.k})" marker-end="url(#m${j.k})" ${j.k=="l"?'stroke-dasharray="8 7"':""}/>`).join("");
$("#cities").innerHTML=CT.map(c=>`<g class="ct" data-id="${c[0]}" tabindex="0" role="button" aria-label="${c[1]}"><circle cx="${X(c[3])}" cy="${Y(c[2])}" r="5" stroke-width="1.5"/><text x="${X(c[3])+8}" y="${Y(c[2])+4}" data-fs="13">${c[1]}</text></g>`).join("");
// avoid label clash for crowded spots
const nudge={cen:[6,14],sel:[-62,14],att:[-50,14],per:[6,-6],lys:[-52,12],der:[6,12],app:[8,-6],rhe:[8,12],apo:[-20,-9],amp:[-8,18],nea:[8,8],phi:[-14,-9],the:[-30,18],ber:[-48,4],pto:[-74,4],tyr:[-40,4],sid:[8,-2],cae:[-66,6],chi:[-40,4],sam:[-50,6],cos:[-34,10],pat:[-6,16],ass:[-46,-2],mit:[8,4]};
for(const [id,[dx,dy]] of Object.entries(nudge)){const t=svg.querySelector(`.ct[data-id="${id}"] text`),c=CM[id];t.setAttribute("x",X(c[3])+dx);t.setAttribute("y",Y(c[2])+dy)}
const cg=[...svg.querySelectorAll(".ct")],cdot=cg.map(g=>g.querySelector("circle")),rgs=[...svg.querySelectorAll(".rg")],seas=[...svg.querySelectorAll(".sea")],rts=[...svg.querySelectorAll(".rt")],fsEls=[...svg.querySelectorAll("[data-fs]")];
// phones draw the city names in their own layer on top of every dot (the names inside each city group are used on wide screens)
const nmG=document.createElementNS(NS,"g");nmG.id="names";nmG.setAttribute("aria-hidden","true");nmG.innerHTML=CT.map(c=>`<text class="nm">${c[1]}</text>`).join("");$("#cities").after(nmG);
const nm=[...nmG.children],side={};

// phones: names, dots and lines keep a fixed size ON SCREEN, names that would collide are hidden (declutter)
const aspect=()=>{const r=svg.getBoundingClientRect();return r.width&&r.height?r.width/r.height:1.5};
const place=(i,px)=>{
  const g=cg[i],c=CT[i],t=nm[i],d=((g.classList.contains("on")?6.5:4.5)+3)/px,l=side[c[0]]=="l";
  t.setAttribute("text-anchor",l?"end":"start");t.setAttribute("x",X(c[3])+(l?-d:d));t.setAttribute("y",Y(c[2])+4/px);
};
function setVB(t,instant){
  const my=++tok,from=vb.slice(),start=performance.now(),dur=instant||reduce()?0:550;
  const step=n=>{if(my!==tok)return;const p=dur?Math.min(1,(n-start)/dur):1,e=p<.5?2*p*p:1-((-2*p+2)**2)/2;vb=p<1?from.map((v,i)=>v+(t[i]-v)*e):t.slice();apply();if(p<1)requestAnimationFrame(step);else declutter()};
  if(dur)requestAnimationFrame(step);else step(start);
}
function apply(){
  svg.setAttribute("viewBox",vb.join(" "));
  if(!compact()){
    const s=Math.max(.42,vb[2]/1200);
    fsEls.forEach(t=>t.setAttribute("font-size",(+t.dataset.fs*s*1.15).toFixed(2)));
    cdot.forEach(c=>{c.setAttribute("r",(c.parentNode.classList.contains("on")?7.5:5)*s);c.setAttribute("stroke-width",1.5*s)});
    rts.forEach(r=>r.setAttribute("stroke-width",(r.id=="r"+cur||cur=="all"?4:2.5)*s));
    return;
  }
  const px=svg.getBoundingClientRect().width/vb[2]||1;
  rgs.forEach(t=>t.setAttribute("font-size",(9.5/px).toFixed(2)));
  seas.forEach(t=>t.setAttribute("font-size",(10/px).toFixed(2)));
  cg.forEach((g,i)=>{const t=nm[i];cdot[i].setAttribute("r",((g.classList.contains("on")?6.5:4.5)/px).toFixed(2));cdot[i].setAttribute("stroke-width",(1.5/px).toFixed(2));
    t.setAttribute("font-size",(12/px).toFixed(2));t.setAttribute("stroke-width",(3/px).toFixed(2));place(i,px)});
  rts.forEach(r=>r.setAttribute("stroke-width",((cur=="all"?2.5:r.id=="r"+cur?3:1.5)/px).toFixed(2)));
}
function fit(k){
  const A=aspect();let ids,m=[60,90,50,50];
  if(k=="all"){if(!compact())return [0,0,1200,800];ids=CT.map(c=>c[0]);m=[45,45,45,45]}
  else{ids=RT[k];if(compact())m=[40,50,40,40]}
  const xs=ids.map(i=>X(CM[i][3])),ys=ids.map(i=>Y(CM[i][2]));
  let x0=Math.min(...xs)-m[0],x1=Math.max(...xs)+m[1],y0=Math.min(...ys)-m[2],y1=Math.max(...ys)+m[3],w=x1-x0,h=y1-y0;
  if(w/h>A){const nh=w/A;y0-=(nh-h)/2;h=nh}else{const nw=h*A;x0-=(nw-w)/2;w=nw}
  return [x0,y0,w,h];
}
// phones: a box about 300 map units wide centred on one city, kept inside the land and sea rectangle
function cityBox(id){
  const c=CM[id],w=300,h=w/aspect();
  return [Math.min(Math.max(X(c[3])-w/2,-600),1800-w),Math.min(Math.max(Y(c[2])-h/2,-500),1300-h),w,h];
}
const ANC=["jer","ant","eph","cor","rom","phi","the","ath","dam","tar","tro","cae","mal"],ALLA=["rom","cor","ath","phi","eph","ant","jer","dam","tar","mal","cre"];
function nameOrder(){
  const o=[],add=i=>{if(CM[i]&&!o.includes(i))o.push(i)};
  if(sel)add(sel);
  if(cur=="all"){ALLA.forEach(add);if(zoomed&&sel){const c=CM[sel],d=x=>(X(x[3])-X(c[3]))**2+(Y(x[2])-Y(c[2]))**2;CT.slice().sort((a,b)=>d(a)-d(b)).forEach(x=>add(x[0]))}}
  else{const stops=[...new Set(RT[cur])];ANC.forEach(i=>{if(stops.includes(i))add(i)});stops.forEach(add)}
  return o;
}
// phones only: show a name only if it does not overlap one already placed (runs when a view change ends, not per frame)
function declutter(){
  const hn=(el,v)=>el.classList.toggle("hn",v);
  if(!compact()){rgs.concat(seas).forEach(t=>hn(t,false));return}
  const sr=svg.getBoundingClientRect(),px=sr.width/vb[2]||1,P=2,placed=[],keep=new Set();
  const hit=(r,q)=>r.left<q.right+P&&r.right>q.left-P&&r.top<q.bottom+P&&r.bottom>q.top-P;
  const dots=cg.map((g,i)=>g.classList.contains("dim")?null:cdot[i].getBoundingClientRect());
  const inside=r=>r.left>=sr.left+1&&r.right<=sr.right-1&&r.top>=sr.top+1&&r.bottom<=sr.bottom-1;
  for(const id of nameOrder()){
    const i=CT.findIndex(c=>c[0]==id),t=nm[i];let ok=false;
    hn(t,false);
    for(const strict of [true,false]){for(const sd of ["r","l"]){side[id]=sd;place(i,px);const r=t.getBoundingClientRect();
      if(inside(r)&&!placed.some(q=>hit(r,q))&&!(strict&&dots.some((q,j)=>q&&j!=i&&hit(r,q)))){placed.push(r);keep.add(id);ok=true;break}}if(ok)break}
    if(!ok){side[id]="r";place(i,px)}
  }
  nm.forEach((t,i)=>hn(t,!keep.has(CT[i][0])));
  rgs.concat(seas).forEach(t=>{hn(t,false);const r=t.getBoundingClientRect();if(inside(r)&&!placed.some(q=>hit(r,q)))placed.push(r);else hn(t,true)});
}
function showJ(k,instant){
  cur=k;
  $("#chips").querySelectorAll(".chip").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k==k));
  const on=k=="all"?null:new Set(RT[k]);
  svg.querySelectorAll(".rt").forEach(r=>{const a=k=="all"||r.id=="r"+k;r.style.opacity=a?1:.12;
    if(a&&k!="all"&&r.id!="rl"&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const L=r.getTotalLength();r.style.transition="none";r.style.strokeDasharray=L;r.style.strokeDashoffset=L;r.getBoundingClientRect();r.style.transition="stroke-dashoffset 1.6s ease";r.style.strokeDashoffset=0;setTimeout(()=>{r.style.strokeDasharray="";r.style.transition=""},1700)}});
  svg.querySelectorAll(".ct").forEach(g=>g.classList.toggle("dim",!!on&&!on.has(g.dataset.id)));
  zoomed=false;setVB(fit(k),instant);syncZ();
  if(!sel||(on&&!on.has(sel)))infoJ(k);
}
const syncZ=()=>{$("#zoomAll").hidden=cur=="all"&&!zoomed};
function back(){zoomed=false;infoJ(cur);setVB(fit(cur));syncZ()}
function infoJ(k){
  sel=null;svg.querySelectorAll(".ct").forEach(g=>g.classList.remove("on"));apply();
  if(k=="all"){$("#info").innerHTML=`<h3>Paul's world</h3><div class="sub">About AD 33–67 · Roman Empire under Tiberius, Caligula, Claudius and Nero</div><p>Paul travelled roughly 16,000 km (10,000 miles) on foot and by ship. He followed Roman roads like the Via Egnatia and the busy sea lanes of the Mediterranean, and he went mostly to large cities with synagogues, from which the gospel could spread to the surrounding regions.</p><p>Pick a journey above to trace it step by step, or tap a city.</p><ul>${J.slice(1).map(j=>`<li><span class="tag" style="background:${JC(j.k)}">${j.d}</span> <b>${j.n}</b> · ${refBtn(j.r,"ref")}</li>`).join("")}</ul>`;return}
  const j=J.find(x=>x.k==k),seen=new Set(),stops=RT[k].filter(i=>!seen.has(i)&&seen.add(i));
  $("#info").innerHTML=`<h3>${j.n}</h3><div class="sub">${j.d} · ${refBtn(j.r)}</div><p>${JN[k]}</p><b>Stops, in order</b><ol style="padding-left:20px">${RT[k].map(id=>`<li><a href="#map" data-city="${id}">${CM[id][1]}</a></li>`).join("")}</ol>`;
}
const JN={
 e:"After meeting the risen Jesus near Damascus, Saul spent about twelve years being prepared, mostly out of sight: in Arabia, in Damascus, briefly in Jerusalem, and then about ten years in Tarsus. Barnabas finally brought him to Antioch.",
 j1:"Paul and Barnabas, with John Mark at first, sailed to Cyprus and then climbed into the highlands of southern Galatia. Churches were planted in four cities, and Paul was stoned at Lystra. On the way home they appointed elders in each church.",
 j2:"Paul took Silas instead of Barnabas, revisited Galatia, and picked up Timothy. Blocked from Asia, he crossed into Europe after a vision. This is the longest journey, with churches in Philippi, Thessalonica, Berea and Corinth.",
 j3:"Paul centred this journey on Ephesus for almost three years, writing letters and sending co-workers to plant churches across Asia. Then he revisited Macedonia and Corinth, gathered a collection for the poor in Jerusalem, and sailed for Jerusalem knowing that arrest awaited him.",
 r:"As a prisoner who had appealed to Caesar, Paul sailed with Luke and Aristarchus under the centurion Julius. A late-season storm drove the ship for two weeks until it wrecked on Malta. In spring they reached Italy and walked the Appian Way to Rome.",
 l:"Acts ends in about AD 62. The pastoral letters suggest Paul was released and travelled again: Crete, Ephesus, Macedonia and Nicopolis. The order of these travels is uncertain, which is why this route is dashed. Church tradition says he was arrested again and executed in Rome under Nero."
};
function city(id,quiet){
  sel=id;const c=CM[id];
  svg.querySelectorAll(".ct").forEach(g=>g.classList.toggle("on",g.dataset.id==id));apply();
  $("#info").innerHTML=`<h3>${c[1]}</h3><div class="sub">Today: ${c[4]}</div><ul>${c[7].map(e=>`<li><span class="tag" style="background:${JC(e[0])}">${J.find(j=>j.k==e[0]).n.replace(" (uncertain)","")}</span> ${e[1]} · ${refBtn(e[2],"ref")}</li>`).join("")}</ul><p><b>Background.</b> ${c[6]}</p><p><a href="https://en.wikipedia.org/wiki/${c[5]}" target="_blank" rel="noopener">Photos and history on Wikipedia</a></p>${cur!="all"?`<p><button class="btn" data-back="1">Back to the ${J.find(j=>j.k==cur).n.toLowerCase()}</button></p>`:""}`;
  if(compact()){
    zoomed=true;setVB(cityBox(id));
    if(!quiet){const mb=svg.parentNode,r=mb.getBoundingClientRect();if(r.top<0||r.top>=innerHeight)mb.scrollIntoView({block:"start"})}
  }
  syncZ();
}
$("#chips").innerHTML=J.map(j=>`<button class="chip" data-k="${j.k}" aria-pressed="false">${j.c?`<i style="background:${JC(j.k)}"></i>`:""}${j.n}</button>`).join("");
$("#chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b){sel=null;showJ(b.dataset.k)}});
$("#cities").addEventListener("click",e=>{const g=e.target.closest(".ct");if(g&&!(compact()&&g.classList.contains("dim"))){lastH=e;city(g.dataset.id)}});
// phones: a tap anywhere on the map picks the nearest city (not dimmed) within 24 screen px
svg.addEventListener("click",e=>{
  if(!compact()||lastH===e)return;
  let best=null,bd=24;
  cg.forEach((g,i)=>{if(g.classList.contains("dim"))return;const r=cdot[i].getBoundingClientRect(),d=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2));if(d<bd){bd=d;best=g}});
  if(best)city(best.dataset.id);
});
$("#cities").addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){const g=e.target.closest(".ct");if(g){e.preventDefault();city(g.dataset.id)}}});
$("#info").addEventListener("click",e=>{const a=e.target.closest("[data-city]");if(a){e.preventDefault();city(a.dataset.city)}if(e.target.closest("[data-back]"))back()});
$("#zoomAll").addEventListener("click",()=>{sel=null;showJ("all")});
function goMap(k,id){showJ(k);if(id)city(id,true);$("#map").scrollIntoView()}

// ----- timeline
const T0=30,T1=68,P=y=>((y-T0)/(T1-T0)*100);
const TL={
 paul:[["e",33,34,"Conversion","Saul meets the risen Jesus on the road to Damascus (Acts 9). Some date this as early as AD 31 or as late as 36.","e","dam"],["e",34,37,"Arabia & Damascus","About three years in Arabia and Damascus, ending with the escape over the wall (Gal 1:17–18; 2 Cor 11:32–33).","e","pet"],["e",37,45,"Tarsus years","After 15 days in Jerusalem with Peter, Paul goes home to Tarsus. These 'silent years' in Syria and Cilicia last about a decade (Gal 1:21).","e","tar"],["e",45,46,"Antioch","Barnabas brings Paul to Antioch; a year of teaching; famine relief to Jerusalem (Acts 11:25–30).","e","ant"],["j1",46,48,"1st journey","Cyprus and southern Galatia (Acts 13–14).","j1",null],["x",49,49.6,"Council","The Jerusalem Council (Acts 15) decides that Gentile believers do not need to be circumcised.","j2","jer"],["j2",49.6,52,"2nd journey","Into Europe: Philippi, Thessalonica, Athens and 18 months in Corinth (Acts 15:36–18:22).","j2",null],["j3",52.5,57,"3rd journey","Almost three years in Ephesus, then Macedonia and Corinth (Acts 18:23–21:16).","j3",null],["x",57,59.5,"Caesarea","Arrested in Jerusalem, Paul is held two years in Caesarea and appeals to Caesar (Acts 21–26).","r","cae"],["r",59.5,60.2,"Voyage","Storm and shipwreck on Malta (Acts 27–28).","r",null],["r",60.2,62,"Rome","Two years under house arrest in Rome (Acts 28:30–31).","r","rom"],["l",62,64.5,"Freedom?","Probably released; travels to Crete, Ephesus, Macedonia (based on the pastoral letters and early church writers).","l",null],["l",64.5,67,"Last prison","Arrested again and executed in Rome, perhaps AD 64–67 (church tradition).","l","rom"]],
 letters:[["j1",48,"Galatians","Written about AD 48 from Antioch, if written to the southern Galatian churches before the Jerusalem Council. Others date it to about AD 53–55 from Ephesus."],["j2",50.5,"1 Thessalonians","About AD 50–51 from Corinth, after Timothy's good report."],["j2",51.2,"2 Thessalonians","A few months later, also from Corinth."],["j3",54.5,"1 Corinthians","About AD 54–55 from Ephesus."],["j3",55.8,"2 Corinthians","About AD 55–56 from Macedonia."],["j3",56.8,"Romans","About AD 56–57 from Corinth, before taking the collection to Jerusalem."],["r",60.8,"Eph · Col · Phm","About AD 60–62 from Rome: Ephesians, Colossians and Philemon, carried together by Tychicus and Onesimus."],["r",61.6,"Philippians","About AD 61–62 from Rome, near the end of the house arrest."],["l",63.5,"1 Timothy · Titus","About AD 62–64, after release."],["l",66,"2 Timothy","About AD 64–67 from prison in Rome; Paul's last letter."]],
 rome:[[14,37,"Tiberius","Emperor when Jesus was crucified and Paul was converted."],[37,41,"Caligula","Tried to place his statue in the Jerusalem temple; assassinated in 41."],[41,54,"Claudius","Expelled Jews from Rome in about AD 49 (Acts 18:2). A famine in his reign is mentioned in Acts 11:28."],[54,68,"Nero","Emperor when Paul appealed to Caesar. After the great fire of Rome in AD 64 he blamed and persecuted the Christians."]],
 judea:[[26,36,"Pilate","Pontius Pilate, prefect of Judea (AD 26–36)."],[41,44,"Agrippa I","Herod Agrippa I ruled Judea, executed James the brother of John and died suddenly in 44 (Acts 12)."],[52,59.5,"Felix","Antonius Felix, governor of Judea. He kept Paul in prison hoping for a bribe (Acts 24)."],[59.5,62,"Festus","Porcius Festus, governor. Paul appealed to Caesar before him (Acts 25)."]],
 events:[[49,"Claudius expels Jews","Priscilla and Aquila leave Rome for Corinth (Acts 18:2)."],[51,"Gallio","Gallio becomes proconsul of Achaia, AD 51–52 (Acts 18:12)."],[64,"Fire of Rome","A great fire burns much of Rome in July AD 64. Nero blames the Christians; the persecution in Rome begins."],[66,"Jewish revolt","War breaks out in Judea in AD 66. The temple will be destroyed in AD 70."]]
};
let ys="";for(let y=30;y<=68;y+=2)ys+=`<span style="left:${P(y)}%">${y}</span>`;
const bar=(a,b,lbl,col,i,on)=>(a=Math.max(a,T0),`<button class="it" data-t="${i}" style="left:${P(a)}%;width:${P(b)-P(a)}%;background:${col}" title="${lbl}">${lbl}</button>`);
const lab=(y,row,col,i,txt)=>{const q=P(y),tx=q>84?"-100%":q<8?"0":"-50%";return `<button class="it" data-t="${i}" style="left:${q}%;width:auto;top:calc(6px + ${row} * var(--rp));transform:translateX(${tx});background:${col}" title="${txt}">${txt}</button>`};
const TI=[];const add=(o)=>TI.push(o)-1;
let h=`<div class="yrs"><div class="ys">${ys}</div></div>`;
h+=`<div class="lane"><b>Paul</b><div class="track">${TL.paul.map(p=>bar(p[1],p[2],p[3],JC(p[0]=="x"?p[5]:p[0]),add({t:p[3],d:`AD ${Math.floor(p[1])}–${Math.round(p[2])}`,x:p[4],j:p[5],c:p[6]}))).join("")}</div></div>`;
h+=`<div class="lane"><b>Letters</b><div class="track k3">${TL.letters.map((l,n)=>lab(l[1],n%3,JC(l[0]),add({t:l[2],d:"about AD "+Math.floor(l[1]),x:l[3]}),l[2])).join("")}</div></div>`;
h+=`<div class="lane"><b>Emperor</b><div class="track">${TL.rome.map(r=>bar(Math.max(r[0],T0),r[1],r[2],"var(--c5)",add({t:r[2],d:`AD ${r[0]}–${r[1]}`,x:r[3]}))).join("")}</div></div>`;
h+=`<div class="lane"><b>Judea</b><div class="track">${TL.judea.map(r=>bar(r[0],r[1],r[2],"#826400",add({t:r[2],d:`AD ${Math.floor(r[0])}–${Math.round(r[1])}`,x:r[3]}))).join("")}</div></div>`;
h+=`<div class="lane"><b>World events</b><div class="track k2">${TL.events.map((e,n)=>lab(e[0],n%2,"var(--acc)",add({t:e[1],d:"AD "+e[0],x:e[2]}),e[1])).join("")}</div></div>`;
$("#tl").innerHTML=h;
function tdet(i){
  const o=TI[i];$("#tl").querySelectorAll(".it").forEach(b=>b.classList.toggle("on",b.dataset.t==i));
  $("#tdet").innerHTML=`<h3>${o.t}</h3><div class="saved" style="margin-bottom:6px">${o.d}</div><p style="margin:0">${o.x}</p>${o.j?`<div class="row"><button class="btn" data-j="${o.j}" data-c="${o.c||""}">See it on the map</button></div>`:""}`;
}
$("#tl").addEventListener("click",e=>{const b=e.target.closest(".it");if(b)tdet(+b.dataset.t)});
$("#tdet").addEventListener("click",e=>{const b=e.target.closest("[data-j]");if(b)goMap(b.dataset.j,b.dataset.c||null)});
tdet(0);

// ----- eras
const ERA=[
 {d:"c. AD 5–33",t:"Saul of Tarsus",j:"e",s:[1,1],c:"jer",p:["Saul was born in Tarsus in Cilicia to a Jewish family of the tribe of Benjamin, and he was a Roman citizen from birth (Acts 22:28; Phil 3:5). He learned the trade of tentmaking (Acts 18:3) and was sent to Jerusalem to study the Law under Gamaliel, the most respected rabbi of his day (Acts 22:3).","As a zealous Pharisee, he saw the followers of Jesus as a danger to Israel. He approved of the stoning of Stephen and led the arrests of believers (Acts 8:1–3)."],w:"Tiberius is emperor (AD 14–37). Pontius Pilate governs Judea (AD 26–36). Jesus is crucified about AD 30 or 33."},
 {d:"c. AD 33–45",t:"Conversion and hidden years",j:"e",s:[2,4],c:"dam",p:["On the road to Damascus, the risen Jesus stops Saul and calls him to take his name to the Gentiles (Acts 9). After time in Arabia and Damascus, he escapes the city in a basket, visits Peter in Jerusalem for 15 days, and is sent home to Tarsus (Gal 1:15–24).","For about ten years we hear almost nothing. Then Barnabas, who had trusted him early on, brings him to Antioch, where Jews and Gentiles worship together and believers are first called 'Christians' (Acts 11:25–26)."],w:"Caligula (37–41), then Claudius (41–54). Herod Agrippa I executes James and dies in 44 (Acts 12). A famine strikes Judea about 46."},
 {d:"c. AD 46–48",t:"First journey",j:"j1",s:[5,6],c:"pis",p:["The church at Antioch sends out Barnabas and Saul. On Cyprus the Roman proconsul believes. Climbing into the highlands of Galatia, Paul preaches in synagogues; some Jews believe, many Gentiles believe, and opposition follows them from town to town. At Lystra he is stoned and left for dead.","On the way back they strengthen the new believers and appoint elders, teaching that 'we must go through many hardships to enter the kingdom of God' (Acts 14:22)."],w:"The Roman province of Galatia was large. Paul's churches were in its southern part, in cities connected by the Via Sebaste."},
 {d:"c. AD 48–49",t:"Galatians and the Jerusalem Council",j:"j2",s:[7,9],c:"jer",p:["Teachers arrive in Antioch and then Galatia insisting that Gentile believers must be circumcised and keep the Law of Moses. Paul writes Galatians with deep emotion: we are made right with God through faith in Christ, not by works of the Law.","The question goes to the apostles in Jerusalem. Peter and James agree with Paul and Barnabas: Gentiles are saved by grace and should not be burdened (Acts 15)."],w:"Many scholars date Galatians here, making it Paul's earliest letter; others place it later, during the third journey. The order you read it in this plan follows the early date."},
 {d:"c. AD 49–52",t:"Second journey: into Europe",j:"j2",s:[10,15],c:"cor",p:["After a sharp disagreement over John Mark, Paul and Barnabas part ways. Paul takes Silas, adds Timothy at Lystra, and after a night vision crosses to Macedonia. Philippi, Thessalonica and Berea all receive the gospel and all bring persecution. In Athens Paul speaks to the philosophers at the Areopagus.","In Corinth he stays 18 months with Priscilla and Aquila, and the proconsul Gallio refuses to hear the case against him. From Corinth he writes 1 and 2 Thessalonians to a young church suffering for its faith."],w:"Claudius expels the Jews from Rome about 49. Gallio is proconsul of Achaia in 51–52, the anchor date for Paul's life."},
 {d:"c. AD 52–57",t:"Third journey: Ephesus and the letters",j:"j3",s:[15,29],c:"eph",p:["Paul spends nearly three years in Ephesus, teaching daily so that 'all who lived in Asia heard the word' (Acts 19:10). Churches like Colossae and Laodicea begin through his co-workers. The trade in Artemis shrines suffers, and a riot fills the theatre.","These are Paul's busiest writing years: 1 Corinthians from Ephesus, 2 Corinthians from Macedonia, and Romans from Corinth. He gathers an offering from Gentile churches for the poor believers in Jerusalem and says goodbye to the Ephesian elders at Miletus."],w:"Nero becomes emperor in 54 at age 16. In the first years of his reign the empire is calm and well governed."},
 {d:"c. AD 57–59",t:"Arrest and trials",j:"r",s:[30,31],c:"cae",p:["In Jerusalem Paul is accused of bringing a Gentile into the temple. A Roman commander rescues him from the mob. After a plot against his life, he is sent to Caesarea, where Governor Felix keeps him in prison for two years.","When the new governor Festus suggests a trial in Jerusalem, Paul uses his right as a Roman citizen and appeals to Caesar. Before King Agrippa II he tells his story once more."],w:"Judea is tense, with growing conflict between Jews and Romans that will explode into war in 66."},
 {d:"c. AD 59–62",t:"Voyage and Rome",j:"r",s:[32,37],c:"rom",p:["Sailing late in the season, the ship is caught in a storm for fourteen days and wrecks on Malta; all 276 people survive. In spring Paul reaches Rome and is greeted by believers on the Appian Way.","For two years he lives under guard in a rented house, welcoming everyone and preaching 'with all boldness and without hindrance' (Acts 28:31). From here, according to the traditional view, he writes Ephesians, Colossians, Philemon and Philippians."],w:"A Roman citizen's appeal could take a long time. Acts ends without telling us the verdict."},
 {d:"c. AD 62–67",t:"Final years",j:"l",s:[38,42],c:"rom",p:["The letters to Timothy and Titus suggest that Paul was released and continued travelling: he left Titus in Crete and Timothy in Ephesus. Early Christian writers also say he reached the far west, which some take to mean Spain (Rom 15:24).","After the fire of Rome in 64, Nero turns on the Christians. Paul is imprisoned again, writes 2 Timothy, and according to church tradition is beheaded outside Rome. 'I have fought the good fight, I have finished the race, I have kept the faith' (2 Tim 4:7)."],w:"Peter is also martyred in Rome in this period, according to tradition. Nero dies in 68; Jerusalem falls in 70."}
];
$("#eras").innerHTML=ERA.map((e,i)=>`<div class="era"><div class="d">${e.d}<small><span class="tag" style="background:${JC(e.j)}">${i+1}</span></small></div><div><h3>${e.t}</h3>${e.p.map(x=>`<p>${x}</p>`).join("")}<div class="world"><b>Meanwhile in the world:</b> ${e.w}</div><div class="eb"><button data-j="${e.j}" data-c="${e.c}">See on the map</button><button data-s="${e.s[0]}">Read: sessions ${e.s[0]}${e.s[1]>e.s[0]?"–"+e.s[1]:""}</button></div></div></div>`).join("");
$("#eras").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.j)goMap(b.dataset.j,b.dataset.c);if(b.dataset.s)openS(+b.dataset.s)});

// ----- sessions: [title, passage, minutes, era-group index, background, look for, reflect, map journey, city, logos]
const S=[
["Saul the persecutor","Acts 6:8–8:3; Phil 3:4–6",25,0,"Stephen was one of the seven chosen to serve the Greek-speaking widows. His speech retells Israel's history and ends with a vision of Jesus standing at God's right hand. The young man holding the coats is Saul, whom Luke introduces quietly here.","How Stephen dies like Jesus did (compare Luke 23:34, 46). Notice what Paul later says about his own past in Philippians 3.","Paul calls his old achievements 'loss' compared to knowing Christ. What do I tend to rely on to feel right before God?","e","jer","Factbook: look up 'Pharisees' and 'Gamaliel'."],
["The Damascus road","Acts 9:1–31; Gal 1:11–24",25,1,"Damascus was about 220 km (135 miles) from Jerusalem, a journey of about a week. The high priest's letters gave Saul authority in the synagogues there. In Galatians Paul adds what Acts leaves out: the time in Arabia and the three years before he visited Jerusalem.","Jesus asks 'Why do you persecute me?', not 'my followers'. Notice the roles of Ananias and Barnabas, two people who took a risk on Saul.","Who has been an Ananias or a Barnabas to me? Is there someone I could take a risk on?","e","dam","Atlas: find the map of Paul's conversion and early travels."],
["Paul tells his own story","Acts 22:1–21; 26:1–23",20,1,"Luke tells the conversion story three times, which shows how important it is. Here Paul tells it himself, first to a hostile crowd in Jerusalem (in Aramaic) and later to King Agrippa. Each telling adds details for its audience.","Compare the three accounts. What details are new? How does Paul shape his story for each audience?","If I told the story of how I came to faith in three minutes, what would I include?","e","jer",""],
["Antioch: the first mixed church","Acts 10–11",25,1,"Before Paul's mission, God prepares the church: Peter sees the vision and enters the house of Cornelius, a Roman centurion. Then believers scattered by persecution start preaching to Greeks in Antioch, and Barnabas goes to get Paul from Tarsus.","How the church slowly learns that the gospel is for everyone. Notice the word 'Christians' and why outsiders might have used it.","Are there people I quietly think are 'outside' God's reach?","e","ant","Passage Guide on Acts 11:19–30: read the section on Antioch."],
["Sent out from Antioch","Acts 12–13",25,2,"Acts 12 shows the danger in Judea under Herod Agrippa I, who died in AD 44; the Jewish historian Josephus describes his sudden death in a similar way. In Acts 13, the Holy Spirit sets apart Barnabas and Saul. Paul's sermon in Pisidian Antioch is the model of how he preached in synagogues.","Where Saul begins to be called Paul (13:9). Follow the outline of the sermon: Israel's history, David, Jesus, forgiveness.","Paul's sermon starts where his listeners are. How could I start from where my friends are?","j1","pis","Factbook: 'Sergius Paulus' and 'Pisidian Antioch'."],
["Stoned at Lystra","Acts 14",20,2,"Lystra was a small town where people spoke Lycaonian, so Paul and Barnabas did not understand at first what the crowd was saying. A local legend said Zeus and Hermes once visited the region in disguise and were rejected, so the crowd did not want to make the same mistake.","How Paul speaks to pagans who don't know the Scriptures (14:15–17), and compare it to his synagogue sermon. Notice that they go back to the cities where they were attacked.","Paul got up and went back into the city. What would it mean for me to keep going after a painful setback?","j1","lys","Atlas: look at the mountains between Perga and Pisidian Antioch."],
["Galatians: no other gospel","Galatians 1–3",30,3,"Galatians is probably Paul's earliest letter, written to the churches you just read about in Acts 13–14. It is the only letter with no thanksgiving at the start, which shows how upset he was. Some teachers were telling Gentile believers they had to be circumcised to belong fully to God's people.","The story of Paul confronting Peter in Antioch (2:11–14). How Paul uses Abraham to show that faith came before the Law.","Do I ever add extra conditions to the gospel, for myself or for others?","j1","ant","Passage Guide on Galatians 1: read one commentary introduction to see the date debate."],
["Galatians: free in Christ","Galatians 4–6",25,3,"In the Roman world a son under a guardian was little different from a slave until he came of age. Paul uses that picture, and the story of Hagar and Sarah, to show that believers are now adult children and heirs, free to walk by the Spirit.","The fruit of the Spirit (5:22–23) appears in the middle of an argument about freedom. Notice Paul's large handwriting at the end (6:11).","Which fruit of the Spirit is most missing in my life right now?","j1","lys",""],
["The Jerusalem Council","Acts 15:1–35; Gal 2:1–10",25,3,"This meeting decided the most important question of the early church: must Gentiles become Jews to follow Jesus? James quotes the prophet Amos. The four requests in the letter helped Jews and Gentiles share meals together.","Peter's speech (15:7–11) echoes Paul's teaching. Notice how the church handles a hard disagreement: testimony, Scripture, discussion, unity.","How do I handle disagreements in the church? What can I learn from this meeting?","j2","jer","Factbook: 'Jerusalem Council'."],
["Into Europe: Philippi","Acts 15:36–16:40",30,4,"After separating from Barnabas, Paul takes Silas. Philippi was a Roman colony full of retired soldiers who were proud of being Roman, so the charge against Paul was that he was teaching un-Roman customs. Being beaten without trial was illegal for Roman citizens, which is why the officials panicked.","The 'we' in 16:10: Luke, the author, joins the team. Three very different converts: a rich businesswoman, a slave girl, a jailer.","Paul and Silas sang in prison at midnight. What is my 'midnight', and can I worship there?","j2","phi","Atlas: find the Via Egnatia, the road Paul follows next."],
["Thessalonica, Berea and Athens","Acts 17",25,4,"Thessalonica was the capital of Macedonia, run by officials Luke calls 'politarchs'; inscriptions with this title have been found there. In Athens, Epicureans believed the gods were far away, and Stoics believed God was in everything. Paul quotes Greek poets to them (17:28).","How Paul's approach changes: reasoning from Scripture in synagogues versus starting from creation and an altar in Athens.","The Bereans checked everything against Scripture. How well do I check what I hear?","j2","ath","Factbook: 'Areopagus', 'Stoics', 'Epicureans'."],
["Corinth and Gallio","Acts 18:1–22",20,4,"Corinth was a wealthy Roman colony, a crossroads of trade and of every kind of religion. Priscilla and Aquila had just left Rome because of Claudius's expulsion of the Jews. The proconsul Gallio, brother of the philosopher Seneca, held office in AD 51–52, the key date for Paul's chronology.","God's encouragement to Paul in a vision (18:9–10). Paul working with his hands alongside Priscilla and Aquila.","Paul seems to have arrived in Corinth discouraged (1 Cor 2:3). How does God meet me when I feel weak?","j2","cor","Factbook: 'Gallio'. Look for the Delphi inscription in the articles."],
["1 Thessalonians","1 Thessalonians 1–5",30,4,"Written from Corinth soon after Timothy returned with news (3:6). Paul had to leave Thessalonica suddenly after a few weeks, and the young church was suffering. Some were worried about believers who had died before Jesus returned.","Paul's love for this church, like a mother and a father (2:7, 11). The hope of the resurrection in 4:13–18.","Paul says 'encourage one another'. Who needs encouragement from me this week?","j2","cor",""],
["2 Thessalonians","2 Thessalonians 1–3",15,4,"A short follow-up. Some had heard (perhaps through a fake letter) that the day of the Lord had already come, and some had stopped working. Paul corrects both.","Paul's signature as proof the letter is genuine (3:17). His own example of working to support himself.","Is there any area where I am waiting passively instead of being faithful in ordinary work?","j2","cor",""],
["Ephesus: three years","Acts 18:23–19:41",30,5,"Ephesus was the capital of Asia, home to the great temple of Artemis. Magic was so common there that 'Ephesian letters' meant magic spells, which helps explain the burning of scrolls worth 50,000 silver coins. The riot happened in a theatre that still stands today.","Apollos learning from Priscilla and Aquila. The power of the gospel against magic and the economy built on idols.","The new believers burned their expensive scrolls. Is there something I need to let go of, even if it costs me?","j3","eph","Factbook: 'Artemis' and 'Ephesus'. Look at the pictures of the theatre."],
["1 Corinthians: a divided church","1 Corinthians 1–4",25,5,"Written from Ephesus about AD 54–55. News had reached Paul of factions in Corinth, each claiming a favourite leader. Corinthian culture admired eloquent speakers and social status; Paul answers with the 'foolishness' of the cross.","How often Paul mentions the cross. His picture of the church as God's field and God's temple.","Where do I value impressive people or style more than faithfulness?","j3","eph","Passage Guide on 1 Corinthians 1: read about the Corinthian setting."],
["1 Corinthians: life in the body","1 Corinthians 5–7",25,5,"Here Paul answers both reports and questions the Corinthians had written to him ('now concerning...' in 7:1). Lawsuits in Roman courts usually favoured the rich, which is part of why Paul is upset that believers were suing each other.","The phrases the Corinthians may have used ('all things are lawful') and how Paul responds.","Paul says 'you are not your own; you were bought at a price'. How does that change how I see my body and my time?","j3","eph",""],
["1 Corinthians: freedom and worship","1 Corinthians 8–11",30,5,"Most meat sold in the market had been offered in pagan temples first. Meals at temples were also normal social events. Rich believers ate their own meals at the Lord's Supper while poorer ones, who arrived late after work, went hungry.","Paul gives up his rights for the sake of others (chapter 9). The earliest written account of the Lord's Supper (11:23–26).","Is there a freedom I should give up for the sake of someone else's faith?","j3","eph",""],
["1 Corinthians: gifts and love","1 Corinthians 12–14",25,5,"The Corinthians prized speaking in tongues as a sign of being spiritual. Paul places the famous chapter on love between two chapters about spiritual gifts, so it is not a wedding poem but a correction of a proud church.","The picture of the body. Read chapter 13 replacing 'love' with your own name and see where it no longer fits.","Which spiritual gift do I have, and am I using it in love?","j3","eph",""],
["1 Corinthians: resurrection","1 Corinthians 15–16",25,5,"Many Greeks believed the body was a prison for the soul, so a bodily resurrection sounded strange or even undesirable. 15:3–8 is one of the earliest Christian creeds, which Paul received soon after his conversion.","The list of witnesses to the risen Jesus. Paul's plans to stay in Ephesus until Pentecost (16:8) and the collection for Jerusalem.","If the resurrection is true, 'your labour in the Lord is not in vain' (15:58). What labour do I need that reminder for?","j3","eph",""],
["2 Corinthians: comfort in trouble","2 Corinthians 1–4",25,5,"Between 1 and 2 Corinthians, Paul made a 'painful visit' and wrote a severe letter that is now lost. He also faced a deadly danger in Asia (1:8). He writes 2 Corinthians from Macedonia after Titus brings good news (7:6).","The theme of comfort in chapter 1. 'Treasure in jars of clay' (4:7): common, cheap clay lamps.","Paul is open about despair. How honest am I with God and others about my struggles?","j3","phi",""],
["2 Corinthians: reconciliation and giving","2 Corinthians 5–9",30,5,"Paul calls believers ambassadors, a word for official representatives of Rome. Chapters 8–9 are about the collection for poor believers in Jerusalem, a project that showed Gentile churches' love and unity with Jewish believers.","The new creation (5:17). The generosity of the poor Macedonian churches (8:1–5).","What does cheerful, generous giving look like in my life right now?","j3","phi",""],
["2 Corinthians: strength in weakness","2 Corinthians 10–13",25,5,"Rival teachers, whom Paul sarcastically calls 'super-apostles', had come to Corinth with impressive speaking and letters of recommendation. Paul unwillingly 'boasts', but only of his sufferings and weakness.","The list of hardships in 11:23–29, many of them not recorded in Acts. The thorn in the flesh (12:7–10).","'My grace is sufficient for you.' Where do I need to hear that today?","j3","cor",""],
["Romans: the whole world needs grace","Acts 20:1–3; Romans 1–3",30,5,"Paul writes Romans from Corinth during a winter stay, about AD 56–57. He has never been to Rome. The church there was mixed, and Jewish believers had only recently returned after Claudius's expulsion, so unity between Jews and Gentiles is a key concern.","Paul's theme (1:16–17). How he shows that Gentiles (chapter 1) and Jews (chapter 2) both need God's righteousness.","Do I see myself as someone who needs grace as much as anyone else?","j3","cor","Passage Guide on Romans 1: read an introduction on why Paul wrote."],
["Romans: faith and new life","Romans 4–6",25,5,"Paul returns to Abraham, as in Galatians, but with a calmer tone. Chapter 5 compares Adam and Christ. In chapter 6 he answers an objection: if grace is free, why not keep sinning?","Peace with God (5:1). Baptism as dying and rising with Christ (6:3–4).","What does it mean for me to 'count myself dead to sin and alive to God' today?","j3","cor",""],
["Romans: life in the Spirit","Romans 7–8",25,5,"Chapter 7 describes the struggle with sin under the Law; scholars debate whether Paul describes his life before or after conversion. Chapter 8 is one of the high points of the whole Bible.","Count how many times the Spirit is mentioned in chapter 8. The hope for all creation (8:18–25).","Romans 8:28–39: which promise do I most need to hold on to this week?","j3","cor",""],
["Romans: Israel and God's plan","Romans 9–11",25,5,"Paul, a Jew, grieves that most of his people have not accepted Jesus as Messiah. These chapters explain God's faithfulness to Israel and warn Gentile believers not to become proud.","The picture of the olive tree (11:17–24). The hymn of praise that ends the section (11:33–36).","How does this passage shape the way I think about the Jewish people?","j3","cor",""],
["Romans: living sacrifices","Romans 12–16",30,5,"Paul turns to everyday life: love, government, and how 'strong' and 'weak' believers can accept each other over food and holy days. Chapter 16 names 26 people, many of them women and many with slave or freed-slave names, a picture of the mixed church in Rome.","Romans 13 written under Nero, early in his reign. Phoebe, who likely carried the letter (16:1–2). Paul's hope to go on to Spain (15:24).","Who in my church is different from me, and how can I welcome them as Christ welcomed me (15:7)?","j3","cen",""],
["Farewell at Miletus","Acts 20:4–21:16",30,5,"Paul travels with representatives of the Gentile churches carrying the collection. He hurries to reach Jerusalem by Pentecost. At Miletus he calls the Ephesian elders for his only recorded speech to Christian leaders in Acts.","The list of travel companions (20:4). The warnings and prophecies about Jerusalem, and Paul's response.","Paul says 'I consider my life worth nothing to me' if he can finish his task (20:24). What is the task God has given me?","j3","mil","Atlas: follow the coastal route from Troas to Tyre."],
["Arrested in Jerusalem","Acts 21:17–23:35",30,6,"Stone signs in the temple warned Gentiles not to go past the outer court on pain of death; one of these inscriptions has been found. Paul was accused of bringing Trophimus, a Gentile from Ephesus, past that line. Roman soldiers watched the temple from the Antonia Fortress next door.","Paul's Roman citizenship saving him from flogging (22:25–29). Jesus standing near Paul at night (23:11). Paul's nephew foiling the plot.","When everything seems out of control, how does 23:11 encourage me?","r","jer","Factbook: 'Antonia Fortress' and 'Claudius Lysias'."],
["Before Felix, Festus and Agrippa","Acts 24–26",30,6,"Felix was a former slave who rose to be governor; the Roman historian Tacitus said he used the power of a king with the mind of a slave. Agrippa II was the last of the Herod family to rule, and Bernice was his sister. Paul's appeal to Caesar was his right as a citizen.","How Paul uses every trial to tell the story of Jesus. Felix's fear when Paul speaks of 'righteousness, self-control and judgment'.","Paul turns a courtroom into a place of witness. Where are my 'courtrooms'?","r","cae",""],
["Storm and shipwreck","Acts 27",25,7,"Grain ships from Egypt fed the city of Rome, and sailing on the open sea stopped from about November to March because of storms. The 'Fast' (27:9) is the Day of Atonement, in late September or October. Luke's account is one of the most detailed descriptions of ancient sailing that survives.","Paul, the prisoner, becomes the leader on the ship. The four anchors, the lifeboat, and the breaking of bread before the wreck.","Paul says 'keep up your courage... I have faith in God'. What storm am I in, and what has God promised?","r","fhv","Atlas: the voyage to Rome map shows the winds and Crete's harbours."],
["Malta and Rome","Acts 28",20,7,"Malta lay south of Sicily. Paul then landed at Puteoli, the main port for grain ships, and walked the Appian Way, Rome's oldest road. Under house arrest he was chained to a soldier but free to welcome visitors.","The believers who came out to meet Paul, and how he 'took courage' (28:15). The open ending of Acts.","Acts ends with the gospel going forward 'without hindrance'. How does it continue through me?","r","rom",""],
["Philemon and Colossians","Philemon; Colossians 1–2",25,7,"Onesimus was a slave who ran away from his master Philemon in Colossae and met Paul in prison. Paul sends him back with a personal letter, together with Tychicus, who carried Colossians. In Colossae some were mixing Christ with mystical practices and rules about food and festivals.","The wordplay on Onesimus's name, which means 'useful' (Phm 11). The hymn about Christ's supremacy (Col 1:15–20).","Is there a broken relationship where I need to act as Paul did for Onesimus?","r","col","Factbook: 'Onesimus' and 'Colossae'."],
["Colossians and Ephesians","Colossians 3–4; Ephesians 1–3",30,7,"Colossians and Ephesians are very similar and were likely sent at the same time. Ephesians may have been a circular letter for several churches in Asia; some early manuscripts lack the words 'in Ephesus' (1:1).","The household instructions in Col 3:18–4:1. In Ephesians, the 'dividing wall' between Jews and Gentiles torn down (2:14).","Paul prays for the Ephesians to grasp how wide and long and high and deep Christ's love is (3:18). I can pray that for myself today.","r","eph",""],
["Ephesians: walking worthy","Ephesians 4–6",25,7,"Ephesus was full of magic and spiritual fear. Paul's picture of the armour of God may have come from the Roman soldier chained to him in Rome.","The unity of the body and the gifts Christ gives (chapter 4). Each piece of armour and what it represents.","Which piece of the armour of God do I most need to put on?","r","rom",""],
["Philippians: joy in chains","Philippians 1–4",30,7,"Philippi was Paul's most loyal church and had sent him money through Epaphroditus. 'The whole palace guard' (1:13) were the Praetorian soldiers who guarded him. Philippian believers were proud Roman citizens, so Paul reminds them that 'our citizenship is in heaven' (3:20).","How often the words 'joy' and 'rejoice' appear. The hymn of Christ's humility (2:5–11).","Paul learned to be content in every situation (4:11–13). Where do I find contentment hard?","r","phi",""],
["1 Timothy: guarding the church","1 Timothy 1–3",20,8,"After his release Paul left Timothy in Ephesus to correct false teachers. Timothy was young, possibly in his thirties, and often timid. These letters are called the 'pastoral letters' because they deal with caring for churches.","Paul calling himself the worst of sinners (1:15). The qualities required for leaders (chapter 3).","Paul never got over the grace shown to him. Do I still feel amazed by grace?","l","eph","Passage Guide on 1 Timothy 1: read about the date and the false teaching."],
["1 Timothy: godliness and contentment","1 Timothy 4–6",20,8,"The false teachers were apparently using religion to make money, and some forbade marriage and certain foods. Paul gives Timothy practical advice for widows, elders, slaves and the rich.","'Don't let anyone look down on you because you are young' (4:12). The warnings about the love of money (6:6–10).","'Godliness with contentment is great gain.' What would contentment look like in my finances?","l","eph",""],
["Titus: grace that teaches","Titus 1–3",15,8,"Crete had a bad reputation in the ancient world; Paul even quotes a Cretan poet, Epimenides, who called his own people liars (1:12). Titus, a Greek believer (Gal 2:3), had worked with Paul for years.","How often 'good works' appears, always as a result of grace, never a cause of salvation. The summary of the gospel in 3:4–7.","How is grace 'training' me to live differently (2:11–12)?","l","cre",""],
["2 Timothy: the last letter","2 Timothy 1–4",25,8,"Paul writes from a harsh prison in Rome, probably after Nero's persecution began in AD 64. Most friends have left him; only Luke is with him. He asks Timothy to come before winter and bring his cloak and his scrolls.","Paul's personal requests and the names in chapter 4. His charge to 'preach the word' and his final confidence (4:6–8).","If I knew my time was short, what would I want to pass on, and to whom?","l","rom","Factbook: 'Nero'."],
["Review: Paul in his own words","2 Corinthians 11:16–12:10; Philippians 3:7–14; 2 Timothy 4:6–8",20,8,"You have now travelled with Paul from Jerusalem to Rome. These three passages summarise his life: what he suffered, what he gave up, and what he hoped for.","Go back to the timeline and map and trace the whole story once more. Look through your notes from the beginning.","What is the one thing about Paul, or about Paul's Lord, that has changed me most in this study?","all",null,""]
];
const GN=["Background","Conversion and early years","First journey","Galatians and the Council","Second journey","Third journey","Arrest and trials","Voyage and Rome","Final years"];
let st={};
try{st=JSON.parse(localStorage.getItem("paul-plan")||"{}")}catch(e){st={}}
const saveLocal=()=>{try{localStorage.setItem("paul-plan",JSON.stringify(st))}catch(e){}};
function renderS(){
  let html="",g=-1;
  S.forEach((s,i)=>{const n=i+1;if(s[3]!=g){g=s[3];html+=`<div class="grp" data-g="${g}">${GN[g]}<small>${ERA[g].d}</small></div>`}
    html+=`<details class="ses" id="s${n}" data-n="${n}"><summary><span class="num">${n}</span><span><h3>${s[0]}</h3><span class="ps">${s[1]}</span></span><span class="tm">~${s[2]} min</span></summary><div class="sb">
    <h4>Before you read</h4><p>${s[4]}</p>
    <h4>Read</h4><p><b>${refBtn(s[1])}</b></p>
    <h4>Look for</h4><p>${s[5]}</p>
    <h4>Reflect</h4><p>${s[6]}</p>
    <h4>My notes</h4><textarea data-n="${n}" aria-label="Notes for session ${n}" placeholder="What stood out to me…"></textarea>
    <div class="row"><button class="btn p" data-done="${n}">Mark as done</button>${s[7]!="all"?`<button class="btn" data-j="${s[7]}" data-c="${s[8]||""}">See on the map</button>`:`<button class="btn" data-j="all" data-c="">See the whole map</button>`}<span class="saved" data-sv="${n}"></span></div></div></details>`});
  $("#sessions").innerHTML=html;
  S.forEach((s,i)=>{const t=$(`textarea[data-n="${i+1}"]`);t.value=(st["s"+(i+1)]||{}).note||""});
  refresh();
}
function nextN(){for(let i=1;i<=S.length;i++)if(!(st["s"+i]||{}).done)return i;return S.length}
function refresh(){
  const done=S.filter((s,i)=>(st["s"+(i+1)]||{}).done).length,pct=done/S.length*100,nx=nextN();
  $("#pBar").style.width=pct+"%";$("#goBar").style.width=pct+"%";
  $("#pN").textContent=`${done} of ${S.length} done`;$("#goN").textContent=`${done} of ${S.length} sessions done`;
  $("#goT").textContent=done==S.length?"You finished the whole plan!":`Session ${nx}: ${S[nx-1][0]}`;
  const hide=$("#hideDone").checked;
  S.forEach((s,i)=>{const n=i+1,el=$("#s"+n),d=!!(st["s"+n]||{}).done;el.classList.toggle("done",d);el.classList.toggle("cur",n==nx&&done<S.length);el.hidden=hide&&d;
    const b=el.querySelector("[data-done]");b.textContent=d?"Mark as not done":"Mark as done";b.classList.toggle("p",!d)});
  document.querySelectorAll(".grp").forEach(gr=>{const g=+gr.dataset.g;gr.hidden=hide&&S.every((s,i)=>s[3]!=g||(st["s"+(i+1)]||{}).done)});
}
function openS(n){const el=$("#s"+n);if(el.hidden){$("#hideDone").checked=false;refresh()}el.open=true;el.scrollIntoView({block:"start"})}
const timers={};
function put(n){
  saveLocal();
  $(`[data-sv="${n}"]`).textContent="Saved on this device";
}
$("#sessions").addEventListener("click",e=>{
  const d=e.target.closest("[data-done]");if(d){const n=+d.dataset.done,o=st["s"+n]||{};st["s"+n]={...o,done:!o.done};refresh();put(n);if(!o.done){const nx=nextN();if(nx>n&&nx<=S.length){$("#s"+n).open=false}}return}
  const m=e.target.closest("[data-j]");if(m)goMap(m.dataset.j,m.dataset.c||null);
});
$("#sessions").addEventListener("input",e=>{const t=e.target.closest("textarea");if(!t)return;const n=+t.dataset.n;st["s"+n]={...(st["s"+n]||{}),note:t.value};$(`[data-sv="${n}"]`).textContent="…";clearTimeout(timers[n]);timers[n]=setTimeout(()=>put(n),900)});
$("#hideDone").addEventListener("change",refresh);
$("#goBtn").addEventListener("click",()=>openS(nextN()));

// ----- letters
const LT=[
["Galatians","j1","c. AD 48","Antioch (Syria)","Churches of southern Galatia","Paul had planted these churches on his first journey. Teachers then insisted that Gentile believers must be circumcised and keep the Law.","Justified by faith, not by works of the Law; freedom in Christ and life in the Spirit.","Gal 2:20",7],
["1 Thessalonians","j2","c. AD 50–51","Corinth","Church in Thessalonica","Paul was forced to leave after a few weeks. Timothy returned with good news, but the church was suffering and confused about believers who had died.","Faith under pressure, holy living, and the hope of Christ's return.","1 Thess 4:16–17",13],
["2 Thessalonians","j2","c. AD 51","Corinth","Church in Thessalonica","Some thought the day of the Lord had already come, and some had stopped working.","Stand firm until Christ returns; keep working faithfully.","2 Thess 3:3",14],
["1 Corinthians","j3","c. AD 54–55","Ephesus","Church in Corinth","Reports of divisions, immorality and lawsuits, plus a letter of questions from the church.","The wisdom of the cross, unity of the body, love, and the resurrection.","1 Cor 13:13",16],
["2 Corinthians","j3","c. AD 55–56","Macedonia","Church in Corinth","After a painful visit and a severe letter, Titus brought news that most of the church had repented, but rival 'super-apostles' remained.","God's power in weakness; reconciliation; generous giving.","2 Cor 12:9",21],
["Romans","j3","c. AD 56–57","Corinth","Church in Rome","Paul planned to visit Rome on his way to Spain and wanted the church's support. Jews and Gentiles there needed to accept each other.","The righteousness of God revealed in the gospel, for Jew and Gentile alike.","Rom 1:16–17",24],
["Philemon","r","c. AD 60–62","Rome (prison)","Philemon, a believer in Colossae","Philemon's slave Onesimus had run away, met Paul and become a believer.","Reconciliation and brotherhood in Christ that changes social relationships.","Phm 16",34],
["Colossians","r","c. AD 60–62","Rome (prison)","Church in Colossae","A church Paul had not visited was being drawn to a mix of mysticism and rules.","Christ is supreme and sufficient; new life in him.","Col 1:15–17",34],
["Ephesians","r","c. AD 60–62","Rome (prison)","Ephesus and likely other churches in Asia","Probably a circular letter, sent with Colossians.","God's plan to unite all things in Christ; one church of Jews and Gentiles.","Eph 2:8–10",35],
["Philippians","r","c. AD 61–62","Rome (prison)","Church in Philippi","Paul thanks them for their gift brought by Epaphroditus and updates them on his trial.","Joy in every circumstance; humility of Christ; pressing on.","Phil 4:4",37],
["1 Timothy","l","c. AD 62–64","Macedonia","Timothy, in Ephesus","After release, Paul left Timothy to deal with false teachers.","Sound teaching, godly leaders, and contentment.","1 Tim 1:15",38],
["Titus","l","c. AD 62–64","Macedonia or Nicopolis","Titus, in Crete","Titus was left to organise new churches on the island.","Grace that produces good works; qualified elders.","Titus 2:11–12",40],
["2 Timothy","l","c. AD 64–67","Rome (prison)","Timothy, in Ephesus","Paul's final letter, facing death and mostly alone.","Be strong, guard the gospel, and preach the word.","2 Tim 4:7",41]
];
$("#lg").innerHTML=LT.map(l=>`<details class="lc" style="border-top-color:${JC(l[1])}"><summary><span class="st"><h3>${l[0]}</h3><span class="m">${l[2]} · from ${l[3]}</span></span><i class="chev" aria-hidden="true"></i></summary><div class="cb"><p>${l[5]}</p><dl><dt>To</dt><dd>${l[4]}</dd><dt>Theme</dt><dd>${l[6]}</dd><dt>Key verse</dt><dd>${refBtn(l[7])}</dd></dl><div class="row"><button class="btn" data-s="${l[8]}">Read it: session ${l[8]}</button></div></div></details>`).join("");
$("#lg").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(b)openS(+b.dataset.s)});

// ----- people
const PP=[
["Barnabas","Co-worker","A Levite from Cyprus whose name means 'son of encouragement'. He vouched for Saul in Jerusalem, brought him to Antioch and led the first journey with him.","Acts 4:36; 9:27; 13–15"],
["Silas (Silvanus)","Co-worker","A leader from the Jerusalem church and, like Paul, a Roman citizen. Paul's partner on the second journey; he sang with Paul in the Philippian jail.","Acts 15:40; 16:25; 1 Thess 1:1"],
["Timothy","Son in the faith","From Lystra, with a Jewish mother and Greek father. Joined Paul on the second journey and became his closest helper; co-author of six letters.","Acts 16:1–3; Phil 2:19–22"],
["Luke","Doctor and historian","A Gentile physician who wrote Luke and Acts. The 'we' passages in Acts show when he travelled with Paul, including the voyage to Rome.","Col 4:14; 2 Tim 4:11"],
["Priscilla and Aquila","Tentmakers","A Jewish couple expelled from Rome under Claudius. They worked with Paul in Corinth, hosted churches in their homes and taught Apollos.","Acts 18; Rom 16:3–5"],
["John Mark","Cousin of Barnabas","Left the first journey early, causing the split between Paul and Barnabas. Later fully restored: 'he is helpful to me in my ministry'. Traditionally the author of Mark.","Acts 13:13; 15:37–39; 2 Tim 4:11"],
["Titus","Co-worker","A Greek believer whom Paul took to Jerusalem as a test case (Gal 2:3). He handled the difficult situation in Corinth and later led the churches in Crete.","2 Cor 7:6; Titus 1:4"],
["Lydia","First convert in Europe","A businesswoman from Thyatira who sold expensive purple cloth. Her home became the base of the Philippian church.","Acts 16:14–15, 40"],
["Apollos","Teacher","An educated Jew from Alexandria and a powerful speaker. Priscilla and Aquila explained the way of God to him more fully.","Acts 18:24–28; 1 Cor 3:6"],
["Onesimus","Runaway slave","Ran away from Philemon, met Paul in Rome, and was sent back as 'a dear brother'.","Phm 10–16; Col 4:9"],
["Tychicus","Messenger","From Asia; carried Ephesians and Colossians to their churches.","Eph 6:21; Col 4:7"],
["Phoebe","Deacon of Cenchreae","Commended by Paul to the Romans and probably the one who carried the letter.","Rom 16:1–2"],
["Sergius Paulus","Proconsul of Cyprus","A Roman governor who believed after the sorcerer Elymas was struck blind.","Acts 13:7–12"],
["Gallio","Proconsul of Achaia","Brother of the philosopher Seneca. Refused to judge the case against Paul in Corinth. An inscription dates his term to AD 51–52.","Acts 18:12–17"],
["Felix","Governor of Judea","A former slave who became governor. Heard Paul several times but kept him in prison two years, hoping for a bribe.","Acts 24"],
["Festus","Governor of Judea","Replaced Felix about AD 59–60. Paul appealed to Caesar before him.","Acts 25"],
["Agrippa II and Bernice","King and his sister","The last ruler of the Herod family. Paul told him his story: 'Do you think that in such a short time you can persuade me to be a Christian?'","Acts 25:13–26:32"],
["Nero","Emperor, AD 54–68","Emperor during Paul's appeal. After the fire of 64 he persecuted Christians in Rome; tradition says Paul and Peter died under him.","Acts 25:11 (Caesar)"]
];
$("#pg").innerHTML=PP.map(p=>`<details class="pc"><summary><span class="st"><span class="k">${p[1]}</span><h3>${p[0]}</h3></span><i class="chev" aria-hidden="true"></i></summary><div class="cb"><p>${p[2]}</p><p class="where">${refBtn(p[3])}</p></div></details>`).join("");
// letters and people: closed cards on phones, all open on wide screens
const cards=()=>[...document.querySelectorAll("#lg>details,#pg>details")];
function syncCards(){const c=compact();cards().forEach(d=>{d.open=!c;const m=d.firstElementChild;if(c)m.removeAttribute("tabindex");else m.tabIndex=-1})}
syncCards();
document.addEventListener("click",e=>{if(!compact()&&e.target.closest("#lg>details>summary,#pg>details>summary"))e.preventDefault()});

// ----- verse pop-up: a bottom sheet (phones) / centred dialog (wide) that loads the passage from bible-api.com
const TRS={web:"World English Bible",kjv:"King James Version"};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const ssGet=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},ssSet=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}};
const getTr=()=>lsGet("bg.textVersion")=="kjv"?"kjv":"web";
const gwCode=()=>{const v=lsGet("bg.version");return ["NIV","ESV","NLT","NKJV","NVI","RVR1960"].includes(v)?v:"NIV"};
const chMem=new Map();
const rangeStr=r=>{const n=r.b.name;
  if(r.list)return `${n} ${r.c1}:${r.list.map(([a,e])=>a==e?a:a+"-"+e).join(",")}`;
  if(r.v1==null)return r.c1==r.c2?`${n} ${r.c1}`:`${n} ${r.c1}-${r.c2}`;
  if(r.c1==r.c2)return r.v1==r.v2?`${n} ${r.c1}:${r.v1}`:`${n} ${r.c1}:${r.v1}-${r.v2}`;
  return `${n} ${r.c1}:${r.v1}-${r.c2}:${r.v2}`};
const inRange=(r,c,v)=>{if(c<r.c1||c>r.c2)return false;if(r.list)return r.list.some(([a,e])=>v>=a&&v<=e);if(r.v1!=null&&c==r.c1&&v<r.v1)return false;if(r.v2!=null&&c==r.c2&&v>r.v2)return false;return true};
// whole chapters only (the service takes one chapter per request); at most 6 chapters
function refPlan(s){
  const rs=parseRef(s);if(!rs)return null;
  const chs=[],seen=new Set();let more=false,nb=0;
  for(const r of rs)for(let c=r.c1;c<=r.c2;c++){const k=r.b.slug+"."+c;if(!seen.has(k)){if(chs.length>=6){more=true;continue}seen.add(k);chs.push({b:r.b,c,k})}nb++}
  return {ref:s,rs,chs,more,nb,gw:rs.map(rangeStr).join("; ")};
}
async function getCh(tr,ch,sig){
  const key=`paul.ch.${tr}.${ch.b.slug}.${ch.c}`;
  if(chMem.has(key))return chMem.get(key);
  const s=ssGet(key);if(s){try{const a=JSON.parse(s);if(Array.isArray(a)&&a.length){chMem.set(key,a);return a}}catch(e){}}
  const res=await fetch(`https://bible-api.com/${ch.b.q}+${ch.b.one?"1:1-25":ch.c}?translation=${tr}`,{signal:sig});
  if(res.status==429)throw Object.assign(new Error("busy"),{busy:true});
  if(!res.ok)throw new Error("http "+res.status);
  const j=await res.json();
  const vs=j&&!j.error&&Array.isArray(j.verses)?j.verses.filter(v=>+v.chapter==ch.c&&v.text).map(v=>[+v.verse,String(v.text).replace(/\s+/g," ").trim()]):[];
  if(!vs.length)throw new Error("empty");
  chMem.set(key,vs);ssSet(key,JSON.stringify(vs));return vs;
}
const bs={el:null,open:false,plan:null,tr:"web",ctl:null,tok:0,opener:null,lock:null,timer:0};
function bsBuild(){
  const d=document.createElement("div");d.className="bs-back";d.hidden=true;
  d.innerHTML=`<div class="bs" role="dialog" aria-modal="true" aria-labelledby="bsT" tabindex="-1"><div class="bs-grab" aria-hidden="true"></div><div class="bs-head"><div><h2 id="bsT"></h2><div class="bs-tog" role="group" aria-label="Verse text translation"><button type="button" data-tr="web" aria-pressed="false">WEB</button><button type="button" data-tr="kjv" aria-pressed="false">KJV</button></div></div><button type="button" class="bs-x" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div><div class="bs-body" tabindex="0"></div><div class="bs-foot"><p class="bs-src"></p><a class="btn p bs-gw" target="_blank" rel="noopener"></a></div></div>`;
  document.body.appendChild(d);bs.el=d;
  d.addEventListener("click",e=>{
    if(e.target===d||e.target.closest(".bs-x"))return bsClose();
    const t=e.target.closest("[data-tr]");if(t){lsSet("bg.textVersion",t.dataset.tr);bs.tr=t.dataset.tr;bsSync();bsLoad();return}
    if(e.target.closest("[data-retry]"))bsLoad();
  });
}
const bsQ=s=>bs.el.querySelector(s);
function bsSync(){
  bs.el.querySelectorAll("[data-tr]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tr==bs.tr));
  const code=gwCode(),href=`https://www.biblegateway.com/passage/?search=${encodeURIComponent(bs.plan.gw)}&version=${code}`;
  bs.el.querySelectorAll(".bs-gw").forEach(a=>{a.href=href;a.textContent=`Read in ${code} on Bible Gateway`});
}
function bsKey(e){
  if(e.key=="Escape"){e.preventDefault();return bsClose()}
  if(e.key!="Tab")return;
  const dlg=bsQ(".bs"),f=[...dlg.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')].filter(x=>x.getClientRects().length);
  if(!f.length){e.preventDefault();return}
  const a=document.activeElement,i=f.indexOf(a);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}
  else if(!e.shiftKey&&(i<0||i==f.length-1)){e.preventDefault();f[0].focus()}
}
const bsInert=on=>document.querySelectorAll("header.site,main,footer,#toTop").forEach(el=>{if(on)el.setAttribute("inert","");else el.removeAttribute("inert")});
function bsOpen(ref,opener){
  const plan=refPlan(ref);if(!plan)return;
  if(!bs.el)bsBuild();
  clearTimeout(bs.timer);
  bs.plan=plan;bs.tr=getTr();bs.opener=opener||null;
  bsQ("#bsT").textContent=ref;bsSync();
  if(!bs.open){
    const de=document.documentElement,b=document.body,sw=innerWidth-de.clientWidth;
    bs.lock={o:de.style.overflow,p:b.style.paddingRight};
    de.style.overflow="hidden";if(sw>0)b.style.paddingRight=(parseFloat(getComputedStyle(b).paddingRight)||0)+sw+"px";
    bsInert(true);document.addEventListener("keydown",bsKey);
  }
  bs.open=true;bs.el.hidden=false;bs.el.offsetWidth;bs.el.classList.add("open");
  bsQ(".bs-body").scrollTop=0;bsQ(".bs-x").focus();
  bsLoad();
}
function bsClose(){
  if(!bs.open)return;
  bs.open=false;bs.tok++;if(bs.ctl)bs.ctl.abort();
  document.removeEventListener("keydown",bsKey);
  bs.el.classList.remove("open");
  bs.timer=setTimeout(()=>{bs.el.hidden=true},reduce()?0:260);
  if(reduce())bs.el.hidden=true;
  document.documentElement.style.overflow=bs.lock.o;document.body.style.paddingRight=bs.lock.p;
  bsInert(false);
  const o=bs.opener;bs.opener=null;
  if(o&&document.contains(o))o.focus({preventScroll:true});
}
function bsPaint(data,loading){
  const plan=bs.plan,heads=plan.nb>1;let h="";
  for(const r of plan.rs)for(let c=r.c1;c<=r.c2;c++){
    const d=data.get(r.b.slug+"."+c);if(!d)continue;
    const vs=d.filter(([v])=>inRange(r,c,v));if(!vs.length)continue;
    h+=`<div class="bs-ch">${heads?`<h3>${esc(r.b.name)} ${c}</h3>`:""}<p>${vs.map(([v,t])=>`<sup>${v}</sup>${esc(t)} `).join("")}</p></div>`;
  }
  if(!h&&!loading)throw new Error("empty");
  if(loading)h+=`<p class="bs-load" role="status">Loading passage…</p>`;
  else if(plan.more)h+=`<p class="bs-more">Showing the first 6 chapters. Use the Bible Gateway link for the rest.</p>`;
  bsQ(".bs-body").innerHTML=h;
  bsQ(".bs-src").textContent=loading?"":`Text: ${TRS[bs.tr]} (public domain).`;
}
function bsErr(e){
  const dlg=bsQ(".bs");dlg.classList.add("err");
  bsQ(".bs-body").innerHTML=`<div class="bs-err"><p role="alert">${e&&e.busy?"The verse service is busy. Please try again in a few seconds.":"Couldn't load this passage right now."}</p><button type="button" class="btn p" data-retry>Try again</button><a class="btn bs-gw" target="_blank" rel="noopener"></a></div>`;
  bsSync();
}
async function bsLoad(){
  if(bs.ctl)bs.ctl.abort();
  const ctl=bs.ctl=new AbortController(),my=++bs.tok,tr=bs.tr,data=new Map();
  bsQ(".bs").classList.remove("err");
  bsQ(".bs-body").innerHTML=`<p class="bs-load" role="status">Loading passage…</p>`;bsQ(".bs-src").textContent="";
  try{
    for(const ch of bs.plan.chs){data.set(ch.k,await getCh(tr,ch,ctl.signal));if(my!==bs.tok)return;if(data.size<bs.plan.chs.length)bsPaint(data,true)}
    if(my===bs.tok)bsPaint(data,false);
  }catch(e){if(ctl.signal.aborted||my!==bs.tok)return;bsErr(e)}
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ref]");if(b){e.preventDefault();bsOpen(b.dataset.ref,b)}});

// ----- page chrome: menu shadow once scrolled, back-to-top (same as the rest of the site)
{
  const top=$("#toTop"),root=document.documentElement;let fr=0;
  const upd=()=>{fr=0;const y=scrollY,wide=matchMedia("(min-width:640px)").matches,brand=document.querySelector(".brand");
    root.classList.toggle("scrolled",y>(wide?10:Math.max(10,brand.offsetHeight-1)));
    const show=y>600;top.classList.toggle("show",show);top.setAttribute("aria-hidden",!show);top.tabIndex=show?0:-1};
  addEventListener("scroll",()=>{if(!fr)fr=requestAnimationFrame(upd)},{passive:true});upd();
  top.addEventListener("click",()=>scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"}));
}

// ----- init
renderS();showJ("all",true);

// ----- links from the rest of the site: /paul#city-cor shows that city on the map, /paul#letter-romans opens that letter
{
  let tgt=null;const jump=()=>{if(tgt)tgt.scrollIntoView({behavior:"instant",block:"start"})};
  const go=()=>{
    const h=location.hash.slice(1);let m;tgt=null;
    if((m=/^city-([a-z]+)$/.exec(h))&&CM[m[1]]){showJ("all",true);city(m[1],true);tgt=svg.parentNode}
    else if(m=/^letter-([a-z0-9-]+)$/.exec(h)){const i=LT.findIndex(l=>l[0].toLowerCase().replace(/ /g,"-")==m[1]);if(i>=0){tgt=$("#lg").children[i];tgt.open=true}}
    jump();
  };
  go();addEventListener("hashchange",go);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(jump);
}

// ----- keep the timeline hint, the map and the cards right when the screen changes
{
  const sc=$("#tlScroll"),box=sc.parentNode,hint=$("#tlHint");
  const tlState=()=>{const over=sc.scrollWidth>sc.clientWidth+1;hint.hidden=!over;box.classList.toggle("more",over&&sc.scrollLeft+sc.clientWidth<sc.scrollWidth-4)};
  sc.addEventListener("scroll",tlState,{passive:true});
  if(compact())sc.scrollLeft=P(45.4)/100*$("#tl .track").offsetWidth; // phones: start just before the first letter
  tlState();
  let lastW=svg.getBoundingClientRect().width,lastC=compact(),rz=0;
  addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{
    const w=svg.getBoundingClientRect().width,c=compact();tlState();
    if(w===lastW&&c===lastC)return;
    if(c!==lastC)syncCards();
    lastW=w;lastC=c;tok++;zoomed=zoomed&&c;vb=zoomed&&sel?cityBox(sel):fit(cur);apply();declutter();syncZ();
  },150)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>declutter());
}
}
