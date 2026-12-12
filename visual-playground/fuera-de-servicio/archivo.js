'use strict';
(() => {
 const fx=window.Playground,stage=document.querySelector('#device-stage'),tabs=[...document.querySelectorAll('[data-device]')],panel=document.querySelector('#device-panel');
 const defs='<defs><linearGradient id="metal" x2=".8" y2="1"><stop stop-color="#f1f1dc"/><stop offset=".3" stop-color="#abb7b5"/><stop offset=".55" stop-color="#e0e4d6"/><stop offset="1" stop-color="#677b7b"/></linearGradient><linearGradient id="edge" x2="0" y2="1"><stop stop-color="#9faaa4"/><stop offset="1" stop-color="#394444"/></linearGradient><radialGradient id="disc"><stop stop-color="#415779"/><stop offset=".3" stop-color="#c8eaef"/><stop offset=".55" stop-color="#a27aab"/><stop offset=".75" stop-color="#b7e5d1"/><stop offset="1" stop-color="#627d9a"/></radialGradient><radialGradient id="glass"><stop stop-color="#548496"/><stop offset=".22" stop-color="#171e28"/><stop offset=".45" stop-color="#48617a"/><stop offset=".65" stop-color="#0b121b"/><stop offset=".86" stop-color="#233440"/><stop offset="1" stop-color="#030b10"/></radialGradient></defs>';

 // All finishes and markings stay in the local drawing. No bitmap textures.
 const finishes=`<linearGradient id="alloy" x2=".95" y2=".23">
  <stop stop-color="#b1b5b4"/><stop offset=".09" stop-color="#eceeea"/>
  <stop offset=".35" stop-color="#f8f9f4"/><stop offset=".63" stop-color="#c1c6c5"/>
  <stop offset=".85" stop-color="#e1e4e0"/><stop offset="1" stop-color="#acb3b0"/>
 </linearGradient>
 <linearGradient id="rim">
  <stop stop-color="#4a5050"/><stop offset=".025" stop-color="#9ca09f"/><stop offset=".06" stop-color="#747b79"/>
  <stop offset=".43" stop-color="#969c9a"/><stop offset=".91" stop-color="#535957"/><stop offset=".977" stop-color="#757b79"/><stop offset="1" stop-color="#353937"/>
 </linearGradient>
 <linearGradient id="keys" x2=".14" y2=".96"><stop stop-color="#f2f4ee"/><stop offset=".6" stop-color="#bec2c0"/><stop offset="1" stop-color="#e9ede8"/></linearGradient>
 <linearGradient id="chrome" x2=".39" y2="1"><stop stop-color="#fff"/><stop offset=".29" stop-color="#8f9796"/><stop offset=".48" stop-color="#e6e9e9"/><stop offset=".63" stop-color="#c6cecb"/><stop offset="1" stop-color="#5a6262"/></linearGradient>
 <linearGradient id="coating" x2=".94" y2=".36"><stop stop-color="#e0e6ea" stop-opacity=".36"/><stop offset=".41" stop-color="#fafafa" stop-opacity=".1"/><stop offset=".42" stop-color="#000818" stop-opacity=".22"/><stop offset="1" stop-color="#212838" stop-opacity=".1"/></linearGradient>
 <pattern id="finish" width="1" height="2.5" patternUnits="userSpaceOnUse"><path d="M0 0h1" stroke="#525754" opacity=".14"/></pattern>
 <pattern id="grip" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M1 0v6" stroke="#121818" stroke-width="1.8"/></pattern>
 <pattern id="vents" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="#222725"/></pattern>
 <filter id="soft" x="-35%" y="-70%" width="170%" height="270%"><feGaussianBlur stdDeviation="21"/></filter>
 <filter id="near" x="-25%" y="-50%" width="150%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>`;
 const screw=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="5.2" fill="#454b4d"/><circle r="4.3" fill="url(#chrome)"/><path d="M-2.6 0h5.2M0-2.6v5.2" stroke="#444b4c" stroke-width="1.5" transform="rotate(-27)"/></g>`;
 const shadow=(x,y,w,h,rx)=>`<g class="layer layer-base shade">
   <rect x="${x+4}" y="${y+48}" width="${w}" height="${h}" rx="${rx}" fill="#181e20" filter="url(#soft)"/>
   <rect x="${x-4}" y="${y+30}" width="${w}" height="${h}" rx="${rx}" fill="#1e2224" filter="url(#near)"/>
 </g>`;
 const board='<g class="layer layer-base"><rect x="205" y="179" width="490" height="310" rx="27" fill="url(#edge)" stroke="#a9b7ad"/><rect x="220" y="194" width="460" height="280" rx="20" fill="#245442"/><g stroke="#9f9b58" fill="none" stroke-width="2"><path d="M240 220h160v45h245M245 240h130v70h270M245 330h80v80h270M250 430h190v-75h200M550 210v220M580 240v180"/></g><g fill="#151f22" stroke="#718276"><rect x="257" y="275" width="70" height="44"/><rect x="480" y="340" width="56" height="70"/><rect x="570" y="250" width="65" height="40"/></g><g fill="#d6b569"><circle cx="247" cy="210" r="4"/><circle cx="655" cy="210" r="4"/><circle cx="247" cy="450" r="4"/><circle cx="655" cy="450" r="4"/></g></g>';
 const pager=`${board}<g class="layer layer-mid"><rect x="260" y="237" width="370" height="165" rx="10" fill="#455b43"/><rect x="280" y="255" width="330" height="95" fill="#8d9d76"/><path d="M300 375h270" stroke="#b8a84d" stroke-width="5"/></g><g class="layer layer-top"><rect x="196" y="170" width="500" height="301" rx="45" fill="#273e37" stroke="#93a697" stroke-width="3"/><rect x="214" y="185" width="464" height="260" rx="32" fill="#344e44" stroke="#536d61"/><text x="245" y="223" fill="#a3b69b" font-family="monospace" font-size="16" letter-spacing="3">BIP / 02</text><rect x="242" y="244" width="405" height="117" rx="9" fill="#15251c"/><rect class="screen-glow" x="251" y="253" width="387" height="99" rx="5" fill="#c2cf97"/><g class="screen-text" fill="#263c25" font-family="monospace"><text x="270" y="283" font-size="15">NEW MESSAGE</text><text x="270" y="324" font-size="29">RUNNING LATE.</text></g><rect x="492" y="387" width="67" height="35" rx="14" fill="#ff6123" stroke="#111a16" stroke-width="2"/><rect x="575" y="387" width="67" height="35" rx="14" fill="url(#keys)" stroke="#192722" stroke-width="2"/><path d="m514 405 12-7 12 7m58-5 12 7 12-7" fill="none" stroke="#24372c" stroke-width="2"/><circle class="led" cx="256" cy="406" r="5"/><rect x="231" y="168" width="47" height="6" rx="3" fill="#222c29"/><path d="M253 253h383L464 352H253Z" fill="#fff" opacity=".14"/><rect x="282" y="387" width="93" height="37" rx="8" fill="url(#vents)"/><path d="M610 218v-5m6 5v-8m6 8v-11m6 11v-14" stroke="#cfddcd" stroke-width="3"/>${screw(222,239)}${screw(665,239)}</g>`;
 const camera=`${board}<g class="layer layer-mid"><rect x="240" y="210" width="410" height="228" rx="10" fill="#353834"/><rect x="270" y="230" width="105" height="175" fill="#5d6457"/><circle cx="495" cy="326" r="91" fill="#0d1618" stroke="#7b8d78" stroke-width="6"/><circle cx="495" cy="326" r="49" fill="#173331"/></g><g class="layer layer-top"><rect x="202" y="174" width="490" height="300" rx="26" fill="url(#alloy)" stroke="#cad2c4" stroke-width="2"/><rect x="204" y="176" width="486" height="296" rx="24" fill="url(#finish)" stroke="#f8fcf8" stroke-width="2"/><rect x="223" y="228" width="80" height="211" rx="12" fill="#27302e"/><rect x="232" y="235" width="63" height="197" rx="8" fill="url(#grip)"/><rect x="251" y="189" width="96" height="29" rx="4" fill="#d1d8c5"/><path d="M260 195h76m-76 7h76m-76 7h76" stroke="#788c7a"/><rect x="579" y="193" width="74" height="44" rx="5" fill="#233534"/><rect class="screen-glow" x="589" y="201" width="54" height="28" fill="#abc196"/><text class="screen-text" x="601" y="222" fill="#2e472e" font-size="16" font-family="monospace">24</text><circle cx="481" cy="335" r="101" fill="#223331" stroke="url(#chrome)" stroke-width="8"/><circle cx="481" cy="335" r="84" fill="#131d20" stroke="#536959" stroke-width="5"/><circle cx="481" cy="335" r="77" fill="none" stroke="#778182" stroke-dasharray="1 3" stroke-width="6"/><circle cx="481" cy="335" r="67" fill="url(#glass)" stroke="#8a9a85"/><circle cx="481" cy="335" r="48" stroke="#546471" stroke-width="2" fill="none"/><circle cx="481" cy="335" r="29" stroke="#536471" stroke-width="2" fill="#0c1419"/><circle cx="481" cy="335" r="18" stroke="#546875" stroke-width="1" fill="#151d2b"/>
 <path d="M436 350a47 47 0 0 1 36-61" stroke="#93d4e5" stroke-width="2" opacity=".65" fill="none"/>
 <path d="M539 346a63 63 0 0 1-56 49" stroke="#9c71cf" stroke-width="5" opacity=".7" fill="none"/>
 <circle cx="466" cy="314" r="6" fill="#eff3ff" opacity=".75"/><circle cx="474" cy="321" r="3" fill="#d2edff"/>
 <ellipse cx="459" cy="309" rx="18" ry="11" fill="#bfedea" opacity=".24"/><rect x="366" y="196" width="48" height="21" rx="5" fill="#182329"/><rect x="373" y="200" width="34" height="13" rx="2" fill="url(#glass)"/><text x="600" y="441" fill="#2c3b39" font-size="10">35 mm</text><text x="590" y="423" fill="#334c40" font-size="25" font-family="monospace">C-03</text><rect x="373" y="155" width="88" height="20" rx="6" fill="#ff6328"/><circle class="led" cx="614" cy="261" r="4"/>${screw(219,190)}${screw(675,190)}${screw(675,456)}</g>`;

 // A single painted optical disc catches a different band of color as it spins.
 const band=['#282843','#6977b1','#c4cedc','#d2eef5','#7fd9e4','#4d83be','#4b4d99','#857fc2','#d3c8ed','#dca7c4','#9c578b','#49396e','#363359','#222b4a'];
 const rays=Array.from({length:192},(_,i)=>{
   const a=i/96*180;
   const mix=(Math.cos(a*Math.PI/45)+1)*.5*(band.length-1);
   const from=parseInt(band[Math.floor(mix)].slice(1),16),to=parseInt(band[Math.ceil(mix)].slice(1),16);
   const rgb=[16,8,0].map(k=>Math.round((from>>k&255)*(1-mix%1)+(to>>k&255)*(mix%1)));
   return `<path d="M0 0V-139L-5.8 -139Z" transform="rotate(${a})" fill="rgb(${rgb})"/>`;
 }).join('');
 const record=`<g class="disc">
  <g transform="translate(507 326)">
    <circle r="143" fill="#2f3659" stroke="#90a5d2" stroke-width="2"/>${rays}
    <circle r="137" fill="none" stroke="#c3d1ff" stroke-width="1.5"/>
    <circle r="129" fill="none" stroke="#24283e" stroke-width=".8"/>
    ${Array.from({length:32},(_,i)=>`<circle r="${55+i*2.35}" stroke="#0f1232" stroke-opacity=".14" stroke-width=".8" fill="none"/>`).join('')}
    <circle r="51" fill="#e1dfef" fill-opacity=".4" stroke="#473d6b" stroke-width="3"/>
    <circle r="45" fill="none" stroke="#36325b"/><circle r="37" fill="url(#chrome)" stroke="#333949" stroke-width="2"/>
    <circle r="23" fill="url(#rim)" stroke="#272931" stroke-width="3"/>
    <circle r="16" fill="#111820" stroke="#a8adbc" stroke-width="2"/>
    <path d="M-10-9H8V8H-10Z" fill="#0b1014"/>
    <path d="M2-128v10m4-10v10m4-10v10" stroke="#edeef3" stroke-width="2"/>
  </g>
 </g>`;
 const md=`${shadow(142,136,556,383,30)}
 <g class="layer layer-base">
  <rect x="142" y="160" width="556" height="383" rx="30" fill="url(#rim)" stroke="#484e4a" stroke-width="2"/>
  <rect x="142" y="154" width="556" height="383" rx="30" fill="url(#rim)" stroke="#3a4141"/>
  <rect x="142" y="143" width="556" height="383" rx="30" fill="#39433e"/>
  <rect x="155" y="156" width="525" height="357" rx="18" fill="#285751"/>
  <path d="M168 460H473V307H298V176M168 453H466V316H295V186M438 482H650V358H513V190H609M444 491H658V349H525V200H620" fill="none" stroke="#d4ae5e" stroke-width="3"/>
  <rect x="243" y="348" width="102" height="80" fill="#171d20" stroke="#c6ad73" stroke-width="6" stroke-dasharray="3 4"/>
  <rect x="189" y="529" width="94" height="10" rx="4" fill="#282d2e"/>
  <g fill="#e0e2d9"><path d="M204 523h85v3h-85Z"/><circle cx="624" cy="530" r="7"/></g>
  <circle cx="624" cy="530" r="5" fill="#161c1d"/>
  <rect x="475" y="524" width="78" height="12" rx="3" fill="url(#grip)"/>
 </g>
 <g class="layer layer-mid">
  <rect x="214" y="159" width="458" height="334" rx="17" fill="#2b3034" stroke="#777e82" stroke-width="4"/>
  <rect x="214" y="211" width="80" height="238" rx="8" fill="url(#keys)"/>
  <circle cx="507" cy="326" r="151" fill="#101214" stroke="#9fa4ac"/>
  ${record}
 </g>
 <g class="layer layer-top">
  <path fill-rule="evenodd" d="M172 136H668Q698 136 698 166V489Q698 519 668 519H172Q142 519 142 489V166Q142 136 172 136ZM507 187a139 139 0 1 0 .1 0Z" fill="url(#alloy)" stroke="#838986" stroke-width="2"/>
  <rect x="144" y="138" width="552" height="379" rx="28" fill="url(#finish)" stroke="#ffffffe0" stroke-width="2"/>
  <path d="M327 138V516M150 386H327" stroke="#8d9391" stroke-width="1.5"/>
  <path d="M329 139V515M151 388H327" stroke="#fff"/>
  <g fill="none" stroke="#2b3033"><circle cx="507" cy="326" r="157" stroke="url(#chrome)" stroke-width="13"/><circle cx="507" cy="326" r="151" stroke-width="5"/><circle cx="507" cy="326" r="144" stroke="#1b222a" stroke-width="12"/></g>
  <circle cx="507" cy="326" r="139" fill="url(#coating)" stroke="#65738a" stroke-width="1.6"/>
  <g fill="#262b2c">
   <text x="169" y="195" font-size="29" font-weight="700" letter-spacing="-.5">MD–01</text>
   <text x="170" y="211" font-size="8.5" letter-spacing="2">MINIDISC PLAYER</text>
   <rect x="165" y="235" width="139" height="81" rx="9" stroke="#909796" stroke-width="3"/>
   <rect class="screen-glow" x="172" y="242" width="125" height="67" rx="4"/>
   <g class="screen-text"><text x="180" y="263" font-size="11">TRACK 01</text><text x="180" y="295" font-size="24">PLAY ▷</text></g>
   <path d="M172 242H297L216 309H172Z" fill="#fff" opacity=".12"/>
   <circle class="led" cx="175" cy="345" r="5.4" stroke="#9c9f96" stroke-width="2.3"/>
   <text x="186" y="348" font-size="9">REC</text>
   <rect x="240" y="332" width="63" height="28" rx="8" fill="url(#vents)"/>
   <text x="175" y="485" font-size="9" letter-spacing="1.9">STEREO</text>
   <text x="355" y="496" font-size="9" letter-spacing="1.2">74 MIN</text>
   <text x="615" y="496" font-size="9" letter-spacing="1.2">DIGITAL</text>
  </g>
  ${['M-5-8 8 0-5 8Z','M-6-7H6V7H-6Z','M-6-7H-2V7H-6ZM2-7H6V7H2Z'].map((shape,i)=>`<g transform="translate(${188+48*i} 435)"><circle r="21" fill="#42484b"/><circle cy="-3" r="19" fill="${i===0?'#ff5119':'url(#keys)'}" stroke="#a3a39d"/><path transform="translate(0 -3)" d="${shape}" fill="#1b2225"/></g>`).join('')}
  <rect x="171" y="130" width="61" height="8" rx="3" fill="#505552"/><rect x="174" y="128" width="55" height="7" rx="3" fill="url(#chrome)"/>
  ${screw(158,153)}${screw(682,153)}${screw(158,502)}${screw(682,502)}
 </g>`;
 // Namespace paint references so hidden SVGs cannot shadow visible artwork.
 for(const [id,art] of Object.entries({md,pager,camera})){
   const content=id==='md'?art:`<g transform="translate(-79 -19) scale(1.11)">${shadow(205,163,490,300,30)}${art}</g>`;
   const svg=`<svg viewBox="0 0 840 676" aria-hidden="true">${defs.replace('</defs>',finishes+'</defs>')}<g class="carrier">${content}</g></svg>`
     .replace(/id="(\w+)"/g,(_,n)=>`id="${id}-${n}"`)
     .replace(/url\(#(\w+)\)/g,(_,n)=>`url(#${id}-${n})`);
   document.querySelector(`[data-art="${id}"]`).innerHTML=svg;
 }
 const items={md:{name:'MD-01',category:'Portable audio',label:'Silver MiniDisc player with separable illustrated layers',facts:[['Medium','A tiny disc'],['Ritual','Recording a mixtape'],['Missing','The cable']],message:'Playing'},pager:{name:'BIP-02',category:'Urgent messages',label:'Green pager with separable illustrated layers',facts:[['Medium','A green screen'],['Ritual','Wait for a beep'],['Missing','Patience']],message:'New message: RUNNING LATE.'},camera:{name:'C-03',category:'Pocket photography',label:'Silver compact camera with separable illustrated layers',facts:[['Medium','A roll of film'],['Ritual','Trust the framing'],['Missing','The lens cap']],message:'24 shots left'}};
 let current='md',exploded=false,powered=false;
 const power=document.querySelector('#power'),explode=document.querySelector('#explode');
 const archive=document.querySelector('.archive');
 function sync(){
   stage.classList.toggle('exploded',exploded);
   stage.classList.toggle('powered',powered);
   explode.setAttribute('aria-pressed',String(exploded));
   explode.querySelector('.action').textContent=exploded?'Put together':'Take apart';
   power.setAttribute('aria-pressed',String(powered));
   power.querySelector('.action').textContent=powered?'Power off':'Power on';
   document.querySelector('#view-state').textContent=exploded?'Layers separated':'Assembled';
   document.querySelector('#device-message').textContent=powered?items[current].message:'';
 }
 function choose(id,focus=false){
   const previous=tabs.findIndex(t=>t.dataset.device===current);
   const index=tabs.findIndex(t=>t.dataset.device===id);
   if(focus)tabs[index].focus({preventScroll:true});
   if(archive.dataset.id===id)return;
   current=id;exploded=false;powered=false;
   const item=items[id];
   archive.dataset.id=id;
   tabs.forEach((t,i)=>{
     t.setAttribute('aria-selected',String(index===i));
     t.tabIndex=index===i?0:-1;
   });
   document.querySelector('#object-number').textContent=`Object 00${index+1}`;
   panel.setAttribute('aria-labelledby',tabs[index].id);
   document.querySelectorAll('[data-art]').forEach(el=>el.hidden=el.dataset.art!==id);
   for(const k of ['name','category'])document.querySelector('#device-'+k).textContent=item[k];
   stage.setAttribute('aria-label',item.label);
   document.querySelector('#device-facts').replaceChildren(...item.facts.map(([key,value])=>{
     const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');
     th.scope='row';th.textContent=key;td.textContent=value;
     tr.append(th,td);return tr;
   }));
   sync();
   if(previous!==index){
     const dir=Math.sign(index-previous);
     fx.animate(stage.querySelector(`[data-art="${id}"]`),[
       {transform:`translateX(${dir*16}%) rotate(${dir*4}deg)`,opacity:0},
       {opacity:1,offset:.46},
       {transform:'none',opacity:1}
     ],{duration:500});
   }
 }
 tabs.forEach(t=>t.addEventListener('click',()=>choose(t.dataset.device)));
 document.querySelector('.archive-tabs').addEventListener('keydown',e=>{
   const i=tabs.indexOf(document.activeElement);
   const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
   if(Number.isInteger(next)){e.preventDefault();choose(tabs[next].dataset.device,true)}
 });
 explode.addEventListener('click',()=>{exploded=!exploded;sync()});
 power.addEventListener('click',()=>{powered=!powered;sync()});
 let frame=0,rx=0,ry=0;const reset=()=>{cancelAnimationFrame(frame);frame=0;stage.style.setProperty('--rx','0deg');stage.style.setProperty('--ry','0deg')};stage.addEventListener('pointermove',e=>{if(!fx.isOn()||e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();rx=(.5-(e.clientY-r.top)/r.height)*7;ry=((e.clientX-r.left)/r.width-.5)*9;if(!frame)frame=requestAnimationFrame(()=>{frame=0;stage.style.setProperty('--rx',rx+'deg');stage.style.setProperty('--ry',ry+'deg')})});stage.addEventListener('pointerleave',reset);fx.subscribe(reset);choose(current);
})();