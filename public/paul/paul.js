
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
["jer","Jerusalem",31.778,35.235,"Jerusalem","Jerusalem","The heart of Judaism and of the first church. The temple, rebuilt by Herod the Great, was one of the largest religious complexes in the Roman world. The apostles and James, the brother of Jesus, led the believers here.",[["e","Saul studies under Gamaliel and approves of Stephen's death","Acts 22:3; 8:1"],["e","First visit as a believer: 15 days with Peter","Acts 9:26–28; Gal 1:18"],["e","Brings famine relief with Barnabas","Acts 11:30"],["j2","The Jerusalem Council decides Gentiles need not be circumcised (just before this journey)","Acts 15"],["j3","Arrested in the temple after a riot","Acts 21:27–36"]]],
["dam","Damascus",33.513,36.292,"Damascus, Syria","Damascus","An ancient oasis city with a large Jewish community and several synagogues. It sat on trade routes to Arabia and Mesopotamia.",[["e","The risen Jesus appears to Saul on the road; Ananias prays for him","Acts 9:1–19"],["e","Escapes in a basket through the city wall","Acts 9:25; 2 Cor 11:33"]]],
["pet","Arabia (Nabataea)",30.33,35.44,"Petra, Jordan","Petra","The Nabataean kingdom, ruled from Petra by King Aretas IV. Paul says only that he 'went away into Arabia' after his conversion. We do not know whether he preached or spent the time in prayer.",[["e","Paul spends time in Arabia before returning to Damascus","Gal 1:17"]]],
["cae","Caesarea",32.50,34.89,"Caesarea, Israel","Caesarea_Maritima","Herod the Great built this port city with a huge artificial harbor and named it after Caesar Augustus. It was the Roman capital of Judea and home of the governor.",[["e","Believers send Paul home to Tarsus from here","Acts 9:30"],["j2","Lands here at the end of the journey","Acts 18:22"],["j3","Stays with Philip; Agabus warns him","Acts 21:8–14"],["r","Held two years under Felix and Festus; speaks before Agrippa","Acts 23–26"],["r","Sets sail for Rome","Acts 27:1"]]],
["tar","Tarsus",36.918,34.893,"Tarsus, Turkey","Tarsus,_Mersin","Paul's hometown, capital of Cilicia, and 'no ordinary city' (Acts 21:39). It was famous for its schools of philosophy and for tent-cloth made from goat hair, which may be how Paul learned his trade.",[["e","Born here; spends about ten quiet years here after his conversion","Acts 22:3; 9:30"],["j2","Passes through Cilicia","Acts 15:41"],["j3","Likely passes through again","Acts 18:23"]]],
["ant","Antioch (Syria)",36.202,36.160,"Antakya, Turkey","Antioch","The third-largest city of the empire, after Rome and Alexandria. Here Jews and Gentiles first worshiped together in large numbers, and believers were first called 'Christians'. It was Paul's home church and sending base.",[["e","Barnabas brings Paul to teach here for a year","Acts 11:25–26"],["j1","The church sends Paul and Barnabas out","Acts 13:1–3"],["j1","They return and report","Acts 14:26–28"],["j2","Starts from here with Silas","Acts 15:40"],["j3","Starts again from here","Acts 18:22–23"]]],
["sel","Seleucia",36.12,35.93,"Near Samandağ, Turkey","Seleucia_Pieria","The seaport of Antioch, about 25 km away.",[["j1","Sails from here to Cyprus","Acts 13:4"]]],
["sal","Salamis",35.18,33.90,"Near Famagusta, Cyprus","Salamis,_Cyprus","The main port of eastern Cyprus. Barnabas was a native of Cyprus (Acts 4:36).",[["j1","Preaches in the synagogues","Acts 13:5"]]],
["pap","Paphos",34.76,32.41,"Paphos, Cyprus","Paphos","The Roman capital of Cyprus and seat of the proconsul. From here on, Luke calls Saul by his Roman name, Paul.",[["j1","The proconsul Sergius Paulus believes; the sorcerer Elymas is struck blind","Acts 13:6–12"]]],
["per","Perga",36.96,30.85,"Near Antalya, Turkey","Perga","A city in Pamphylia on the south coast of Asia Minor, a little inland.",[["j1","John Mark leaves and returns to Jerusalem","Acts 13:13"],["j1","Preaches here on the way back","Acts 14:25"]]],
["att","Attalia",36.89,30.70,"Antalya, Turkey","Antalya","The harbor of Pamphylia.",[["j1","Sails home to Antioch from here","Acts 14:25–26"]]],
["pis","Antioch (Pisidia)",38.31,31.19,"Near Yalvaç, Turkey","Antioch_of_Pisidia","A Roman colony high on the plateau, reached by a hard climb over the Taurus mountains. Many veterans of the Roman army lived here.",[["j1","Paul's first recorded sermon, in the synagogue; he turns to the Gentiles","Acts 13:14–52"],["j2","Visits the churches again","Acts 16:6"],["j3","Strengthens the disciples","Acts 18:23"]]],
["ico","Iconium",37.87,32.49,"Konya, Turkey","Konya","A busy city on the main road across Asia Minor.",[["j1","Many believe; the city divides; a plot to stone them","Acts 14:1–6"],["j2","Timothy is well spoken of here","Acts 16:2"]]],
["lys","Lystra",37.60,32.33,"Near Hatunsaray, Turkey","Lystra","A small Roman colony where the local Lycaonian language was spoken. A local legend told of Zeus and Hermes visiting the region in human form, which helps explain the crowd's reaction.",[["j1","A lame man is healed; the crowd calls them Zeus and Hermes; Paul is stoned and left for dead","Acts 14:8–20"],["j2","Timothy joins Paul","Acts 16:1–3"]]],
["der","Derbe",37.35,33.36,"Near Karaman, Turkey","Derbe","The eastern edge of the region. Gaius of Derbe later traveled with Paul (Acts 20:4).",[["j1","Many disciples; the turning point of the journey","Acts 14:20–21"],["j2","Visits again","Acts 16:1"]]],
["tro","Troas",39.75,26.16,"Near Dalyan, Turkey","Alexandria_Troas","A Roman colony and port near ancient Troy, the main crossing point from Asia to Europe.",[["j2","The vision of the man from Macedonia; 'we' begins in Acts, so Luke joins","Acts 16:8–11"],["j3","A door opens for the gospel","2 Cor 2:12"],["j3","Eutychus falls from a window and is raised","Acts 20:6–12"],["l","Paul leaves his cloak and books here","2 Tim 4:13"]]],
["nea","Neapolis",40.94,24.41,"Kavala, Greece","Kavala","The port of Philippi, Paul's first step onto European soil.",[["j2","Lands here from Troas","Acts 16:11"]]],
["phi","Philippi",41.01,24.29,"Near Krinides, Greece","Philippi","A proud Roman colony, settled by army veterans after famous battles in 42 and 31 BC. Its people were Roman citizens. There seem to have been too few Jewish men for a synagogue, so women met by the river to pray.",[["j2","Lydia believes; a slave girl is freed; Paul and Silas are beaten, jailed and sing at midnight","Acts 16:12–40"],["j3","Passes through twice","Acts 20:1–6"]]],
["amp","Amphipolis",40.82,23.84,"Amfipoli, Greece","Amphipolis","A city on the Via Egnatia, the great Roman road across Macedonia.",[["j2","Passes through","Acts 17:1"]]],
["apo","Apollonia",40.63,23.49,"Apollonia, Greece","Apollonia_(Mygdonia)","A stopping place on the Via Egnatia.",[["j2","Passes through","Acts 17:1"]]],
["the","Thessalonica",40.64,22.94,"Thessaloniki, Greece","Thessaloniki","Capital of Macedonia and a free city with its own city officials, whom Luke correctly calls 'politarchs'. A major port on the Via Egnatia.",[["j2","Three Sabbaths in the synagogue; a riot at Jason's house","Acts 17:1–9"],["j3","Likely visits again","Acts 20:2"]]],
["ber","Berea",40.52,22.20,"Veria, Greece","Veria","A quieter town off the main road.",[["j2","The Bereans examine the Scriptures daily","Acts 17:10–14"]]],
["ath","Athens",37.98,23.73,"Athens, Greece","Areopagus_sermon","No longer politically powerful, but still the cultural and philosophical center of the Greek world, full of temples and statues. Epicurean and Stoic philosophers debated in the marketplace.",[["j2","Paul is troubled by the idols and speaks at the Areopagus about the 'unknown god'","Acts 17:16–34"],["j2","Sends Timothy back to Thessalonica","1 Thess 3:1–2"]]],
["cor","Corinth",37.91,22.88,"Ancient Corinth, Greece","Ancient_Corinth","Capital of the province of Achaia, rebuilt as a Roman colony in 44 BC. A wealthy, mixed trading city between two harbors, known for its temples and the Isthmian Games. Paul stayed longer here than almost anywhere.",[["j2","18 months with Priscilla and Aquila; stands before Gallio","Acts 18:1–18"],["j2","Writes 1 and 2 Thessalonians","1 Thess 3:6"],["j3","Spends three winter months; writes Romans","Acts 20:2–3"]]],
["cen","Cenchreae",37.88,22.99,"Kechries, Greece","Cenchreae","The eastern port of Corinth. Phoebe, who probably carried the letter to the Romans, served the church here (Rom 16:1).",[["j2","Paul cuts his hair because of a vow","Acts 18:18"]]],
["eph","Ephesus",37.94,27.34,"Near Selçuk, Turkey","Ephesus","Capital of the province of Asia and one of the largest cities in the empire. The temple of Artemis here was one of the Seven Wonders of the ancient world, and making silver shrines for her was big business. The great theater held about 25,000 people.",[["j2","Brief visit; leaves Priscilla and Aquila","Acts 18:19–21"],["j3","Nearly three years; daily teaching in the hall of Tyrannus","Acts 19:1–10; 20:31"],["j3","Writes 1 Corinthians","1 Cor 16:8"],["j3","The silversmiths' riot in the theater","Acts 19:23–41"],["l","Leaves Timothy here to lead","1 Tim 1:3"]]],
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
["cre","Crete",35.24,25.10,"Crete, Greece","Crete","A large island. Paul left Titus here to organize the churches.",[["l","Titus left to appoint elders","Titus 1:5"]]],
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
let vb=[0,0,1200,800],aim=vb,cur="all",sel=null,zoomed=false,moving=false,tok=0,lastH=null;
const compactMQ=matchMedia("(max-width:759px)"),compact=()=>compactMQ.matches,reduce=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
$("#defs").innerHTML=J.slice(1).map(j=>`<marker id="m${j.k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:${JC(j.k)}"/></marker>`).join("");
$("#labels").innerHTML=REG.map(r=>`<text class="rg" x="${X(r[2])}" y="${Y(r[1])}" text-anchor="middle">${r[0]}</text>`).join("")+SEAS.map(s=>`<text class="sea" x="${X(s[2])}" y="${Y(s[1])}" text-anchor="middle">${s[0]}</text>`).join("");
const routeD=k=>RT[k].map((id,i)=>(i?"L":"M")+X(CM[id][3]).toFixed(1)+","+Y(CM[id][2]).toFixed(1)).join("");
$("#routes").innerHTML=J.slice(1).map(j=>`<path class="rt" id="r${j.k}" d="${routeD(j.k)}" style="stroke:${JC(j.k)}" marker-mid="url(#m${j.k})" marker-end="url(#m${j.k})" ${j.k=="l"?'stroke-dasharray="8 7"':""}/>`).join("");
// ----- distances: straight-line miles on the longer legs of the chosen journey.
// None for Arabia (we do not know where Paul went) or for the later years (the route itself is a guess).
const MI=(a,b)=>{const r=Math.PI/180,p1=a[2]*r,p2=b[2]*r,h=Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin((b[3]-a[3])*r/2)**2,m=7917.5*Math.asin(Math.sqrt(h));return m>=300?Math.round(m/10)*10:Math.round(m/5)*5};
const DL=[],LG={};
for(const j of J.slice(1)){
  if(j.k=="l")continue;
  const ids=RT[j.k],P=ids.map(id=>[X(CM[id][3]),Y(CM[id][2])]),seen=new Set();let run=0;const at=[0];
  for(let i=1;i<ids.length;i++){run+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);at.push(run)}
  LG[j.k]=P.slice(1).map((q,i)=>[P[i],q]);
  for(let i=1;i<ids.length;i++){
    const key=[ids[i-1],ids[i]].sort().join("-");
    if(seen.has(key)||ids[i-1]=="pet"||ids[i]=="pet")continue;seen.add(key);
    DL.push({k:j.k,p:P[i-1],q:P[i],len:at[i]-at[i-1],f:(at[i-1]+at[i])/2/run,mi:MI(CM[ids[i-1]],CM[ids[i]])});
  }
}
$("#dist").innerHTML=DL.map(d=>`<text class="ds hn" text-anchor="middle" style="fill:${JC(d.k)}">${d.mi} mi</text>`).join("");
const dsT=[...$("#dist").children];let drawT=0;
$("#cities").innerHTML=CT.map(c=>`<g class="ct" data-id="${c[0]}" tabindex="0" role="button" aria-label="${c[1]}"><title>${c[1]}</title><circle cx="${X(c[3])}" cy="${Y(c[2])}" r="5" stroke-width="1.5"/></g>`).join("");
const cg=[...svg.querySelectorAll(".ct")],cdot=cg.map(g=>g.querySelector("circle")),rgs=[...svg.querySelectorAll(".rg")],seas=[...svg.querySelectorAll(".sea")],rts=[...svg.querySelectorAll(".rt")];
// the city names have their own layer on top of every dot
const nmG=document.createElementNS(NS,"g");nmG.id="names";nmG.setAttribute("aria-hidden","true");nmG.innerHTML=CT.map(c=>`<text class="nm" data-id="${c[0]}">${c[1]}</text>`).join("");$("#cities").after(nmG);
const nm=[...nmG.children],spot={};
// the chosen city is drawn once more above its neighbours: Corinth and Cenchreae are only a few pixels apart
const pick=document.createElementNS(NS,"circle");pick.id="pick";nmG.before(pick);
// the whole map has its own arrowheads, one on every leg just before the dot it arrives at, so the dots never cover them
const arG=document.createElementNS(NS,"g");arG.id="arrows";$("#cities").before(arG);
const AR=J.slice(1).flatMap(j=>RT[j.k].slice(1).map((id,i)=>{const a=CM[RT[j.k][i]],b=CM[id],x=X(b[3]),y=Y(b[2]),dx=x-X(a[3]),dy=y-Y(a[2]);return {x,y,k:j.k,len:Math.hypot(dx,dy),deg:Math.atan2(dy,dx)*180/Math.PI}}));
arG.innerHTML=AR.map(a=>`<path d="M-6,0L-15,-4.5L-15,4.5z" style="fill:${JC(a.k)}"/>`).join("");
// where a name may sit around its dot, best first: [anchor, across, down] (1 = clear of the dot)
const SPOTS=[["start",1,0],["end",-1,0],["start",1,.35],["end",-1,.35],["start",.7,-1],["end",-.7,-1],["start",.7,1],["end",-.7,1],["middle",0,-1.3],["middle",0,1.3]];

// names, dots and lines keep a fixed size ON SCREEN at every width, names that would collide are hidden (declutter)
const aspect=()=>{const r=svg.getBoundingClientRect();return r.width&&r.height?r.width/r.height:1.5};
const place=(i,px)=>{
  const c=CT[i],t=nm[i],d=((cg[i].classList.contains("on")?6.5:4.5)+3)/px,[an,sx,sy]=SPOTS[spot[c[0]]||0];
  t.setAttribute("text-anchor",an);t.setAttribute("x",X(c[3])+sx*d);t.setAttribute("y",Y(c[2])+(4+sy*13)/px);
};
function setVB(t,instant){
  aim=t;moving=true;const my=++tok,from=vb.slice(),start=performance.now(),dur=instant||reduce()?0:550;
  dsT.forEach(t=>t.classList.add("hn"));
  const step=n=>{if(my!==tok)return;const p=dur?Math.min(1,(n-start)/dur):1,e=p<.5?2*p*p:1-((-2*p+2)**2)/2;vb=p<1?from.map((v,i)=>v+(t[i]-v)*e):t.slice();apply();if(p<1)requestAnimationFrame(step);else declutter()};
  if(dur)requestAnimationFrame(step);else step(start);
}
function apply(){
  svg.setAttribute("viewBox",vb.join(" "));
  const w=svg.getBoundingClientRect().width,px=w/vb[2]||1,big=w>=700;
  rgs.concat(seas).forEach(t=>t.setAttribute("font-size",((big?12:11)/px).toFixed(2)));
  cg.forEach((g,i)=>{const t=nm[i];cdot[i].setAttribute("r",((g.classList.contains("on")?6.5:4.5)/px).toFixed(2));cdot[i].setAttribute("stroke-width",(1.5/px).toFixed(2));
    t.setAttribute("font-size",((big?13:12)/px).toFixed(2));t.setAttribute("stroke-width",(3/px).toFixed(2));place(i,px)});
  if(sel){pick.setAttribute("cx",X(CM[sel][3]));pick.setAttribute("cy",Y(CM[sel][2]))}
  pick.setAttribute("r",sel?(6.5/px).toFixed(2):0);pick.setAttribute("stroke-width",(1.5/px).toFixed(2));
  if(cur=="all")AR.forEach((a,i)=>{const p=arG.children[i];p.style.display=a.len*px<22?"none":"";p.setAttribute("transform",`translate(${a.x} ${a.y}) rotate(${a.deg.toFixed(1)}) scale(${(1/px).toFixed(3)})`)});
  rts.forEach(r=>r.setAttribute("stroke-width",((cur=="all"?2.5:r.id=="r"+cur?3:1.5)/px).toFixed(2)));
}
function fit(k){
  const A=aspect();let ids,m=[60,90,50,50];
  if(k=="all"){if(!compact())return [55,0,1200,800];ids=CT.map(c=>c[0]);m=[45,45,45,45]}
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
const ANC=["jer","ant","eph","cor","rom","the","phi","ath","dam","tar","tro","mil","ico","pis","cae","mal"],ALLA=["rom","cor","ath","phi","eph","ant","jer","dam","tar","mal","cre"];
function nameOrder(roomy){
  const o=[],add=i=>{if(CM[i]&&!o.includes(i))o.push(i)};
  if(sel)add(sel);
  if(cur=="all"){if(roomy)(vb[2]/svg.getBoundingClientRect().width<1.5?["the","ico"]:["the"]).forEach(add);ALLA.forEach(add);if(zoomed&&sel){const c=CM[sel],d=x=>(X(x[3])-X(c[3]))**2+(Y(x[2])-Y(c[2]))**2;CT.slice().sort((a,b)=>d(a)-d(b)).forEach(x=>add(x[0]))}else if(roomy){ANC.forEach(add);CT.forEach(x=>add(x[0]))}}
  else{const stops=[...new Set(RT[cur])];ANC.forEach(i=>{if(stops.includes(i))add(i)});stops.forEach(add)}
  return o;
}
// show a name only if it does not overlap one already placed (runs when a view change ends, not per frame)
function declutter(){
  moving=false;
  const hn=(el,v)=>el.classList.toggle("hn",v);
  const sr=svg.getBoundingClientRect(),px=sr.width/vb[2]||1,P=2,placed=[],keep=new Set(),roomy=sr.width>=600,zb=$("#zoomAll");
  if(!zb.hidden)placed.push(zb.getBoundingClientRect());
  const hit=(r,q)=>r.left<q.right+P&&r.right>q.left-P&&r.top<q.bottom+P&&r.bottom>q.top-P;
  const dots=cg.map((g,i)=>g.classList.contains("dim")&&!g.classList.contains("on")?null:cdot[i].getBoundingClientRect());
  const inside=r=>r.left>=sr.left+1&&r.right<=sr.right-1&&r.top>=sr.top+1&&r.bottom<=sr.bottom-1;
  // a name set away from its own dot must not end level with another city's dot, or it reads as that city's name
  const beside=(r,q)=>{const y=q.top+q.height/2;return y>r.top&&y<r.bottom&&q.left<r.right+14&&q.right>r.left-14};
  const name=(id,must)=>{
    const i=CT.findIndex(c=>c[0]==id),t=nm[i];
    hn(t,false);
    for(const care of must?[2,1,0]:[2])for(let n=0;n<(care?SPOTS.length:2);n++){spot[id]=n;place(i,px);const r=t.getBoundingClientRect();
      if(inside(r)&&!placed.some(q=>hit(r,q))&&!(care&&dots.some((q,j)=>q&&j!=i&&(hit(r,q)||care>1&&n>1&&beside(r,q))))){placed.push(r);keep.add(id);return}}
    spot[id]=0;place(i,px);
  };
  const main=nameOrder(roomy);
  main.forEach(id=>{name(id,id==sel||cur!="all"||!roomy||ALLA.includes(id));if(id==sel)placed.push(pick.getBoundingClientRect())});
  // a region or sea name steps a little aside when a city name needs its place, but never far enough to leave its region
  // (Macedonia reaches well inland behind its row of cities, so its name may go further)
  const area=t=>{hn(t,false);const far=t.textContent=="MACEDONIA"?65:45;
    for(const [dx,dy] of [[0,0],[0,-14],[0,14],[-28,0],[28,0],[0,-26],[0,26],[0,-32],[0,-38]]){if((Math.abs(dx)+Math.abs(dy))/px>far)continue;t.setAttribute("dx",dx/px);t.setAttribute("dy",dy/px);const r=t.getBoundingClientRect();
      if(inside(r)&&!placed.some(q=>hit(r,q))&&!dots.some(q=>q&&hit(r,q))){placed.push(r);return}}
    hn(t,true)};
  rgs.concat(seas).forEach(area);
  if(roomy&&cur!="all")CT.forEach(c=>{if(!main.includes(c[0]))name(c[0],false)});
  nm.forEach((t,i)=>{const id=CT[i][0];hn(t,!keep.has(id));t.classList.toggle("dim",cg[i].classList.contains("dim")&&id!=sel)});
  distShow();
}
// the mile numbers: only for the chosen journey, only on legs long enough on screen to carry one,
// never on top of a city name, a dot or another number (longest legs get first pick)
function distShow(){
  dsT.forEach(t=>{t.classList.add("hn");t.style.transitionDelay=""});
  if(cur=="all"||!LG[cur])return;
  const sr=svg.getBoundingClientRect(),m=svg.getScreenCTM(),px=m?m.a:0;if(!px)return;
  const G=3,fs=compact()?10.5:11.5,legs=LG[cur];
  const hit=(r,q)=>r.left<q.right+G&&r.right>q.left-G&&r.top<q.bottom+G&&r.bottom>q.top-G;
  const inside=r=>r.left>=sr.left+2&&r.right<=sr.right-2&&r.top>=sr.top+2&&r.bottom<=sr.bottom-2;
  // what is already on the map: dots and names of this journey's cities, and the "Whole map" button
  const fixed=[];
  cg.forEach((g,i)=>{if(g.classList.contains("dim"))return;fixed.push(cdot[i].getBoundingClientRect());
    if(!nm[i].classList.contains("hn"))fixed.push(nm[i].getBoundingClientRect())});
  const zb=$("#zoomAll");if(!zb.hidden)fixed.push(zb.getBoundingClientRect());
  // does the segment p-q pass through the box (cx,cy,hw,hh)? (map units)
  const cross=(p,q,cx,cy,hw,hh)=>{let t0=0,t1=1;
    for(const [d,lo,hi] of [[q[0]-p[0],cx-hw-p[0],cx+hw-p[0]],[q[1]-p[1],cy-hh-p[1],cy+hh-p[1]]]){
      if(Math.abs(d)<1e-9){if(lo>0||hi<0)return false}else{const u=lo/d,v=hi/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));if(t0>t1)return false}}
    return true};
  // every free spot for every number: beside its own line (middle first, then towards the ends), clear of the other lines
  const todo=[];
  DL.forEach((d,i)=>{
    if(d.k!=cur||d.len*px<46)return;
    const t=dsT[i],w=t.textContent.length*fs*.56,dx=d.q[0]-d.p[0],dy=d.q[1]-d.p[1];
    let nx=-dy/d.len,ny=dx/d.len;if(ny>0||(Math.abs(ny)<.05&&nx<0)){nx=-nx;ny=-ny}
    const off=(Math.abs(nx)*w/2+Math.abs(ny)*fs/2+4)/px,hw=(w/2+2)/px,hh=(fs/2+2)/px,spots=[];
    for(const at of [.5,.4,.6,.3,.7,.22,.78])for(const sgn of [1,-1]){
      const cx=d.p[0]+dx*at+nx*off*sgn,cy=d.p[1]+dy*at+ny*off*sgn,sx=m.a*cx+m.e,sy=m.d*cy+m.f;
      const r={left:sx-w/2,right:sx+w/2,top:sy-fs/2,bottom:sy+fs/2,cx,cy};
      if(!inside(r)||fixed.some(q=>hit(r,q)))continue;
      if(legs.some(([p,q])=>!(p==d.p&&q==d.q)&&cross(p,q,cx,cy,hw,hh)&&!(Math.abs((q[0]-p[0])*dy-(q[1]-p[1])*dx)<1e-6&&cross(p,q,d.p[0]+dx*at,d.p[1]+dy*at,hw,hh))))continue;
      spots.push(r);
    }
    if(spots.length)todo.push({d,t,spots});
  });
  // the number with the fewest free spots chooses first, so a crowded line is not left without one
  const placed=[],wait=drawT-performance.now();
  while(todo.length){
    todo.forEach(o=>o.spots=o.spots.filter(r=>!placed.some(q=>hit(r,q))));
    todo.sort((x,y)=>x.spots.length-y.spots.length||y.d.len-x.d.len);
    const o=todo.shift(),r=o.spots[0];if(!r)continue;
    placed.push(r);
    o.t.setAttribute("font-size",(fs/px).toFixed(2));o.t.setAttribute("stroke-width",(3/px).toFixed(2));
    o.t.setAttribute("x",r.cx.toFixed(1));o.t.setAttribute("y",(r.cy+fs*.36/px).toFixed(1));
    if(wait>0)o.t.style.transitionDelay=Math.max(0,Math.round(wait-1500+o.d.f*1500))+"ms";
    o.t.classList.remove("hn");
  }
  rgs.concat(seas,nm.filter(t=>t.classList.contains("dim"))).forEach(t=>{if(!t.classList.contains("hn")&&placed.some(q=>hit(t.getBoundingClientRect(),q)))t.classList.add("hn")});
}
function showJ(k,instant){
  cur=k;svg.classList.toggle("whole",k=="all");
  $("#chips").querySelectorAll(".chip").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k==k));
  const on=k=="all"?null:new Set(RT[k]);
  svg.querySelectorAll(".rt").forEach(r=>{const a=k=="all"||r.id=="r"+k;r.style.opacity=a?1:.12;
    if(a&&k!="all"&&r.id!="rl"&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const L=r.getTotalLength();r.style.transition="none";r.style.strokeDasharray=L;r.style.strokeDashoffset=L;r.getBoundingClientRect();r.style.transition="stroke-dashoffset 1.6s ease";r.style.strokeDashoffset=0;drawT=performance.now()+1500;setTimeout(()=>{r.style.strokeDasharray="";r.style.transition=""},1700)}});
  svg.querySelectorAll(".ct").forEach(g=>g.classList.toggle("dim",!!on&&!on.has(g.dataset.id)));
  zoomed=false;syncZ();setVB(fit(k),instant);
  if(!sel||(on&&!on.has(sel)))infoJ(k);
}
const syncZ=()=>{$("#zoomAll").hidden=cur=="all"&&!zoomed};
function back(){zoomed=false;infoJ(cur);syncZ();setVB(fit(cur))}
function infoJ(k){
  sel=null;svg.querySelectorAll(".ct").forEach(g=>g.classList.remove("on"));apply();
  if(k=="all"){$("#info").innerHTML=`<h3>Paul's world</h3><div class="sub">About AD 33–67 · Roman Empire under Tiberius, Caligula, Claudius and Nero</div><p>Paul traveled roughly 16,000 km (10,000 miles) on foot and by ship. He followed Roman roads like the Via Egnatia and the busy sea lanes of the Mediterranean, and he went mostly to large cities with synagogues, from which the gospel could spread to the surrounding regions.</p><p>Pick a journey above to trace it step by step, or tap a city.</p><ul>${J.slice(1).map(j=>`<li><span class="tag" style="background:${JC(j.k)}">${j.d}</span> <b>${j.n}</b> · ${refBtn(j.r,"ref")}</li>`).join("")}</ul>`;return}
  const j=J.find(x=>x.k==k),seen=new Set(),stops=RT[k].filter(i=>!seen.has(i)&&seen.add(i));
  $("#info").innerHTML=`<h3>${j.n}</h3><div class="sub">${j.d} · ${refBtn(j.r)}</div><p>${JN[k]}</p><b>Stops, in order</b>${LG[k]?` <span class="mi">· miles from the stop before, in a straight line</span>`:""}<ol style="padding-left:20px">${RT[k].map((id,i)=>{const p=RT[k][i-1];return `<li><a href="#map" data-city="${id}">${CM[id][1]}</a>${i&&LG[k]&&id!="pet"&&p!="pet"?` <span class="mi">· ${MI(CM[p],CM[id])} mi</span>`:""}</li>`}).join("")}</ol>`;
}
const JN={
 e:"After meeting the risen Jesus near Damascus, Saul spent about twelve years being prepared, mostly out of sight: in Arabia, in Damascus, briefly in Jerusalem, and then about ten years in Tarsus. Barnabas finally brought him to Antioch.",
 j1:"Paul and Barnabas, with John Mark at first, sailed to Cyprus and then climbed into the highlands of southern Galatia. Churches were planted in four cities, and Paul was stoned at Lystra. On the way home they appointed elders in each church.",
 j2:"Paul took Silas instead of Barnabas, revisited Galatia, and picked up Timothy. Blocked from Asia, he crossed into Europe after a vision. This is the longest journey, with churches in Philippi, Thessalonica, Berea and Corinth.",
 j3:"Paul centered this journey on Ephesus for almost three years, writing letters and sending co-workers to plant churches across Asia. Then he revisited Macedonia and Corinth, gathered a collection for the poor in Jerusalem, and sailed for Jerusalem knowing that arrest awaited him.",
 r:"As a prisoner who had appealed to Caesar, Paul sailed with Luke and Aristarchus under the centurion Julius. A late-season storm drove the ship for two weeks until it wrecked on Malta. In spring they reached Italy and walked the Appian Way to Rome.",
 l:"Acts ends in about AD 62. The pastoral letters suggest Paul was released and traveled again: Crete, Ephesus, Macedonia and Nicopolis. The order of these travels is uncertain, which is why this route is dashed. Church tradition says he was arrested again and executed in Rome under Nero."
};
function city(id,quiet){
  sel=id;const c=CM[id];
  svg.querySelectorAll(".ct").forEach(g=>g.classList.toggle("on",g.dataset.id==id));apply();
  const info=$("#info");info.scrollTop=0;info.innerHTML=`<h3>${c[1]}</h3><div class="sub">Today: ${c[4]}</div><ul>${c[7].map(e=>`<li><span class="tag" style="background:${JC(e[0])}">${J.find(j=>j.k==e[0]).n.replace(" (uncertain)","")}</span> ${e[1]} · ${refBtn(e[2],"ref")}</li>`).join("")}</ul><p><b>Background.</b> ${c[6]}</p><p><a href="https://en.wikipedia.org/wiki/${c[5]}" target="_blank" rel="noopener">Photos and history on Wikipedia</a></p>${cur!="all"?`<p><button class="btn" data-back="1">Back to the ${J.find(j=>j.k==cur).n.replace(" (uncertain)","").replace(/^./,x=>x.toLowerCase())}</button></p>`:""}`;
  if(compact()){zoomed=true;syncZ();setVB(cityBox(id))}else if(!moving)declutter();
  if(!quiet)reveal(id);
}
// on the whole map some dots are only a few pixels apart (Corinth and Cenchreae, Philippi and Neapolis): there a tap means the major city
function tapped(id){
  if(cur!="all"||zoomed||ALLA.includes(id))return id;
  const px=svg.getBoundingClientRect().width/vb[2],c=CM[id];
  return ALLA.find(a=>Math.hypot(X(CM[a][3])-X(c[3]),Y(CM[a][2])-Y(c[2]))*px<7)||id;
}
// where the card sits below the map (phones, upright tablets) a chosen city brings the top of its story onto the screen,
// moving the page no further than that and never pushing the city itself out of sight. "jump": arriving from elsewhere on the page
function reveal(id,jump){
  const m=svg.parentNode.getBoundingClientRect(),c=$("#info").getBoundingClientRect(),stacked=c.top>=m.bottom;let to=64;
  if(stacked&&id){
    const y=(Y(CM[id][2])-aim[1])/aim[3]*m.height,low=innerHeight-Math.min(c.height,jump?230:170),seen=m.top+y>=72;
    if(!jump&&seen&&c.top<=low)return;
    to=Math.max(low-(c.top-m.top),76-y);if(jump||!seen)to=Math.min(to,64);
  }else if(!jump)return;
  else if(stacked)to=Math.min(to,Math.max(innerHeight-180-(c.top-m.top),-m.height/2));
  const by=m.top-to;
  // a jump from far down the page is instant: a smooth scroll over that distance takes seconds
  scrollBy({top:by,behavior:reduce()||Math.abs(by)>innerHeight*1.5?"instant":"smooth"});
}
$("#chips").innerHTML=J.map(j=>`<button class="chip" data-k="${j.k}" aria-pressed="false">${j.c?`<i style="background:${JC(j.k)}"></i>`:""}${j.n}</button>`).join("");
$("#chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b){sel=null;showJ(b.dataset.k)}});
$("#cities").addEventListener("click",e=>{const g=e.target.closest(".ct");if(g&&!(compact()&&g.classList.contains("dim"))){lastH=e;city(tapped(g.dataset.id))}});
// phones: a tap anywhere on the map picks the nearest city (not dimmed) within 24 screen px
svg.addEventListener("click",e=>{
  if(!compact()){const t=e.target.closest(".nm");if(t)city(t.dataset.id);return}
  if(lastH===e)return;
  let best=null,bd=24;
  cg.forEach((g,i)=>{if(g.classList.contains("dim"))return;const r=cdot[i].getBoundingClientRect(),d=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2));if(d<bd){bd=d;best=g}});
  if(best)city(tapped(best.dataset.id));
});
$("#cities").addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){const g=e.target.closest(".ct");if(g){e.preventDefault();city(g.dataset.id)}}});
$("#info").addEventListener("click",e=>{const a=e.target.closest("[data-city]");if(a){e.preventDefault();city(a.dataset.city)}if(e.target.closest("[data-back]"))back()});
$("#zoomAll").addEventListener("click",()=>{sel=null;showJ("all")});
// the panel's heading takes the focus, so the keyboard and a screen reader arrive at the map too
function goMap(k,id){sel=null;showJ(k);if(id)city(id,true);const h=$("#info h3");h.tabIndex=-1;h.focus({preventScroll:true});reveal(id,true)}
// ----- a way back: after jumping to the map from the plan, the story or the timeline, one tap returns to the same spot.
// The spot is remembered as the thing that was tapped and where it sat on the screen, because choosing a city changes
// the height of the map's panel and with it the position of everything below.
let ret=null;const backB=$("#back");
function backHide(){ret=null;backB.classList.remove("show");backB.setAttribute("aria-hidden","true");backB.tabIndex=-1}
function backSet(label,src){ret={src,off:src.getBoundingClientRect().top,away:false};$("#backT").textContent=label;backB.classList.add("show");backB.setAttribute("aria-hidden","false");backB.tabIndex=0}
function backWatch(){if(!ret)return;if(!ret.src.isConnected||!ret.src.getClientRects().length){backHide();return}
  const r=ret.src.getBoundingClientRect(),seen=r.bottom>0&&r.top<innerHeight;if(!seen)ret.away=true;else if(ret.away)backHide()}
backB.addEventListener("click",()=>{if(!ret)return;const r=ret;backHide();if(!r.src.isConnected||!r.src.getClientRects().length)return;
  scrollTo({top:scrollY+r.src.getBoundingClientRect().top-r.off,behavior:"instant"});r.src.focus({preventScroll:true})});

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
const bar=(a,b,lbl,col,i)=>`<button class="it ln" data-t="${i}" data-a="${P(Math.max(a,T0))}" data-b="${P(b)}"><i style="background:${col}"></i><span>${lbl}</span></button>`;
const lab=(y,col,i,txt)=>`<button class="it" data-t="${i}" data-a="${P(y)}" style="background:${col}"><span>${txt}</span></button>`;
// the data holds part-years; a date line shows the year each end falls in
const span=(a,b)=>`AD ${Math.floor(a)}${Math.floor(b)>Math.floor(a)?"–"+Math.floor(b):""}`;
const TI=[];const add=(o)=>TI.push(o)-1;
let h=`<div class="yrs"><div class="ys">${ys}</div></div>`;
h+=`<div class="lane"><b>Paul</b><div class="track">${TL.paul.map(p=>bar(p[1],p[2],p[3],JC(p[0]=="x"?p[5]:p[0]),add({t:p[3],d:span(p[1],p[2]),x:p[4],j:p[5],c:p[6]}))).join("")}</div></div>`;
h+=`<div class="lane"><b>Letters</b><div class="track">${TL.letters.map(l=>lab(l[1],JC(l[0]),add({t:l[2],d:"about AD "+Math.floor(l[1]),x:l[3]}),l[2])).join("")}</div></div>`;
h+=`<div class="lane"><b>Emperor</b><div class="track">${TL.rome.map(r=>bar(Math.max(r[0],T0),r[1],r[2],"var(--c5)",add({t:r[2],d:`AD ${r[0]}–${r[1]}`,x:r[3]}))).join("")}</div></div>`;
h+=`<div class="lane"><b>Judea</b><div class="track">${TL.judea.map(r=>bar(r[0],r[1],r[2],"#826400",add({t:r[2],d:span(r[0],r[1]),x:r[3]}))).join("")}</div></div>`;
h+=`<div class="lane"><b>World events</b><div class="track">${TL.events.map(e=>lab(e[0],"var(--acc)",add({t:e[1],d:"AD "+e[0],x:e[2]}),e[1])).join("")}</div></div>`;
$("#tl").innerHTML=h;
// a bar keeps its true length; a name that does not fit inside stands beside it. Whatever would overlap goes one row down
function layTL(){
  $("#tl").querySelectorAll(".track").forEach(tr=>{
    const W=tr.clientWidth,end=parseFloat(getComputedStyle(tr).marginRight),ends=[],its=[...tr.children].map(b=>({b,a:b.dataset.a/100*W,len:b.dataset.b?(b.dataset.b-b.dataset.a)/100*W:0,tw:Math.ceil(b.lastChild.getBoundingClientRect().width)}));
    its.forEach(({b,a,len,tw})=>{
      const out=len&&tw+14>len,w=len?(out?len+10+tw:len):tw+14,left=out&&a+w>W+end;
      const x=len?(left?a+len-w:a):Math.min(Math.max(a-w/2,0),W-w);
      let r=ends.findIndex(e=>e<=x+.5);if(r<0)r=ends.length;ends[r]=x+w+(len?out?8:0:5);
      b.classList.toggle("out",!!out);b.classList.toggle("lf",!!left);
      if(len)b.firstChild.style.width=len+"px";
      b.style.left=x+"px";b.style.width=w+"px";b.style.top=`calc(8px + ${r} * var(--rp))`;
    });
    tr.style.height=`calc(${ends.length} * var(--rp) + 12px)`;
  });
}
layTL();
function tdet(i){
  const o=TI[i];$("#tl").querySelectorAll(".it").forEach(b=>b.classList.toggle("on",b.dataset.t==i));
  $("#tdet").innerHTML=`<h3>${o.t}</h3><div class="saved" style="margin-bottom:6px">${o.d}</div><p style="margin:0">${o.x}</p>${o.j?`<div class="row"><button class="btn" data-j="${o.j}" data-c="${o.c||""}">See it on the map</button></div>`:""}`;
}
$("#tl").addEventListener("click",e=>{const b=e.target.closest(".it");if(b)tdet(+b.dataset.t)});
$("#tdet").addEventListener("click",e=>{const b=e.target.closest("[data-j]");if(b){backSet("Back to the timeline",b);goMap(b.dataset.j,b.dataset.c||null)}});
tdet(0);

// ----- eras
const ERA=[
 {d:"c. AD 5–33",t:"Saul of Tarsus",j:"e",s:[1,1],c:"jer",p:["Saul was born in Tarsus in Cilicia to a Jewish family of the tribe of Benjamin, and he was a Roman citizen from birth (Acts 22:28; Phil 3:5). He learned the trade of tentmaking (Acts 18:3) and was sent to Jerusalem to study the Law under Gamaliel, the most respected rabbi of his day (Acts 22:3).","As a zealous Pharisee, he saw the followers of Jesus as a danger to Israel. He approved of the stoning of Stephen and led the arrests of believers (Acts 8:1–3)."],w:"Tiberius is emperor (AD 14–37). Pontius Pilate governs Judea (AD 26–36). Jesus is crucified about AD 30 or 33."},
 {d:"c. AD 33–45",t:"Conversion and hidden years",j:"e",s:[2,2],c:"dam",p:["On the road to Damascus, the risen Jesus stops Saul and calls him to take his name to the Gentiles (Acts 9). After time in Arabia and Damascus, he escapes the city in a basket, visits Peter in Jerusalem for 15 days, and is sent home to Tarsus (Gal 1:15–24).","For about ten years we hear almost nothing. Then Barnabas, who had trusted him early on, brings him to Antioch, where Jews and Gentiles worship together and believers are first called 'Christians' (Acts 11:25–26)."],w:"Caligula (37–41), then Claudius (41–54). Herod Agrippa I executes James and dies in 44 (Acts 12). A famine strikes Judea about 46."},
 {d:"c. AD 46–48",t:"First journey",j:"j1",s:[3,3],c:"pis",p:["The church at Antioch sends out Barnabas and Saul. On Cyprus the Roman proconsul believes. Climbing into the highlands of Galatia, Paul preaches in synagogues; some Jews believe, many Gentiles believe, and opposition follows them from town to town. At Lystra he is stoned and left for dead.","On the way back they strengthen the new believers and appoint elders, teaching that 'we must go through many hardships to enter the kingdom of God' (Acts 14:22)."],w:"The Roman province of Galatia was large. Paul's churches were in its southern part, in cities connected by the Via Sebaste."},
 {d:"c. AD 48–49",t:"Galatians and the Jerusalem Council",j:"j2",s:[4,5],c:"jer",p:["Teachers arrive in Antioch and then Galatia insisting that Gentile believers must be circumcised and keep the Law of Moses. Paul writes Galatians with deep emotion: we are made right with God through faith in Christ, not by works of the Law.","The question goes to the apostles in Jerusalem. Peter and James agree with Paul and Barnabas: Gentiles are saved by grace and should not be burdened (Acts 15)."],w:"Many scholars date Galatians here, making it Paul's earliest letter; others place it later, during the third journey. The order you read it in this plan follows the early date."},
 {d:"c. AD 49–52",t:"Second journey: into Europe",j:"j2",s:[6,8],c:"cor",p:["After a sharp disagreement over John Mark, Paul and Barnabas part ways. Paul takes Silas, adds Timothy at Lystra, and after a night vision crosses to Macedonia. Philippi, Thessalonica and Berea all receive the gospel and all bring persecution. In Athens Paul speaks to the philosophers at the Areopagus.","In Corinth he stays 18 months with Priscilla and Aquila, and the proconsul Gallio refuses to hear the case against him. From Corinth he writes 1 and 2 Thessalonians to a young church suffering for its faith."],w:"Claudius expels the Jews from Rome about 49. Gallio is proconsul of Achaia in 51–52, the anchor date for Paul's life."},
 {d:"c. AD 52–57",t:"Third journey: Ephesus and the letters",j:"j3",s:[9,21],c:"eph",p:["Paul spends nearly three years in Ephesus, teaching daily so that 'all who lived in Asia heard the word' (Acts 19:10). Churches like Colossae and Laodicea begin through his co-workers. The trade in Artemis shrines suffers, and a riot fills the theater.","These are Paul's busiest writing years: 1 Corinthians from Ephesus, 2 Corinthians from Macedonia, and Romans from Corinth. He gathers an offering from Gentile churches for the poor believers in Jerusalem and says goodbye to the Ephesian elders at Miletus."],w:"Nero becomes emperor in 54 at age 16. In the first years of his reign the empire is calm and well governed."},
 {d:"c. AD 57–59",t:"Arrest and trials",j:"r",s:[22,23],c:"cae",p:["In Jerusalem Paul is accused of bringing a Gentile into the temple. A Roman commander rescues him from the mob. After a plot against his life, he is sent to Caesarea, where Governor Felix keeps him in prison for two years.","When the new governor Festus suggests a trial in Jerusalem, Paul uses his right as a Roman citizen and appeals to Caesar. Before King Agrippa II he tells his story once more."],w:"Judea is tense, with growing conflict between Jews and Romans that will explode into war in 66."},
 {d:"c. AD 59–62",t:"Voyage and Rome",j:"r",s:[24,27],c:"rom",p:["Sailing late in the season, the ship is caught in a storm for fourteen days and wrecks on Malta; all 276 people survive. In spring Paul reaches Rome and is greeted by believers on the Appian Way.","For two years he lives under guard in a rented house, welcoming everyone and preaching 'with all boldness and without hindrance' (Acts 28:31). From here, according to the traditional view, he writes Ephesians, Colossians, Philemon and Philippians."],w:"A Roman citizen's appeal could take a long time. Acts ends without telling us the verdict."},
 {d:"c. AD 62–67",t:"Final years",j:"l",s:[28,30],c:"rom",p:["The letters to Timothy and Titus suggest that Paul was released and continued traveling: he left Titus in Crete and Timothy in Ephesus. Early Christian writers also say he reached the far west, which some take to mean Spain (Rom 15:24).","After the fire of Rome in 64, Nero turns on the Christians. Paul is imprisoned again, writes 2 Timothy, and according to church tradition is beheaded outside Rome. 'I have fought the good fight, I have finished the race, I have kept the faith' (2 Tim 4:7)."],w:"Peter is also martyred in Rome in this period, according to tradition. Nero dies in 68; Jerusalem falls in 70."}
];
$("#eras").innerHTML=ERA.map((e,i)=>`<details class="era"><summary><span class="en" style="background:${JC(e.j)}">${i+1}</span><span class="et"><h3>${e.t}</h3><span class="d">${e.d}</span></span><i class="chev" aria-hidden="true"></i></summary><div class="ec">${e.p.map(x=>`<p>${x}</p>`).join("")}<div class="world"><b>Meanwhile in the world:</b> ${e.w}</div><div class="eb"><button data-j="${e.j}" data-c="${e.c}">See on the map</button><button data-s="${e.s[0]}">Read: sessions ${e.s[0]}${e.s[1]>e.s[0]?"–"+e.s[1]:""}</button></div></div></details>`).join("");
{const all=$("#eraAll"),es=[...document.querySelectorAll("#eras>.era")],sync=()=>{const o=es.every(d=>d.open);all.textContent=o?"Close all":"Open all";all.setAttribute("aria-expanded",o)};all.addEventListener("click",()=>{const o=!es.every(d=>d.open);es.forEach(d=>d.open=o);sync()});es.forEach(d=>d.addEventListener("toggle",sync))}
$("#eras").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.j){backSet("Back to the story",b);goMap(b.dataset.j,b.dataset.c)}if(b.dataset.s)openS(+b.dataset.s)});

// ----- sessions: [title, passage, minutes, era-group index, background, look for, reflect, map journey, city, logos, journey the map opens on when it is another one]
const S=[
["Saul the persecutor","Acts 6:8–8:3; Phil 3:4–6",25,0,"Stephen was one of the seven chosen to serve the Greek-speaking widows. His speech retells Israel's history and ends with a vision of Jesus standing at God's right hand. The young man holding the coats is Saul, whom Luke introduces quietly here.","","Paul calls his old achievements 'loss' compared to knowing Christ. What do I tend to rely on to feel right before God?","e","jer","Factbook: look up 'Pharisees' and 'Gamaliel'."],
["From Damascus to Antioch","Acts 9:1–31; 11:19–30; Gal 1:11–24",20,1,"Damascus was about 220 km (135 miles) from Jerusalem, a journey of about a week. The high priest's letters gave Saul authority in the synagogues there. In Galatians Paul adds what Acts leaves out: the time in Arabia and the three years before he visited Jerusalem.</p><p>Years later, believers scattered by persecution start preaching to Greeks in Antioch, and Barnabas goes to get Paul from Tarsus.","","Who has been an Ananias or a Barnabas to me? Is there someone I could take a risk on?","e","dam","Atlas: find the map of Paul's conversion and early travels."],
["The first journey: Cyprus and Galatia","Acts 12:25–14:28",25,2,"In Acts 13, the Holy Spirit sets apart Barnabas and Saul. Paul's sermon in Pisidian Antioch is the model of how he preached in synagogues.</p><p>Lystra was a small town where people spoke Lycaonian, so Paul and Barnabas did not understand at first what the crowd was saying. A local legend said Zeus and Hermes once visited the region in disguise and were rejected, so the crowd did not want to make the same mistake.","","Paul got up and went back into the city. What would it mean for me to keep going after a painful setback?","j1",null,"Atlas: look at the mountains between Perga and Pisidian Antioch."],
["Galatians: no other gospel","Galatians 1–3",25,3,"Galatians is probably Paul's earliest letter, written to the churches you just read about in Acts 13–14. It is the only letter with no thanksgiving at the start, which shows how upset he was. Some teachers were telling Gentile believers they had to be circumcised to belong fully to God's people.","","Do I ever add extra conditions to the gospel, for myself or for others?","j1","ant","Passage Guide on Galatians 1: read one commentary introduction to see the date debate."],
["Galatians: free in Christ, and the Council","Galatians 4–6; Acts 15:1–35",25,3,"In the Roman world a son under a guardian was little different from a slave until he came of age. Paul uses that picture, and the story of Hagar and Sarah, to show that believers are now adult children and heirs, free to walk by the Spirit.</p><p>This meeting decided the most important question of the early church: must Gentiles become Jews to follow Jesus? James quotes the prophet Amos. The four requests in the letter helped Jews and Gentiles share meals together.","","How do I handle disagreements in the church? What can I learn from this meeting?","j2","jer","Factbook: 'Jerusalem Council'."],
["Into Europe: Philippi to Athens","Acts 15:36–17:34",25,4,"After separating from Barnabas, Paul takes Silas. Philippi was a Roman colony full of retired soldiers who were proud of being Roman, so the charge against Paul was that he was teaching un-Roman customs. Being beaten without trial was illegal for Roman citizens, which is why the officials panicked.</p><p>Thessalonica was the capital of Macedonia, run by officials Luke calls 'politarchs'; inscriptions with this title have been found there. In Athens, Epicureans believed the gods were far away, and Stoics believed God was in everything. Paul quotes Greek poets to them (17:28).","","Paul and Silas sang in prison at midnight. What is my 'midnight', and can I worship there?","j2","phi","Atlas: find the Via Egnatia, the road Paul follows next."],
["Corinth, and 1 Thessalonians","Acts 18:1–22; 1 Thessalonians 1–5",30,4,"Corinth was a wealthy Roman colony, a crossroads of trade and of every kind of religion. Priscilla and Aquila had just left Rome because of Claudius's expulsion of the Jews. The proconsul Gallio, brother of the philosopher Seneca, held office in AD 51–52, the key date for Paul's chronology.</p><p>Written from Corinth soon after Timothy returned with news (3:6). Paul had to leave Thessalonica suddenly after a few weeks, and the young church was suffering. Some were worried about believers who had died before Jesus returned.","","Paul seems to have arrived in Corinth discouraged (1 Cor 2:3). How does God meet me when I feel weak?","j2","cor","Factbook: 'Gallio'. Look for the Delphi inscription in the articles."],
["2 Thessalonians","2 Thessalonians 1–3",20,4,"A short follow-up. Some had heard (perhaps through a fake letter) that the day of the Lord had already come, and some had stopped working. Paul corrects both.","","Is there any area where I am waiting passively instead of being faithful in ordinary work?","j2","cor",""],
["Ephesus: three years","Acts 18:23–19:41",20,5,"Ephesus was the capital of Asia, home to the great temple of Artemis. Magic was so common there that 'Ephesian letters' meant magic spells, which helps explain the burning of scrolls worth 50,000 silver coins. The riot happened in a theater that still stands today.","","The new believers burned their expensive scrolls. Is there something I need to let go of, even if it costs me?","j3","eph","Factbook: 'Artemis' and 'Ephesus'. Look at the pictures of the theater."],
["1 Corinthians: a divided church","1 Corinthians 1–4",25,5,"Written from Ephesus about AD 54–55. News had reached Paul of factions in Corinth, each claiming a favorite leader. Corinthian culture admired eloquent speakers and social status; Paul answers with the 'foolishness' of the cross.","","Where do I value impressive people or style more than faithfulness?","j3","eph","Passage Guide on 1 Corinthians 1: read about the Corinthian setting."],
["1 Corinthians: life in the body","1 Corinthians 5–8",25,5,"Here Paul answers both reports and questions the Corinthians had written to him ('now concerning...' in 7:1). Lawsuits in Roman courts usually favored the rich, which is part of why Paul is upset that believers were suing each other.</p><p>Most meat sold in the market had been offered in pagan temples first, and meals at temples were normal social events.","","Paul says 'you are not your own; you were bought at a price'. How does that change how I see my body and my time?","j3","eph",""],
["1 Corinthians: freedom and worship","1 Corinthians 9–12",30,5,"Rich believers ate their own meals at the Lord's Supper while poorer ones, who arrived late after work, went hungry. The Corinthians also prized speaking in tongues as a sign of being spiritual.","","Is there a freedom I should give up for the sake of someone else's faith?","j3","eph",""],
["1 Corinthians: love and resurrection","1 Corinthians 13–16",30,5,"Paul places the famous chapter on love between two chapters about spiritual gifts, so it is not a wedding poem but a correction of a proud church.</p><p>Many Greeks believed the body was a prison for the soul, so a bodily resurrection sounded strange or even undesirable. 15:3–8 is one of the earliest Christian creeds, which Paul received soon after his conversion.","","If the resurrection is true, 'your labour in the Lord is not in vain' (15:58). What labor do I need that reminder for?","j3","eph",""],
["2 Corinthians: comfort in trouble","2 Corinthians 1–4",25,5,"Between 1 and 2 Corinthians, Paul made a 'painful visit' and wrote a severe letter that is now lost. He also faced a deadly danger in Asia (1:8). He writes 2 Corinthians from Macedonia after Titus brings good news (7:6).","","Paul is open about despair. How honest am I with God and others about my struggles?","j3","phi",""],
["2 Corinthians: reconciliation and giving","2 Corinthians 5–9",25,5,"Paul calls believers ambassadors, a word for official representatives of Rome. Chapters 8–9 are about the collection for poor believers in Jerusalem, a project that showed Gentile churches' love and unity with Jewish believers.","","What does cheerful, generous giving look like in my life right now?","j3","phi",""],
["2 Corinthians: strength in weakness","2 Corinthians 10–13",25,5,"Rival teachers, whom Paul sarcastically calls 'super-apostles', had come to Corinth with impressive speaking and letters of recommendation. Paul unwillingly 'boasts', but only of his sufferings and weakness.","","'My grace is sufficient for you.' Where do I need to hear that today?","j3","cor",""],
["Romans: the whole world needs grace","Acts 20:1–3; Romans 1–4",30,5,"Paul writes Romans from Corinth during a winter stay, about AD 56–57. He has never been to Rome. The church there was mixed, and Jewish believers had only recently returned after Claudius's expulsion, so unity between Jews and Gentiles is a key concern.","","Do I see myself as someone who needs grace as much as anyone else?","j3","cor","Passage Guide on Romans 1: read an introduction on why Paul wrote."],
["Romans: new life in the Spirit","Romans 5–8",30,5,"Chapter 5 compares Adam and Christ. In chapter 6 Paul answers an objection: if grace is free, why not keep sinning?</p><p>Chapter 7 describes the struggle with sin under the Law; scholars debate whether Paul describes his life before or after conversion. Chapter 8 is one of the high points of the whole Bible.","","Romans 8:28–39: which promise do I most need to hold on to this week?","j3","cor",""],
["Romans: Israel and God's plan","Romans 9–11",25,5,"Paul, a Jew, grieves that most of his people have not accepted Jesus as Messiah. These chapters explain God's faithfulness to Israel and warn Gentile believers not to become proud.","","How does this passage shape the way I think about the Jewish people?","j3","cor",""],
["Romans: living sacrifices","Romans 12–16",30,5,"Paul turns to everyday life: love, government, and how 'strong' and 'weak' believers can accept each other over food and holy days. Chapter 16 names 26 people, many of them women and many with slave or freed-slave names, a picture of the mixed church in Rome.","","Who in my church is different from me, and how can I welcome them as Christ welcomed me (15:7)?","j3","cen",""],
["Farewell at Miletus","Acts 20:4–21:16",20,5,"Paul travels with representatives of the Gentile churches carrying the collection. He hurries to reach Jerusalem by Pentecost. At Miletus he calls the Ephesian elders for his only recorded speech to Christian leaders in Acts.","","Paul says 'I consider my life worth nothing to me' if he can finish his task (20:24). What is the task God has given me?","j3","mil","Atlas: follow the coastal route from Troas to Tyre."],
["Arrested in Jerusalem","Acts 21:17–23:35",25,6,"Stone signs in the temple warned Gentiles not to go past the outer court on pain of death; one of these inscriptions has been found. Paul was accused of bringing Trophimus, a Gentile from Ephesus, past that line. Roman soldiers watched the temple from the Antonia Fortress next door.","","When everything seems out of control, how does 23:11 encourage me?","r","jer","Factbook: 'Antonia Fortress' and 'Claudius Lysias'.","j3"],
["Before Felix, Festus and Agrippa","Acts 24–26",25,6,"Felix was a former slave who rose to be governor; the Roman historian Tacitus said he used the power of a king with the mind of a slave. Agrippa II was the last of the Herod family to rule, and Bernice was his sister. Paul's appeal to Caesar was his right as a citizen.","","Paul turns a courtroom into a place of witness. Where are my 'courtrooms'?","r","cae",""],
["Storm, shipwreck and Rome","Acts 27–28",25,7,"Grain ships from Egypt fed the city of Rome, and sailing on the open sea stopped from about November to March because of storms. The 'Fast' (27:9) is the Day of Atonement, in late September or October. Luke's account is one of the most detailed descriptions of ancient sailing that survives.</p><p>Malta lay south of Sicily. Paul then landed at Puteoli, the main port for grain ships, and walked the Appian Way, Rome's oldest road. Under house arrest he was chained to a soldier but free to welcome visitors.","","Paul says 'keep up your courage... I have faith in God'. What storm am I in, and what has God promised?","r","rom","Atlas: the voyage to Rome map shows the winds and Crete's harbors."],
["Philemon and Colossians","Philemon; Colossians 1–4",25,7,"Onesimus was a slave who ran away from his master Philemon in Colossae and met Paul in prison. Paul sends him back with a personal letter, together with Tychicus, who carried Colossians. In Colossae some were mixing Christ with mystical practices and rules about food and festivals.","","Is there a broken relationship where I need to act as Paul did for Onesimus?","r","col","Factbook: 'Onesimus' and 'Colossae'."],
["Ephesians: walking worthy","Ephesians 1–6",30,7,"Colossians and Ephesians are very similar and were likely sent at the same time. Ephesians may have been a circular letter for several churches in Asia; some early manuscripts lack the words 'in Ephesus' (1:1).</p><p>Ephesus was full of magic and spiritual fear. Paul's picture of the armor of God may have come from the Roman soldier chained to him in Rome.","","Which piece of the armor of God do I most need to put on?","r","eph",""],
["Philippians: joy in chains","Philippians 1–4",25,7,"Philippi was Paul's most loyal church and had sent him money through Epaphroditus. 'The whole palace guard' (1:13) were the Praetorian soldiers who guarded him. Philippian believers were proud Roman citizens, so Paul reminds them that 'our citizenship is in heaven' (3:20).","","Paul learned to be content in every situation (4:11–13). Where do I find contentment hard?","r","phi",""],
["1 Timothy: guarding the church","1 Timothy 1–6",30,8,"After his release Paul left Timothy in Ephesus to correct false teachers. Timothy was young, possibly in his thirties, and often timid. These letters are called the 'pastoral letters' because they deal with caring for churches.</p><p>The false teachers were apparently using religion to make money, and some forbade marriage and certain foods. Paul gives Timothy practical advice for widows, elders, slaves and the rich.","","Paul never got over the grace shown to him. Do I still feel amazed by grace?","l","eph","Passage Guide on 1 Timothy 1: read about the date and the false teaching."],
["Titus and 2 Timothy: the last letters","Titus 1–3; 2 Timothy 1–4",30,8,"Crete had a bad reputation in the ancient world; Paul even quotes a Cretan poet, Epimenides, who called his own people liars (1:12). Titus, a Greek believer (Gal 2:3), had worked with Paul for years.</p><p>Paul writes from a harsh prison in Rome, probably after Nero's persecution began in AD 64. Most friends have left him; only Luke is with him. He asks Timothy to come before winter and bring his cloak and his scrolls.","","If I knew my time was short, what would I want to pass on, and to whom?","l","rom","Factbook: 'Nero'."],
["Review: Paul in his own words","2 Corinthians 11:16–12:10; Philippians 3:7–14; 2 Timothy 4:6–8",20,8,"You have now traveled with Paul from Jerusalem to Rome. These three passages summarize his life: what he suffered, what he gave up, and what he hoped for.","","What is the one thing about Paul, or about Paul's Lord, that has changed me most in this study?","all",null,""]
];
// ----- the study notes for each session (same order as S): where we are in the journey,
// things to look for, a quick check with its answer, and the minutes of reading
const SX=[{"more":"We begin in Jerusalem, a few years after the resurrection, about AD 33. Saul comes from Tarsus in Cilicia, far to the north, but he has been living in Jerusalem as a student of the Law. The men who argue with Stephen include Jews from Cilicia (6:9), so Saul may well have heard him there.","look":["Where does all of this happen? Find the places named: the synagogue (6:9), the council (6:12), outside the city (7:58).","Stephen shows a pattern: Joseph, Moses and the prophets were each rejected at first by their own people (7:9, 7:35, 7:51–52). He dies like Jesus did: compare 7:59–60 with Luke 23:34 and 23:46.","Follow Saul through 7:58, 8:1 and 8:3. Where do the believers go when they are scattered (8:1)? This is how the message first leaves Jerusalem.","Read how Paul himself describes those years in Philippians 3:4–6. What does he say about his family, his training and his zeal?"],"check":["In which city was Stephen killed, and where were the believers scattered to?","Jerusalem. They were scattered through Judea and Samaria (Acts 8:1), while the apostles stayed."],"rd":11},{"more":"We are about AD 33–34. Saul is on his way to Damascus, an oasis city on the trade routes to Arabia. He will spend about three years between Damascus and Arabia before he is back in Jerusalem. After that his journey runs Jerusalem, Caesarea, Tarsus: about 55 miles in a straight line to the coast, then about 310 miles on to his hometown. He is out of sight there for years (about AD 37–45), until Barnabas travels from Antioch, about 85 miles, to find him and bring him back (11:25–26).","look":["Trace Saul's steps in Damascus: the road (9:3), the house on Straight Street (9:11), the synagogues (9:20). Galatians 1:17 adds a trip into Arabia and back to Damascus. Where does Paul say he went first?","Jesus asks 'Why do you persecute me?', not 'my followers' (9:4–5). Notice the roles of Ananias (9:10–17) and Barnabas (9:26–27), two people who took a risk on Saul.","After the escape over the wall in a basket (9:23–25), follow the route home: Jerusalem (9:26–29), then down to Caesarea, then on to Tarsus (9:30). Compare Galatians 1:18–21: how long did Paul stay with Peter, and which regions did he go to next?","The scattered believers (11:19) go to Phoenicia, Cyprus and Antioch. Who first speaks to Greeks in Antioch (11:20), whom does Jerusalem send (11:22), and where does he go for Saul (11:25–26)? What do Barnabas and Saul carry to Jerusalem (11:27–30)?"],"check":["After his escape from Damascus, which city did Saul go to, and from which port city was he sent on to Tarsus?","He went to Jerusalem (9:26), where he stayed 15 days with Peter (Gal 1:18). He was then taken down to Caesarea and sent to Tarsus (9:30)."],"rd":8},{"more":"The first journey begins about AD 46. From Antioch they sail to Cyprus, cross to Perga and climb inland to Pisidian Antioch. Then come Iconium, Lystra and Derbe, the turning point. From there they retrace their steps, so Lystra, Iconium and Pisidian Antioch are visited twice.","look":["Barnabas and Saul return from Jerusalem with John Mark (12:25) and are sent out from Antioch (13:1–3). Follow the route: Seleucia (13:4), Salamis (13:5), Paphos (13:6), Perga (13:13), Pisidian Antioch (13:14). Where does Saul begin to be called Paul (13:9)? Who leaves the team at Perga (13:13)?","Follow the outline of Paul's sermon in the synagogue: Israel's history (13:16–22), David and Jesus (13:23–37), forgiveness (13:38–39). Notice the two reactions the next Sabbath (13:42–48).","Iconium: many believe, the city divides and there is a plot to stone them (14:1–6). Where do they flee (14:6)? At Lystra the crowd takes them for gods (14:8–13): how does Paul speak to people who do not know the Scriptures (14:15–17)?","Paul is stoned and left outside the city (14:19). Where does he go the next day (14:20)? Then follow the return trip, city by city, to Antioch in Syria (14:21–28). What do they do for the new churches?"],"check":["Which city was the turning point of the first journey, and by which route did Paul and Barnabas return to Syria?","Derbe (14:20–21). They went back through Lystra, Iconium and Pisidian Antioch, then Perga and Attalia, and sailed home to Antioch (14:21–26)."],"rd":12},{"more":"Paul probably writes from Antioch in Syria, his home church, about AD 48, soon after the first journey. His readers are the churches he planted in southern Galatia. Paul himself speaks of 'the churches of Galatia' (1:2). Some scholars date the letter differently, so look at what Paul says about his own timeline.","look":["Paul gives a timeline of his own life: Arabia and Damascus (1:17), Jerusalem after three years (1:18), Syria and Cilicia (1:21), Jerusalem again after fourteen years (2:1). Who goes with him on that visit (2:1)?","What is Paul astonished about (1:6), and how serious are his words about any other gospel (1:8–9)? He says his message came from Jesus himself (1:11–12).","The story of Paul confronting Peter in Antioch (2:11–14). What did Peter do there, and why did Paul speak up in public?","How Paul uses Abraham to show that faith came before the Law (3:6–9, 3:17)."],"check":["From which city, and about when, did Paul probably write Galatians, and who were the readers?","From Antioch in Syria, about AD 48. The readers were the churches of southern Galatia that he had planted on the first journey."],"rd":11},{"more":"This is the second half of the letter, probably written from Antioch in Syria about AD 48. Then, about AD 49, the same question is taken to Jerusalem: Paul and Barnabas travel there from Antioch, about 310 miles in a straight line, telling the news on the way (15:3). Many think Galatians 2:1–10 describes this same visit. Others think it describes the earlier famine visit (Acts 11:30).","look":["Paul remembers his first visit to the Galatians (4:13–15). He wishes he could be with them now (4:20). Which cities of southern Galatia did he visit on the first journey?","Paul's picture of the heir who is no better off than a slave until he comes of age (4:1–7). Then Hagar and Sarah (4:21–31): which two places does he set side by side (4:25–26)?","Follow the trip to the Council: who goes from Antioch (15:2), which regions they pass through (15:3), and who welcomes them in Jerusalem (15:4). Notice how the church handles the disagreement: discussion (15:7), testimony (15:12), Scripture (15:15–18), then agreement (15:22, 15:25).","Who carries the letter, and to which places is it addressed (15:22–23)? Where is it read, and what is the reaction (15:30–31)? Who stays in Antioch (15:35)?"],"check":["Which route did Paul and Barnabas take to Jerusalem, and who carried the Council's letter back to Antioch?","They went from Antioch through Phoenicia and Samaria (15:3). Judas Barsabbas and Silas carried the letter (15:22, 15:30)."],"rd":15},{"more":"The second journey begins about AD 49–50. Paul revisits the Galatian cities, then is steered west to Troas. From there the ship crosses the Aegean to Neapolis, and Philippi lies just inland: Paul reaches Europe for the first time. He then follows the Via Egnatia, the great Roman road across Macedonia, to Thessalonica, and goes on to Berea and Athens.","look":["The journey starts in Syria and Cilicia (15:40–41), and goes on to Derbe and Lystra (16:1). Who goes with Paul, and who joins him (15:40; 16:1–3)? Where does Barnabas go (15:39)?","Paul's plans are blocked twice (16:6–7) before the vision at Troas (16:8–9). Notice the first 'we' in 16:10: Luke, the author, seems to join the team. Then follow the route from Troas to Neapolis to Philippi (16:11–12).","Three very different converts at Philippi: a rich businesswoman (16:14–15), a slave girl (16:16–18), a jailer (16:25–34). Which towns does Paul pass through on the way to Thessalonica (17:1)?","Why does Paul leave Thessalonica and then Berea (17:5–10, 17:13–15)? Who stays behind (17:14), and who goes on with Paul to Athens (17:15)?","How Paul's approach changes: reasoning from Scripture in the synagogues (17:2–3), the Bereans checking daily (17:11), versus starting from creation and an altar in Athens (17:23–29). Which point ends the hearing (17:31–32)?"],"check":["Which port did Paul sail from to reach Europe, where did he land, and what city came next?","He sailed from Troas, landed at Neapolis and went on to Philippi (16:8–12)."],"rd":12},{"more":"Paul reaches Corinth, about 45 miles in a straight line from Athens. He stays eighteen months, longer than almost anywhere else, so this is the center of the second journey. While here he writes 1 and 2 Thessalonians (about AD 50–51) to the church he had to leave in Macedonia. The journey ends with a long trip home: Cenchreae, Ephesus, Caesarea, then Antioch.","look":["Paul arrives with Priscilla and Aquila as his hosts and works with his hands (18:1–4). Silas and Timothy come from Macedonia (18:5). Where does Paul move to (18:7), and what does God say to him in the vision (18:9–10)?","Paul stays eighteen months (18:11) and stands before the proconsul Gallio (18:12–17). Then follow the way home: Cenchreae (18:18), Ephesus (18:19–21), Caesarea, then 'up' to greet the church (most think this means Jerusalem), then Antioch (18:22). Who is left in Ephesus (18:19)?","In 1 Thessalonians, which places does Paul mention in 2:2 and 3:1? What happened to him at each? Where did he send Timothy from (3:1–2), and what news did Timothy bring when he returned (3:6)?","Which regions does Paul say the news of this church has reached (1:7–8)? Then read the hope of the resurrection in 4:13–18. What does Paul ask them to do with these words (4:18)?"],"check":["How long did Paul stay in Corinth, and from which port did he sail away?","Eighteen months (18:11). He sailed from Cenchreae, the eastern port of Corinth (18:18)."],"rd":16},{"more":"Paul is still in Corinth, about AD 51, a few months after the first letter. Silas and Timothy are with him again (1:1; compare Acts 18:5). The readers are the same church in Thessalonica, which Paul had to leave after only a few weeks (Acts 17:2, 17:10). The letter is short and written to correct two problems.","look":["Who is writing, and what does Paul say about the persecution the church is facing (1:1, 1:4–5)? Compare what happened to Paul in Thessalonica in Acts 17:5–9.","What has unsettled the church (2:1–2), and what does Paul ask them to do instead (2:15)?","Paul's own example of working to support himself (3:7–9). Compare 1 Thessalonians 2:9 and, at Corinth, Acts 18:3. What does he tell the idle to do (3:10–12)?","How is the church to treat someone who ignores Paul's words (3:14–15)? Notice Paul's signature as proof the letter is genuine (3:17)."],"check":["Which two letters did Paul write from Corinth on the second journey, and who were they for?","1 and 2 Thessalonians, to the church in Thessalonica (about AD 50–51)."],"rd":7},{"more":"We are on the third journey, about AD 52–53. Paul has left Antioch in Syria again and passed back through the churches of Galatia (18:23). He reaches Ephesus, about 210 miles in a straight line from Antioch in Pisidia. He had visited briefly at the end of the second journey and left Priscilla and Aquila there (18:19–21). Now he stays almost three years.","look":["Trace Paul's route in 18:23 and 19:1. Who is already in Ephesus (18:19, 18:24–26)? How do Priscilla and Aquila help Apollos, and where does he go next (18:27)?","How long does Paul teach in the synagogue, and then where (19:8–10)? How far does the word spread (19:10)? Compare Acts 20:31 for his own summary.","The sons of Sceva try to use Jesus' name like a spell (19:13–16), and the scrolls are burned (19:17–19). What plan does Paul make in 19:21, and whom does he send ahead (19:22)?","Then the silversmiths riot (19:23–41). Where does the crowd gather (19:29)? What are they afraid of losing (19:25–27)?"],"check":["How long did Paul stay in Ephesus on the third journey, and where did he teach daily?","Nearly three years. He taught in the hall of Tyrannus (19:9; 20:31)."],"rd":7},{"more":"Paul's readers live in Corinth, the capital of Achaia, a wealthy trading city rebuilt as a Roman colony in 44 BC. It lies between two harbors. The eastern one, Cenchreae, is about 235 miles in a straight line from Ephesus, where Paul is writing. He had lived in Corinth 18 months on the second journey (Acts 18:1–18), working beside Priscilla and Aquila.","look":["Who are the people in the story? Paul writes with news from Chloe's people (1:11). Which other names does he give (1:14–16, 3:6, 4:17)?","Write down the four slogans in 1:12. How often does Paul mention the cross (1:17–18, 1:23, 2:2)? How does he say he first came among them (2:1–5)?","Paul planted and Apollos watered (3:6). Compare how each reached Corinth in Acts 18:1–11 and 18:24–19:1. Who makes things grow (3:7), and whom does Paul call God's field and God's temple (3:9, 3:16–17)?","What plan does Paul make in 4:17–19? Who is sent first, and who hopes to follow?"],"check":["Which city did Paul write 1 Corinthians from, and how long had he lived in Corinth earlier?","Ephesus. About 18 months, on the second journey (Acts 18:11)."],"rd":13},{"more":"Paul is still in Ephesus, writing across the Aegean Sea to Corinth, the city where he lived for 18 months on the second journey. This is not his first letter to them: 5:9 mentions an earlier one that has not survived. The church lived in a busy port among travelers, temples and trade, and the questions in these chapters show it.","look":["In 5:9–11 Paul mentions an earlier letter, and in 7:1 he answers a letter from the Corinthians. What does this tell you about messages passing between Ephesus and Corinth? What are the Corinthians proud of in 5:1–8?","Find the saying in 6:12, then read how Paul answers it in 6:12–20. What reasons does he give in 6:19–20?","Chapter 7 answers their own questions. Notice where Paul separates a word from the Lord from his own judgment (7:10, 7:12, 7:25). He says he gives the same rule 'in all the churches' (7:17): what does that tell you about Paul as a traveling teacher?","Chapter 8 is about food linked to idols. What does Paul say about knowledge and love (8:1–3), and about a person with a tender conscience (8:9–13)?"],"check":["How do we know 1 Corinthians was not Paul's first letter to Corinth?","In 5:9 he says he wrote to them in an earlier letter, which has not survived."],"rd":14},{"more":"Paul is still in Ephesus. Corinth was known for its temples and the Isthmian Games, so a picture of running a race (9:24–27) was familiar there. In 9:5–6 he names other traveling apostles and Barnabas, his partner on the first journey. In Corinth he had earned his living making tents with Priscilla and Aquila (Acts 18:3).","look":["In chapter 9, who else does Paul name as traveling and being supported (9:4–6)? Which rights does he give up (9:12, 9:15), and what does he become for different people (9:19–23)?","What does Paul say about eating at someone's home (10:27–29)? What is wrong at the Corinthians' meals (11:20–22)? Then read the earliest written account of the Lord's Supper (11:23–26).","What stays the same behind the different gifts (12:4–6), and why are they given (12:7)? Who belongs to the body (12:13), and what does that suggest about who made up the church in Corinth?"],"check":["Which earlier traveling partner of Paul is named in 9:6, and on which journey did they travel together?","Barnabas, on the first journey (Acts 13–14)."],"rd":18},{"more":"Paul writes from Ephesus, where Priscilla and Aquila, whom he left there on the second journey, are with him again (16:19; Acts 18:19). He plans to leave after Pentecost and cross to Macedonia before reaching Corinth (16:5–8). Stephanas, Fortunatus and Achaicus have just come to him (16:17). Much of chapter 16 is travel news.","look":["Chapter 13 begins with gifts that lack love (13:1–3). Read 13:4–7 slowly. In chapter 14, what does Paul keep asking for in the church's gatherings (14:12, 14:26)?","List the people who saw the risen Jesus (15:5–8). Paul adds himself 'last of all' (15:8). Which journey story in Acts tells how that meeting happened (Acts 9:1–19), and in which place?","In 16:1–4, what is the collection for? Which churches has Paul already told (16:1)? Who will carry it, and where will it go?","Trace Paul's plan in 16:5–9: where he is now, how long he stays and why, which region comes next, and where he may spend the winter. Then note who else is coming and going: Timothy (16:10–11), Apollos (16:12), and the greetings from Asia and from Priscilla and Aquila (16:19)."],"check":["What route does Paul plan in 16:5–8, starting from Ephesus?","He stays in Ephesus until Pentecost, then goes through Macedonia to Corinth, perhaps staying for the winter."],"rd":18},{"more":"This letter is written about AD 55–56, some months after 1 Corinthians. Paul has left Ephesus and traveled about 140 miles in a straight line to Troas, then crossed to Macedonia. His readers are in Corinth, in Achaia. He had planned to see them twice, on the way to Macedonia and again on the way back (1:15–16), but his plans changed.","look":["Count the words for comfort in 1:3–7. Where does 1:8 say Paul's great danger happened? Does he say what it was?","Trace the travel plan in 1:15–16. Why did Paul not come (1:23–2:1)? Note the letter written 'with many tears' (2:4).","Where is Paul in 2:12–13? What did he find at Troas, why had he no rest, and where did he go next? Read 7:5–6 to see how the story continues.","In 4:7–12, what is the treasure and what is the jar? Read the four pairs in 4:8–9: what do they show about where the power comes from (4:7)?"],"check":["In 2:12–13, which two places does Paul name, and whom was he hoping to meet?","Troas, then Macedonia. He was hoping to meet Titus."],"rd":12},{"more":"Paul writes from Macedonia, whose churches included Philippi, Thessalonica and Berea, all planted on the second journey. The readers are in Corinth, in Achaia, who had begun the collection about a year earlier (8:10; 9:2). Titus, who has brought good news to Paul, is now being sent back to Corinth with other brothers (8:16–18, 8:22).","look":["What has God done in Christ, and what has he given believers to do (5:17–19)? What does 5:21 say about Jesus?","Where is Paul in 7:5–7, and who comes to him? Then read how the Macedonian churches gave (8:1–5). Where does the gift go (compare Romans 15:25–26)?","Who goes ahead to Corinth with Titus, and why (8:16–24; 9:3–5)? What does Paul say Macedonians might find when they come (9:4)? What does he say about how to give (9:6–8)?"],"check":["Who met Paul in Macedonia with good news from Corinth, and what were the Macedonian churches giving for?","Titus (7:6–7). They gave to the collection for poor believers in Jerusalem."],"rd":15},{"more":"Paul is still in Macedonia and is about to make his third visit to Corinth (12:14; 13:1). The trip from Berea to Corinth is about 185 miles in a straight line. Acts says he spent three winter months in Greece (20:2–3), and he wrote Romans there. His list of sufferings reaches back to Damascus, about AD 34–37.","look":["What do Paul's critics say about him (10:10, 11:5–6)? How does he answer (10:1, 10:17–18)?","Make a list from 11:23–29. Match some to Acts: the escape from Damascus (11:32–33; Acts 9:25), the stoning at Lystra (Acts 14:19) and the beating at Philippi (Acts 16:22–23). Which are not told in Acts?","In 12:7–10, what does Paul ask for, how often, and what answer does he get? Does the text name the thorn? Then notice his plan in 12:14 and 13:1: which visit is this?"],"check":["Which visit to Corinth is Paul preparing in 12:14 and 13:1, and what does Acts 20:2–3 say about it?","His third visit. He spent three months in Greece (Acts 20:2–3), and Romans was written there."],"rd":14},{"more":"Paul writes during his three winter months in Greece (Acts 20:2–3), at the end of the third journey, after leaving Ephesus and passing through Macedonia. His readers live in Rome, the capital of the empire, where a church already existed. Phoebe, from Cenchreae, Corinth's eastern port, probably carried the letter (16:1–2).","look":["Follow Acts 20:1–3. Where does Paul go after he leaves Ephesus, how long does he stay in Greece, and why does he change his plan (20:3)?","Who is Paul writing to and where (1:7)? What does he say about his hopes of visiting (1:10–15), and why has he not yet come (1:13)?","Who does Paul say is under the power of sin (3:9–12)? Find the words 'But now' in 3:21. How is a person put right with God (3:22–24)?","What was credited to Abraham (4:3), and when did that happen, before or after circumcision (4:9–12)? Whom does Paul say Abraham is father of (4:11–12, 4:16–17)? Think about the Jews and Gentiles in the Roman church."],"check":["From which city did Paul write Romans, and about when?","Corinth, about AD 56–57, during three winter months in Greece (Acts 20:2–3)."],"rd":17},{"more":"Paul is still in Corinth. He knew what being led by the Spirit meant: on the second journey the Spirit kept him from preaching in Asia and a vision at Troas sent him on to Macedonia (Acts 16:6–10). Now he writes to a church in Rome, with Jews and Gentiles in it, about the Spirit's work in every believer.","look":["In 5:1–5, list what we have through Jesus. When did Christ die for us (5:6–8)? Notice the repeated 'one man' in 5:12–19.","What question does Paul ask in 6:1, and how does he answer (6:2)? What does baptism picture, according to 6:3–4?","Count how many times the Spirit is mentioned in chapter 8. What does the Spirit do (8:11, 8:14–16, 8:26–27)? Compare 8:14 with the Spirit's guidance in Acts 16:6–10.","List the hardships in 8:35. Compare them with what Paul had met on his journeys: Acts 14:19, Acts 16:22–24 and 2 Corinthians 11:23–27. What does 8:38–39 say cannot separate us from God's love?"],"check":["On the second journey, where did Paul have the vision that sent him to Macedonia, and which chapter of Acts tells it?","At Troas (Acts 16:8–11)."],"rd":16},{"more":"Paul writes from Corinth, about AD 56–57. On his journeys he had often seen synagogues divide over Jesus: at Pisidian Antioch, at Iconium and at Thessalonica (Acts 13:14–52; 14:1–6; 17:1–9). The readers are the believers in Rome, Jews and Gentiles together. These chapters explain what Paul had seen in city after city.","look":["In 9:1–5, how does Paul feel about his people? Which privileges does he list? Compare 11:1 and Acts 22:3 for where Paul himself came from.","Read 9:14–24 and 10:9–13 side by side. What does each passage say, and how does Paul move from one to the other? Write down what the text says before deciding how the two fit.","Compare Paul's pattern in Acts: Pisidian Antioch (13:44–48), Iconium (14:1–6) and Thessalonica (17:1–5). In each place, where did he start and who responded? Then read 10:12–13.","Read the olive tree (11:17–24): who are the branches, and what warning does Paul give to Gentile believers (11:18–22)? What does he call the 'mystery' (11:25–26)? Then read the hymn of praise (11:33–36)."],"check":["In which city did Paul give his first recorded sermon and then turn to the Gentiles, and on which journey?","Antioch in Pisidia, on the first journey (Acts 13:14–52)."],"rd":13},{"more":"Paul writes from Corinth, about AD 56–57, at the end of the third journey. His plan is to take the collection to Jerusalem, visit Rome, then go on to Spain. It did not go that way. He was arrested in Jerusalem (Acts 21:27–36) and reached Rome as a prisoner in about AD 60, roughly three years after writing.","look":["What does Paul ask believers to offer to God (12:1–2)? Then read the instructions on love in 12:9–21. Read 13:1–7 as a letter written early in Nero's reign: what reasons does Paul give (13:1, 13:3–5)? What does 13:8–10 say about love?","Trace Paul's plans (15:22–29): why has he not come before, where must he go first and with what (15:25–26), and where does he want to go after Rome (15:24, 15:28)? Notice his fear about Judea (15:31). Compare what happened in Acts 21:27–36.","Follow the people in chapter 16: Phoebe of Cenchreae (16:1–2), Priscilla and Aquila (16:3–5), whom Paul first met in Corinth and left in Ephesus (Acts 18:1–3, 18:18–19), and those with Paul as he writes (16:21–23)."],"check":["Where did Paul plan to go next after writing Romans, and where after that?","First Jerusalem with the collection (15:25), then Rome, and on to Spain (15:24, 15:28)."],"rd":17},{"more":"We are near the end of the third journey, about AD 57. Paul has spent three winter months in Corinth and now heads back through Macedonia. From Troas his ship hugs the coast: Assos is about 20 miles in a straight line, then the islands, then Miletus, a port south of Ephesus. Jerusalem is still a long way off.","look":["Read the list of traveling companions (20:4). Which cities and regions do they come from? Notice who joins Paul at Philippi (20:5–6, where 'we' returns).","At Troas, how long does Paul stay (20:6), and what happens to Eutychus (20:7–12)? Then notice who walks to Assos and who sails (20:13–14).","Follow the ports in order: Assos, Mitylene, Chios, Samos, Miletus (20:13–15), then Cos, Rhodes, Patara, Tyre (21:1–3). Why does Paul sail past Ephesus (20:16), and how long does he say he was there (20:31)?","Gather the warnings about Jerusalem (20:22–23, 21:4, 21:10–11). Where does Paul spend time with Philip (21:8)? How does Paul answer his friends' pleading (21:13), and how do they respond (21:14)?"],"check":["Which city did Paul sail past, and where did he call the elders of that city to meet him?","He sailed past Ephesus because he was hurrying to reach Jerusalem by Pentecost (Acts 20:16). He called the Ephesian elders to meet him at Miletus (20:17)."],"rd":8},{"more":"Paul reaches Jerusalem from Caesarea, a journey of about 55 miles in a straight line, around AD 57. This is the city where he once studied as a young man. The temple, rebuilt by Herod the Great, is the scene of the riot. Within days Paul is on the road back to the coast, as a prisoner.","look":["Trace Paul's movements through Jerusalem: James and the elders (21:18), the temple (21:26–30), the soldiers' barracks (21:34) and the council (22:30). What is Paul accused of (21:27–29)?","Paul tells the crowd where he was born and trained (22:3), then retells what happened on the Damascus road (22:6–16). See how his Roman citizenship saves him from flogging (22:25–29), and how he handles the council (23:6–9).","At night, Jesus stands near Paul (23:11). Then see the plot against him (23:12–15), how his nephew foils it (23:16–22), and the night journey that takes him through Antipatris to Caesarea (23:23–35)."],"check":["After the plot was discovered, to which city was Paul sent, and who was governor there?","Paul was sent to Caesarea (Acts 23:23, 23:33), where the governor was Felix (23:24)."],"rd":15},{"more":"All three hearings in this reading happen in Caesarea, the Roman capital of Judea, about 55 miles in a straight line from Jerusalem. Paul is held here for about two years, from about AD 57 to 59 (24:27). He is in custody, but his friends can visit him (24:23). The reading ends with his appeal to Caesar, which sends him toward Rome.","look":["Who comes down from Jerusalem to accuse Paul (24:1)? How long has it been since Paul went up to Jerusalem (24:11), and how long is he kept in Caesarea (24:27)?","Count the charges Tertullus brings (24:5–6). How does Paul answer, including what he says about his hope and his conscience (24:14–16), and what makes Felix afraid (24:24–26)?","What does Festus do when he arrives, where does he want to move the trial, and what does Paul do (25:1–12)? Before King Agrippa, Paul again turns a trial into a chance to tell the story of Jesus: notice the places he names (26:20) and how the hearing ends (26:28–29)."],"check":["Name the three rulers Paul stood before in Caesarea, in order.","Felix, then Festus, then King Agrippa (Acts 24–26). It was in front of Festus that Paul appealed to Caesar (25:11)."],"rd":14},{"more":"The voyage begins about AD 59, late in the sailing season, after two years in Caesarea. The ship calls at Sidon and Myra, reaches Fair Havens on Crete, and is then driven across open sea to Malta. After a winter on Malta they sail north in spring, about AD 60: Syracuse, Rhegium, then Puteoli, and on to Rome by road. Luke and Aristarchus travel with Paul.","look":["Follow the ports in order: Sidon (27:3), Myra, where they change ships (27:5–6), then Crete and Fair Havens (27:7–8). Who is traveling with Paul (27:1–2)?","Fair Havens: what does Paul say about sailing on, whom does the centurion listen to, and where do the sailors hope to winter (27:9–12)?","Paul becomes the leader on a ship in a storm. Find the angel's message (27:21–26), the four anchors (27:29), the lifeboat (27:30–32), the breaking of bread (27:33–36) and the wreck (27:41–44).","How long do they stay on Malta (28:11), and what happens there with the viper and with Publius's father (28:3–9)? Then follow the ports in order: Syracuse, Rhegium, Puteoli (28:12–13). Where does Paul stay a week with believers (28:13–14)?","Who comes out from Rome to meet Paul on the road, and where (28:15)? How is he treated when he reaches Rome (28:16), and how does Acts end (28:30–31)?"],"check":["On which island was the ship wrecked, and at which Italian port did Paul finally land?","Malta (Acts 28:1), where everyone on board reached land safely (27:44). In spring he landed at Puteoli (28:13) and went on to Rome by road."],"rd":12},{"more":"Paul is a prisoner in Rome, about AD 60 to 62 on the timeline, when he writes this pair of letters. Philemon and Colossians both go to Colossae, a small town in the Lycus valley, far inland in what is now Turkey. As far as we know, Paul had never been there (Col 2:1). The church was planted by his co-worker Epaphras, probably while Paul was in Ephesus.","look":["Who is writing and who is receiving Philemon (Phm 1–3)? Where is Paul as he writes (Phm 1, 9–10, 13), and what travel plan does he mention (Phm 22)?","Find the wordplay on the name Onesimus, which means 'useful' (Phm 11). What does Paul ask Philemon to do (Phm 15–17), and what does he offer to do himself (Phm 18–19)?","In Colossians, who joins in the greeting (Col 1:1)? From whom did the Colossians first hear the gospel (Col 1:7), and which other town does Paul say has not seen him face to face (Col 2:1)?","Read the hymn about Christ's supremacy (Col 1:15–20). What does it say he made and holds together? Then see the warnings in 2:8 and 2:16–17.","In Colossians 4:7–17, who carries the news to Colossae (4:7–9), and which friends send greetings (4:10–14)? Which other towns are named (4:13, 4:15–16), and what is to happen to the letter (4:16)?"],"check":["Where was Paul when he wrote Philemon and Colossians, and to which town were both letters sent?","He was a prisoner, traditionally in Rome (about AD 60 to 62). Both went to Colossae."],"rd":13},{"more":"Paul writes from his Roman prison, about AD 60 to 62. His readers live in Ephesus and probably other churches in Asia. Ephesus, capital of the province, was the city where Paul taught daily for nearly three years. Tychicus delivers the letter (6:21–22). Chapters 1–3 are about what God has done, and chapters 4–6 are about how to live in it.","look":["In Ephesians, to whom is the letter addressed (1:1), and where is Paul as he writes (3:1)? What is the 'dividing wall' between Jews and Gentiles, and what has Christ done to it (2:11–22)?","Where is Paul as he writes (4:1)? Read the unity of the body and its 'ones' (4:4–6), and what the gifts Christ gives are for (4:11–16).","Go through the armor of God piece by piece (6:14–17). What does Paul ask the readers to pray for him (6:19–20)? Who is delivering the letter, and what is he to tell the readers (6:21–22)?"],"check":["Who delivered the letter to the Ephesians, and what was he to do?","Tychicus (Eph 6:21–22). He was to tell them how Paul was and encourage their hearts."],"rd":21},{"more":"Paul writes from prison in Rome, about AD 61 to 62. Philippi, in Macedonia, was the first place in Europe where Paul planted a church (Acts 16). Its port Neapolis is about 10 miles in a straight line from the city. The Philippian church began on the second journey, and it is the church that sent him gifts more than once.","look":["Where is Paul as he writes (1:7, 1:13, 4:22)? Count how often 'joy' and 'rejoice' appear, for example in 1:4, 1:18, 2:2, 3:1 and 4:4, and ask what Paul is rejoicing about.","The hymn of Christ's humility (2:5–11). Then look at the travel plans: Timothy will be sent (2:19–23), Epaphroditus is being sent back (2:25–30), and Paul hopes to come himself (2:24).","What does Paul count as loss and gain (3:4–9), and what is his goal (3:12–14)? In chapter 4, what does he say about worry (4:6–7) and contentment (4:11–13), and what does he remember about the gifts he received after he left Macedonia (4:15–18)?"],"check":["Who brought the Philippians' gift to Paul in prison, and whom did Paul hope to send to them soon?","Epaphroditus brought the gift (Phil 2:25, 4:18). Paul hoped to send Timothy (2:19)."],"rd":15},{"more":"The timeline suggests Paul was released from prison about AD 62 and traveled again. This letter was probably written about AD 62 to 64 from Macedonia. Timothy is in Ephesus, where the church had Paul as its teacher for almost three years and where its elders heard him at Miletus. This is the 'later years' route, drawn dashed because the order of travels is uncertain.","look":["Where does Paul say he went, and where did he leave Timothy (1:3)? Why (1:3–7)?","What does Paul say he was before his conversion (1:12–14), and what does he call himself now (1:15)?","See Paul's travel hope and why he writes (3:14–15). What does he tell Timothy to do 'until I come' (4:13)?","This is the same church whose elders Paul called to Miletus (Acts 20:17). What does he say about elders (5:17–20)? How should Timothy treat older men and women (5:1–2), widows (5:3–16) and slaves (6:1–2)?"],"check":["In which city did Paul leave Timothy, and where was Paul heading?","Timothy was left in Ephesus. Paul was going on to Macedonia (1 Tim 1:3)."],"rd":15},{"more":"Years earlier, Paul's prison ship stopped at Fair Havens on the south coast of Crete (Acts 27:8). Now Paul writes to Titus on the same island, probably about AD 62 to 64, from Macedonia or Nicopolis, a city on the west coast of Greece. His last letter comes from prison in Rome, about AD 64 to 67 according to church tradition, after he was arrested again. Timothy is in Ephesus, and Paul asks him to come before winter.","look":["Why did Paul leave Titus in Crete (Titus 1:5), and what trouble does he expect there (Titus 1:10–16)?","Read Paul's closing plans (Titus 3:12–15): who is coming, where will Paul spend the winter, and who needs help on his way?","In 2 Timothy, where is Paul as he writes (2 Tim 1:8, 1:16–17)? Who came to Rome to find him (1:16–17), and who turned away from him in Asia (1:15)?","Read Paul's description of his life and his final confidence (2 Tim 4:6–8, 4:16–18). Then find the places and people in 4:9–13 and 4:19–21: where is each person, and where is the cloak?"],"check":["Where did Paul leave Titus, and where did he leave his cloak and scrolls?","Titus was left in Crete (Titus 1:5). The cloak and scrolls were left at Troas, with Carpus (2 Tim 4:13)."],"rd":17},{"more":"This review lets us look back over the whole route. Paul's life runs from his conversion about AD 33 to 34 near Damascus, through the Tarsus years (AD 37–45), three journeys, two years in Caesarea and the voyage to Rome. Church tradition says it ended in a last imprisonment in Rome between about AD 64 and 67.","look":["Read 2 Corinthians 11:23–27 and 11:32–33 with your timeline and map open. Find where each hardship fits, for example the escape in a basket from Damascus (Acts 9:25), the stoning at Lystra (Acts 14:19) and the beating at Philippi (Acts 16:22–23). In 12:7–10, what answer does Paul get to his prayer?","In Philippians 3:4–14, what does Paul count as loss, and where was he when he wrote it? Which parts of his early story, in Tarsus and Jerusalem, is he describing in 3:5–6?","In 2 Timothy 4:6–8, what does Paul say he has done, and where is he as he writes? Compare this with Paul at Miletus about AD 57 (Acts 20:22–24).","Now go back to the timeline and the map and trace the whole story once more, from Damascus to Rome. Look through your own notes from the beginning."],"check":["Put these in order: the Miletus farewell, writing Philippians from Rome, the stoning at Lystra, the escape in a basket at Damascus.","Damascus basket (about AD 34–37), Lystra stoning (1st journey, about AD 46–48), Miletus farewell (3rd journey, about AD 57), then Philippians from Rome (about AD 61–62)."],"rd":6}];
const GN=["Background","Conversion and early years","First journey","Galatians and the Council","Second journey","Third journey","Arrest and trials","Voyage and Rome","Final years"];
// the plan went from 42 sessions to 30 days: carry a visitor's saved progress and notes over, once.
// OLD42[i] is the new day that old session i+1 became part of; old sessions 3 and 4 were mostly dropped, so they do not hold a day back
const OLD42=[1,2,2,2,3,3,4,5,5,6,6,7,7,8,9,10,11,12,13,13,14,15,16,17,18,18,19,20,21,22,23,24,24,25,26,26,27,28,28,29,29,30];
function carry(o){
  if(o.v)return o;
  const n={};if(Object.keys(o).some(k=>/^s\d+$/.test(k)))OLD42.forEach((d,i)=>{const p=o["s"+(i+1)],t=n["s"+d]||(n["s"+d]={done:true,note:""});
    if(i!=2&&i!=3&&!(p&&p.done))t.done=false;if(p&&p.note&&p.note.trim())t.note+=(t.note?"\n\n":"")+p.note.trim()});
  n.v=2;return n;
}
// The page can be open in two tabs, so the saved plan is read again before every save. "mine" holds only what this tab
// has changed and not saved yet, session by session, and is laid over whatever is stored: neither tab undoes the other.
let st={v:2};const mine={};
const stored=()=>{try{const o=JSON.parse(localStorage.getItem("paul-plan")||"{}");return o&&typeof o=="object"?carry(o):null}catch(e){return null}};
function pull(){const o=stored()||st;for(const k in mine)o[k]={...o[k],...mine[k]};st=o}
function change(n,p){const k="s"+n;mine[k]={...mine[k],...p};st[k]={...st[k],...p}}
function saveLocal(){pull();try{localStorage.setItem("paul-plan",JSON.stringify(st))}catch(e){return false}for(const k in mine)delete mine[k];return true}
pull();
// where and when a session happens: its part of the story and dates, the main place, and for a letter where it was written
function sesWhere(s,g){
  const cityA=(k,id,t)=>`<a href="#map" data-j="${k}" data-c="${id}">${t||CM[id][1]}</a>`;
  const ls=LT.filter(l=>s[0].includes(l[0]));
  let h=`<p class="ww"><b>${GN[g]}</b> · ${ERA[g].d}${!ls.length&&s[8]&&s[7]!="all"?` · ${cityA(s[10]||s[7],s[8])}`:""}</p>`;
  ls.forEach(l=>{const c=CT.find(c=>l[3].startsWith(c[1]));h+=`<p class="ww"><b>${l[0]}</b> · written ${l[2]} from ${c?cityA(l[1],c[0],l[3]):l[3]} · to: ${l[4]}</p>`});
  return h;
}
// the places in a session's reading: every city event on the map whose reference falls inside the passage, in reading order,
// with the straight-line miles from the stop before when the two are neighbours on that journey's route
function sesPlaces(s){
  const R=parseRef(s[1]);if(!R)return "";
  const ev=[],k=s[7],st=r=>[r.c1,r.v1||1],en=r=>[r.c2,r.v2||999],lt=(p,q)=>p[0]<q[0]||(p[0]==q[0]&&p[1]<q[1]);
  if(k=="all")return "";
  // an event belongs here when it is part of this session's journey and its reference overlaps the passage
  // (a one-chapter event must start inside the passage; a later mention of an earlier event does not count;
  //  the arrest in Jerusalem closes the third journey on the map but opens the "Arrest and trials" sessions)
  CT.forEach(c=>c[7].forEach(e=>{if(e[0]!=k&&!(k=="r"&&e[0]=="j3"&&c[0]=="jer"))return;const q=parseRef(e[2]);if(!q)return;let best=null;
    q.forEach((a,n)=>R.forEach((r,i)=>{if(r.b!==a.b||lt(en(a),st(r))||lt(en(r),st(a)))return;
      if(lt(st(a),st(r))&&a.c1==a.c2)return;
      if(n&&q[0].b===r.b&&lt(st(q[0]),st(r)))return;
      const p=lt(st(a),st(r))?st(r):st(a),o=i*1e7+p[0]*1000+p[1];if(best==null||o<best)best=o}));
    if(best!=null)ev.push({o:best,r:RT[k]?RT[k].indexOf(c[0]):-1,c,e})}));
  if(!ev.length)return "";
  ev.sort((x,y)=>x.o-y.o||x.r-y.r);
  const gs=[];ev.forEach(({c,e})=>{const l=gs[gs.length-1];if(l&&l.c===c&&l.j==e[0])l.es.push(e);else gs.push({c,j:e[0],es:[e]})});
  const near=(k,p,q)=>LG[k]&&p!="pet"&&q!="pet"&&RT[k].some((id,i)=>i&&((id==q&&RT[k][i-1]==p)||(id==p&&RT[k][i-1]==q)));
  return `<h4>Places in this reading</h4><ol class="pl">${gs.map((g,i)=>{const p=i&&gs[i-1];
    return `<li><a href="#map" data-j="${g.j}" data-c="${g.c[0]}">${g.c[1]}</a>${p&&p.c!==g.c&&near(g.j,p.c[0],g.c[0])?` <span class="rdm">· ${MI(p.c,g.c)} mi from ${p.c[1]}</span>`:""}<ul>${g.es.map(e=>`<li>${e[1]} ${refBtn(e[2],"ref")}</li>`).join("")}</ul></li>`}).join("")}</ol><p class="rdm">Tap a place to see it on the map.</p>`;
}
function renderS(){
  let html="",g=-1;
  S.forEach((s,i)=>{const n=i+1,x=SX[i]||{};if(s[3]!=g){g=s[3];html+=`<div class="grp" role="heading" aria-level="3" data-g="${g}">${GN[g]}&ensp;<small>${ERA[g].d}</small></div>`}
    html+=`<details class="ses" id="s${n}" data-n="${n}"><summary><span class="num">${n}</span><span><h3>${s[0]}</h3><span class="ps">${s[1]}</span></span><span class="tm">~${s[2]} min</span></summary><div class="sb">
    ${sesWhere(s,g)}
    <h4>Before you read</h4><p>${s[4]}</p>${x.more?`<p>${x.more}</p>`:""}
    <h4>Read</h4><p><b>${refBtn(s[1])}</b>${x.rd?` <span class="rdm">· about ${x.rd} min of reading</span>`:""}</p>
    ${sesPlaces(s)}
    <h4>Look for</h4>${x.look?`<ol class="lk">${x.look.map(l=>`<li>${l}</li>`).join("")}</ol>`:`<p>${s[5]}</p>`}
    ${x.check?`<h4>Quick check</h4><p>${x.check[0]}</p><details class="qc"><summary>Show the answer</summary><p>${x.check[1]}</p></details>`:""}
    <h4>Reflect</h4><p>${s[6]}</p>
    <h4>My notes</h4><textarea data-n="${n}" aria-label="Notes for session ${n}" placeholder="What stood out to me…"></textarea>
    <div class="row"><button class="btn p" data-done="${n}">Mark as done</button>${s[7]!="all"?`<button class="btn" data-j="${s[10]||s[7]}" data-c="${s[8]||""}">See on the map</button>`:`<button class="btn" data-j="all" data-c="">See the whole map</button>`}<span class="saved" data-sv="${n}"></span></div></div></details>`});
  $("#sessions").innerHTML=html;
  showPlan();
}
// put the plan on screen: note boxes and ticks. A note still being typed is left alone, and the cursor stays where it was
function showPlan(){
  S.forEach((s,i)=>{const k="s"+(i+1),t=$(`textarea[data-n="${i+1}"]`),v=(st[k]||{}).note||"";if((mine[k]&&"note" in mine[k])||t.value===v)return;
    const a=t.selectionStart,b=t.selectionEnd;t.value=v;if(document.activeElement===t)t.setSelectionRange(a,b)});
  refresh();
}
function nextN(){for(let i=1;i<=S.length;i++)if(!(st["s"+i]||{}).done)return i;return S.length}
// the card at the top is read out when it changes, so its words are only touched when they are different
const setT=(q,t)=>{const el=$(q);if(el.textContent!==t)el.textContent=t};
function refresh(){
  const done=S.filter((s,i)=>(st["s"+(i+1)]||{}).done).length,pct=done/S.length*100,nx=nextN();
  $("#pBar").style.width=pct+"%";$("#goBar").style.width=pct+"%";
  setT("#pN",`${done} of ${S.length} done`);setT("#goN",`${done} of ${S.length} sessions done`);
  const all=done==S.length;setT("#goT",all?"You finished the whole plan.":`Session ${nx}: ${S[nx-1][0]}`);
  setT("#goBtn .bl-l",all?"Start again":done?"Continue reading":"Start reading");setT("#goBtn .bl-s",all?"Start again":done?"Continue":"Start");
  $("#fin").hidden=!all;if(!all)document.querySelectorAll(".ask").forEach(askClose);
  const hide=$("#hideDone").checked;
  S.forEach((s,i)=>{const n=i+1,el=$("#s"+n),d=!!(st["s"+n]||{}).done;el.classList.toggle("done",d);el.classList.toggle("cur",n==nx&&done<S.length);el.hidden=hide&&d;
    const b=el.querySelector("[data-done]");b.textContent=d?"Mark as not done":"Mark as done";b.classList.toggle("p",!d)});
  document.querySelectorAll(".grp").forEach(gr=>{const g=+gr.dataset.g;gr.hidden=hide&&S.every((s,i)=>s[3]!=g||(st["s"+(i+1)]||{}).done)});
}
function openS(n){const el=$("#s"+n);if(el.hidden){$("#hideDone").checked=false;refresh()}el.open=true;el.scrollIntoView({block:"start"})}
const timers={},NOSAVE="Could not save in this browser. Copy your note somewhere safe.",KEPT=$("#store").textContent;
function put(...ns){
  const ok=saveLocal();
  ns.forEach(n=>{clearTimeout(timers[n]);$(`[data-sv="${n}"]`).textContent=ok?"Saved on this device":NOSAVE});
  if(ok)document.querySelectorAll("[data-sv]").forEach(el=>{if(el.textContent==NOSAVE)el.textContent="Saved on this device"});
  setT("#store",ok?KEPT:NOSAVE);setT("#say",ok?"":NOSAVE);showPlan();
  return ok;
}
// a tick folds the session away: its row goes to the top of the screen, the next session is right under it and has the focus
function tick(n,btn){
  const done=!(st["s"+n]||{}).done,y=btn.getBoundingClientRect().top;
  change(n,{done});const ok=put(n);
  if(!done||!ok){scrollBy({top:btn.getBoundingClientRect().top-y,behavior:"instant"});return}
  const row=$("#s"+n),nx=S.map((s,i)=>$("#s"+(i+1))).slice(n).find(el=>!el.hidden),to=nx?nx.querySelector("summary"):!$("#fin").hidden?$("#fin"):row.hidden?$("#hideDone"):row.querySelector("summary");
  row.open=false;(row.hidden?nx||$("#plan .ptools"):row).scrollIntoView({block:"start",behavior:"instant"});
  to.focus({preventScroll:true});
}
$("#sessions").addEventListener("click",e=>{
  const d=e.target.closest("[data-done]");if(d)return tick(+d.dataset.done,d);
  const m=e.target.closest("[data-j]");if(m){e.preventDefault();backSet("Back to session "+m.closest(".ses").dataset.n,m);goMap(m.dataset.j,m.dataset.c||null)}
});
$("#sessions").addEventListener("input",e=>{const t=e.target.closest("textarea");if(!t)return;const n=+t.dataset.n;change(n,{note:t.value});$(`[data-sv="${n}"]`).textContent="…";clearTimeout(timers[n]);timers[n]=setTimeout(()=>put(n),900)});
// a note is saved after a short pause in typing, and at once when the reader leaves the box or the page
const flush=()=>{const ns=Object.keys(mine).map(k=>+k.slice(1));if(ns.length)put(...ns)};
["change","focusout"].forEach(v=>$("#sessions").addEventListener(v,e=>{if(e.target.closest("textarea"))flush()}));
const fresh=()=>{pull();showPlan()};
addEventListener("pagehide",flush);
document.addEventListener("visibilitychange",()=>document.hidden?flush():fresh());
addEventListener("pageshow",e=>{if(e.persisted)fresh()});
addEventListener("storage",e=>{if(e.key=="paul-plan"||e.key==null)fresh()});
$("#hideDone").addEventListener("change",refresh);
$("#goBtn").addEventListener("click",()=>{if(S.every((s,i)=>(st["s"+(i+1)]||{}).done))askOpen($("#goBtn"));else openS(nextN())});
// "Start again" asks once, in the card itself, then clears the ticks and nothing else
function askOpen(btn){btn.hidden=true;const a=btn.nextElementSibling;a.hidden=false;a.querySelector("[data-yes]").focus({preventScroll:true})}
function askClose(a){a.hidden=true;a.previousElementSibling.hidden=false}
$("#finBtn").addEventListener("click",()=>askOpen($("#finBtn")));
document.querySelectorAll(".ask").forEach(a=>a.addEventListener("click",e=>{
  const btn=a.previousElementSibling;
  if(e.target.closest("[data-no]")){askClose(a);btn.focus({preventScroll:true})}
  if(!e.target.closest("[data-yes]"))return;
  S.forEach((s,i)=>change(i+1,{done:false}));put();
  if(btn.id=="goBtn")return btn.focus({preventScroll:true});
  $("#s1").scrollIntoView({block:"start",behavior:"instant"});$("#s1 summary").focus({preventScroll:true});
}));

// ----- letters
const LT=[
["Galatians","j1","c. AD 48","Antioch (Syria)","Churches of southern Galatia","Paul had planted these churches on his first journey. Teachers then insisted that Gentile believers must be circumcised and keep the Law.","Justified by faith, not by works of the Law; freedom in Christ and life in the Spirit.","Gal 2:20",4],
["1 Thessalonians","j2","c. AD 50–51","Corinth","Church in Thessalonica","Paul was forced to leave after a few weeks. Timothy returned with good news, but the church was suffering and confused about believers who had died.","Faith under pressure, holy living, and the hope of Christ's return.","1 Thess 4:16–17",7],
["2 Thessalonians","j2","c. AD 51","Corinth","Church in Thessalonica","Some thought the day of the Lord had already come, and some had stopped working.","Stand firm until Christ returns; keep working faithfully.","2 Thess 3:3",8],
["1 Corinthians","j3","c. AD 54–55","Ephesus","Church in Corinth","Reports of divisions, immorality and lawsuits, plus a letter of questions from the church.","The wisdom of the cross, unity of the body, love, and the resurrection.","1 Cor 13:13",10],
["2 Corinthians","j3","c. AD 55–56","Macedonia","Church in Corinth","After a painful visit and a severe letter, Titus brought news that most of the church had repented, but rival 'super-apostles' remained.","God's power in weakness; reconciliation; generous giving.","2 Cor 12:9",14],
["Romans","j3","c. AD 56–57","Corinth","Church in Rome","Paul planned to visit Rome on his way to Spain and wanted the church's support. Jews and Gentiles there needed to accept each other.","The righteousness of God revealed in the gospel, for Jew and Gentile alike.","Rom 1:16–17",17],
["Philemon","r","c. AD 60–62","Rome (prison)","Philemon, a believer in Colossae","Philemon's slave Onesimus had run away, met Paul and become a believer.","Reconciliation and brotherhood in Christ that changes social relationships.","Phm 16",25],
["Colossians","r","c. AD 60–62","Rome (prison)","Church in Colossae","A church Paul had not visited was being drawn to a mix of mysticism and rules.","Christ is supreme and sufficient; new life in him.","Col 1:15–17",25],
["Ephesians","r","c. AD 60–62","Rome (prison)","Ephesus and likely other churches in Asia","Probably a circular letter, sent with Colossians.","God's plan to unite all things in Christ; one church of Jews and Gentiles.","Eph 2:8–10",26],
["Philippians","r","c. AD 61–62","Rome (prison)","Church in Philippi","Paul thanks them for their gift brought by Epaphroditus and updates them on his trial.","Joy in every circumstance; humility of Christ; pressing on.","Phil 4:4",27],
["1 Timothy","l","c. AD 62–64","Macedonia","Timothy, in Ephesus","After release, Paul left Timothy to deal with false teachers.","Sound teaching, godly leaders, and contentment.","1 Tim 1:15",28],
["Titus","l","c. AD 62–64","Macedonia or Nicopolis","Titus, in Crete","Titus was left to organize new churches on the island.","Grace that produces good works; qualified elders.","Titus 2:11–12",29],
["2 Timothy","l","c. AD 64–67","Rome (prison)","Timothy, in Ephesus","Paul's final letter, facing death and mostly alone.","Be strong, guard the gospel, and preach the word.","2 Tim 4:7",29]
];
$("#lg").innerHTML=LT.map(l=>`<details class="lc" style="border-top-color:${JC(l[1])}"><summary><span class="st"><h3>${l[0]}</h3><span class="m">${l[2]} · from ${l[3]}</span></span><i class="chev" aria-hidden="true"></i></summary><div class="cb"><p>${l[5]}</p><dl><dt>To</dt><dd>${l[4]}</dd><dt>Theme</dt><dd>${l[6]}</dd><dt>Key verse</dt><dd>${refBtn(l[7])}</dd></dl><div class="row"><button class="btn" data-s="${l[8]}">Read it: session ${l[8]}</button></div></div></details>`).join("");
$("#lg").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(b)openS(+b.dataset.s)});

// ----- people
const PP=[
["Barnabas","Co-worker","A Levite from Cyprus whose name means 'son of encouragement'. He vouched for Saul in Jerusalem, brought him to Antioch and led the first journey with him.","Acts 4:36; 9:27; 13–15"],
["Silas (Silvanus)","Co-worker","A leader from the Jerusalem church and, like Paul, a Roman citizen. Paul's partner on the second journey; he sang with Paul in the Philippian jail.","Acts 15:40; 16:25; 1 Thess 1:1"],
["Timothy","Son in the faith","From Lystra, with a Jewish mother and Greek father. Joined Paul on the second journey and became his closest helper; co-author of six letters.","Acts 16:1–3; Phil 2:19–22"],
["Luke","Doctor and historian","A Gentile physician who wrote Luke and Acts. The 'we' passages in Acts show when he traveled with Paul, including the voyage to Rome.","Col 4:14; 2 Tim 4:11"],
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
// whole chapters only (the service takes one chapter per request); at most this many, enough for the longest reading (session 29)
const MAXCH=7;
function refPlan(s){
  const rs=parseRef(s);if(!rs)return null;
  const chs=[],seen=new Set();let more=false,nb=0;
  for(const r of rs)for(let c=r.c1;c<=r.c2;c++){const k=r.b.slug+"."+c;if(!seen.has(k)){if(chs.length>=MAXCH){more=true;continue}seen.add(k);chs.push({b:r.b,c,k})}nb++}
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
// the phone's Back closes the verse and stays on the page: an open verse owns one history entry with the page's own address
const bsHist={own:()=>!!(history.state&&history.state.bs),leaving:false};
function bsMark(){
  if(bsHist.leaving||bsHist.own())return;
  // an address ending in #section would make the browser jump back to that section when the entry is left
  if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);
  history.pushState({...history.state,bs:1},"");
}
function bsUnmark(){if(!bsHist.leaving&&bsHist.own()){bsHist.leaving=true;history.back()}}
addEventListener("popstate",()=>{
  if(bsHist.leaving){bsHist.leaving=false;if(bs.open)bsMark();return}
  if(bsHist.own()){if(!bs.open)bsUnmark()}else if(bs.open)bsClose();
});
bsUnmark(); // reloaded with a verse open
let chromeSync=()=>{};
const bsInert=on=>{document.querySelectorAll("header.site,main,footer,#toTop,#back,#pbar").forEach(el=>{if(on)el.setAttribute("inert","");else el.removeAttribute("inert")});if(!on)chromeSync()};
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
  bs.open=true;bsMark();bs.el.hidden=false;bs.el.offsetWidth;bs.el.classList.add("open");
  bsQ(".bs").scrollTop=bsQ(".bs-body").scrollTop=0;bsQ(".bs-x").focus();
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
  bsUnmark();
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
  else if(plan.more)h+=`<p class="bs-more">Showing the first ${MAXCH} chapters. Use the Bible Gateway link for the rest.</p>`;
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

// ----- page chrome: menu shadow once scrolled, back-to-top (same as the rest of the site); past the top of the page
// the site menu gives way to this page's own menu, which marks the section you are in
{
  const top=$("#toTop"),root=document.documentElement;let fr=0;
  const pbar=$("#pbar"),jumpNav=document.querySelector(".jump"),pl=[...pbar.querySelectorAll(".pb-links a")],secs=pl.map(a=>$(a.getAttribute("href")));let pbOn=null,cur=null;
  const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
  const upd=()=>{fr=0;const y=scrollY,wide=matchMedia("(min-width:640px)").matches,brand=document.querySelector(".brand");
    root.classList.toggle("scrolled",y>(wide?10:Math.max(10,brand.offsetHeight-1)));
    const show=y>600;top.classList.toggle("show",show);top.setAttribute("aria-hidden",!show);top.tabIndex=show?0:-1;
    const on=jumpNav.getBoundingClientRect().bottom<0;
    if(on!==pbOn){pbOn=on;root.classList.toggle("pb",on);pbar.setAttribute("aria-hidden",!on);if(on)pbar.removeAttribute("inert");else pbar.setAttribute("inert","")}
    if(on){let c=null;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.4)c=i});
      if(c!==cur){if(cur!=null)pl[cur].removeAttribute("aria-current");cur=c;
        if(c!=null){const a=pl[c],box=a.parentNode;a.setAttribute("aria-current","true");box.scrollTo({left:a.offsetLeft-(box.clientWidth-a.offsetWidth)/2,behavior:calm()?"instant":"smooth"})}}}
    backWatch()};
  const links=pl[0].parentNode,fade=()=>links.parentNode.classList.toggle("more",links.scrollLeft+links.clientWidth<links.scrollWidth-4);
  links.addEventListener("scroll",fade,{passive:true});addEventListener("resize",fade);fade();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fade);
  chromeSync=()=>{pbOn=null;upd()};
  addEventListener("scroll",()=>{if(!fr)fr=requestAnimationFrame(upd)},{passive:true});upd();
  top.addEventListener("click",()=>scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"}));
}

// iPhone Safari shows the pressed (:active) styles only when something is listening for touches
document.addEventListener("touchstart",()=>{},{passive:true});

// ----- printing: open the folded periods and cards, lay the map and timeline out at a width that fits the sheet, then put the screen back
{
  let was=null;
  const redraw=()=>{apply();declutter();layTL()};
  addEventListener("beforeprint",()=>{
    if(was)return;
    was={shut:[...document.querySelectorAll("details.era,#lg>details,#pg>details")].filter(d=>!d.open),vb:aim,x:$("#tlScroll").scrollLeft,y:scrollY};
    was.shut.forEach(d=>d.open=true);
    $(".mapbox").classList.add("printing");$("#tl").classList.add("printing");
    $("#tlScroll").scrollLeft=0;tok++;vb=fit(cur);redraw();
  });
  addEventListener("afterprint",()=>{
    if(!was)return;
    was.shut.forEach(d=>d.open=false);
    $(".mapbox").classList.remove("printing");$("#tl").classList.remove("printing");
    vb=was.vb;redraw();$("#tlScroll").scrollLeft=was.x;scrollTo({top:was.y,behavior:"instant"});was=null;
  });
}

// ----- init
renderS();showJ("all",true);

// ----- links from the rest of the site: /paul#city-cor shows that city on the map, /paul#letter-romans opens that letter
{
  let tgt=null;const jump=()=>{if(tgt)tgt.scrollIntoView({behavior:"instant",block:"start"})};
  const go=()=>{
    const h=location.hash.slice(1);let m;tgt=null;
    if((m=/^city-([a-z]+)$/.exec(h))&&CM[m[1]]){showJ("all",true);city(m[1],true);tgt=svg.parentNode}
    else if((m=/^s(\d+)$/.exec(h))&&$("#s"+m[1])){tgt=$("#s"+m[1]);if(tgt.hidden){$("#hideDone").checked=false;refresh()}tgt.open=true}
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
    const w=svg.getBoundingClientRect().width,c=compact();layTL();tlState();
    if(w===lastW&&c===lastC)return;
    if(c!==lastC)syncCards();
    lastW=w;lastC=c;tok++;zoomed=zoomed&&c;vb=zoomed&&sel?cityBox(sel):fit(cur);apply();declutter();syncZ();
  },150)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layTL();tlState();declutter()});
}
}
