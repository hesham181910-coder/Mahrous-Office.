(() => {
  "use strict";
  const root = document.querySelector("main");
  const oldLayout = document.querySelector(".layout");
  if (!root || !oldLayout) return;
  const section = document.createElement("section");
  section.className = "panel";
  section.style.marginBottom = "16px";
  section.innerHTML = `
    <div class="panel-head"><h3>🏢 المكتب الحي — محاكاة 151 دورًا</h3><small id="worldState">جاهز</small></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
      <button type="button" id="worldMeeting">🤝 استدعاء اجتماع</button>
      <button type="button" id="worldPatrol">🕵️ جولة المشرف</button>
      <button type="button" id="worldReturn">↩ إعادة الجميع للمكاتب</button>
      <button type="button" id="worldCoffee">☕ استراحة القهوة</button>
      <button type="button" id="worldPing">🏓 بينج بونج</button>
      <label style="display:flex;align-items:center;gap:6px">تتبع دور:
        <select id="worldSelect" style="max-width:220px;background:#17263b;color:#edf4ff;border:1px solid #405773;border-radius:8px;padding:8px">
          <option value="">اختر دورًا</option>
        </select>
      </label>
      <button type="button" id="worldStop">إيقاف التتبع</button>
    </div>
    <div style="position:relative;background:#0d1826;border:1px solid #2a3b53;border-radius:12px;overflow:hidden">
      <canvas id="mahrousWorld" aria-label="محاكاة حركة أدوار فريق محروس" style="display:block;width:100%;height:520px;touch-action:pan-y"></canvas>
      <div style="position:absolute;bottom:10px;right:12px;padding:6px 9px;border-radius:8px;background:#091321dd;color:#c9d9eb;font-size:11px" id="worldHint">اضغط على أي شخصية لتتبعها</div>
    </div>
    <p class="notice" style="margin-bottom:0">هذه محاكاة بصرية للأدوار التنظيمية الـ151 وليست دليلًا على وجود 151 وكيل ذكاء اصطناعي متصل. حالة الوكلاء الفعلية تُعرض فقط من مصدر تشغيل موثّق. لا يوجد نظام بونص أو مكافآت مالية للموظفين؛ التقييم يعتمد على جودة العمل وقبوله فقط.</p>`;
  root.insertBefore(section, oldLayout);
  const canvas = section.querySelector("#mahrousWorld"), ctx = canvas.getContext("2d");
  const state = section.querySelector("#worldState"), hint = section.querySelector("#worldHint");
  const select = section.querySelector("#worldSelect");
  const W=1200,H=650;
  const groups=[
    {name:"هندسة البرمجيات",count:9,x:65,y:75,w:300,h:185,c:"#62d9b5"},
    {name:"الذكاء الاصطناعي",count:9,x:390,y:75,w:300,h:185,c:"#7caeff"},
    {name:"التصميم والرسوم",count:9,x:715,y:75,w:300,h:185,c:"#f18bb0"},
    {name:"الصوت والتفاعل",count:9,x:65,y:290,w:300,h:150,c:"#e7bd69"},
    {name:"ضمان الجودة",count:9,x:390,y:290,w:300,h:150,c:"#a895ff"},
    {name:"الأنظمة والإصدار",count:9,x:715,y:290,w:300,h:150,c:"#65c9e8"},
    {name:"مكاتب التخصص",count:72,x:65,y:465,w:625,h:125,c:"#83c6a0"},
    {name:"Full-Stack",count:11,x:715,y:465,w:145,h:125,c:"#e0a56d"},
    {name:"التنسيق والإدارة",count:14,x:885,y:465,w:130,h:125,c:"#e6d07a"}
  ];
  const names=groups.flatMap(g=>Array.from({length:g.count},(_,i)=>({group:g.name,index:i+1,color:g.c,home:{x:g.x+18+(i%9)*29,y:g.y+38+Math.floor(i/9)*24}})));
  const people=names.map((p,i)=>({...p,id:i+1,x:p.home.x,y:p.home.y,tx:p.home.x,ty:p.home.y,phase:i*.73}));
  const supervisor={id:0,x:600,y:275,tx:600,ty:275,color:"#ffffff",name:"المشرف",phase:0};
  let selected=null, follow=false, mode="work", last=0, score=0;
  groups.forEach(g=>{const o=document.createElement("option");o.value=g.name;o.textContent=g.name+" ("+g.count+")";select.appendChild(o);});
  const resize=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);};
  function room(x,y,w,h,label,color){ctx.fillStyle="#17283b";ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,y,w,h,14);ctx.fill();ctx.stroke();ctx.fillStyle="#d8e7f8";ctx.font="bold 15px Tahoma";ctx.fillText(label,x+12,y+23);}
  function draw(){
    ctx.clearRect(0,0,W,H);ctx.fillStyle="#0d1826";ctx.fillRect(0,0,W,H);
    ctx.strokeStyle="#ffffff0b";ctx.lineWidth=1;for(let x=0;x<W;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    groups.forEach(g=>room(g.x,g.y,g.w,g.h,g.name+" · "+g.count,g.c));
    room(1035,75,140,150,"غرفة الاجتماع","#70b8ff");room(1035,255,140,115,"☕ القهوة","#d7a16d");room(1035,400,140,150,"🏓 بينج بونج","#59d6b0");
    if(follow&&selected){const p=people[selected-1];ctx.save();ctx.translate(W/2-p.x,H/2-p.y);ctx.globalAlpha=.16;ctx.fillStyle="#7caeff";ctx.beginPath();ctx.arc(p.x,p.y,110,0,Math.PI*2);ctx.fill();ctx.restore();}
    people.forEach(p=>{ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,selected===p.id?8:4.2,0,Math.PI*2);ctx.fill();if(selected===p.id){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,13,0,Math.PI*2);ctx.stroke();}});
    ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(supervisor.x,supervisor.y,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#e7bd69";ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle="#fff";ctx.font="bold 12px Tahoma";ctx.fillText("المشرف",supervisor.x+13,supervisor.y+4);
    if(mode==="meeting"){ctx.fillStyle="#fff";ctx.font="bold 16px Tahoma";ctx.fillText("اجتماع الفريق",1045,205);}
    if(mode==="coffee"||mode==="ping"){ctx.fillStyle="#fff";ctx.font="bold 15px Tahoma";ctx.fillText(mode==="coffee"?"استراحة القهوة":"مباراة ودية",1045,350);}
  }
  function frame(t){const dt=Math.min((t-last)/16.67||1,2);last=t;for(const p of people){p.x+=(p.tx-p.x)*Math.min(.045*dt,1);p.y+=(p.ty-p.y)*Math.min(.045*dt,1);}supervisor.x+=(supervisor.tx-supervisor.x)*.06;supervisor.y+=(supervisor.ty-supervisor.y)*.06;draw();requestAnimationFrame(frame);}
  function moveTo(target){people.forEach((p,i)=>{p.tx=target.x+(i%12)*7;p.ty=target.y+Math.floor(i/12)*6;});}
  function work(){mode="work";people.forEach(p=>{p.tx=p.home.x;p.ty=p.home.y;});state.textContent="الفريق في أماكن العمل";hint.textContent="اضغط على أي شخصية لتتبعها";}
  section.querySelector("#worldMeeting").onclick=()=>{mode="meeting";moveTo({x:1080,y:115});supervisor.tx=1100;supervisor.ty=170;state.textContent="اجتماع تجريبي — انتقال الشخصيات إلى غرفة الاجتماع";};
  section.querySelector("#worldPatrol").onclick=()=>{mode="patrol";people.forEach(p=>{p.tx=p.home.x;p.ty=p.home.y;});const route=[{x:210,y:270},{x:540,y:270},{x:865,y:270},{x:540,y:440},{x:1080,y:390}];let i=0;const hop=()=>{if(mode!=="patrol")return;supervisor.tx=route[i%route.length].x;supervisor.ty=route[i%route.length].y;i++;setTimeout(hop,1800);};hop();state.textContent="المشرف يقوم بجولة تفقدية";};
  section.querySelector("#worldReturn").onclick=()=>{work();supervisor.tx=600;supervisor.ty=275;};
  section.querySelector("#worldCoffee").onclick=()=>{mode="coffee";moveTo({x:1080,y:295});state.textContent="استراحة القهوة — حركة تجريبية";};
  section.querySelector("#worldPing").onclick=()=>{mode="ping";moveTo({x:1080,y:455});state.textContent="استراحة بينج بونج — مباراة تجريبية";score++;hint.textContent="عدد مرات بدء المباراة: "+score;};
  select.onchange=()=>{const g=select.value;if(!g){selected=null;return;}const p=people.find(p=>p.group===g);if(p){selected=p.id;follow=true;hint.textContent="تتبع دور "+p.id+" — "+p.group;}};
  section.querySelector("#worldStop").onclick=()=>{follow=false;selected=null;select.value="";hint.textContent="تم إيقاف التتبع";};
  canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;let best=null,dist=Infinity;people.forEach(p=>{const d=Math.hypot(p.x-x,p.y-y);if(d<dist){dist=d;best=p;}});if(best&&dist<30){selected=best.id;follow=true;hint.textContent="تتبع دور "+best.id+" — "+best.group;select.value=best.group;}});
  new ResizeObserver(resize).observe(canvas);resize();work();requestAnimationFrame(frame);
})();