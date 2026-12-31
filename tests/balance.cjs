'use strict';
// node tests/balance.cjs [rules.js] [gamesPerSize=500] [seed=20261231] [otherRules.js]
// Each match starts from base. Color rotates, the first player taps five times,
// and everyone takes the first (highest scoring) legal move. No snapshots.
// One burst is counted at the third consecutive six, even on a penalty roll.
// Rival progress is the best rival's total distance, at the end, out of 228.
const path = require('node:path');
const assert = require('node:assert/strict');
const [file, size='500', seed='20261231', other] = process.argv.slice(2);
const n=Number(size), initial=Number(seed);
assert(Number.isInteger(n)&&n>0&&Number.isInteger(initial));
const rounded=x=>+x.toFixed(3);
const pct=(num,den)=>rounded(100*num/den);
let state;
const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
// Stub both sources in this test process only, so fair() is reproducible too.
Math.random=rand;
Object.defineProperty(globalThis,'crypto',{value:{getRandomValues(a){
  for(let i=0;i<a.length;i++)a[i]=Math.floor(rand()*4294967296);
  return a;
}}});
const side=()=>({rolls:0,sixes:0,bursts:0,maxRun:0,burstGames:0,captures:0});
const batch=()=>({games:0,wins:0,led:0,cut:0,cutBy:0,progress:0,close:0,selected:side(),opponents:side()});
function simulate(R,count,i,groups){
 state=(initial+Math.imul(i+1,2246822519)+Math.imul(count,3266489917))>>>0;
 const L=i%4;
 const seats=(count===2?[0,2]:count===3?[0,1,2]:[0,1,2,3]).map(c=>(c+L)%4);
 const rivals=seats.slice(1);
 const g=R.create({seats,mode:'Classic',bot:[0,1,2,3].map(c=>c!==L),limit:true});
 for(let k=0;k<5;k++)R.select(g,L,k===0);
 assert.equal(g.lucky,L);
 let led=false,cut=false,cutBy=false;
 const runs={selected:0,opponents:0};
 let previous=-1,streak=0;
 while(g.winner<0){
   assert(g.rolls<3000,'Stalled game '+i);
   const c=g.turn,key=c===L?'selected':'opponents';
   const r=R.decide(g,rand),m=R.roll(g,r)[0];
   streak=r!==6?0:previous===c?streak+1:1;
   previous=c;runs[key]=Math.max(runs[key],streak);
   if(m?.hit.length){
     if(c===L)cut=true;
     if(m.hit.some(h=>h[0]===L))cutBy=true;
   }
   for(const group of groups){
     const s=group[key];s.rolls++;s.sixes+=+(r===6);
     s.bursts+=+(streak===3);s.captures+=m?.hit.length||0;
   }
   R.apply(g,m?.t);
   if(!led)led=rivals.some(b=>R.progress(g,b)>R.progress(g,L));
 }
 const p=Math.max(...rivals.map(b=>R.progress(g,b)));
 for(const a of groups){
   a.games++;a.wins+=+(g.winner===L);a.led+=+led;a.cut+=+cut;a.cutBy+=+cutBy;
   a.progress+=p;a.close+=+(p>=.9*228);
   for(const k of ['selected','opponents']){
     a[k].maxRun=Math.max(a[k].maxRun,runs[k]);a[k].burstGames+=+(runs[k]>=3);
   }
 }
}
function summarize(a){
 const fmt=s=>({rolls:s.rolls,sixes:s.sixes,sixPct:pct(s.sixes,s.rolls),tripleOrLongerRuns:s.bursts,gamesWithBurstPct:pct(s.burstGames,a.games),maxRun:s.maxRun,tokensCaptured:s.captures});
 return {games:a.games,wins:a.wins,avgRolls:rounded((a.selected.rolls+a.opponents.rolls)/a.games),selected:fmt(a.selected),opponents:fmt(a.opponents),selectedCapturedOpponentPct:pct(a.cut,a.games),opponentCapturedSelectedPct:pct(a.cutBy,a.games),opponentEverAheadPct:pct(a.led,a.games),meanClosestOpponentProgressPct:pct(a.progress,a.games*228),closestAtLeast90Pct:pct(a.close,a.games)};
}
function run(f){
 const R=require(f?path.resolve(f):path.join(__dirname,'../assets/rules.js'));
 const total=batch(),bySeats={};
 for(let c=2;c<=4;c++){
   const group=batch();
   for(let i=0;i<n;i++)simulate(R,c,i,[total,group]);
   bySeats[c]=summarize(group);
 }
 return {all:summarize(total),bySeats};
}
const results={seed:initial,gamesPerSize:n,first:run(file)};
if(other)results.second=run(other);
console.log(JSON.stringify(results,null,2));
