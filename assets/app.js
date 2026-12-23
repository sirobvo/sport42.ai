const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* statistics: Umami, no cookies */
if(CONFIG.umamiId){const s=document.createElement('script');s.defer=true;s.src='https://cloud.umami.is/script.js';
  s.dataset.websiteId=CONFIG.umamiId;s.dataset.domains=CONFIG.domains;document.head.append(s)}
const track=(name,data)=>{try{window.umami&&umami.track(name,data)}catch(e){}};
const once=new Set();
const trackOnce=(name,data)=>{const k=name+JSON.stringify(data||'');if(!once.has(k)){once.add(k);track(name,data)}};

/* menu and language */
const burger=$('burger'),menu=$('menu');
const toggleMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
burger.onclick=()=>toggleMenu(!menu.classList.contains('open'));
menu.onclick=e=>{if(e.target.closest('a'))toggleMenu(false)};
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{setLang(b.dataset.l,true);track('language',{lang})});
$('yr').textContent=new Date().getFullYear();

/* motion lab. Angles are in degrees; each parameter is [min, max, target from, target to, start]. */
const SPORTS={
  run:{speed:4.6,params:{
    lean:{r:[0,30,4,10,22],en:['Trunk lean','Lean forward a little, from the ankles.','Stand taller, you are folding at the waist.'],ru:['Наклон корпуса','Немного наклонись вперёд, от стоп.','Выпрямись, ты складываешься в поясе.']},
    leg:{r:[15,80,45,62,38],en:['Knee drive','Lift the front knee higher.','Lower the front knee, you are bouncing.'],ru:['Подъём колена','Поднимай переднее колено выше.','Опусти переднее колено, ты подпрыгиваешь.']},
    arm:{r:[50,160,80,100,112],en:['Elbow angle','Open your elbows a little.','Bend your elbows more, long arms slow you down.'],ru:['Угол в локте','Чуть разогни локти.','Согни локти сильнее, длинные руки тормозят.']}}},
  ski:{speed:1.7,params:{
    leg:{r:[10,105,50,72,22],en:['Knee flex','Bend your knees more to absorb the terrain.','Come up a little, you are sitting too low.'],ru:['Сгибание коленей','Согни колени сильнее, чтобы гасить рельеф.','Немного поднимись, ты сидишь слишком низко.']},
    lean:{r:[0,70,25,42,8],en:['Trunk lean','Bring your chest forward over the skis.','Raise your chest, you are folding too far.'],ru:['Наклон корпуса','Подай грудь вперёд, над лыжами.','Подними грудь, ты слишком сложился.']},
    arm:{r:[0,100,35,58,8],en:['Arms forward','Move your hands forward, where you can see them.','Lower your hands a little.'],ru:['Руки впереди','Вынеси руки вперёд, чтобы видеть кисти.','Немного опусти руки.']}}},
  surf:{speed:1.4,params:{
    leg:{r:[10,110,60,88,24],en:['Knee flex','Get lower, bend your knees.','Come up a little to keep room for the next turn.'],ru:['Сгибание коленей','Присядь ниже, согни колени.','Немного поднимись, оставь запас для поворота.']},
    lean:{r:[0,60,14,28,46],en:['Trunk lean','Lean towards the front of the board.','Lift your chest, you are folding at the waist.'],ru:['Наклон корпуса','Подайся к носу доски.','Подними грудь, ты складываешься в поясе.']},
    arm:{r:[0,130,75,98,32],en:['Arm height','Open your arms wider for balance.','Lower your arms a little.'],ru:['Высота рук','Раскрой руки шире для баланса.','Немного опусти руки.']}}},
};
const COLORS={good:'#9ff01a',mid:'#ffd21f',poor:'#ff4b45'};
const rad=d=>d*Math.PI/180;
const go=(p,a,l)=>[p[0]+l*Math.sin(rad(a)),p[1]+l*Math.cos(rad(a))]; // a: from straight down, positive is forward

function pose(sport,v,ph){
  const J={};const s=Math.sin(ph),c=Math.cos(ph);
  const upper=lean=>{J.neck=go(J.hip,180-lean,1.2);J.head=go(J.neck,180-lean*.7,.34)};
  if(sport==='run'){
    J.hip=[0,-1.86-.05*Math.cos(2*ph)];upper(v.lean);
    const leg=(n,s,c)=>{const th=(v.leg-25)/2+(v.leg+25)/2*s,k=14+80*Math.max(0,c)**1.2;
      J['knee'+n]=go(J.hip,th,1);J['foot'+n]=go(J['knee'+n],th-k,.98);J['toe'+n]=go(J['foot'+n],th-k+88,.27)};
    leg(1,s,c);leg(2,-s,-c);
    const arm=(n,s)=>{const a=-10+34*s;J['elbow'+n]=go(J.neck,a,.68);J['hand'+n]=go(J['elbow'+n],a+180-v.arm,.62)};
    arm(1,-s);arm(2,s);
  }else if(sport==='ski'){
    const k=Math.max(6,v.leg+5*s),shin=k*.42;
    J.foot1=[.12,-.08];J.knee1=go(J.foot1,180-shin,.98);J.hip=go(J.knee1,180+(k-shin),1);
    J.foot2=[-.2,-.08];J.knee2=[J.knee1[0]-.24,J.knee1[1]+.02];J.toe1=go(J.foot1,90,.26);J.toe2=go(J.foot2,90,.26);
    upper(v.lean);
    J.elbow1=go(J.neck,v.arm+3*c,.68);J.hand1=go(J.elbow1,v.arm+62,.6);J.elbow2=go(J.neck,v.arm-10,.68);J.hand2=go(J.elbow2,v.arm+50,.6);
    J.pole1=go(J.hand1,-38,1.25);J.pole2=go(J.hand2,-42,1.25);
  }else{
    const k=Math.max(8,v.leg+4*s),d=2*Math.cos(rad(k/2)),w=.56,h=Math.sqrt(Math.max(.05,d*d-w*w));
    J.hip=[0,-h-.12];const o=Math.sin(rad(k/2));
    for(const [n,q] of[[1,1],[2,-1]]){const f=J['foot'+n]=[q*w,-.12];const m=[(J.hip[0]+f[0])/2,(J.hip[1]+f[1])/2];
      J['knee'+n]=[m[0]+q*o*h/d,m[1]-o*w/d];J['toe'+n]=[f[0]+.24,f[1]+.03]}
    upper(v.lean);
    J.elbow1=go(J.neck,v.arm+4*s,.68);J.hand1=go(J.elbow1,v.arm+10,.62);J.elbow2=go(J.neck,-v.arm-4*c,.68);J.hand2=go(J.elbow2,-v.arm-12,.62);
  }
  return J;
}

let sport='run',val={},moveTo=null,ph=.9,trails=[[],[]];
const cv=$('cv'),cx=cv.getContext('2d');
const spec=()=>SPORTS[sport].params;
const targets=()=>Object.fromEntries(Object.entries(spec()).map(([k,p])=>[k,(p.r[2]+p.r[3])/2]));
function check(k){const [lo,hi,a,b]=spec()[k].r,x=val[k],off=x<a?a-x:x>b?x-b:0,room=x<a?a-lo:hi-b;
  const pts=off?Math.round(88-88*off/room):100;return{pts,low:x<a,status:pts===100?'good':pts>=50?'mid':'poor'}}

function drawFigure(J,at,S,colors){
  const P=k=>[at[0]+J[k][0]*S,at[1]+J[k][1]*S];
  const line=(keys,w,col)=>{cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();keys.filter(k=>J[k]).forEach((k,i)=>{const p=P(k);i?cx.lineTo(...p):cx.moveTo(...p)});cx.stroke()};
  const legs=n=>['hip','knee'+n,'foot'+n,'toe'+n],arms=n=>['neck','elbow'+n,'hand'+n];
  cx.lineCap=cx.lineJoin='round';
  if(!colors){cx.setLineDash([3,8]);const w='rgba(255,255,255,.75)';[legs(1),legs(2),arms(1),arms(2),['hip','neck']].forEach(k=>line(k,2.4,w));
    cx.beginPath();cx.arc(...P('head'),S*.2,0,7);cx.stroke();cx.setLineDash([]);return}
  if(J.pole1){line(['hand2','pole2'],2.5,'#62626f');line(['hand1','pole1'],2.5,'#a9a9b8')}
  const far='#33333f',near='#60606f',body='#4b4b59';
  line(['hip','knee2'],S*.29,far);line(legs(2).slice(1),S*.19,far);line(arms(2),S*.17,far);
  line(['hip','neck'],S*.46,body);
  cx.fillStyle=near;cx.beginPath();cx.arc(...P('head'),S*.215,0,7);cx.fill();
  line(['hip','knee1'],S*.31,near);line(legs(1).slice(1),S*.2,near);line(arms(1),S*.18,near);
  cx.globalAlpha=.55;line(legs(2).slice(0,3),2.5,colors.leg);line(arms(2),2.5,colors.arm);cx.globalAlpha=1;
  line(['hip','neck','head'],4,colors.lean);line(legs(1),4,colors.leg);line(arms(1),4,colors.arm);
  for(const [k,c] of[['neck','lean'],['hip','lean'],['knee1','leg'],['foot1','leg'],['elbow1','arm'],['hand1','arm']]){
    cx.fillStyle='#18181e';cx.strokeStyle=colors[c];cx.lineWidth=3;cx.beginPath();cx.arc(...P(k),6,0,7);cx.fill();cx.stroke()}
}
function scene(w,h,S,gx,gy){
  cx.lineCap='round';
  if(sport==='surf'){
    const g=cx.createLinearGradient(0,gy-S,0,h);g.addColorStop(0,'#2e4a10');g.addColorStop(1,'#18181e');cx.fillStyle=g;
    cx.beginPath();cx.moveTo(0,h);cx.lineTo(0,gy-S*1.5);
    cx.bezierCurveTo(w*.14,gy-S*.6,w*.3,gy+S*.3,gx,gy+S*.16);cx.bezierCurveTo(w*.7,gy+S*.05,w*.85,gy+S*.5,w,gy+S*.35);cx.lineTo(w,h);cx.fill();
    cx.strokeStyle='#9ff01a55';cx.lineWidth=2;
    for(let i=0;i<5;i++){const y=gy+S*(.45+i*.26),o=(ph*34+i*90)%240;cx.beginPath();for(let x=-240;x<w+240;x+=240){cx.moveTo(x-o+i*30,y);cx.lineTo(x-o+i*30+90,y)}cx.stroke()}
    return}
  const top=x=>sport==='ski'?gy+(x-gx)*Math.tan(rad(13)):gy;
  cx.fillStyle=sport==='ski'?'#2c2c36':'#202028';cx.beginPath();cx.moveTo(0,top(0));cx.lineTo(w,top(w));cx.lineTo(w,h);cx.lineTo(0,h);cx.fill();
  cx.strokeStyle='#5a5a69';cx.lineWidth=2;const step=120,o=(ph*(sport==='run'?46:120))%step;
  cx.beginPath();for(let i=0;i<4;i++)for(let x=-step;x<w+step;x+=step){const X=x-o+i*37,y=22+i*30;cx.moveTo(X,top(X)+y);cx.lineTo(X+34+i*8,top(X+34+i*8)+y)}cx.stroke();
}
function draw(){
  const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,w,h);
  const S=Math.min(h/4.9,w/4),gx=w*.5,gy=h*.84;
  scene(w,h,S,gx,gy);
  const colors=Object.fromEntries(Object.keys(spec()).map(k=>[k,COLORS[check(k).status]]));
  const J=pose(sport,val,ph),T=pose(sport,targets(),ph);
  const tilt=sport==='ski'?13:sport==='surf'?-5+3*Math.sin(ph):0;
  // light trails from the front foot and hand
  const R=([x,y])=>{const a=rad(tilt);return[gx+S*(x*Math.cos(a)-y*Math.sin(a)),gy+S*(x*Math.sin(a)+y*Math.cos(a))]};
  if(!calm&&sport!=='surf')['foot1','hand1'].forEach((k,i)=>{const L=trails[i],p=R(J[k]);L.unshift([p[0],p[1],ph]);if(L.length>46)L.pop();
    for(let j=1;j<L.length;j++){const q=n=>{const e=(ph-L[n][2])*S*.62;return[L[n][0]-e,L[n][1]-(sport==='ski'?e*.23:0)]};
      cx.strokeStyle=i?colors.arm:colors.leg;cx.globalAlpha=.5*(1-j/L.length);cx.lineWidth=3;cx.beginPath();cx.moveTo(...q(j-1));cx.lineTo(...q(j));cx.stroke()}cx.globalAlpha=1});
  cx.save();cx.translate(gx,gy);cx.rotate(rad(tilt));
  if(sport==='ski'){cx.strokeStyle='#e9e9f0';cx.lineWidth=5;cx.beginPath();cx.moveTo(-S*1.15,0);cx.lineTo(S*1.2,0);cx.quadraticCurveTo(S*1.38,0,S*1.46,-S*.13);cx.stroke()}
  if(sport==='surf'){cx.fillStyle='#eef3e2';cx.beginPath();cx.moveTo(-S*1.35,-S*.02);cx.quadraticCurveTo(S*.3,S*.12,S*1.6,-S*.24);cx.quadraticCurveTo(S*.9,S*.16,0,S*.15);cx.quadraticCurveTo(-S*.9,S*.15,-S*1.35,-S*.02);cx.fill()}
  drawFigure(J,[0,0],S,colors);drawFigure(T,[0,0],S);
  cx.restore();
}
function report(){
  const r=Object.keys(spec()).map(k=>({k,...check(k)})),score=Math.round(r.reduce((a,x)=>a+x.pts,0)/r.length);
  const worst=r.reduce((a,b)=>b.pts<a.pts?b:a);
  $('score').textContent=score;$('score').style.color=score>=90?COLORS.good:score>=55?COLORS.mid:'#ff7a75';
  const tip=worst.pts===100?(lang==='ru'?'Все углы в целевом диапазоне. Так и держи.':'Every angle is in the target range. Hold it there.'):spec()[worst.k][lang][worst.low?1:2];
  if($('tip').textContent!==tip)$('tip').textContent=tip;
  for(const x of r){const o=$('o-'+x.k);o.textContent=Math.round(val[x.k])+'°';o.style.color=x.status==='poor'?'#ff7a75':COLORS[x.status];$('r-'+x.k).value=val[x.k]}
}
function sliders(){
  $('sls').innerHTML=Object.entries(spec()).map(([k,p])=>{const [lo,hi,a,b]=p.r,pc=x=>(x-lo)/(hi-lo)*100+'%';
    return`<div class="sl"><label for="r-${k}"><span>${p[lang][0]}</span><output id="o-${k}" for="r-${k}"></output></label><input type="range" id="r-${k}" min="${lo}" max="${hi}" style="--a:${pc(a)};--b:${pc(b)}"></div>`}).join('');
  for(const k in spec())$('r-'+k).oninput=e=>{moveTo=null;val[k]=+e.target.value;trackOnce('lab-used',{sport});report();draw()};
  report();
}
function setSport(s){sport=s;moveTo=null;trails=[[],[]];val=Object.fromEntries(Object.entries(spec()).map(([k,p])=>[k,p.r[4]]));
  document.querySelectorAll('#sw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===s));sliders();draw()}
document.querySelectorAll('#sw button').forEach(b=>b.onclick=()=>{setSport(b.dataset.s);trackOnce('lab-sport',{sport})});
$('ideal').onclick=()=>{trackOnce('lab-target',{sport});if(calm){val=targets();report();draw()}else moveTo=targets()};
let raf=0,last=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;ph+=dt*SPORTS[sport].speed;
  if(moveTo){let left=0;for(const k in moveTo){const e=moveTo[k]-val[k];left=Math.max(left,Math.abs(e));val[k]+=e*Math.min(1,dt*5)}if(left<.4){val=moveTo;moveTo=null}report()}
  draw();raf=requestAnimationFrame(frame)}
if(!calm)new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);if(e.isIntersecting){last=performance.now();raf=requestAnimationFrame(frame)}}).observe(cv);
new ResizeObserver(draw).observe(cv);

/* votes for ideas */
const VOTES='sport42-votes';let votes=[];try{votes=JSON.parse(localStorage.getItem(VOTES))||[]}catch(e){}
const voteBtns=[...document.querySelectorAll('[data-v]')];
const showVotes=()=>voteBtns.forEach(b=>{const on=votes.includes(b.dataset.v);b.setAttribute('aria-pressed',on);b.textContent=t(on?'voted':'vote')});
voteBtns.forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(votes.includes(v))return;votes.push(v);track('idea-vote',{idea:v});try{localStorage.setItem(VOTES,JSON.stringify(votes))}catch(e){}showVotes()});

/* price: packs of 10 for $5, singles for $1, whichever is cheaper */
function price(){
  const n=+$('vids').value;let packs=Math.floor(n/10),one=n%10;if(one>=5){packs++;one=0}
  const sum=packs*5+one,ru=lang==='ru';$('vo').textContent=n;$('total').textContent='$'+sum;
  $('per').textContent=(ru?'это $':'that is $')+(sum/n).toFixed(2)+(ru?' за видео':' per video');
  const parts=[];if(packs)parts.push(packs+(ru?' × пакет из 10':' × pack of 10'));if(one)parts.push(one+(ru?' × одно видео':' × single video'));
  const spare=packs*10+one-n;$('split').textContent=parts.join(' + ')+(spare?(ru?`, ещё ${spare} останется про запас`:`, with ${spare} to spare`):'');
}
$('vids').oninput=price;$('vids').onchange=()=>trackOnce('price-used');

/* waitlist form: Web3Forms, with the visitor's own email app as a fallback */
const form=$('form'),send=form.querySelector('[type=submit]'),f=id=>$(id).value.trim();
function openMail(){
  form.classList.add('done');
  const body=`Name: ${f('fn')}\nEmail: ${f('fe')}\nSport: ${f('ft')}\n\n${f('fm')}`;
  location.href=`mailto:${CONFIG.email}?subject=${encodeURIComponent('Sport42 waitlist: '+f('ft'))}&body=${encodeURIComponent(body)}`;
}
form.onsubmit=async e=>{
  e.preventDefault();if(form.botcheck.checked)return;
  if(!CONFIG.web3formsKey){track('waitlist-email-app',{sport:f('ft')});openMail();return}
  send.disabled=true;send.textContent=t('sending');
  try{
    const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({access_key:CONFIG.web3formsKey,subject:'Sport42 waitlist: '+f('ft'),from_name:'sport42.ai',name:f('fn'),email:f('fe'),sport:f('ft'),message:f('fm'),ideas:votes.join(', '),language:lang})});
    const j=await r.json().catch(()=>({}));if(!r.ok||j.success===false)throw new Error(j.message||r.status);
    form.classList.add('done','ok');track('waitlist-form',{sport:f('ft')});
  }catch(err){track('waitlist-email-app',{sport:f('ft')});openMail()}
  finally{send.disabled=false;send.textContent=t('cta')}
};
$('again').onclick=()=>{form.reset();form.classList.remove('done','ok')};

langListeners.push(sliders,showVotes,price);
setSport('run');startLang();
