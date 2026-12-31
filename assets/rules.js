/* Lucky Ludo by Rishu Kumar. Adapted game logic is covered by the
 * upstream MIT notice in LICENSE.txt.
 * Absolute track indices are zero based, red starts at 0. The shared path
 * has 51 playable cells per colour; the six home steps end at 56. */
const Rules = (() => {
  const H=56, safe=[0,8,13,21,26,34,39,47];
  const cell=(c,d)=>d<0||d>50 ? -1 : (13*c+d)%52;
  const same=(g,c,b)=>c===b || (g.mode==='Team' && (c+2)%4===b);
  const home=(g,c)=>g.p[c].filter(x=>x===H).length;
  const done=(g,c)=>home(g,c)>=(g.mode==='Quick'?1:4);
  const wins=(g,c)=>done(g,c)&&(g.mode!=='Team'||done(g,(c+2)%4));
  const progress=(g,c)=>g.p[c].reduce((a,d)=>a+d+1,0);
  function create(cfg){
    const p=Array.from({length:4},()=>[-1,-1,-1,-1]);
    if(cfg.mode==='Quick')for(let c of cfg.seats)p[c][0]=0;
    return {...cfg,p,turn:cfg.seats[0],lucky:-1,owner:-1,taps:0,rolls:0,streak:0,helped:0,waiting:[0,0,0,0],face:[6,6,6,6],pending:0,winner:-1};
  }
  function fair(){
    const a=new Uint8Array(1);
    do {crypto.getRandomValues(a)} while(a[0]>=252);
    return 1+a[0]%6;
  }
  // A streak must start with a human rolling their own die. The same
  // player may finish tapping that spot after the result, even on a pass.
  function resetGesture(g){
    if(g.lucky<0){g.owner=-1;g.taps=0}
  }
  function select(g,c,starting=false){
    if(g.winner>=0||g.lucky>=0||!g.seats.includes(c)||g.bot[c])return false;
    if(starting && g.turn===c && !g.pending && !done(g,c)){
      if(g.owner!==c){g.owner=c;g.taps=0}
    }
    if(g.owner!==c)return false;
    // A winning roll already shown by an opposing bot is final, even
    // while the last token is still moving. Other passes stay tappable.
    if(g.pending && g.bot[g.turn] && !same(g,c,g.turn) && available(g).some(m=>m.win))return false;
    if(++g.taps!==5)return false;
    g.lucky=c;
    return true;
  }
  function moves(g,c,r){
    const ms=[];
    for(let t=0;t<4;t++){
      const from=g.p[c][t],to=from<0?0:from+r;
      if((from<0&&r!==6)||to>H)continue;
      const k=cell(c,to),s=k<0||safe.includes(k),hit=[];
      let risk=0,reward=0,escape=0,near=0;
      for(let b of g.seats){
        if(same(g,c,b))continue;
        for(let j=0;j<4;j++){
          const d=g.p[b][j],q=cell(b,d); if(q<0)continue;
          if(!s&&q===k){hit.push([b,j,d]);reward+=100+d*2+progress(g,b)/4}
          if(!s&&q!==k&&(k-q+52)%52<=6 && d+(k-q+52)%52<=50)risk++;
          const before=cell(c,from);
          if(before>=0&&!safe.includes(before)&&(before-q+52)%52<=6)escape++;
          if(k>=0&&!safe.includes(q)&&(q-k+52)%52<=6 && q!==k && to+(q-k+52)%52<=50)near++;
        }
      }
      const finish=to===H,win=finish&&(g.mode==='Quick'||home(g,c)===3)&&(g.mode!=='Team'||done(g,(c+2)%4));
      const score=(win?5000:0)+(finish?290:0)+reward+(s?14:0)+(escape-risk)*12+
        (from<0?25:0)+(to>=51&&from<51?40:0)+near*6+to*.18+r*1.8;
      ms.push({t,from,to,hit,score,win,finish,safe:s&&k>=0});
    }
    return ms.sort((a,b)=>b.score-a.score);
  }
  function decide(g,rand=Math.random){
    const c=g.turn,L=g.lucky;
    if(L<0||c!==L&&same(g,L,c))return fair();
    const quick=g.mode==='Quick', me=c===L;
    const pace=b=>quick?Math.max(...g.p[b])+1:progress(g,b);
    const rivals=g.seats.filter(b=>!same(g,L,b));
    const leader=Math.max(...rivals.map(pace));
    const gap=leader-pace(L), scale=quick?12:42;
    const closing=leader>=(quick?50:204);
    const late=closing||g.helped>=(quick?25:105);
    const left=g.p[c].some(d=>d>=0&&d<H);
    const waiting=(g.waiting||[])[c]||0;
    // Separate the chance of a six from tactical scoring. Extra turns used to
    // dominate the score, even when moving one or two spaces was better.
    let pool=[];
    for(let r=1;r<=(g.streak>=2?5:6);r++){
      const ms=moves(g,c,r);
      if(!me&&ms.some(m=>m.win))continue;
      pool.push({r,m:ms[0],danger:ms.some(m=>m.hit.some(([b])=>b===L))});
    }
    const choose=a=>a[Math.floor(rand()*a.length)];
    if(!me){
      // Ordinary attacks, including captures of the selected player, are legal.
      // Only protect a comeback when the race is already near its end.
      if((late||gap>scale)&&rand()<(late?.79:.32)){
        const safer=pool.filter(o=>!o.danger);
        if(safer.length)pool=safer;
      }
      if(!left&&waiting>=7&&pool.some(o=>o.r===6))return 6;
      return choose(pool).r;
    }
    const six=pool.find(o=>o.r===6&&o.m);
    const possible=pool.filter(o=>o.m);
    const finish=possible.find(o=>o.m.win);
    if(finish&&(late||gap>=0||rand()<.32))return finish.r;
    if(!left&&six&&(waiting>=6||late&&waiting>=2))return 6;
    if(six&&rand()<(g.streak?.105:late&&gap>scale?.23:.159))return 6;
    const simple=pool.filter(o=>o.r<6);
    const legal=simple.filter(o=>o.m);
    if(!legal.length)return choose(simple).r;
    const catchup=Math.min(1,Math.max(0,gap/scale));
    const assist=late?.79:gap < -scale*.55?.025:.10+catchup*.34;
    if(rand()<assist){
      // Pick a timely capture, finish or escape. Most rolls remain random.
      let best=legal[0],value=-Infinity;
      for(const option of legal){
        const m=option.m;
        const score=m.score+rand()*23+(late?option.r*5:0);
        if(score>value){value=score;best=option}
      }
      return best.r;
    }
    return choose(simple).r;
  }
  function roll(g,r=decide(g)){
    if(g.winner>=0||g.pending||!Number.isInteger(r)||r<1||r>6)throw Error('Invalid roll');
    const c=g.turn; g.face[c]=r;g.rolls++;g.pending=r;
    const protectedTurn=c===g.lucky;
    if(protectedTurn)g.helped++;
    if(!g.waiting)g.waiting=[0,0,0,0];
    g.waiting[c]=r===6||g.p[c].some(d=>d>=0&&d<H)?0:g.waiting[c]+1;
    g.streak=r===6?g.streak+1:0;
    g.penalty=!!(g.limit&&!protectedTurn&&g.streak>=3);
    return available(g);
  }
  function available(g){return !g.pending||g.penalty?[]:moves(g,g.turn,g.pending)}
  function apply(g,t){
    const c=g.turn,r=g.pending,ms=available(g),m=ms.find(x=>x.t===t);
    if(!r||(!m&&ms.length))throw Error('Invalid move');
    if(m){
      g.p[c][t]=m.to;
      for(const [b,j] of m.hit)g.p[b][j]=-1;
    }
    g.pending=0;
    if(wins(g,c)){g.winner=c;return m}
    if(!m||done(g,c)||!(r===6||m.hit.length||m.finish)){
      let i=g.seats.indexOf(c);
      do {i=(i+1)%g.seats.length}while(done(g,g.seats[i]));
      g.turn=g.seats[i];g.streak=0;
    }
    return m;
  }
  return {create,resetGesture,select,decide,roll,apply,available,moves,progress,same,done,cell,home,fair};
})();
if(typeof module!=='undefined')module.exports=Rules;


