/* Offline adaptation of PieceManager, TurnManager, WinManager and DiceEngine
 * from Diwas Khatri's LudoKing-Controller (MIT, see LICENSE.txt).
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
    return {...cfg,p,turn:cfg.seats[0],lucky:-1,owner:-1,taps:0,rolls:0,streak:0,helped:0,chain:0,face:[6,6,6,6],pending:0,winner:-1};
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
    if(++g.taps!==5)return false;
    g.lucky=c;g.chain=0;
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
    if(L<0)return fair();
    const assist=c===L;
    if(!assist && same(g,L,c))return fair();
    const options=[];
    for(let r=1;r<=6;r++){
      const m=moves(g,c,r);
      if(assist){
        if(!m.length)continue;
        options.push({r,m,weight:m[0].score+rand()*13+(r===6?10:0)});
      }else{
        if(m.some(x=>x.win))continue;
        // Evaluate the worst possible human response to each opponent roll.
        const threat=m.reduce((v,x)=>Math.max(v,x.hit.reduce((a,[b,j,d])=>a+(b===L?1000+d:0),0)),0);
        const danger=g.p[c].filter(d=>d>=45).length+home(g,c);
        const quality=m.length?m[0].score:0;
        options.push({r,m,threat,weight:rand()*90-threat-(r===6?24:0)-
          (0.13+danger*.07)*quality+(m.length?6:0)});
      }
    }
    if(assist){
      const six=options.find(o=>o.r===6);
      const win=options.find(o=>o.m[0].win);
      if(win)return win.r;
      // Recovery bound: a sequence of legal sixes strictly reduces the total
      // distance left. Once no six fits, finish one remaining piece each roll.
      if(g.helped>=68)return six ? 6 : Math.max(...options.map(o=>o.r));
      const urgent=options.filter(o=>o.m[0].hit.length||o.m[0].finish);
      if(urgent.length && g.streak<4)return urgent.sort((a,b)=>b.weight-a.weight)[0].r;
      if(six && g.streak===0 && (g.helped===0 || rand()<.23))g.chain=rand()<.45?4:3;
      if(six&&g.streak<g.chain)return 6;
      if(six&&options.length>1&&(g.streak>=4 || (g.streak>0&&rand()<.48)))six.weight-=1000;
      if(six&&g.streak===0&&rand()<.35)return 6;
    }else if(g.streak>=2){
      const plain=options.filter(o=>o.r!==6&&!o.threat);
      if(plain.length)return plain.sort((a,b)=>b.weight-a.weight)[0].r;
    }
    return options.sort((a,b)=>b.weight-a.weight)[0].r;
  }
  function roll(g,r=decide(g)){
    if(g.winner>=0||g.pending||!Number.isInteger(r)||r<1||r>6)throw Error('Invalid roll');
    const c=g.turn; g.face[c]=r;g.rolls++;g.pending=r;
    const protectedTurn=c===g.lucky;
    if(protectedTurn)g.helped++;
    g.streak=r===6?g.streak+1:0;
    if(r!==6)g.chain=0;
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
      g.turn=g.seats[i];g.streak=0;g.chain=0;
    }
    return m;
  }
  return {create,resetGesture,select,decide,roll,apply,available,moves,progress,same,done,cell,home,fair};
})();
if(typeof module!=='undefined')module.exports=Rules;


