'use strict';
const $=id=>document.getElementById(id), root=$('app'),overlay=$('overlay'),R=Rules;
const names=['Red','Green','Yellow','Blue'], colors=['#eb1e27','#00a449','#ffe31e','#28acfa'];
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pic=(id,cl='')=>`<img draggable="false" alt="" src="art/${id}.png" class="${cl}">`;
const btn=(id,text,cl='',label='')=>`<button type="button" class="${cl}" data-act="${id}" aria-label="${label||id}">${text}</button>`;
const icon=(id,file,label=id)=>btn(id,pic(file),'icon',label);
const action=(id,text,cl='')=>btn(id,text,'action '+cl,text);
const opts=read('options',{effects:.8,music:.18,limit:true,style:'pin',avatars:['p3','p2','p4','p1'],names:['Player 1','Player 2','Player 3','Player 4'],counts:[0,0,0,0],matches:0});
const track=new Audio('art/music.wav');track.loop=true;
let screen='',pressed=false,g=null,modal='',config=null,editing=0;
const soundBank={};
for(const name of ['step','click','roll','roll2','start','safe','goal','kill','cheer','turn']){
 soundBank[name]=[new Audio('art/'+name+'.wav')];soundBank[name][0].preload='auto';
}
function noise(name,level=1){
 if(!opts.effects||document.hidden)return;
 const pool=soundBank[name];let a=pool.find(s=>s.paused||s.ended);
 if(!a&&pool.length<4){a=pool[0].cloneNode();pool.push(a)}
 if(a){a.volume=opts.effects*level;a.currentTime=0;a.play().catch(()=>{})}
}
function music(){
 track.volume=opts.music;
 if(pressed&&opts.music&&!document.hidden&&screen!=='match')track.play().catch(()=>{});else track.pause();
}
document.addEventListener('pointerdown',()=>{if(!pressed){pressed=true;music()}},true);
document.addEventListener('visibilitychange',()=>{music();if(document.hidden)for(let bank of Object.values(soundBank))for(let a of bank)a.pause()});
const profile=(i)=>btn('av'+i,pic(opts.avatars[i]),'portrait','Choose avatar '+(i+1));
function setScreen(s,markup){
 screen=s;document.body.className=s;root.innerHTML=markup;music();
}
function home(){
 stopTimers();g=null;closeBox();
 const resume=read('match',null);
 const card=(id,title,symbol)=>btn(id,pic('menu_big','plate')+symbol+'<strong>'+title+'</strong>','ludoTile '+id,title.replace('<br>',' '));
 setScreen('home',`<div class="bar profileline">
 ${profile(0)}
 ${btn('stats',pic('coins')+'<span>'+ (500+opts.matches*50)+'</span>'+pic('diamond')+'<span>'+opts.matches+'</span>','money','Results')}
 ${icon('settings','settings')}</div>
 <section class="homeStage">
 ${pic('title','homeTitle')}
 <div class="row primary">
 ${card('online','PLAY<br>ONLINE',pic('menu_phones','ph')+pic('earth','earth'))}
 ${card('friends','PLAY WITH<br>FRIENDS',pic('menu_phones','ph')+pic('menu_heart','ha')+pic('menu_love','hb'))}
 </div>
 <div class="row secondary">
 ${card('cpu','COMPUTER',pic('menu_vs','vs'))}
 ${card('local','PASS N PLAY',pic('menu_people','localmode'))}</div>
 <div class="row tools">
 ${icon('stats','settingsleaderboard','Results')}
 ${btn('tokens',pic('menu_theme')+'<b>PLAY WITH THEMES</b>','themes','Token style')}
 ${icon('quick','menu_quick','Quick play')}
 </div></section>
 <div class="foot">${icon('audio',opts.effects?'unmute':'mute','Sound')}
 ${resume?action('resume','Resume','green'):btn('rules',pic('menu_inventory')+'<b>How to Play</b>','helpGame','Rules')}
 ${icon('musicHome',opts.music?'song':'quiet','Music')}</div>`)
}

function setup(mode='Classic',cpu=false){
 closeBox();
 config={n:mode==='Team'?4:2,mode,order:mode==='Team'?[0,1,2,3]:[0,2,1,3],cpu:[false,cpu,cpu,cpu],kind:cpu?'Computer':'Pass N Play'};
 setupView();
}
function setupView(){
 const {n,mode,order,cpu,kind,playersPage}=config;
 const top=`<div class="bar">${icon(playersPage?'chooseBack':'home','back','Back')}${icon('settings','settings')}</div>`;
 const homeIcon=pic('word','chooseWord');
 function wire(key,run){
  const b=root.querySelector('[data-act="'+key+'"]');
  if(b)b.onclick=e=>{e.stopPropagation();noise('click');run();setupView()};
 }
 if(!playersPage){
  const tabs=[0,2,1].map(i=>{
    const m=['Classic','Quick','Team'][i];
    return btn('mode'+i,pic(['classic','quick','teamup'][i]+(m===mode?'':'un')+'selectedtab'),'chooseMode',m);
  }).join('');
  const styles=['pin','disc'].map((t,i)=>btn('choose'+t,pic('choose_piecetype'+(i+1)+(opts.style===t?'':'un')+'selected'),'chooseToken',i?'Disc tokens':'Pin tokens')).join('');
  setScreen('choose',`${top}${homeIcon}<section class="chooseFlow">
    <div class="chooseBand">${pic('choose_selectgametxt','chooseTitle')}${btn('rules','?','round chooseHelp','Game rules')}${tabs}</div>
    <div class="chooseBand chooseStyles">${pic('choose_choosetokentxt1','chooseTitle')}<div class="row">${styles}</div></div>
    ${btn('chooserNext',pic('choose_nextbtn'),'chooseGo','Next')}
   </section>`);
  wire('chooserNext',()=>{config.playersPage=true});
  for(const t of ['pin','disc'])wire('choose'+t,()=>{opts.style=t;save('options',opts)});
  return;
 }
 let cards='';
 for(let i=0;i<n;i++){
  const c=order[i];
  cards+=`<div class="chooseSeat">
   ${btn('color'+i,pic(opts.style+c),'choosePin',names[c]+' · Change colour')}
   <input data-name="${i}" maxlength="14" aria-label="Player ${i+1} name" value="${cpu[i]?'Computer '+i:esc(opts.names[i])}" ${cpu[i]?'disabled':''}>
   ${profile(i)}
   ${i?btn('bot'+i,pic('botbtn'),'chooseRobot '+(cpu[i]?'enabled':''),'Switch player '+(i+1)+' between human and bot'):'<span class="chooseRobot"></span>'}
  </div>`;
 }
 const counts=(mode==='Team'?[4]:[2,3,4]).map(x=>btn('n'+x,pic('choose_p'+x+'ptxt')+pic('choose_select'+(n===x?'fill':'blank'),'choiceCheck'),'chooseCount',x+' Players')).join('');
 setScreen('choose',`${top}${homeIcon}<section class="chooseFlow">
 <div class="chooseBand choosePlayers">
 ${pic('selectplayerstxt','chooseTitle')}<div class="row chooseNumbers">${counts}</div>
 ${pic('choosecolornnametxt','chooseNames')}
 ${cards}
 </div>
 ${btn('play',pic('gamemainplaybtn'),'chooseGo','Play')}</section>`);
 wire('chooseBack',()=>{config.playersPage=false});
}

function fresh(){
 const {n,mode,order,cpu}=config,seats=order.slice(0,n).sort((a,b)=>(a-order[0]+4)%4-(b-order[0]+4)%4);
 const bot=[],players=[],avatars=[];
 order.forEach((c,i)=>{bot[c]=cpu[i];players[c]=cpu[i]?'Computer '+i:opts.names[i].trim()||'Player '+(i+1);avatars[c]=opts.avatars[i]});
 save('options',opts);
 begin(R.create({mode,seats,players,avatars,bot,limit:opts.limit,style:opts.style}),true);
}
function popup(id,html,noClose=false){
 modal=id;overlay.hidden=false;overlay.innerHTML=`<section class="panel stack">${noClose?'':btn('close','×','close')}${html}</section>`;
}
function closeBox(){modal='';overlay.hidden=true;overlay.innerHTML=''}
function settings(){
 popup('settings',`<h2>Settings</h2>
 ${['effects','music'].map((k,i)=>`<div class="spread">${icon(k,opts[k]?(i?'song':'unmute'):(i?'quiet':'mute'))}
 <label for="${k}">${i?'Music':'Sound'}</label><input id="${k}" data-level="${k}" type="range" min="0" max="100" value="${opts[k]*100}"></div>`).join('')}
 ${screen==='match'?'':`<div class="spread"><span>Three sixes penalty</span>${btn('limit',opts.limit?'On':'Off','pill sel')}</div>`}
 ${action('rules','Rules')}
 ${screen==='match'?action('home','Save & Exit'):action('tokens','Tokens')}
 ${action('close',screen==='match'?'Continue':'OK','green')}`)
}
function tokens(){
 popup('tokens',`<h2>Choose tokens</h2>${['pin','disc'].map(t=>btn(t,[0,1,2,3].map(c=>pic(t+c)).join(''),'row pill '+(opts.style===t?'sel':''))).join('')}`)
 overlay.querySelectorAll('img').forEach(i=>i.style.width='11rem');
}
function showAvatars(i){
 editing=i;
 const pics=Array.from({length:12},(_,n)=>'p'+(n+1)).concat(['a0','a1','a2','a3','a14','a15','a16','a17','a18','a19','a20','a21']);
 popup('avatar',`<h2>Profile</h2><input class="nickname" maxlength="14" data-name="${i}" aria-label="Name" value="${esc(opts.names[i])}"><div class="choices">${pics.map(s=>btn('face'+s,pic(s),'portrait')).join('')}</div>${action('close','Done')}`)
}
function gameRules(){
 popup('rules',`<h2>How to Play</h2><div class="book stack"><p><strong>Start</strong> · Tap your die. A six brings a token out. Choose a bouncing token to move it.</p>
 <p><strong>Capture</strong> · Land on a rival to send it back. Stars and colored starting squares protect everyone. Team partners share squares safely.</p>
 <p><strong>Roll again</strong> · Roll a six, make a capture or finish a token. When the penalty is on, the third six ends your turn.</p>
 <p><strong>Home</strong> · You need the exact roll. Finish four tokens in Classic, one in Quick, or all eight with your partner in Team.</p></div>${action('close','OK')}`);
}
document.addEventListener('input',e=>{
 const d=e.target.dataset;
 if(d.name!=null){opts.names[d.name]=e.target.value;save('options',opts)}
 if(d.level){opts[d.level]=e.target.value/100;music();save('options',opts)}
});
function back(){
 if(modal==='winner')return home();
 if(modal){let s=modal;closeBox();if(screen==='choose'&&s==='avatar')setupView();return}
 if(screen==='match')settings();else if(screen==='choose'){if(config.playersPage){config.playersPage=false;setupView()}else home()}
}
window.handleBack=()=>{if(screen==='home'&&!modal)return false;back();return true};
document.addEventListener('keydown',e=>{if(e.key==='Escape')back()});
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]');if(!a)return;
 const k=a.dataset.act,i=Number(k.slice(-1));noise('click');
 if(k==='close')return back();
 if(k==='home')return home();
 if(k==='settings')return settings();
 if(k==='rules')return gameRules();
 if(k==='tokens')return tokens();
 if(k==='online')return popup('offline','<h2>Offline</h2><p>Play on this device with friends or a computer opponent.</p>'+action('local','Pass N Play')+action('cpu','Computer'));
 if(k==='musicHome'){opts.music=opts.music?0:.18;save('options',opts);return home()}
 if(k==='local'||k==='friends'||k==='cpu'||k==='quick')return setup(k==='quick'?'Quick':'Classic',k==='cpu');
 if(k==='play'){
  if(read('match',null))return popup('new','<h2>New game?</h2><p>This will replace your saved match.</p>'+action('replace','Play')+action('close','Cancel'));
  return fresh();
 }
 if(k==='replace')return fresh();
 if(k==='resume')return begin(read('match',null),false);
 if(k==='again')return begin(R.create({mode:g.mode,seats:g.seats,bot:g.bot,players:g.players,avatars:g.avatars,style:g.style,limit:g.limit}),true);
 if(k==='stats')return popup('stats',`<h2>Results</h2><p>${opts.matches} completed matches</p><div class="help">Local rewards · 50 coins and 1 diamond per game</div>${names.map((n,j)=>`<div class="spread">${pic('pin'+j,'icon')}${n}<b>${opts.counts[j]} wins</b></div>`).join('')}${action('close','OK')}`);
 if(k.startsWith('av'))return showAvatars(i);
 if(k.startsWith('face')){opts.avatars[editing]=k.slice(4);save('options',opts);closeBox();return screen==='home'?home():setupView()}
 if(['limit','effects','music','audio'].includes(k)){
  if(k==='limit')opts.limit=!opts.limit;
  else {let prop=k==='audio'?'effects':k;opts[prop]=opts[prop]?0:prop==='effects'?.8:.18}
  save('options',opts);music();return k==='audio'?home():settings()
 }
 if(k==='pin'||k==='disc'){opts.style=k;save('options',opts);closeBox();return screen==='home'?home():setupView()}
 if(k.startsWith('mode')){config.mode=['Classic','Quick','Team'][i];if(i===2){config.n=4;if(!config.custom)config.order=[0,1,2,3]}}
 if(/^n[234]$/.test(k)){if(!config.custom)config.order=i===2?[0,2,1,3]:[0,1,2,3];config.n=i;if(i!==4&&config.mode==='Team')config.mode='Classic'}
 if(k.startsWith('color')){
  config.custom=true;const o=config.order,j=o.indexOf((o[i]+1)%4);
  [o[i],o[j]]=[o[j],o[i]];
 }
 if(k.startsWith('bot')&&i!==0)config.cpu[i]=!config.cpu[i];
 if(k==='bot0')return showAvatars(0);
 if(screen==='choose')setupView();
});


