const R=require('../assets/rules.js'),assert=require('node:assert/strict');
let seed=20261231;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let res={games:0,won:0,byColor:[0,0,0,0],byMode:{Classic:0,Quick:0,Team:0},late:0,rolls:0,highestAssisted:0,three:0,four:0,enemyCapturesOfLucky:0};
const cfg={seats:[0,1,2,3],mode:'Classic',bot:[false,false,false,false],limit:true};
for(let first=0;first<4;first++){
 let g=R.create(cfg);g.turn=first;
 let next=(first+1)%4;
 for(let j=0;j<6;j++)assert(!R.select(g,next,true));
 assert(!R.select(g,first,true));
 R.roll(g,3);
 assert(!R.select(g,first));R.apply(g);
 assert.equal(g.turn,next);
 for(let j=0;j<2;j++)assert(!R.select(g,first));
 assert(g.lucky===-1);g=JSON.parse(JSON.stringify(g));
 assert(R.select(g,first));assert.equal(g.lucky,first);
 for(let k=0;k<40;k++)assert(!R.select(g,k%4,true));
 assert.equal(g.taps,5);
 assert.equal(g.lucky,first);
 let rematch=R.create(cfg);assert.equal(rematch.lucky,-1);assert.equal(rematch.taps,0);
 let h=R.create(cfg);h.turn=first;
 for(let k=0;k<4;k++)R.select(h,first,k===0);
 R.roll(h,2);R.apply(h);
 assert(!R.select(h,next,true));
 assert(!R.select(h,first));assert.equal(h.taps,1);
 for(let k=0;k<4;k++)R.select(h,next);
 assert.equal(h.lucky,next);
}
let solo=R.create({...cfg,seats:[0,2],bot:[false,false,true,false]});
for(let j=0;j<15;j++)for(let c of [1,2,3])assert(!R.select(solo,c));
assert.equal(solo.lucky,-1);
// After a pass, the player can still finish the gesture unless the
// opponent's already-visible roll is going to end the match.
for(const face of [1,2]){
 const g=R.create({...cfg,seats:[0,2],bot:[false,false,true,false]});
 g.p[2]=[56,56,56,55];
 for(let n=0;n<4;n++)assert(!R.select(g,0,n===0));
 R.roll(g,3);R.apply(g);
 assert.equal(g.turn,2);
 const options=R.roll(g,face);
 assert.equal(R.select(g,0),face===2);
 assert.equal(g.lucky,face===2?0:-1);
 assert.equal(g.pending,face);
 R.apply(g,options[0]?.t);
 assert.equal(g.winner,face===1?2:-1);
}
let gg=R.create(cfg);gg.p[0]=[2,-1,-1,-1];gg.p[1][0]=45;gg.lucky=0;
assert.equal(R.decide(gg,()=>.04),6);assert.equal(R.decide(gg,()=>.08),6);let samples=[.9,.01];assert.equal(R.decide(gg,()=>samples.shift()??.5),4);R.roll(gg,4);R.apply(gg,0);assert.equal(gg.p[1][0],-1);assert.equal(gg.turn,0);
for(let i=0;i<2;i++){R.roll(gg,6);assert(!gg.penalty);R.apply(gg,0)} for(let i=0;i<100;i++)assert.notEqual(R.decide(gg,rnd),6);
let mm=R.create(cfg);for(let i=0;i<3;i++){R.roll(mm,6);assert.equal(mm.penalty,i===2);R.apply(mm,0)}
assert.equal(mm.turn,1);assert.equal(mm.lucky,-1);
let count=[0,0,0,0,0,0];for(let i=0;i<60000;i++)count[R.fair()-1]++;
assert(count.every(n=>Math.abs(n-10000)<600));res.fairCounts=count;
for(let i=0;i<10000;i++){
 let L=i%4,mode=['Classic','Classic','Quick','Team','Classic'][i%5],n=mode==='Team'?4:2+Math.floor(i/4)%3;
 let seats=Array.from({length:n},(_,j)=>(L+j)%4);
 let g=R.create({...cfg,seats,mode,limit:i%7!==0});
 // Start some matches right before an opponent could win, others after fair play.
 if(i%6===0){
  for(let b of seats)if(!R.same(g,L,b))g.p[b]=mode==='Quick'?[55,52,51,54]:[56,56,56,55];
  res.late++;
 }else if(i%3===1){
  for(let j=0;j<40||g.turn!==L;j++){
   let m=R.roll(g,1+Math.floor(rnd()*6));R.apply(g,m[0]?.t);
   if(g.winner>=0){g=R.create({...cfg,seats,mode});break}
  }
 }
 for(let k=1;k<=5;k++)assert.equal(R.select(g,L,k===1),k===5);
 while(g.winner<0){
  assert(g.rolls<2000);const c=g.turn;let r=R.decide(g,rnd);let m=R.roll(g,r);
  if(g.streak===3&&c===L)res.three++;
  if(g.streak===4&&c===L)res.four++;
  let choice=m[0];
  if(m.length&&R.same(g,L,c)){
   switch(Math.floor(i/7)%4){
    case 1:choice=m[m.length-1];break;
    case 2:choice=m[Math.floor(rnd()*m.length)];break;
    case 3:choice=m.sort((a,b)=>a.from-b.from)[0];break;
   }
  }else if(m.length)choice=m.find(x=>x.hit.some(([b])=>b===L))||m[0];
  if(choice?.hit.some(([b])=>b===L))res.enemyCapturesOfLucky++;
  if(g.rolls%11===0)g=JSON.parse(JSON.stringify(g));
  R.apply(g,choice?.t);
  if(choice)assert.equal(g.p[c][choice.t],choice.from<0?0:choice.from+r);
  res.rolls++;
 }
 assert(R.same(g,L,g.winner));assert(R.done(g,L));res.games++;res.byColor[L]++;res.byMode[mode]++;res.won++;res.highestAssisted=Math.max(res.highestAssisted,g.helped);
}
assert.equal(res.three,0);assert.equal(res.four,0);assert(res.enemyCapturesOfLucky>1000);console.log(JSON.stringify(res,null,2));

