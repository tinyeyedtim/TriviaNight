/* Judge and Jax, drawn in flat comic ink. Tim, 31 December 2026: "I love the way they look!"
   Load with <script src="judge-and-jax.js"></script>. Needs nothing else.
   JudgeJax.judge(ctx, x, y, size, options)   Judge faces right
   JudgeJax.jax(ctx, x, y, size, options)     Jax faces left
   x, y is the middle of a square of that size. options, all may be left out:
   eyes: open half wide happy   mouth: flat smirk grin open   brow: 1 stern, -1 worried   look: -1 to 1
   wear: bow tie bandana none   color: of what he wears   flip: true turns him round   tilt: turns the drawing   ears: 0 to 1 (Judge)   notail: true (Jax) */
(()=>{
const INK='#1d1830';
const path=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();};
const soft=(x,P,shut=true)=>{x.beginPath();const n=P.length,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];if(shut){x.moveTo(...mid(P[n-1],P[0]));P.forEach((p,i)=>x.quadraticCurveTo(p[0],p[1],...mid(p,P[(i+1)%n])));x.closePath();}else{x.moveTo(...P[0]);for(let i=1;i<n-1;i++)x.quadraticCurveTo(P[i][0],P[i][1],...(i===n-2?P[n-1]:mid(P[i],P[i+1])));if(n===2)x.lineTo(...P[1]);}};
const oval=(x,a,b,c,d,rot,f,w)=>{x.beginPath();x.ellipse(a,b,c,d,rot,0,7);if(w){x.strokeStyle=INK;x.lineWidth=w;x.stroke();}x.fillStyle=f;x.fill();};
const stroke=(x,P,w,col,lw)=>{soft(x,P,false);x.lineCap=x.lineJoin='round';if(lw){x.strokeStyle=INK;x.lineWidth=w+lw;x.stroke();}x.strokeStyle=col;x.lineWidth=w;x.stroke();};
const fillInk=(x,f,w=13,rim)=>{x.lineJoin=x.lineCap='round';x.fillStyle=f;x.fill();if(rim){x.save();x.clip();x.strokeStyle=rim;x.lineWidth=w+17;x.stroke();x.restore();}if(w){x.strokeStyle=INK;x.lineWidth=w;x.stroke();}};
const S=(x,P,f,w,rim)=>{soft(x,P);fillInk(x,f,w,rim);},Q=(x,P,f,w,rim)=>{path(x,P);fillInk(x,f,w,rim);};
const inside=(x,P,go)=>{x.save();soft(x,P);x.clip();go();x.restore();};
const dots=(x,a,b,c,d,col)=>{x.fillStyle=col;let r=0;for(let j=b;j<d;j+=11,r++)for(let i=a+(r%2)*11;i<c;i+=22){x.beginPath();x.arc(i,j,5.5*Math.min(1,.35+(j-b)/(d-b)),0,7);x.fill();}};
function eye(x,X,Y,rx,ry,o,lid,brow,side){const m=o.eyes||'open',L=(o.look||0)*rx*.42;if(m==='wide'){rx*=1.16;ry*=1.22;}
 if(m==='happy'){x.beginPath();x.ellipse(X,Y+12,rx*.95,ry*.9,0,Math.PI*1.08,Math.PI*1.92);x.lineCap='round';x.strokeStyle='#fffaf0';x.lineWidth=12;x.stroke();}
 else{x.beginPath();x.ellipse(X,Y,rx,ry,0,0,7);fillInk(x,'#fffaf0',11);x.save();x.beginPath();x.ellipse(X,Y,rx-3,ry-3,0,0,7);x.clip();const r=m==='wide'?rx*.4:rx*.6;oval(x,X+L,Y+4,r,r*1.15,0,'#8a4a22',5);oval(x,X+L,Y+4,r*.55,r*.65,0,INK);oval(x,X+L-r*.35,Y-r*.4,r*.28,r*.28,0,'#fff');
  if(m==='half'){x.fillStyle=lid;x.fillRect(X-rx-4,Y-ry-4,rx*2+8,ry*.98);x.fillStyle=INK;x.fillRect(X-rx-4,Y-ry*.12,rx*2+8,9);}x.restore();}
 const b=o.brow||0,by=Y-ry-(m==='wide'?30:20);stroke(x,[[X-rx*.95,by+side*b*13],[X,by-9],[X+rx*.95,by-side*b*13]],15,brow,9);}
function mouthOf(x,o,k,N){ // k: 1 opens to the right, -1 to the left. N: middle under the nose
 const[a,b]=N,m=o.mouth||'flat',P=L=>L.map(([p,q])=>[a+k*p,b+q]),c='#f3ecdf',ln=L=>{soft(x,P(L),false);x.strokeStyle=c;x.lineWidth=9;x.lineCap='round';x.stroke();};
 ln([[0,-45],[0,0]]);if(m==='open')return;
 if(m==='flat'){ln([[0,0],[-60,14],[-125,12]]);ln([[0,0],[22,8],[42,2]]);}else{ln([[0,0],[-50,34],[-105,18],[-150,-26]]);ln([[0,0],[22,18],[44,-4]]);}}
// what they wear round the neck. dog 0 is Judge (faces right), dog 1 is Jax (faces left)
function neck(x,kind,color,dog){if(kind==='none')return;x.save();if((kind==='tie')!==!!dog&&(dog||kind==='tie')){x.translate(800,0);x.scale(-1,1);if(!dog)x.translate(-22,0);else x.translate(-24,0);}
 if(kind==='bow'){const c=color||'#1c7be0',d=color||'#1560b8'; S(x,[[205,560],[300,625],[420,640],[525,570],[532,618],[425,690],[290,672],[205,618]],d,11);
 Q(x,[[450,650],[296,560],[276,655],[298,768]],c,13);Q(x,[[462,650],[612,556],[630,645],[606,742]],c,13);for(const[a,b]of[[325,612],[318,690],[366,650],[392,686],[560,612],[592,668],[548,680],[596,602]])oval(x,a,b,12,12,0,'#fffaf0');
 stroke(x,[[430,630],[385,618]],6,INK);stroke(x,[[485,632],[530,614]],6,INK);S(x,[[420,605],[500,605],[508,655],[495,712],[425,712],[412,655]],d,12);}
 else if(kind==='tie'){const c=color||'#ea2a40',d=color||'#c21a2e'; S(x,[[258,565],[330,640],[460,660],[612,565],[618,625],[470,718],[320,695],[258,622]],'#fffaf0',12);
 Q(x,[[322,690],[388,690],[428,900],[280,900]],c,13);x.save();path(x,[[328,694],[382,694],[422,900],[286,900]]);x.clip();for(const y of[735,800,865])Q(x,[[260,y+16],[440,y-14],[440,y+10],[260,y+40]],'#ffd12b',0);x.restore();
 Q(x,[[305,612],[405,616],[384,704],[326,702]],d,12);}
 else if(kind==='bandana'){const c=color||(dog?'#e8344e':'#2f7fe0'); S(x,[[205,560],[300,625],[420,640],[525,570],[534,622],[425,700],[290,682],[203,622]],c,12);S(x,[[300,660],[500,640],[470,740],[425,840],[380,790],[320,720]],c,13);S(x,[[395,628],[452,628],[462,690],[425,712],[388,690]],c,11);}
 x.restore();}
function judge(x,cx,cy,s,o={}){x.save();x.translate(cx,cy);x.rotate(o.tilt||0);x.scale(s/800*(o.flip?-1:1),s/800);x.translate(-400,-400);const F='#2a2936',R='#6f6d92',D='#1b1a24',M='#3c3a4c';
 S(x,[[105,900],[118,720],[190,630],[330,585],[480,595],[560,690],[580,900]],F,13,R);
 S(x,[[258,360],[238,520],[205,690],[380,740],[535,690],[505,550],[500,400]],F,13,R);
 S(x,[[380,430],[455,440],[480,560],[500,900],[350,900],[395,680],[388,540]],'#fffaf0',0);
 inside(x,[[258,360],[238,520],[205,690],[380,740],[535,690],[505,550],[500,400]],()=>{x.fillStyle='#14131b88';x.beginPath();x.ellipse(400,440,190,95,.05,0,7);x.fill();});
 S(x,[[480,240],[525,178],[600,205],[645,310],[648,395],[600,385],[570,290]],D,13,R);
 const K=[[245,300],[270,215],[395,160],[520,190],[590,270],[600,430],[480,490],[330,470],[240,410]];S(x,K,F,13,R);
 inside(x,K,()=>{S(x,[[415,170],[470,190],[480,290],[440,350],[410,290]],'#45435a',0);dots(x,245,400,470,480,'#14131bcc');});
 const J=o.mouth==='open';if(J){S(x,[[400,410],[600,390],[612,520],[540,590],[450,560],[400,480]],F,13,R);S(x,[[425,415],[590,395],[592,505],[530,560],[455,530]],'#6b1430',9);S(x,[[450,500],[520,470],[590,500],[560,560],[480,560]],'#ff8fa8',7);}
 else{S(x,[[410,420],[590,420],[585,500],[505,515],[420,490]],D,11);if(o.mouth==='grin')S(x,[[500,430],[590,430],[598,520],[548,552],[505,515]],'#ff8fa8',9);}
 eye(x,380,282,37,42,o,F,'#8f8cb8',-1);eye(x,500,264,27,37,o,F,'#8f8cb8',1);
 S(x,[[455,315],[520,258],[625,268],[640,360],[612,445],[540,462],[450,478],[385,440],[415,360]],M,12,'#5b5876');
 mouthOf(x,o,1,[556,402]);oval(x,560,312,50,35,.05,'#0e0d14',11);oval(x,545,299,17,8,-.1,'#d9d6ea');
 const up=o.ears||0;x.save();x.translate(310,225);x.rotate(up*.35);x.translate(-310,-225);S(x,[[345,232],[300,180],[215,205],[165,270],[185,355],[238,425],[272,390],[272,300],[305,262]],D,13,R);x.restore();

 neck(x,o.wear||'bow',o.color,0);x.restore();}
function jax(x,cx,cy,s,o={}){x.save();x.translate(cx,cy);x.rotate(o.tilt||0);x.scale(s/800*(o.flip?-1:1),s/800);x.translate(-400,-400);const F='#e58c3d',C='#ffe3bd',D='#5a3223',M='#35211d',H='#b8622a';
 if(!o.notail)S(x,[[690,900],[640,660],[642,540],[690,490],[745,540],[770,680],[760,900]],F,13,'#ffb566');
 S(x,[[225,900],[225,720],[290,635],[430,600],[600,605],[690,690],[715,900]],F,13,'#ffb566');S(x,[[310,620],[460,620],[455,900],[290,900]],C,0);
 const N=[[290,440],[272,580],[290,690],[430,720],[600,690],[598,540],[600,380]];S(x,N,F,13,'#ffb566');inside(x,N,()=>{S(x,[[320,420],[455,430],[490,560],[480,730],[300,730],[290,540]],C,0);x.fillStyle='#8a451e77';x.beginPath();x.ellipse(400,478,215,85,.1,0,7);x.fill();});
 for(const[e,b,f]of[[1,[[225,275],[230,190],[290,135],[360,185],[330,255]],[[365,190],[305,122],[245,152],[205,140],[132,235],[165,280],[235,225],[285,195]]],[2,[[470,240],[490,150],[530,135],[580,240],[555,300]],[[485,150],[520,118],[565,158],[622,142],[628,205],[578,290],[545,245],[530,185]]]]){S(x,b,F,13);S(x,f,D,13);}
 const K=[[190,300],[235,225],[320,175],[410,155],[510,185],[585,270],[615,420],[570,545],[440,525],[330,490],[215,440]];S(x,K,F,13,'#ffb566');
 inside(x,K,()=>{S(x,[[620,250],[560,330],[540,440],[470,540],[640,560]],H,0);dots(x,430,400,610,540,'#8a451ecc');S(x,[[330,340],[385,225],[450,212],[505,270],[495,345],[430,390],[350,420]],D,0);S(x,[[225,330],[232,235],[285,212],[330,245],[335,330]],D,0);});
 if(o.mouth==='open'){S(x,[[400,410],[205,390],[195,520],[262,592],[350,562],[405,480]],M,13);S(x,[[378,415],[215,395],[212,505],[272,560],[350,530]],'#6b1430',9);S(x,[[355,500],[285,470],[215,500],[245,560],[325,560]],'#ff7f9c',7);}
 else{S(x,[[395,425],[215,420],[222,500],[300,518],[385,492]],M,11);if(o.mouth==='grin')S(x,[[305,430],[215,430],[205,520],[255,552],[300,515]],'#ff7f9c',9);}
 eye(x,428,290,37,42,o,D,'#2a1712',1);eye(x,288,274,27,37,o,D,'#2a1712',-1);
 S(x,[[350,325],[290,272],[190,285],[178,370],[205,450],[270,465],[350,485],[420,440],[395,370]],M,12,'#5c3a31');
 mouthOf(x,o,-1,[252,412]);oval(x,246,325,50,35,-.05,'#120d0f',11);oval(x,236,312,17,8,.1,'#e6d6d0');

 neck(x,o.wear||'tie',o.color,1);x.restore();}
window.JudgeJax={judge,jax};
})();
