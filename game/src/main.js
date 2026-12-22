const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),{sin,cos,PI,abs,min,max,floor}=Math
let c=ctx,seed=41
const rand=()=> (seed=seed*16807%2147483647)/2147483647,D='#271c40',W='#fffaf0',gold='#ffe267',pink='#ff406c'
function box(x,y,w,h,f,r=0){c.fillStyle=f;if(!r)return c.fillRect(x,y,w,h);c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function oval(x,y,w,h,f,a=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,a,0,7);c.fill()}
function poly(f,...p){c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function txt(t,x,y,s,f=W,b=0,align='center'){c.textAlign=align;c.font='italic 1000 '+s+'px Arial,sans-serif';c.lineJoin='round';if(b){c.strokeStyle=D;c.lineWidth=b;c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y)}
function at(x,y,s,fn,a=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);fn();c.restore()}
function sprite(w,h,fn){let old=c,m=document.createElement('canvas');m.width=w;m.height=h;c=m.getContext('2d');c.translate(w/2,h);fn();c=old;return (x,y,s)=>c.drawImage(m,x-w*s/2,y-h*s,w*s,h*s)}
function flower(x,y,s){at(x,y,s,()=>{for(let i=0;i<5;i++){oval(0,-7,5,8,W);c.rotate(PI*.4)}oval(0,0,4,4,gold)})}
const sky=sprite(1280,720,()=>{
c.translate(-640,-720)
box(0,0,1280,300,grad(0,280,'#6654bf','#fa85a2','#ffbf84','#fff4b4'))
let g=c.createRadialGradient(881,158,47,881,158,203);g.addColorStop(0,'#fff796aa');g.addColorStop(1,'#ffb65700');box(650,0,500,350,g)
oval(881,158,60,60,'#fffbc6')
for(let i=0;i<90;i++)oval(rand()*1280,rand()*200,rand()*110,rand()*3,'#ffe6bb50')
for(let j=0;j<3;j++){
let f=['#e78ca3','#ad6999','#674478'][j]
for(let i=-100;i<1500;i+=80){let h=rand()*65+130+j*38;poly(f,i-200,290,i-42,h+24,i,h,i+55,h+33,i+70,h+30,i+190,290)}
}
for(let [x,s] of [[310,1.35],[1040,1],[1120,.65],[407,.5]])at(x,282,s,()=>{
box(-2,-165,4,165,D)
for(let i=0;i<5;i++){let w=49-i*6,y=-20-i*25;box(-w*.6,y,w*1.2,24,'#652f57')
for(let k=-2;k<=2;k++)box(k*w*.2-2,y+4,5,9,'#ffb771')
poly('#472853',-w,y-10,-w*.67,y-7,0,y-27,w*.67,y-7,w,y-10,w*.75,y,0,y+3,-w*.75,y)}
})
box(0,278,1280,450,grad(278,280,'#ffcfaa','#79d9e3','#378ab8','#404b91'))
for(let i=0;i<900;i++){let y=rand()*430;box(rand()*1280,280+y,rand()*64,1+y*.006,'#ffedde65');box(880+(rand()-.5)*(100+y),280+y,rand()*40,2,'#ffe7a990')}
})
const tree=sprite(540,505,()=>{
for(let d of [-1,1]){poly('#462144',-19,0,4,-222,d*130,-332,d*39,-211,21,0);poly('#773052',0,-95,d*55,-258,d*184,-290,d*59,-232)}
for(let j=0;j<15;j++){let x=(rand()-.5)*343,y=-384+abs(x)*.62+rand()*45
for(let k=0;k<4;k++)for(let i=0;i<15;i++)oval(x+rand()*116-58,y-k*18+rand()*38,14+rand()*25,12+rand()*19,['#ad2968','#ed4980','#ff82ad','#ffc1cc'][k])
for(let i=0;i<90;i++)oval(x+rand()*159-80,y+rand()*132-78,4,3,rand()<.5?'#ff6794':'#fff0e3')}
})
const lamp=sprite(118,323,()=>{
box(-6,-280,12,280,D);box(-49,-277,98,10,D)
for(let y of [-247,-166]){box(-18,y-33,36,66,D,6);box(-28,y-26,56,53,grad(y-26,53,'#ff3443','#ffdf70','#ff4330'),19);for(let i=-2;i<=2;i++)box(-26,y+i*8,52,2,'#ad194745');flower(0,y,.8)}
})
const colors=['#ff365b','#2bdcce','#ffae24','#9163ff','#36aaff','#ff74c0','#a4ec35','#ff6127'],names=['Sora','Pip','Miso','Nori','Kiko','Plum','Bean','Taffy']
const karts=colors.map((f,i)=>sprite(260,230,()=>{
let fur=['#ff8427','#fff9eb','#aa5531','#bdacff','#7384a5','#fff0dc','#ffd353','#ff8d45'][i]
oval(0,-15,114,15,'#201c447a')
for(let d of [-1,1])at(d*79,-43,1,()=>{
box(-26,-33,52,68,'#17162f',14);box(-23,-30,46,42,grad(-30,42,'#665579','#232038'),11)
for(let k=-1;k<2;k++)box(-21,k*14-10,42,4,D)
})
box(-77,-89,154,76,D,27);box(-76,-85,152,62,grad(-85,62,W,f,f,'#a1285a'),24)
box(-60,-56,120,31,'#87234c',14)
for(let d of [-1,1]){
oval(d*53,-47,15,9,'#ff603f');oval(d*53,-49,12,5,'#fff5b8')
oval(d*38,-24,15,15,'#aaa7c3');oval(d*38,-24,11,11,D);oval(d*38,-24,6,6,'#ff8847')
}
box(-26,-54,52,25,gold,6);txt('0'+(i+1),0,-34,21,D)
box(-49,-128,98,61,D,25);box(-44,-123,88,46,f,20)
for(let d of [-1,1]){
if(i%3===0){poly(D,d*63,-151,d*59,-219,d*9,-182);poly(fur,d*58,-151,d*55,-207,d*13,-177);poly('#8f3655',d*50,-161,d*51,-194,d*25,-171)}
else{oval(d*41,-184,22,i%2?43:23,D,d*.26);oval(d*41,-184,18,i%2?38:19,fur,d*.26)}
}
oval(0,-146,68,52,D);oval(0,-147,64,48,grad(-195,96,fur,fur,'#ca5042'))
for(let d of [-1,1])poly(W,d*66,-148,d*77,-131,d*61,-132,d*69,-119,d*28,-107,d*42,-132)
box(-65,-159,130,16,D,8);box(-63,-157,126,5,'#655577',3)
box(-16,-161,32,20,gold,5);box(-11,-157,22,12,D,3)
poly(f,-22,-111,-111,-108,-91,-93,-104,-79,-17,-95)
oval(-20,-176,21,6,'#ffffff47',-.23);box(-50,-115,100,21,f,10);box(-42,-112,84,5,'#ffffff73',3);flower(49,-166,1.35)
box(-93,-87,186,16,D,6);box(-94,-91,188,13,f,5);box(-88,-90,176,4,W)
}))
const stand=sprite(580,260,()=>{
box(-290,-200,580,200,D);box(-290,-45,580,45,'#502446')
for(let i=0;i<6;i++)for(let j=0;j<38;j++){let x=j*15-280,y=-178+i*22+rand()*9;oval(x,y,9,10,colors[floor(rand()*8)]);oval(x,y,4,3,'#ffddbb')}
box(-290,-219,580,22,pink);for(let i=-280;i<290;i+=40)box(i,-219,20,22,W)
})
const L=960,keys={},shot=new URLSearchParams(location.search).get('shot')
let cars,p,t,item,boost,charge,spin,banner,done,things,serial,audio,engine,volume
function reset(){
cars=names.map((name,i)=>({name,i,x:[0,-.54,.54,-.26,.31,-.64,.67,0][i],z:[0,3,3,7,7,11,11,15][i],v:0}))
p=cars[0];t=-3;item=boost=charge=spin=banner=done=serial=0;things=[]
}
function tone(freq,d=.15){if(!audio)return
let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.connect(g).connect(audio.destination);g.gain.value=.1;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.start();o.stop(audio.currentTime+d)}
onkeydown=e=>{
keys[e.code]=true
if(!audio){audio=new AudioContext();engine=audio.createOscillator();volume=audio.createGain();engine.type='triangle';engine.connect(volume).connect(audio.destination);volume.gain.value=.03;engine.start()}
if(e.code==='KeyR'){reset();volume.gain.value=.02}
if(e.code==='Space')use()
}
onkeyup=e=>keys[e.code]=false
onblur=()=>Object.keys(keys).forEach(k=>keys[k]=false)
function use(){
if(!item||done)return
if(item===1)boost=2
else things.push({z:p.z+(item===2?1:-1),x:p.x,v:item===2?72:0,life:item===2?4:20})
tone(740);item=0
}
const curve=z=>.42*sin(z*PI/120)+.32*sin(z*PI/80)
function update(dt,auto){
if(done)return
let prev=t;t+=dt
if(prev<0&&floor(prev)!=floor(t))tone(t<0?470:930)
if(t<0)return
let bend=curve(p.z),steer=auto?0:Number(keys.ArrowRight||keys.KeyD||false)-Number(keys.ArrowLeft||keys.KeyA||false)
boost=max(0,boost-dt);spin=max(0,spin-dt);banner=max(0,banner-dt)
if((auto?abs(bend)>.46:keys.ShiftLeft||keys.ShiftRight)&&p.v>14&&(auto||steer))charge+=dt
else{if(charge>.48){boost=max(boost,min(1.6,charge));tone(600)}charge=0}
let target=spin?8:boost?49:auto?31:keys.ArrowDown||keys.KeyS?0:keys.ArrowUp||keys.KeyW?37:0
p.v+=max(-dt*(keys.ArrowDown||keys.KeyS?48:19),min(target-p.v,dt*(boost?60:15)))
p.x+=auto?(sin(p.z*.039)*.39-p.x)*dt*6:(steer*(charge?1.35:1)-bend*p.v/41)*dt*min(1,p.v/7)
if(abs(p.x)>.91){p.x=Math.sign(p.x)*.91;p.v*=.94}
let old=p.z;p.z+=p.v*dt
if(floor((old+120)/240)!==floor((p.z+120)/240)&&!item&&abs(p.x-Math.round(p.x/.36)*.36)<.155){item=1+serial++%3;tone(1040)}
if(auto&&item&&p.z%240>199)use()
if(floor(old/L)!=floor(p.z/L)){banner=2;tone(1200,.5)}
for(let a of cars.slice(1)){
if(a.time)continue
a.v=min(a.v+dt*16,30+a.i*.84+2*sin(t+a.i))
a.z+=a.v*dt
if(t>1)a.x+=(.66*sin(a.z*.023+a.i*4)-a.x)*dt*2
if(!auto&&abs(a.z-p.z)<1.25&&abs(a.x-p.x)<.21){p.x+=Math.sign(p.x-a.x||1)*.04;a.x-=Math.sign(p.x-a.x)*.03}
}
for(let b of things){b.life-=dt
let rival=cars.filter(a=>a.i&&a.z>b.z).sort((a,b)=>a.z-b.z)[0]
if(b.v&&rival)b.x+=(rival.x-b.x)*dt*6
b.z+=b.v*dt
for(let a of cars.slice(1))if(abs(a.x-b.x)<.2&&abs(a.z-b.z)<1){a.v=3;b.life=0;tone(130);break}}
things=things.filter(b=>b.life>0)
if(engine){engine.frequency.value=57+p.v*4;volume.gain.value=.035}
for(let a of cars)if(a.z>=3*L&&!a.time)a.time=t
if(p.time){for(let a of cars)if(!a.time){let elapsed=t;while(a.z<3*L){elapsed+=1/60;a.v=min(a.v+16/60,30+a.i*.84+2*sin(elapsed+a.i));a.z+=a.v/60}a.time=elapsed}done=1;if(volume)volume.gain.value=0;tone(880,.8)}
}
function gate(x,y,s){at(x,y,s,()=>{
for(let d of [-1,1]){box(d*515-19,-422,38,422,D);box(d*515-14,-422,28,422,'#e43849');box(d*515-27,-65,54,65,D)}
box(-594,-396,1188,112,D,25);box(-586,-388,1172,96,gold,20);box(-579,-381,1158,82,'#bc2056',16)
txt('MOONPETAL  KARTS',0,-314,72,W,8)
for(let d of [-1,1])flower(d*483,-340,2.5)
})}
function render(){
seed=85
sky(640,720,1)
let bend=curve(p.z),objects=[]
function project(d,l=0){let s=7/(7+d);return [640+540*s*(l-p.x)+bend*d*d*s*1.65,258+350*s,s]}
function add(d,l,fn){if(d>-.65&&d<155)objects.push([d,()=>fn(...project(d,l))])}
for(let d=150;d>=-3;d--){
let z=floor(p.z)+d,q=z-p.z,[x,y,s]=project(q),[u,v,h]=project(q+1)
function strip(a,b,f){poly(f,x+a*s,y+1,x+b*s,y+1,u+b*h,v,u+a*h,v)}
strip(-590,590,grad(v,y-v,z%2?'#706087':'#715f85','#65577d'))
if(z%L===0&&z!==0)for(let k=-12;k<12;k++)strip(k*45,k*45+45,k%2?D:W)
for(let r of [-1,1]){
strip(495*r,545*r,floor(z/2)%2?pink:W);strip(484*r,490*r,gold)
strip(545*r,590*r,D)
if(z%5===0)strip(384*r,391*r,'#ffd7bc')
for(let i=0;i<3;i++)oval(x+rand()*490*s*r,y,4*s,1.7*s,'#ffa1c2ad',rand())
add(q,r*1.06,(X,Y,S)=>{box(X-22*S,Y-56*S,44*S,58*S,D);for(let j of [25,55])poly(j===25?'#ac244e':'#ff564e',X,Y-j*S,u+573*r*h,v-j*h,u+573*r*h,v-(j-10)*h,X,Y-(j-10)*S)})
if(z%9===0)add(q,r*1.09,lamp)
if(z%13===0&&(r<0||z%320<86||z%320>235))add(q,r*1.38,(x,y,s)=>{oval(x,y,78*s,14*s,'#523159');tree(x,y,s*1.42)})
if(z%L<64&&z%4===0)add(q,r*1.78,(x,y,s)=>{poly(D,x-290*s,y-3*s,x+290*s,y-3*s,x+(290+r*540)*s,y+320*s,x+(-290+r*540)*s,y+320*s);stand(x,y,s)})
}
if((z%L===0&&z!==0)||z===16)add(q,0,gate)
if(z%240===120)for(let i=-2;i<=2;i++)add(q,i*.36,(x,y,s)=>at(x,y-(84+sin(t*4+i)*9)*s,s,()=>{at(0,0,1,()=>{box(-48,-48,96,96,W,18);box(-42,-42,84,84,grad(-42,84,'#46fff9','#6353ff','#ff42be'),16)},PI/4);txt('?',0,24,69,W,5)}))
}
for(let b of things)add(b.z-p.z,b.x,(x,y,s)=>oval(x,y-20*s,45*s,22*s,b.v?gold:D))
for(let a of cars)add(a.z-p.z,a.x,(x,y,s)=>{
if(!a.i){
for(let r of [-1,1]){
if(boost)for(let i=0;i<23;i++)oval(x+r*(38+i*.75)+rand()*13-6,y-21+i*5,19-i*.7,30-i,i<8?W:i<14?gold:'#ff6923ad')
if(boost||charge)for(let i=0;i<45;i++){let k=rand();oval(x+r*(79+k*111),y-14+rand()*k*110,rand()*18,3,i%2?gold:'#69ffff',r*k*.6)}
}
}
at(x,y,s,()=>karts[a.i](0,0,1),a.i?0:charge?.115:0)
})
objects.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]())
for(let i=0;i<125;i++){let k=rand();oval((rand()*1280+t*45*k+1280)%1280,(rand()*720+t*64*k+720)%720,9*k,4*k,i%2?'#ffd0db':'#ff82ab',i+t)}
hud()
}
function hud(){
let order=[...cars].sort((a,b)=>a.time&&b.time?a.time-b.time:b.z-a.z),rank=order.indexOf(p)+1,lap=min(3,1+floor(p.z/L))
function panel(x,y,w,h){box(x,y,w,h,'#251943df',22)}
panel(32,32,208,77)
txt(rank,82,104,86,gold,9);txt(['','ST','ND','RD'][rank]||'TH',135,77,30,W,4)
txt('/ 8',195,87,31)
panel(32,118,175,46);flower(58,141,1);txt('LAP  '+lap+' / 3',131,150,25)
panel(1030,32,218,76)
txt(['ITEM','ROCKET','COMET','INK'][item],1111,67,24,gold)
txt('S P A C E',1111,89,14)
box(1170,39,65,62,item?pink:'#513969',15);txt(['?','»','★','●'][item],1202,89,49)
panel(1010,607,238,81);txt(Math.round(p.v*4.5),1111,667,58,W,0,'right');txt('KM/H',1176,660,28,gold)
box(1034,674,189*p.v/49,6,boost?gold:pink,3)
function map(z){let a=z*2*PI/L;return [146+86*sin(a)+16*sin(3*a),606+59*cos(a)+13*sin(2*a)]}
c.beginPath();for(let i=0;i<=L;i+=4)c.lineTo(...map(i))
for(let [w,f] of [[21,D],[10,'#ffc7db']]){c.lineWidth=w;c.strokeStyle=f;c.stroke()}
for(let a of cars.slice().reverse()){oval(...map(a.z),a.i?8:13,a.i?8:13,a.i?D:W);oval(...map(a.z),a.i?6:10,a.i?6:10,colors[a.i])}
if(!done&&(t<.8||banner)){let msg=t<0?Math.ceil(-t):t<.8?'GO!':lap===3?'FINAL LAP':'LAP  2'
txt(msg,640,166,banner?83:122,gold,15)}
if(t<0){panel(322,648,636,47);txt('WASD   DRIVE      •      SHIFT   DRIFT      •      SPACE   ITEM',640,679,21)}
if(done){
box(0,0,1280,720,'#31134260');panel(349,57,582,610)
txt('FINISH!',640,148,88,gold,9)
order.forEach((a,i)=>{let y=215+i*51;box(377,y-35,526,45,a.i?'#ffffff15':pink,13);txt(i+1,414,y,27,gold);oval(462,y-10,12,12,colors[a.i]);txt(a.name+(a.i?'':'   •   YOU'),495,y,25,W,0,'left');txt(a.time?a.time.toFixed(2)+' s':'LAP '+(1+floor(a.z/L)),872,y,24,W,0,'right')})
txt('R    /    RACE AGAIN',640,638,24,gold)
for(let i=0;i<190;i++)at(rand()*1280,rand()*720,1,()=>box(0,0,7,15,colors[i%8]),rand()*6)
}
}
reset()
let last=performance.now()
function frame(now){let dt=min(.08,(now-last)/1000);last=now;while(dt>0){update(min(dt,1/60),false);dt-=1/60}render();requestAnimationFrame(frame)}
if(['grid','race','lap','finish'].includes(shot)){
for(let i=0;i<10000&&!done&&p.z<({grid:0,race:145,lap:988,finish:2880})[shot];i++)update(1/60,true)
render()
globalThis.shotReady=true
}else requestAnimationFrame(frame)
