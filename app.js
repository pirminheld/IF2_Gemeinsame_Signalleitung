"use strict";
const $=id=>document.getElementById(id);
let state={mode:'gate',faults:[false,false],en:[true,false],data:[1,0],unlocked:false};
const colors={1:'#87e2cc',0:'#9acbff',Z:'#849eaa',conflict:'#ffb1a7',floating:'#ffda84'};
const level=v=>v===1?'HIGH':v===0?'LOW':v==='Z'?'Z · hochohmig':v==='conflict'?'Pegel nicht garantiert':'Pegel nicht festgelegt';
function line(d,v,flow=false){return `<path class="wire${flow?' flow':''}" d="${d}" stroke="${colors[v]}"/>`;}
function text(x,y,t,cls=''){return `<text x="${x}" y="${y}" class="${cls}">${t}</text>`;}
function draw(r){
 const m=state.mode,oc=m==='oc',tri=m==='tri';
 let svg='<title id="diagram-title">'+(m==='gate'?'Zwei getrennte Signalleitungen zum UND-Gatter':'Gemeinsame Signalleitung zur Steuerung')+'</title>';
 const positions=[110,270];
 r.pins.forEach((v,i)=>{const y=positions[i];
  svg+=`<rect class="device" x="25" y="${y-55}" width="280" height="110" rx="10"/>`;
  svg+=text(43,y-22,tri?`Gerät ${i?'B':'A'} · Tri-State`:(i?'Antriebsüberwachung':'Temperaturüberwachung'));
  svg+=text(43,y+12,oc?(v===0?'Transistor leitet':'Transistor sperrt'):tri?`EN = ${+state.en[i]} · D = ${state.data[i]}`:(state.faults[i]?'Störung':'In Ordnung'));
  svg+=text(43,y+40,'Ausgang: '+level(v),'small');
  svg+=`<circle cx="305" cy="${y}" r="6" fill="${colors[v]}"/>`;
 });
 if(m==='gate'){
  svg+=line('M305 110H520V165H580',r.pins[0]);svg+=line('M305 270H520V215H580',r.pins[1]);
  svg+='<rect class="device" x="580" y="140" width="90" height="100" rx="6"/>';
  svg+='<text x="625" y="205" text-anchor="middle" style="font-size:42px">&amp;</text>';
  svg+=text(550,278,'UND-Gatter','small');
  svg+=text(350,82,'Leitung A','small')+text(350,305,'Leitung B','small');svg+=line('M670 190H810',r.bus);
 }else{
  svg+=line('M305 110H480V270H305',r.bus,r.bus==='conflict');
  svg+=line('M480 190H810',r.bus,r.bus==='conflict');
  svg+=`<circle cx="480" cy="190" r="6" fill="${colors[r.bus]}"/>`;
  svg+=text(515,225,'Eine Signalleitung','small');
  if(oc){
   svg+=line('M640 55V77',1);svg+='<rect x="629" y="77" width="22" height="52" fill="none" stroke="#87e2cc" stroke-width="3"/>';
   svg+=line('M640 129V190',r.bus,r.bus===0);svg+=text(612,40,'+5 V')+text(665,110,'Pull-up R','small');
   svg+='<circle cx="640" cy="190" r="6" fill="'+colors[r.bus]+'"/>';
   svg+=text(515,318,r.bus===0?'R begrenzt den Strom nach Masse.':'R zieht die freigegebene Leitung auf HIGH.','small');
  }else if(r.bus==='conflict')svg+=text(515,145,'HIGH gegen LOW','');
  else if(r.bus==='floating')svg+=text(515,145,'Kein Ausgang treibt die Leitung','small');
 }
 svg+='<rect class="receiver" x="810" y="140" width="220" height="105" rx="10"/>';
 svg+=text(833,174,'Steuerung · Eingang E');svg+=text(833,210,r.bus===0?'LOW':r.bus===1?'HIGH':'nicht festgelegt');
 svg+=text(810,280,tri?'Empfängt das Datenbit':'Wertet Störmeldung aus','small');
 $('diagram').innerHTML=svg;
}
const copy={
 gate:['Zwei getrennte Signalleitungen sind verfügbar. Eine zusätzliche Logikverknüpfung ist erlaubt.','Ein Logikbaustein ist eine gute Idee.','Testet alle Kombinationen. Welche Logikverknüpfung fasst die beiden LOW-aktiven Störmeldungen zusammen?','<p>Das UND-Gatter liefert nur dann HIGH, wenn beide Geräte HIGH melden. Sobald mindestens ein Gerät LOW liefert, wird sein Ausgang LOW: Die Steuerung erkennt eine Störung.</p><p>Diese Lösung funktioniert. Sie benötigt aber zwei getrennte Signalleitungen bis zum Logikbaustein.</p>'],
 direct:['Neue Bedingung: Zwischen den räumlich verteilten Modulen und der Steuerung ist nur eine gemeinsame Signalleitung verfügbar. Versorgung und Masse sind bereits vorhanden.','Einfach die Ausgänge verbinden?','Prüft zuerst gleiche, dann unterschiedliche Meldungen. Was passiert, wenn ein normaler Ausgang HIGH und der andere LOW treiben will?','<p>Bei unterschiedlichen Meldungen arbeitet ein Ausgang gegen den anderen: Der HIGH-Ausgang verbindet zur Versorgung, der LOW-Ausgang zur Masse. Ein hoher Querstrom ist möglich; ein gültiger Eingangspegel ist nicht garantiert.</p><p>Ein zentrales Logikgatter wäre weiterhin eine Lösung mit getrennten Leitungen. Es beseitigt aber nicht den Konflikt auf dieser bereits gemeinsamen Leitung.</p>'],
 oc:['Die Ausgangsstufen wurden ersetzt: Jedes Gerät kann die Leitung nach LOW ziehen oder freigeben. Ein gemeinsamer Pull-up ist vorhanden.','Eine Störung genügt.','Prüft die vier Kombinationen. Wie entsteht HIGH? Was passiert, wenn beide Geräte gleichzeitig eine Störung melden?','<p>Bei Störung leitet der jeweilige Ausgangstransistor und zieht die Leitung auf LOW. Sonst sperrt er: Der Ausgang ist hochohmig (Z).</p><p>Der Pull-up erzeugt HIGH, wenn beide Ausgänge freigeben, und begrenzt den Strom bei LOW. Mehrere Geräte dürfen gleichzeitig nach LOW ziehen. Welche Geräte melden, verrät diese Sammelleitung nicht.</p>'],
 tri:['Jetzt sollen die Geräte abwechselnd Daten senden. Jeder Ausgang kann HIGH, LOW oder Z liefern. EN = 1 gibt den Sender frei. Es gibt keinen Pull-Widerstand am Bus.','Nur einer sendet.','Ändert Daten und Freigaben. Was geschieht, wenn beide Sender abgeschaltet sind? Und wenn beide verschiedene Daten senden?','<p>Ein inaktiver Tri-State-Ausgang ist hochohmig und beeinflusst den Bus nicht aktiv. Der aktive Sender bestimmt HIGH oder LOW.</p><p>Sind beide inaktiv, ist die Busspannung ohne weitere Beschaltung nicht festgelegt. Sind beide aktiv und treiben verschiedene Werte, entsteht ein Konflikt. Für beliebige Daten darf höchstens ein Sender gleichzeitig aktiv sein.</p>']};
function render(){
 const {mode:m}=state,r=SignalModel.evaluate(m,state.faults,state.en,state.data),tri=m==='tri';
 document.querySelectorAll('[data-mode]').forEach(b=>{b.hidden=['oc','tri'].includes(b.dataset.mode)&&!state.unlocked;b.setAttribute('aria-pressed',String(b.dataset.mode===m));});
 ['a','b'].forEach((id,i)=>{
  $('label-'+id).textContent=tri?'DATENSENDER '+id.toUpperCase():i?'ANTRIEBSÜBERWACHUNG':'TEMPERATURÜBERWACHUNG';
  $('device-'+id).textContent=tri?`Datenbit ${id.toUpperCase()}: ${state.data[i]} (umschalten)`:state.faults[i]?'Störung beheben':i?'Antriebsstörung auslösen':'Temperaturstörung auslösen';
  $('device-'+id).setAttribute('aria-pressed',String(tri?!!state.data[i]:state.faults[i]));
  $('device-'+id+'-state').textContent=(tri?'':state.faults[i]?'Störung · ':'In Ordnung · ')+'Ausgang '+level(r.pins[i]);
  $('enable-'+id).hidden=!tri;$('enable-'+id).textContent=`Sender ${id.toUpperCase()} ${state.en[i]?'aktiv · EN = 1':'inaktiv · EN = 0'}`;$('enable-'+id).setAttribute('aria-pressed',String(state.en[i]));
 });
 $('mission-text').textContent=copy[m][0];$('question-title').textContent=copy[m][1];$('question').textContent=copy[m][2];$('explanation').innerHTML=copy[m][3];
 $('bus-state').textContent=level(r.bus);$('alarm-light').className='lamp '+(r.alarm==='on'?'on':r.alarm==='unknown'?'unknown':'');
 $('alarm-state').textContent=tri?'Datenbetrieb · keine Störanzeige':r.alarm==='on'?'AN · Störung erkannt':r.alarm==='off'?'AUS · Keine Störmeldung':'? · Keine verlässliche Aussage';
 if(tri)$('alarm-light').className='lamp';
 let msg=r.bus==='conflict'?'Ausgangskonflikt: Die Ausgangsstufen arbeiten gegeneinander.':r.bus==='floating'?'Beide Ausgänge sind Z. Die Busspannung ist ohne Pull-Widerstand nicht festgelegt.':tri?`Die Steuerung empfängt ${r.bus}.`:(r.bus===0?'Die Steuerung erkennt die Störmeldung.':'Beide Überwachungen melden einen normalen Zustand.');
 if(tri&&state.en.every(Boolean)&&r.bus!=='conflict')msg+=' Beide Sender sind aktiv: Bei verschiedenen Daten gäbe es einen Konflikt.';
 $('status').textContent=msg;$('status').className='status '+(typeof r.bus==='string'?r.bus:'');
 $('sample').textContent=tri?'Zwei gegensätzliche Sender testen':'Nur eine Störung testen';
 $('convention').textContent=tri?'Z bedeutet hochohmig, nicht LOW. Die Freigabe EN ist hier aktiv HIGH.':'Signalcodierung: HIGH = in Ordnung · LOW = Störung. Die Anzeige wird von der Steuerung angesteuert.';
 draw(r);
}
function setMode(mode){state.mode=mode;$('explanation').hidden=true;$('explain-toggle').setAttribute('aria-expanded','false');render();}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
['a','b'].forEach((id,i)=>{$('device-'+id).addEventListener('click',()=>{if(state.mode==='tri')state.data[i]^=1;else state.faults[i]=!state.faults[i];render();});$('enable-'+id).addEventListener('click',()=>{state.en[i]=!state.en[i];render();});});
$('sample').addEventListener('click',()=>{if(state.mode==='tri'){state.en=[true,true];state.data=[1,0];}else state.faults=[false,true];render();});
$('reset').addEventListener('click',()=>{state={mode:'gate',faults:[false,false],en:[true,false],data:[1,0],unlocked:false};$('unlock').setAttribute('aria-expanded','false');$('unlocked-note').hidden=true;setMode('gate');});
$('explain-toggle').addEventListener('click',()=>{const show=$('explanation').hidden;$('explanation').hidden=!show;$('explain-toggle').setAttribute('aria-expanded',String(show));});
$('unlock').addEventListener('click',()=>{state.unlocked=true;$('unlock').setAttribute('aria-expanded','true');$('unlocked-note').hidden=false;setMode('oc');document.querySelector('.tabs').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
$('projector').addEventListener('click',()=>{$('projector').setAttribute('aria-pressed',String(document.body.classList.toggle('beamer')));});
$('qr-open').addEventListener('click',()=>$('qr-dialog').showModal());$('qr-close').addEventListener('click',()=>$('qr-dialog').close());
render();
