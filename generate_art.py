from pathlib import Path
base=Path(__file__).resolve().parent/'assets'/'art'
base.mkdir(parents=True,exist_ok=True)
def svg(name,body,w=100,h=100):
 (base/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>',encoding='utf8')
def rect(x,y,w,h,c,r=0,line='#152b46',lw=1):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{line}" stroke-width="{lw}"/>'
def text(s,w,h,size,color='white'):
 return f'<text x="{w/2}" y="{h/2+size*.34}" font-family="sans-serif" font-weight="bold" text-anchor="middle" font-size="{size}" fill="{color}">{s}</text>'
def circle(x,y,r,c):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def label(k,t,w=300,h=56,sz=27,fill='#134467',fg='#fff6d6'):
 svg(k,rect(2,2,w-4,h-4,fill,15,'#ffbf54',3)+text(t,w,h,sz,fg),w,h)
cols=['#ef4655','#08ac7e','#ffce43','#389af5']
board=rect(0,0,600,600,'#fff8ea')
for i,c in enumerate(cols):
 a=rect(0,0,240,240,c)+rect(38,38,164,164,'#fffdf5',22)
 for y in range(6,9):
  for x in range(6):
   a+=rect(x*40,y*40,40,40,c if (y==7 and x) or (x==1 and y==6) else '#fffaf0')
 a+='<path d="M240 240L300 300L240 360Z" fill="'+c+'" stroke="#13253e"/>'+text('★',200,680,36,'#344964')
 board+=f'<g transform="rotate({i*90} 300 300)">{a}</g>'
 ring=circle(50,50,47,'#182c44')+circle(50,50,42,'white')+circle(50,50,36,c)+circle(39,37,9,'#fff7dc')
 svg('disc'+str(i),ring)
 svg('pin'+str(i),'<path d="M50 124Q-30 15 50 8Q130 15 50 124" fill="#fff8eb" stroke="#132839" stroke-width="6"/>'+ring,100,130)
svg('board',board,600,600)
for i in range(14):
 k=i+1 if i<6 else i%6+1
 dots=['4','08','048','0268','02468','023568'][k-1]
 tile=rect(19,19,82,82,'#fffdf1',15,'#182d43',3)+''.join(circle(38+int(d)%3*22,38+int(d)//3*22,7,'#162d42') for d in dots)
 svg('dice'+str(k) if i<6 else 'r'+str(i-6),f'<g transform="rotate({0 if i<6 else i*45} 60 60)">{tile}</g>',120,120)
svg('dice-pad-234',rect(2,2,188,96,'#18374c',18,'#f6be49',4)+rect(88,4,100,92,'#aec8d4',16),192,100)
for i in [1,2]:svg('Arrow_01000'+str(i),'<path d="M8 30H53V9L95 50L53 91V70H8Z" fill="#ffce43"/>')
svg('ping_active','<circle cx="50" cy="50" r="45" stroke="#10253b" stroke-dasharray="12 5" fill="none" stroke-width="7"/>')
for k,t in dict(ingamemenubtn='≡',settings='⚙',back='←',unmute='♪',mute='×',botbtn='AI',win='★',trophy='★',spark='✦',choose_selectfill='✓',choose_selectblank='○').items():label(k,t,100,100,52)
for i in range(1,5):label('winner'+str(i)+'number',str(i),90,90,50)
for k,t in dict(word='LUCKY LUDO',begin='PLAY',choose_selectgametxt='Game mode',choose_choosetokentxt1='Tokens',selectplayerstxt='Players',choosecolornnametxt='Color and name',choose_nextbtn='Next',gamemainplaybtn='Play').items():label(k,t,300,70,36)
for i in (2,3,4):label(f'choose_p{i}ptxt',str(i),80,68,49)
for k,t in dict(classic='Classic',teamup='Team',quick='Quick',choose_piecetype1='Pins',choose_piecetype2='Discs').items():
 for off in ('','un'):label(k+off+'selected'+('tab' if not k.startswith('choose') else ''),t,300,62,31,'#18344b' if off else '#007964')
for k,c in dict(selectgamebg='#132c47',choose_usernamebg='#fff9e8',choose_npbtnbg='#153e5e').items():
 svg(k,rect(0,0,100,100,c))
for j in range(12):
 for pre,n in [('p',j+1),('a',j if j<4 else j+10)]:
  svg(pre+str(n),rect(0,0,100,100,cols[j%4])+circle(50,51,39,'#ffefd2')+circle(34,44,6,'#14324a')+circle(66,44,6,'#14324a')+f'<path d="M30 65Q50 {70+(n%5)*6} 70 65" stroke="#14324a" stroke-width="5" fill="none"/>')

