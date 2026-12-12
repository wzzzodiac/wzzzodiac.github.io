'use strict';
(() => {
 const fx=window.Playground,frequency=document.querySelector('#frequency'),capture=document.querySelector('#capture-signal'),wave=document.querySelector('#wave'),wc=wave.getContext('2d'),canvas=document.querySelector('#stars'),ctx=canvas.getContext('2d');
 let value=96,quality=0,decoded=false,replied=false,frame=0,last=0,w=0,h=0;let seed=216;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const stars=Array.from({length:580},()=>({x:random(),y:random(),r:random()*1.1+.25,a:random()*.55+.15,p:random()*6.28}));
 function drawWave(time=0){wc.fillStyle='#071519';wc.fillRect(0,0,800,220);wc.strokeStyle='#97c2a51c';wc.lineWidth=1;for(let x=0;x<800;x+=40){wc.beginPath();wc.moveTo(x,0);wc.lineTo(x,220);wc.stroke()}for(let y=0;y<220;y+=40){wc.beginPath();wc.moveTo(0,y);wc.lineTo(800,y);wc.stroke()}wc.beginPath();for(let x=0;x<=800;x+=2){const t=x/800,noise=Math.sin(x*1.87+time*.004)*Math.sin(x*.47)*Math.cos(x*.91+time*.003),carrier=Math.sin(t*40+time*.002);const y=110+noise*(1-quality)*65+carrier*quality*55;if(x)wc.lineTo(x,y);else wc.moveTo(x,y)}wc.strokeStyle=quality>.96?'#d6efb2':'#85baa1';wc.lineWidth=2;wc.stroke()}
 function draw(time=0){ctx.clearRect(0,0,w,h);for(const s of stars){ctx.globalAlpha=s.a*(fx.isOn() ? .8+.2*Math.sin(time*.0004+s.p):1);ctx.fillStyle=s.a>.62?'#ffe9c9':'#b0c9ed';ctx.fillRect(s.x*w,s.y*h,s.r*1.1,s.r*1.1)}ctx.globalAlpha=1;if(document.querySelector('#signal').open)drawWave(time)}
 function loop(time){frame=0;if(time-last>33){draw(time);last=time}if(fx.isOn())frame=requestAnimationFrame(loop)}
 function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw()}
 function policy(){cancelAnimationFrame(frame);frame=0;draw();drawWave();if(fx.isOn())frame=requestAnimationFrame(loop)}
 addEventListener('resize',resize);fx.subscribe(policy);resize();policy();
 function tune(){value=Number(frequency.value);const delta=Math.abs(value-108.3);quality=Math.max(0,1-delta/5);document.querySelector('#frequency-value').textContent=value.toFixed(1);const matched=delta<=.15;document.querySelector('#quality-label').textContent=matched?'Signal locked.':quality>.5?'Almost tuned.':'Check the logbook for a clue.';document.querySelector('#quality-value').textContent=Math.round(quality*100)+'%';frequency.setAttribute('aria-valuetext',`${value.toFixed(1)}, ${matched?'signal stable':'noise'}`);capture.disabled=!matched||decoded;drawWave()}
 frequency.addEventListener('input',tune);capture.addEventListener('click',()=>{if(capture.disabled)return;decoded=true;capture.disabled=true;capture.textContent='Signal recovered ✓';document.querySelector('#decoded').hidden=false;document.querySelector('#reply-choices').disabled=false;document.querySelector('#reply-lock').textContent='Choose what they hear.';document.querySelector('#connection-state').textContent='Ready to reply.';fx.animate(document.querySelector('#decoded'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}])});
 const form=document.querySelector('#reply-form'),send=document.querySelector('#send-reply');form.addEventListener('change',()=>send.disabled=!decoded||replied||!form.querySelector('input:checked'));
 form.addEventListener('submit',e=>{e.preventDefault();if(!decoded||replied||!form.querySelector('input:checked'))return;replied=true;const choice=form.querySelector('input:checked').value;send.disabled=true;document.querySelector('#reply-choices').disabled=true;send.textContent='Reply transmitted ✓';const final=document.querySelector('#final-message');final.replaceChildren();const label=document.createElement('small');label.textContent='REPLY RECEIVED / END';const text=document.createElement('span');text.textContent=choice==='listening'?'THANK YOU. LEAVE A LIGHT ON.':'THEN WHO IS TYPING?';final.append(label,text);final.hidden=false;document.querySelector('#connection-state').textContent='The carrier has gone quiet.';fx.animate(final,[{opacity:0},{opacity:1}],{duration:900})});
 document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>b.classList.add('visited')));
 document.querySelector('#reset-receiver').addEventListener('click',()=>{decoded=false;replied=false;frequency.value='96';capture.textContent='Capture signal';document.querySelector('#decoded').hidden=true;document.querySelector('#final-message').hidden=true;document.querySelector('#reply-choices').disabled=true;document.querySelector('#reply-lock').textContent='Recover the signal first.';send.disabled=true;send.textContent='Transmit reply ↗';form.reset();document.querySelector('#connection-state').textContent='Unknown signal detected.';document.querySelectorAll('[data-room]').forEach(b=>b.classList.remove('visited'));tune()});tune();

 // The satellite follows the observer only while the receiver is visible.
 const probe=document.querySelector('.probe'),main=document.querySelector('#main');
 function center(){probe.style.transform='none'}
 main.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!fx.isOn())return;
  probe.style.transform='translate('+((e.clientX/innerWidth-.5)*24)+'px,'+((e.clientY/innerHeight-.5)*18)+'px)';
 });
 main.addEventListener('pointerleave',center);
 fx.subscribe(center);
 document.querySelectorAll('dialog').forEach(room=>{
  room.addEventListener('toggle',()=>{
   if(room.open)fx.animate(room,[{transform:'translateX(100%)'},{transform:'translateX(0)'}],{duration:420});
  });
 });
})();
