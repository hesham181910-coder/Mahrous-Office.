(()=>{"use strict";
const c=document.getElementById("floor"),ctx=c.getContext("2d"),$=id=>document.getElementById(id);
const teams=[["هندسة البرمجيات",9,"#64d9b5"],["الذكاء الاصطناعي",9,"#82adff"],["التصميم والرسوم",9,"#f08eb2"],["الصوت والتفاعل",9,"#e8c16d"],["ضمان الجودة",9,"#b19cff"],["الأنظمة والإصدار",9,"#69c9e7"],["مكاتب التخصص",72,"#83c6a0"],["Full-Stack",11,"#e5a66f"],["التنسيق والإدارة",14,"#e6d27b"]];
const zones=[{x:35,y:55,w:410,h:205},{x:475,y:55,w:410,h:205},{x:915,y:55,w:440,h:205},{x:35,y:285,w:410,h:175},{x:475,y:285,w:410,h:175},{x:915,y:285,w:440,h:175},{x:35,y:485,w:850,h:350},{x:915,y:485,w:205,h:350},{x:1150,y:485,w:205,h:350}];
const people=[];let id=0;
teams.forEach((t,gi)=>{const z=zones[gi],n=gi===6?18:gi===7?6:gi===8?7:6;for(let j=0;j<n;j++){let col=j%Math.max(3,Math.floor((z.w-36)/66)),row=Math.floor(j/Math.max(3,Math.floor((z.w-36)/66)));let x=z.x+28+col*66,y=z.y+68+row*82;people.push({id:++id,team:t[0],color:t[2],home:{x,y},x,y,tx:x,ty:y,phase:Math.random()*6,walk:0,task:["يكتب الكود","يراجع النتائج","يحلل البيانات","يصمم الواجهة","يختبر المهمة"][j%5],selected:false,filter:gi});}});
const supervisor={x:700,y:455,tx:700,ty:455,phase:0};let mode="work",last=0,chosen=null,patrolStep=0;
function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function drawDesk(x,y){round(x-22,y+17,46,7,3,"#8c674d");round(x-17,y+24,4,19,2,"#594635");round(x+13,y+24,4,19,2,"#594635");round(x-10,y-8,20,15,3,"#273f59","#91abc3");round(x-7,y-5,14,9,1,"#77c8d8");}
function human(p,t){let bob=Math.sin(t*.004+p.phase)*1.8,arm=Math.sin(t*.012+p.phase)*5;ctx.save();ctx.translate(p.x,p.y+bob);
ctx.fillStyle="#0006";ctx.beginPath();ctx.ellipse(0,26,18,5,0,0,Math.PI*2);ctx.fill();
// legs and shoes
round(-9,11,7,17,3,"#26384d");round(3,11,7,17,3,"#26384d");round(-11,25,11,5,2,"#182433");round(2,25,11,5,2,"#182433");
// torso
round(-13,-10,26,25,7,p.color);round(-15,-7,5,16,3,p.color);round(10,-7,5,16,3,p.color);
// neck and head
round(-4,-16,8,8,3,"#d99f78");ctx.fillStyle="#f0bd98";ctx.beginPath();ctx.arc(0,-25,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#4b3027";ctx.beginPath();ctx.arc(0,-29,11,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-10,-28,3,6);
ctx.fillStyle="#243042";ctx.beginPath();ctx.arc(-3,-25,1.2,0,Math.PI*2);ctx.arc(4,-25,1.2,0,Math.PI*2);ctx.fill();
// arms animate typing or swing when walking
ctx.strokeStyle="#e4b08b";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();if(p.walk>0.5){ctx.moveTo(-10,-3);ctx.lineTo(-15+arm*.5,8);ctx.moveTo(10,-3);ctx.lineTo(15-arm*.5,8);}else{ctx.moveTo(-10,-3);ctx.lineTo(-18,-1+arm*.18);ctx.lineTo(-12,5+arm*.22);ctx.moveTo(10,-3);ctx.lineTo(18,-1-arm*.18);ctx.lineTo(12,5-arm*.22);}ctx.stroke();
if(p.selected){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-8,22,0,Math.PI*2);ctx.stroke();}
ctx.restore();}
function room(z,name,color){round(z.x,z.y,z.w,z.h,16,"#1a2d40",color);ctx.fillStyle="#d9e8f8";ctx.font="bold 20px Tahoma";ctx.fillText(name,z.x+16,z.y+30);ctx.fillStyle="#8da5bf";ctx.font="13px Tahoma";ctx.fillText("مساحة عمل مفتوحة",z.x+16,z.y+50);}
function scene(t){ctx.clearRect(0,0,1400,900);ctx.fillStyle="#122235";ctx.fillRect(0,0,1400,900);
ctx.strokeStyle="#ffffff0a";ctx.lineWidth=1;for(let x=0;x<1400;x+=35){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,900);ctx.stroke()}for(let y=0;y<900;y+=35){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1400,y);ctx.stroke()}
teams.forEach((a,i)=>room(zones[i],a[0]+" · "+a[1],a[2]));
// common spaces
round(35,850,1320,35,9,"#31485c");ctx.fillStyle="#a9bed3";ctx.font="14px Tahoma";ctx.fillText("ممر الحركة الرئيسي",55,873);
round(1160,505,180,135,14,"#3b302b","#c18b61");ctx.fillStyle="#f2d3ad";ctx.font="bold 18px Tahoma";ctx.fillText("☕ ركن القهوة",1180,535);round(1190,555,115,42,8,"#7b5942");ctx.fillStyle="#f6dfbd";ctx.font="22px Tahoma";ctx.fillText("☕  ☕",1220,585);
round(1160,665,180,150,14,"#174b46","#59cbb1");ctx.fillStyle="#d7fff2";ctx.font="bold 18px Tahoma";ctx.fillText("🏓 بينج بونج",1180,695);round(1182,720,135,60,6,"#2d9a83","#e1fff4");ctx.fillStyle="#fff";ctx.fillRect(1247,720,3,60);
round(570,485,250,105,18,"#293c55","#7caeff");ctx.fillStyle="#e7f2ff";ctx.font="bold 19px Tahoma";ctx.fillText("قاعة الاجتماعات",590,515);round(615,535,160,35,18,"#61778d");ctx.fillStyle="#e4edf8";ctx.font="12px Tahoma";ctx.fillText("طاولة الاجتماع",655,558);
people.forEach(p=>{let hidden= $("department").value&&$("department").value!==p.team;if(hidden)return;let moving=Math.hypot(p.tx-p.x,p.ty-p.y)>2;p.walk=moving?1:0;p.x+=(p.tx-p.x)*.055;p.y+=(p.ty-p.y)*.055; if(!moving&&mode==="work")drawDesk(p.x,p.y);human(p,t);});
supervisor.x+=(supervisor.tx-supervisor.x)*.035;supervisor.y+=(supervisor.ty-supervisor.y)*.035;human({x:supervisor.x,y:supervisor.y,color:"#f4c76f",phase:0,walk:1,selected:false},t);
if(chosen){ctx.fillStyle="#fff";ctx.font="bold 15px Tahoma";ctx.fillText("متابعة: "+chosen.team+" — موظف "+chosen.id,40,885);}
requestAnimationFrame(scene);}
function setMode(m,msg){mode=m;$("status").textContent=({work:"عمل",meeting:"اجتماع",patrol:"جولة",coffee:"قهوة",ping:"بينج بونج"})[m];$("clock").textContent=msg;$("activity").textContent=msg;}
function home(){people.forEach(p=>{p.tx=p.home.x;p.ty=p.home.y});supervisor.tx=700;supervisor.ty=455;setMode("work","الفريق رجع إلى مكاتبه — يوم العمل مستمر.");}
$("work").onclick=home;
$("return").onclick=home;
$("meeting").onclick=()=>{people.forEach((p,i)=>{p.tx=630+(i%9)*17;p.ty=550+Math.floor(i/9)*7});supervisor.tx=700;supervisor.ty=520;setMode("meeting","بدأ الاجتماع: الموظفون بيتحركوا إلى قاعة الاجتماعات.");};
$("patrol").onclick=()=>{home();setMode("patrol","المشرف بدأ جولة متابعة بين الأقسام.");let route=[[240,260],[680,260],[1120,260],[240,450],[680,450],[1120,450],[700,600]];patrolStep=0;let hop=()=>{if(mode!=="patrol")return;let q=route[patrolStep++%route.length];supervisor.tx=q[0];supervisor.ty=q[1];setTimeout(hop,1800)};hop();};
$("coffee").onclick=()=>{people.forEach((p,i)=>{p.tx=1200+(i%5)*18;p.ty=565+Math.floor(i/5)*8});setMode("coffee","استراحة القهوة — الموظفون بيتجهوا لركن القهوة.");};
$("ping").onclick=()=>{people.forEach((p,i)=>{p.tx=1200+(i%5)*18;p.ty=735+Math.floor(i/5)*8});setMode("ping","استراحة البينج بونج — الفريق بيتجه لمنطقة اللعب.");};
$("department").onchange=()=>{$("visible").textContent=$("department").value?people.filter(p=>p.team===$("department").value).length:people.length;};
c.addEventListener("click",e=>{let r=c.getBoundingClientRect(),x=(e.clientX-r.left)*1400/r.width,y=(e.clientY-r.top)*900/r.height,best=null,d=1e9;people.forEach(p=>{let n=Math.hypot(p.x-x,p.y-y);if(n<d){d=n;best=p}});if(best&&d<40){if(chosen)chosen.selected=false;chosen=best;best.selected=true;$("person").innerHTML="<b>"+best.team+"</b><br>الموظف رقم "+best.id+"<br>المهمة الحالية: "+best.task+"<br>الحالة: "+(best.walk?"في طريقه":"يعمل على مكتبه");}});
teams.forEach(t=>{let d=document.createElement("div");d.className="teamrow";d.innerHTML="<span>"+t[0]+"</span><b>"+t[1]+"</b>";$("teams").appendChild(d);});
requestAnimationFrame(scene);
})();