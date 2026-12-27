// Reader annotations are bound to source offsets, independent of pagination.
function studio(b=active){return data(b).studio??={clips:[],deck:[],wins:[],argument:'',side:0}}
function cleanStudio(x={}){
 const arr=v=>Array.isArray(v)?v:[],str=v=>typeof v==='string'?v:'',loc=a=>Number.isInteger(a.at)&&a.at>=0&&a.at<1000000&&str(a.text).trim()
 return {clips:arr(x.clips).filter(a=>a&&loc(a)).map(a=>({at:a.at,text:a.text})),deck:arr(x.deck).filter(a=>a&&loc(a)&&str(a.def)).map(a=>({at:a.at,text:a.text,def:a.def,box:[1,2,3,4].includes(a.box)?a.box:0,due:Number.isSafeInteger(a.due)?a.due:0})),wins:[...new Set(arr(x.wins).filter(i=>Number.isInteger(i)&&i>=0&&i<8))],side:x.side===1?1:0,argument:str(x.argument)}
}
function readRef(b,at,label='Кітаптан ашу'){return link(ic('book-open')+label,'read/'+b.id+'/1/ref/'+at,'textlink')}
function focusLink(b){return link(ic('book-open')+'Белгіленген үзінді','read/'+b.id+'/1/ref/sample','textlink')}
function studyMore(b){
 return '<div class="actions gap">'+focusLink(b)+link('Практикум',bookUrl(b,'lab'),'chip')+'</div><details><summary>Тақырып, идея және тарихи орта</summary>'+sections(dossier(b).slice(0,4))+'</details><details><summary>Стиль, сөзжасам және фразеология'+(special[b.id]?!eight&&[3,7].includes(b.id)?' · Сахна тілі':' · Өлең құрылысы':'')+'</summary>'+sections(dossier(b).slice(4))+'</details>'
}
const sections=items=>items.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')
function sceneMap(b){
 return '<h3>Бейне қалай өзгереді?</h3><div class="sceneRail">'+b.story.map((x,j)=>btn('0'+(j+1)+' · '+x[1],'setScene('+j+')','scene '+(j?'':'picked'))).join('')+'</div><div id="scene" aria-live="polite"></div>'
}
async function setScene(j){
 const b=active,box=$('#scene');if(!box)return
 document.querySelectorAll('.scene').forEach((n,i)=>n.classList.toggle('picked',i===j))
 const q=folios[b.id].anchors[j]
 box.innerHTML='<div class="extract">«'+q+'»</div><p>'+b.story[j][2]+'</p>'
 try{const s=await loadText(b);if(box===$('#scene')&&$('.scene.picked')===document.querySelectorAll('.scene')[j]){box.insertAdjacentHTML('beforeend',readRef(b,s.text.indexOf(q)));icons()}}catch{toast('Мәтінді қайта ашып көр.')}
}
let ink=[]
function inkList(b,s){
 const f=folios[b.id],a=[]
 function add(at,text,k){if(at>=0)a.push({at,end:at+text.length,k})}
 if(eight&&route[4]==='quote')add(s.text.indexOf(f.quote),f.quote,-3)
 for(let w of [f.device,f.word,language[b.id][0],lexFocus[b.id]]){let p=s.sample.toLowerCase().indexOf(w.toLowerCase());if(p>=0)add(s.sampleAt+p,w,-1)}
 f.anchors.forEach((q,k)=>add(s.text.indexOf(q),q,k))
 for(let c of studio(b).clips)add(c.at,c.text,-2)
 if(route[3]==='ref'&&Number.isInteger(+route[4])){let p=+route[4];if(!a.some(x=>x.at===p))add(p,s.text.slice(p,p+30),-2)}
 return a
}
function paint(t,start){
 const end=start+t.length,a=ink.filter(r=>r.end>start&&r.at<end)
 if(!a.length)return esc(t)
 const cuts=[...new Set([start,end,...a.flatMap(x=>[Math.max(start,x.at),Math.min(end,x.end)])])].sort((x,y)=>x-y)
 return cuts.slice(0,-1).map((p,j)=>{
  const text=esc(t.slice(p-start,cuts[j+1]-start)),range=a.find(x=>x.at<=p&&x.end>p)
  return !range?text:'<mark class="ink k'+range.k+'" role="button" tabindex="0" data-ink="'+range.k+'" data-at="'+range.at+'">'+text+'</mark>'
 }).join('')
}
function bindInk(mount){
 const hit=e=>e.target.closest?.('[data-ink]')
 for(const name of ['mousedown','touchstart','pointerdown'])mount.addEventListener(name,e=>{if(hit(e))e.stopPropagation()},true)
 function open(e){let h=hit(e);if(!h)return;e.preventDefault();e.stopPropagation();let k=+h.dataset.ink,at=+h.dataset.at
 if(k===-3){const q=folios[active.id].quote;return modal('Дәйексөз','<div class="extract">'+esc(q)+'</div><p>'+quoteQs[active.id]+'</p><div class="actions">'+btn('Дәйексөзді сақтау','keepQuote('+at+','+q.length+')','btn primary')+link('Миссияға оралу',bookUrl(active,'mission'),'textlink')+'</div>')}
 if(k===-2)return clipSheet()
 annotation(k,at)}
 mount.addEventListener('click',open,true)
 mount.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))open(e)},true)
}
function annotation(k,at){
 const b=active,f=folios[b.id],m=language[b.id],s=currentText
 const clicked=ink.find(r=>r.k===k&&r.at===at)
 const q=k<0&&clicked?s.text.slice(at,clicked.end):k<0?f.device:f.anchors[k],p=at
 modal(k<0?'Жол арасындағы ой':b.story[k][1],'<div class="extract">'+(k<0?esc(s.sample.slice(0,p-s.sampleAt))+'<mark>'+esc(q)+'</mark>'+esc(s.sample.slice(p-s.sampleAt+q.length)):esc(q))+'</div>'+
 (k<0?'<h3>'+f.tech+' · «'+f.device+'»</h3><p>'+f.effect+'</p><details '+(q===f.word||q===lexFocus[b.id]?'open':'')+'><summary>Лексика · '+f.word+'</summary><p>'+f.meaning+'. '+m[2]+'</p><p>'+f.phrase+'</p></details><details '+(q===m[0]?'open':'')+'><summary>Грамматика · '+m[3]+'</summary><p>'+m[4]+'</p><p>'+m[6]+'</p></details><div class="gap">'+btn('«'+f.word+'» сөзін сақтау','keepWord()','chip')+'</div>':'<p>'+b.story[k][2]+'</p><p>'+f.style+'</p>')+
 '<div class="actions">'+btn('Дәйексөзді сақтау','keepQuote('+p+','+q.length+')','btn primary')+link('Талдау',bookUrl(b,'analysis'),'textlink')+'</div>')
}
let selStart=null,selEnd=null
function clipSheet(){
 const range=leaves.slice(spread,spread+(one?1:2)).filter(p=>p.source)
 if(!range.length)return toast('Алдымен мәтіні бар бетті аш.')
 selStart=selEnd=null
 const t=currentText.text.slice(range[0].start,range.at(-1).limit)
 modal('Мәтінді белгіле','<p>Алғашқы және соңғы сөзді бас. Бір сөзді сақтау үшін оны бір рет бас.</p><div class="selectSheet">'+t.replace(/\S+/gu,(w,i)=>'<span data-p="'+(range[0].start+i)+'">'+esc(w)+'</span>')+'</div><div id="selection" aria-live="polite">Сөзді таңда.</div><div class="actions">'+btn('Дәйексөз','savePick()','btn primary')+btn('Сөздікке','newEntry()')+btn('Қайта таңдау','clipSheet()','textlink')+'</div>')
 $('.selectSheet').onclick=e=>{const n=e.target.closest('[data-p]');if(!n)return
 let pt={p:+n.dataset.p,l:n.textContent.length}
 if(selEnd||!selStart){selStart=pt;selEnd=null}else selEnd=pt
 let [at,end]=selectionRange()
 document.querySelectorAll('.selectSheet span').forEach(x=>x.classList.toggle('lit',+x.dataset.p>=at&&+x.dataset.p<end))
 $('#selection').textContent=currentText.text.slice(at,end)
 }
}
function selectionRange(){let a=selStart,b=selEnd||a;return [Math.min(a.p,b.p),Math.max(a.p+a.l,b.p+b.l)]}
function savePick(){if(!selStart)return $('#selection').textContent='Алдымен сөзді таңда.';let [at,end]=selectionRange();keepQuote(at,end-at)}
function keepQuote(at,len){
 const d=data(active),x=studio(),text=currentText.text.slice(at,at+len)
 dialog.close()
 if(x.clips.some(q=>q.at===at&&q.text===text))return toast('Бұл дәйексөз күнделікте бар.')
 x.clips.push({at,text});d.notes+=(d.notes?'\n\n':'')+'«'+text+'»';save()
 ink=inkList(active,currentText)
 document.querySelectorAll('#mount .leaf[data-i] .typearea').forEach(el=>{let p=leaves[+el.closest('[data-i]').dataset.i];if(p?.source&&p.start<at+len&&p.limit>at)el.innerHTML=pageText(p.text,p.start)})
 toast('Дәйексөз оқу күнделігіне қосылды.')
}
function clipList(b){
 const xs=studio(b).clips
 return xs.length?'<details class="clist"><summary>Дәйексөздер · '+xs.length+'</summary>'+xs.map(c=>'<p class="extract">'+esc(c.text)+'</p>'+readRef(b,c.at)).join('')+'</details>':''
}
function newEntry(){
 if(!selStart)return $('#selection').textContent='Сөз немесе тіркес таңда.'
 let [at,end]=selectionRange(),text=currentText.text.slice(at,end)
 if(text.length>100)return $('#selection').textContent='Қысқа тіркес таңда.'
 modal('Менің сөздігім','<h3>'+esc(text)+'</h3><div class="editor"><label>Контекстегі мағынасы немесе синонимі<textarea id="def" maxlength="500"></textarea></label></div>'+btn('Сақтау','customWord('+at+','+end+')','btn primary'))
}
function customWord(at,end){const def=$('#def').value.trim();if(!def)return $('#def').focus();addWord(active,at,currentText.text.slice(at,end),def)}
async function keepWord(id=active.id){
 const b=books[id],f=folios[id],s=await loadText(b)
 addWord(b,s.sampleAt+s.sample.toLowerCase().indexOf(f.word.toLowerCase()),f.word,f.meaning+'. Мағыналас нұсқа — '+f.syn+'. Қарсы мән не қарама-қарсы жағдай — '+f.opposite+'. '+f.phrase)
}
function addWord(b,at,text,def){
 dialog.close()
 const x=studio(b)
 if(x.deck.some(q=>q.at===at&&q.text===text))return toast('Сөз бұрын сақталған.')
 x.deck.push({at,text,def,box:0,due:0});save();if(route[0]==='words')wordShelf();toast('Сөздікке қосылды.')
}
function wordShelf(){
 const all=books.flatMap(b=>studio(b).deck.map((x,i)=>({b,x,i}))).sort((a,b)=>a.x.due-b.x.due)
 const due=all.filter(({x})=>x.due<=Date.now()),next=due[0]
 main.innerHTML='<div class="work">'+back()+pageHead('Менің сөздігім',all.length+' сөз бен тіркес · '+due.length+' қайталауға дайын')+
 (next?'<div class="thread"><span class="tag">'+next.b.title+'</span><h2>'+esc(next.x.text)+'</h2><p>Мағынасын есіңе түсіріп, өз мысалыңды айт.</p>'+readRef(next.b,next.x.at,'Контексті көру')+'<details><summary>Мағынасын тексеру</summary><p>'+esc(next.x.def)+'</p><div class="actions">'+[0,1].map(v=>btn(v?'Есімде · '+[1,3,7,14][Math.min(next.x.box,3)]+' күн':'Қайталау · 10 мин','rateWord('+[next.b.id,next.i,v]+')',v?'btn primary':'btn')).join('')+'</div></details></div>':editor(1,all.length?'Бүгінгі қайталау аяқталды. Келесі күнді төменнен қара.':'Кітаптағы асты сызылған сөзді бас немесе «Мәтінді белгіле» арқылы өз сөзіңді қос.'))+
 '<div class="clist">'+all.map(({x,b})=>'<details><summary>'+esc(x.text)+' · '+b.title+'</summary><p>'+esc(x.def)+'</p>'+readRef(b,x.at)+'<p>'+(x.due>Date.now()?new Date(x.due).toLocaleString('kk-KZ'):'Қазір қайтала')+'</p></details>').join('')+'</div><h3>Шығармалардан таңдалған сөздер</h3>'+books.map(b=>{let f=folios[b.id];return '<div class="bank"><div><b>'+f.word+'</b><small>'+b.title+'</small></div>'+(studio(b).deck.some(x=>x.text===f.word)?'✓':btn('Қосу','keepWord('+b.id+')','chip'))+'</div>'}).join('')+'</div>'
 icons()
}
function rateWord(id,i,v){const q=studio(books[id]).deck[i];q.due=Date.now()+(v?[1,3,7,14][Math.min(q.box,3)]*86400000:600000);q.box=v?Math.min(q.box+1,4):0;save();wordShelf()}


// Interactive editorial workshop. A completed article from the previous edition remains available.
const practiceNames=['Сөзді тап','Сөйлем мүшесі','Кейіпкер мен дауыс','Бейне мен мінез','Қате пайым','Дәлелді құрастыр','Әдеби пікірталас']
const verse=b=>(eight?[4,5,12]:[0,6,10,12,13]).includes(b.id)
function practiceDone(d){return practiceNames.every((_,j)=>d.studio?.wins.includes(j))&&wordTotal(d.studio?.argument)>=12}
const wordTotal=v=>(String(v||'').match(/\p{L}+/gu)||[]).length
const labMissing=b=>practiceNames.findIndex((_,i)=>!studio(b).wins.includes(i)||i===6&&wordTotal(studio(b).argument)<12)
let labIndex,labSource,sequence=[],tokenSet=[],lane=0,mask=0
function shuffled(a,seed){
 let ids=a.map((_,i)=>i)
 for(let n=ids.length-1;n>0;n--){seed=(seed*1664525+1013904223)>>>0;let j=seed%(n+1);[ids[n],ids[j]]=[ids[j],ids[n]]}
 if(a.length===4&&ids.every((x,i)=>i===x))ids.push(ids.shift())
 return ids
}
function labOptions(a){
 let order=shuffled(a,active.id*319+labIndex*47+63)
 if(a.length===3&&labIndex===4)order=[(active.id+1)%3,(active.id+2)%3,active.id%3]
 if(a.length===2)order=(active.id+labIndex)%2?[1,0]:[0,1]
 return order.map(j=>btn(esc(a[j]),'judge('+j+')','option pick')).join('')
}
function practice(b,j=labMissing(b)){
 labIndex=j;sequence=[];tokenSet=[]
 const x=studio(b),f=folios[b.id],m=language[b.id],d=data(b)
 let intro='<div class="between">'+back(b.title,bookUrl(b,'analysis'))+'<span class="tag" id="labCount">Практикум · '+x.wins.filter(i=>i<7).length+' / 7</span></div>'
 let rail='<div class="steps">'+practiceNames.map((name,i)=>'<button title="'+name+'" aria-label="'+name+'" class="'+(i===j?'now':x.wins.includes(i)?'ok':'')+'" onclick="practice(active,'+i+')">'+(x.wins.includes(i)?'✓':i+1)+'</button>').join('')+'</div>'
 let html=''
 if(j===-1){
  html=editor(9,'Дәлелдер дайын. Енді екі үзіндіні салыстырып, мақалаңда қарсы уәжге жауап бер.')+link(d.passed===8?'Мақалаға оралу':'Миссияға өту',bookUrl(b,'mission'),'btn primary')
 }else if(j===0){
  html='<p>Үзіндіден «'+f.tech.toLowerCase()+'» тәсіліне мысал болатын '+f.device.split(/\s+/).length+' сөзді белгіле. '+(eight?tokenTips[b.id]+' ':'')+'Қайта бассаң, белгі өшеді.</p><div class="extract" id="tokens">…</div>'+btn('Тексеру','checkTokens()','btn primary')
 }else if(j===1){
  html='<p>Белгіленген сөздің сөйлемдегі қызметін анықта.</p><div class="extract" id="syntaxLine">…</div>'+labOptions([f.role,f.wrong,'Қаратпа сөз'])
 }else if(j===2||j===3){
  html='<div class="extract">«'+f.quote+'»</div><p>'+(j===2?(eight?quoteQs[b.id]:'Бұл жол қай кейіпкерді немесе дауысты таныстырады?'):'«'+b.people[f.who][0]+'» бейнесін шығармадағы қызметімен сәйкестендір.')+'</p>'+labOptions(b.people.map(a=>a[j-2]))
 }else if(j===4){
  html='<p>Редактор бір тұжырымды түзетуі керек. Мәтінге қайшы келетін пікірді таңда.</p>'+labOptions([f.error,f.effect,b.claim])
 }else if(j===5){
  html='<p>Төрт бөлікті ретімен таңда. Тәсілді ата, мәтінмен дәлелде, әсерін түсіндір, кеңірек қорытынды жаса.</p><div id="build"></div>'+btn('Тексеру','checkOrder()','btn primary')
 }else{
  html='<p>'+b.question+' Екі пікірдің бірін қорға. Қарсы тараптың ең мықты уәжін мойындап, мәтіннен деталь келтіріп жауап бер.</p>'+[b.claim,b.other].map((p,i)=>btn(esc(p),'takeSide('+i+')','option pick '+(x.side===i?'selected':''))).join('')+
  editor(8,'Менің қарсы уәжім. '+[b.other,b.claim][x.side])+clipList(b)+'<div class="editor"><label for="counter">Жауабың · кемінде 12 сөз</label><textarea id="counter" oninput="saveDebate(this.value)">'+esc(x.argument)+'</textarea></div><label class="tick"><input type="checkbox" id="defended"> Дәйек келтірдім, қарсы пікірдің шегін түсіндірдім.</label>'+btn('Пікірімді бекіту','defend()','btn primary')
 }
 main.innerHTML='<div class="work lab">'+intro+rail+'<h2>'+(practiceNames[j]||'Редактор тексерісі аяқталды')+'</h2>'+html+'<div id="feedback" role="status"></div><div class="actions gap">'+(verse(b)?btn(ic('book-open')+'Жаттау','recite(0,0)','textlink'):'')+link('Миссия',bookUrl(b,'mission'),'textlink')+'</div></div>'
 if(j===5)arrangeLogic()
 if(j===0||j===1)loadText(b).then(s=>{
  if(active!==b||labIndex!==j||!$('.lab'))return
  labSource=s;let n=0
  if(j===0)$('#tokens').innerHTML=s.sample.replace(/\S+/gu,w=>'<button onclick="toggleToken(this,'+(n++)+')" aria-pressed="false">'+esc(w)+'</button>')
  else $('#syntaxLine').innerHTML=esc(s.sample).replace(f.syntax,'<mark>'+f.syntax+'</mark>')
 }).catch(()=>toast('Мәтінді қайта ашып көр.'))
 icons();scrollTo(0,0)
}
function toggleToken(el,i){if(tokenSet.includes(i))tokenSet.splice(tokenSet.indexOf(i),1);else tokenSet.push(i);el.setAttribute('aria-pressed',String(tokenSet.includes(i)));$('#feedback').innerHTML=''}
function checkTokens(){
 if(!$('#tokens button'))return
 const s=labSource.sample,f=folios[active.id],a=s.indexOf(f.device),b=a+f.device.length
 const target=Array.from(s.matchAll(/\S+/gu),(m,j)=>m.index<b&&m.index+m[0].length>a?j:-1).filter(j=>j>=0)
 const repeated=eight&&active.id===8&&tokenSet.length===1&&s.match(/\S+/gu)[tokenSet[0]].replace(/[.,]/g,'').toLowerCase()==='құлдармыз'
 feedback(repeated||target.length===tokenSet.length&&target.every(j=>tokenSet.includes(j)),'«'+f.device+'» · '+f.effect,'Сөздердің арасына назар аудар. '+f.effect)
}
function judge(i){
 let b=active,f=folios[b.id],j=labIndex,who=b.people[f.who],v=j===2||j===3
 feedback(i===(v?f.who:0),j===1?f.syntax+' — '+f.role.toLowerCase()+'. '+language[b.id][6]:v?who[0]+'. '+who[1]:f.effect+' '+f.style,
 j===1?'Сөзге сұрақ қой. '+language[b.id][6]:v?'Кейіпкердің оқиғадағы орнын тексер. '+who[1]:'Мәтінде бұл ойды негіздеуге болады. Тек бір жақты немесе үзіндіге қайшы пікірді ізде.')
}
function logicParts(b){let f=folios[b.id];return [f.tech+' — талдаудың тірегі.','«'+f.device+'»',f.effect,f.style]}
function arrangeLogic(){
 const a=logicParts(active)
 $('#build').innerHTML='<ol>'+sequence.map(i=>'<li>'+a[i]+'</li>').join('')+'</ol>'+shuffled(a,active.id+45).map(i=>sequence.includes(i)?'':btn(a[i],'sequence.push('+i+');arrangeLogic()','option pick')).join('')+btn('Соңғысын қайтару','sequence.pop();arrangeLogic()','textlink')
 $('#feedback').innerHTML=''
}
function checkOrder(){feedback(sequence.length===4&&sequence.every((v,i)=>i===v),'Дәйексөзден кейін оның әсерін түсіндіріп, шығарма құрылымымен байланыстырдың.','Тәсіл → үзінді → сөз әсері → мәтін құрылымы. Соңғы бөлікті қайтарып, реттеп көр.')}
function invalidateDebate(){let d=data(active),x=studio();if(x.wins.includes(6)){x.wins=x.wins.filter(i=>i!==6);d.done=false;d.rubric=0}save()}
function takeSide(i){if(studio().side===i)return;studio().side=i;invalidateDebate();practice(active,6)}
function saveDebate(s){studio().argument=s;invalidateDebate();syncLab();$('#feedback').innerHTML=''}
function defend(){
 let x=studio(),v=x.argument.trim()
 feedback(wordTotal(v)>=12&&new Set(v.toLowerCase().match(/\p{L}+/gu)).size>=7&&$('#defended').checked,'Пікірің күнделікте сақталды. Жауапты өзің бағаладың. Мақалада екі дәлелді салыстыр.','Кемінде 12 сөз жазып, мәтіндегі дәлел мен қарсы уәжді тексергеніңді белгіле.')
}
function feedback(ok,good,retry){
 let x=studio(),box=$('#feedback')
 if(ok&&!x.wins.includes(labIndex)){x.wins.push(labIndex);save()}
 syncLab();let j=labMissing(active),missionRoute=route[2]==='mission'
 box.innerHTML='<div class="thread"><b>'+(ok?'Дайын. ':'Тағы бір рет. ')+'</b>'+(ok?good:retry)+'</div>'+(ok?(j<0&&missionRoute?btn('Мақалаға өту','mission(active);scrollTo(0,0)','btn primary'):btn(j<0?'Қорытынды':'Келесі тапсырма','practice(active)','btn primary')):'')
 box.scrollIntoView({block:'nearest'})
}
async function recite(n,k){
 const b=active,s=await loadText(b);if(b!==active)return
 const lines=(eight?s.text.split('Түсініктеме')[0]:b.id===0||b.id===10?s.text:s.sample).split('\n').filter(t=>t.trim())
 let count=Math.ceil(lines.length/4);n=(n+count)%count;lane=n;mask=k
 let part=lines.slice(4*n,4*n+4),i=0
 modal('Жаттау · '+(n+1)+' / '+count,'<p>Жолдарды дауыстап оқы. Сөздерді біртіндеп жасырып, есіңнен айтып көр. Жасырын сөзді түртіп аша аласың.</p><div class="extract verse">'+part.map(t=>t.replace(/\S+/gu,w=>k===0||++i%(k===1?3:2)!==0&&k<3?esc(w):'<button onclick="this.textContent=this.dataset.word" data-word="'+esc(w)+'">•••</button>')).join('\n')+'</div><div class="actions">'+['Мәтін','⅓','½','Барлығы'].map((t,i)=>btn(t,'recite(lane,'+i+')','chip '+(i===k?'selected':''))).join('')+'</div><div class="between gap">'+(count>1?btn('← Алдыңғы','recite(lane-1,0)','textlink')+btn('Келесі →','recite(lane+1,0)','textlink'):'')+'</div>')
}

// Four local magazine issues and the editorial career
const editions=[
 ['Туған жердің дауысы','Журналдың бірінші санына ауыл туралы үш мақала келді. Бәрі тек мазмұнын айтыпты. Әр мәтінде кім сөйлеп тұрғанын және оның сөзіне неге сенетініңді көрсет.'],
 ['Үнсіз қалғандар','Келесі санның мұқабасы бос. Ең елеусіз деталь арқылы отбасындағы немесе табиғаттағы жоғалтуды таныт. Қай бейнені мұқабаға шығарар едің?'],
 ['Куәгерге сенеміз бе?','Редакцияға хат пен күнделік келді. Автор, куәгер және құжат иесінің сөзін салыстыр. Қай жерде дерек аяқталып, жорамал басталады?'],
 ['Сөз кімге тиесілі?','Соңғы санды өзің жүргізесің. Ақын, жыршы және публицист тыңдаушысын қалай іске шақырады? Төрт мақалаңнан осы сұраққа жауап ізде.']
]
const quarterly=q=>books.filter(b=>b.q===q),complete=b=>!!graduated(data(b))
function campaign(q){
 let done=books.filter(complete).length,first=books.find(b=>!complete(b))
 if(!editions[q-1])q=first?.q||1
 const a=quarterly(q),n=a.filter(complete).length,issue=editions[q-1],next=a.find(b=>!complete(b)),rank=['Жас сыншы','Тілші','Шолушы','Бөлім редакторы','Бас редактор'][editions.filter((_,i)=>quarterly(i+1).every(complete)).length]
 main.innerHTML='<section class="mini">'+pageHead('Журнал редакциясы',rank+' · '+done+' / '+books.length+' мақала')+
 '<nav class="edNav">'+editions.map((_,j)=>link((quarterly(j+1).every(complete)?'✓ ':'')+(j+1)+'-тоқсан','missions/'+(j+1),q===j+1?'on':'')).join('')+'</nav>'+
 '<div class="jcover">'+pic(a[0])+'<div><span class="over">Birge Oqiyq! &ensp; № 0'+q+'</span><h2>'+issue[0]+'</h2><p>'+n+' / '+a.length+' мақала дайын</p>'+
 (next?link((progressOf(data(next))?'Жалғастыру':'Бастау')+' · '+next.title,bookUrl(next,'mission'),'btn primary'):link('Журналды оқу','issue/'+q,'btn primary'))+'</div></div>'+
 editor(0,next?issue[1]+' Әр мақалада 12 кезең бар. 8-кезеңнен соң практикум өтесің.':'Бұл сан дайын! Мақалаларың тек осы құрылғыда сақталады. '+(first?link('Келесі сан','missions/'+first.q,'textlink'):'Төрт санды да аяқтадың.'))+
 a.map(b=>bookLine(b,bookUrl(b,'mission'),(complete(b)?'✓ Мақала дайын':progressOf(data(b))+' / 12 кезең · '+studio(b).wins.length+' / 7 жаттығу')+' · '+b.question)).join('')+
 '<div class="clist"><h3>Жетістіктер</h3>'+[[books.some(b=>studio(b).clips.length),'Дәйек іздеуші','Кітаптан дәйексөз сақта'],[books.some(b=>practiceDone(data(b))),'Мәтінтанушы','Бір практикумды аяқта'],[books.some(b=>studio(b).deck.some(x=>x.box>=2)),'Сөз зергері','Бір сөзді екі рет есіңе түсір'],[!!done,'Автор','Алғашқы мақалаңды аяқта']].map(([v,h,t])=>'<div class="bank"><b>'+(v?'✓ ':'')+h+'</b><small>'+(v?'Алынды':t)+'</small></div>').join('')+'</div></section>'
}
function issuePage(q){
 if(!editions[q-1]||!quarterly(q).every(complete))return campaign(q)
 main.innerHTML='<div class="work issue">'+back('Редакция','missions/'+q)+pageHead(editions[q-1][0],'Birge Oqiyq! · № 0'+q+' · Жеке басылым')+quarterly(q).map(b=>{
 const d=data(b)
 return '<article class="prose"><div class="tag">'+b.author+'</div><h2>'+b.title+'</h2>'+[d.thesis,d.evidence,d.evidence2,d.reason,d.reply,d.revision].map(t=>'<p>'+esc(t)+'</p>').join('')+btn('Мақала · Word','exportWord(\'notes\',books['+b.id+'])','textlink')+'</article>'
 }).join('')+'</div>'
}
// Unpublished original practice texts, parallel forms A and B. No remote analytics.
const tests=[
 ['БЖБ','Деталь мен кейіпкер','80–100',[
 ['Соңғы аялдама','Автобус жолға шыққанда, әжем қолын бұлғаған жоқ. Тек орамалының ұшын қайта-қайта түйе берді. Терезеден мен де қолымды көтермедім. Қалтамда оның таңертең үнсіз салып жіберген кішкентай кілті бар еді. Ауыл көрінбей кеткенде кілтті алақаныма қыстым.','Екі кейіпкер де қолын көтермейді. Мұны салқындық деп түсінуге бола ма? Екі заттың қызметін салыстыр.','Орамалдың қайталанған қимылы мен кілтті қысу екі жақтың да жасырын сезімін аша алады. Кілтті қайта келуге ишара деп түсіндіруге болады.'],
 ['Дәптер','Әкем ескі дәптерді жапты да, қызыл қарындашын үстелдің шетіне қойды. Төмен бағаны көргенін білдім. Ол үндемеді. Тек бос парақты ашып, қасыма екінші орындықты жылжытты. Мен өшіргішімді сөмкеме қайта салдым.','Әкенің үнсіздігі жазалауды білдіре ме? Орындық пен өшіргішке қатысты қимылдарды салыстыр.','Екінші орындық бірге жұмыс істеуге мүмкіндік береді. Өшіргішті алып қою қатені жасырудан бас тарту болуы мүмкін.']]],
 ['ТЖБ','Екі мәтінді салыстыру','120–160',[
 ['Аула','А · Кранның темір тісі алма ағашын бір-ақ тартты. Сынып терезесінен жапырақтың орнына аспан көрінді. Бөлме кенет жарық болып кетті. Біз шамды жақтық.\n\nӘ · Жаңа алаңның сызбасын әкелдім. Қағазда бәрі бар. Тек көлеңкені қандай түспен боярымды білмей, бір бұрышын бос қалдырдым.','Жоғалған ағашты екі баяндаушы қалай сездіреді? Соңғы сөйлемдер мен баяндау жақтарын салыстыр.','Көпше жақтағы шам жағу жарық бөлмеге қайшы әрекет болып көрінеді. Жекеше жақтағы бос бұрыш сол жоғалтуды сызбаның өзінде қалдырады.'],
 ['Дауыстар','А · Радиодан атамның әнін берді. Анам дыбысты бәсеңдетті. Үйді атамның даусы жайлап кетті.\n\nӘ · Біз әншінің жүз жылдығына арнап сахна құрдық. Үш рет қол соқтық. Төртінші жолы сахна сыртынан ескі пластинканың сыбдыры естілді. Ешкім қол соқпады.','Екі мәтіндегі әдейі жасалған тыныштық пен кенет орнаған үнсіздікті салыстыр. Дыбыс пен еске алудың байланысын талда.','Бірінші мәтіндегі бәсең дыбыс естелікті күшейтеді. Екінші мәтінде санаудың тоқтауы ресми рәсімнен жеке әсерге ауысуды аңғартуы мүмкін.']]],
 ['МЭСК','Дәлелді эссе','160–200',[
 ['Жазуы өшкен тақта','Қалалық кеңес көне вокзалды жаңартпақ. Сәулетші әр әріпті бастапқы қалпына келтіруді ұсынды. Күзетші тақтадағы сызатты ғана қалдыруды өтінді. «Сол сызықтың бойымен әкем әріп танытқан», – деді ол. Хаттамаға «бөгде іздер жойылсын» деген жалғыз сөйлем кірді.','Қоғамдық жады үшін мінсіз қалпына келтіру маңызды ма? Хаттама тілі мен жеке естелікті талдап, қарсы уәжге жауап бер.','«Бөгде» сөзі жеке тарихты ресми мәтіннен ығыстырады. Қалпына келтірудің пайдасын мойындап, сызаттың кім үшін дерек екенін талдауға болады.'],
 ['Бос орын','Редактор ауыл шежіресін баспаға дайындады. Бір бетке ешкімнің аты жазылмаған. «Дерек табылмады», – деді мұрағатшы. «Әлі іздеп жүрміз», – деді шәкірт. Екеуінің айтқаны бір сияқты еді. Редактор сол беттің нөмірін сақтап қалды.','Толық емес деректі жариялау орынды ма? Екі репликаның шақтық мағынасын ашып, балама шешімнің салдарын таразыла.','«Табылмады» іздеудің нәтижесіне, «іздеп жүрміз» жалғасып жатқан әрекетке назар аудартады. Бос бет дерекке орын сақтайды, бірақ оқырманға түсініктеме қажет болуы мүмкін.']]]
]
const criteria=[
 ['Тезис','Сұраққа жеке ұстаныммен жауап бердім.'],
 ['Мәтіндік дәлел','Екі нақты деталь не қысқа дәйексөз таңдадым.'],
 ['Талдау','Тілдік тәсілдің мағынаға әсерін түсіндірдім.'],
 ['Пайым','Басқа оқылыммен салыстырып, тұжырым жасадым.']
]
function cleanExams(obj){
 return Array.from({length:6},(_,j)=>{let v=obj?.[j];return {text:typeof v?.text==='string'?v.text:'',sent:v?.sent===true,scores:criteria.map((_,i)=>[0,1,2].includes(v?.scores?.[i])?v.scores[i]:-1)}})
}
function examPage(i=0,k=0){
 if(![0,1,2].includes(i))i=0;if(k!==1)k=0
 let exams=state.exams??=cleanExams(),j=2*i+k,x=exams[j],[name,kind,count,forms]=tests[i],[title,source,prompt,example]=forms[k]
 let score=t=>t.sent&&t.scores.every(n=>n>=0)?t.scores.reduce((a,b)=>a+b,0)+' / 8':'—'
 main.innerHTML='<section class="work">'+back()+pageHead('Бағалауға дайындық','Авторлық жаттығу. Ресми емтихан тапсырмасы емес. Жауабыңды дескрипторлармен өзің бағалайсың.')+
 '<nav class="edNav">'+tests.map(([h],j)=>link(h,'exam/'+j+'/0',i===j?'on':'')).join('')+'</nav><div class="actions gap">'+['А · Бастапқы','Ә · Қайталау'].map((v,n)=>link(v+' &ensp; '+score(exams[2*i+n]),'exam/'+i+'/'+n,'chip '+(n===k?'selected':''))).join('')+'</div>'+
 '<span class="tag">'+kind+' · '+count+' сөз</span><h2>'+title+'</h2><div class="extract">'+source+'</div><h3>'+prompt+'</h3><p>Өлшемдер · '+criteria.map(a=>a[0]).join(' · ')+'</p>'+
 '<div class="editor"><label for="examText">Жауабым · <span id="ec">'+wordTotal(x.text)+'</span> сөз</label><textarea id="examText" '+(x.sent?'readonly':'')+' oninput="examWrite('+j+',this.value)">'+esc(x.text)+'</textarea></div>'+
 (x.sent?'<h3>Өзіңді тексер</h3><p>0 — жоқ, 1 — жартылай, 2 — толық.</p>'+criteria.map(([h,p],n)=>'<div class="bank"><div><b>'+h+'</b><small>'+p+'</small></div><div class="actions">'+[0,1,2].map(v=>btn(v,'examRate('+[j,n,v]+')','chip '+(x.scores[n]===v?'selected':''))).join('')+'</div></div>').join('')+'<div class="thread"><b>Ықтимал оқылым</b><p>'+example+'</p></div><div class="actions">'+btn('Түзету','examSubmit('+j+',false)')+link(k?'А нұсқасына':'Ә нұсқасына','exam/'+i+'/'+(1-k),'btn primary')+'</div>':btn('Жауапты аяқтау','examSubmit('+j+',true)','btn primary'))+
 '<p id="examWarn" role="status"></p><details class="clist"><summary>Нәтижені қалай салыстырамын?</summary><p>Алдымен А нұсқасын орында. Шығармамен жұмыс істеген соң Ә нұсқасын дәл сондай уақыт ішінде орында. Екі жауапты бір өлшеммен бағала. Бұл жеке бақылау ғана. Мәтіндердің қиындығы мен өзіндік баға әртүрлі болуы мүмкін.</p>'+btn('Екі жауапты жүктеу · Word','examWord('+i+')','textlink')+'</details></section>'
 icons()
}
function examWrite(j,v){const t=state.exams[j];t.text=v;t.scores.fill(-1);$('#ec').textContent=wordTotal(v);save()}
function examSubmit(j,on){
 let x=state.exams[j],min=parseInt(tests[j>>1][2]);if(on&&wordTotal(x.text)<min)return $('#examWarn').textContent='Ойыңды толықтыр. Кемінде '+min+' сөз қажет.'
 x.sent=on;save();examPage(j>>1,j%2);if(on)$('#examText').scrollIntoView({block:'center'})
}
function examRate(j,n,v){state.exams[j].scores[n]=v;save();let y=window.scrollY;examPage(j>>1,j%2);scrollTo(0,y)}
function examWord(i){
 const b={...books[0],exam:true,title:tests[i][0]+' · Екі нұсқа',author:'Birge Oqiyq!',q:'—'}
 const notes=tests[i][3].map(([h,t,p],k)=>{let a=state.exams[2*i+k];return h+'\n'+t+'\n'+p+'\n\n'+a.text+'\n\n'+criteria.map(([z],v)=>z+' — '+(a.scores[v]<0?'…':a.scores[v])+' / 2').join('\n')}).join('\n\n')
 download(b.title+'.docx',documentBytes(b,'notes',null,{notes}),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
}

// Each edge has a separate reading question and an entry point into the source.
const parallels=[
 ['Үндеу','Қонақжайлық','Өзіндік әзіл'],
 ['Қоштасу','Өштік пен тану','Ортақ жад'],
 ['Ауыл намысы','Сый мен ақы','Ел мүддесі'],
 ['Уақыт пен парыз','Қамқорлық','Күту'],
 ['Алғашқы баға','Сағыныш','Ішкі сын'],
 ['Жоғалту','Кек пен ұқсастық','Жеке қасірет'],
 ['Куәлік','Үндеу','Ұмыту'],
 ['Хаттың себебі','Саяси қысым','Қайшы дауыстар'],
 ['Бақылау','Жауапкершілік','Екі кәсіби дауыс'],
 ['Естелік','Тарихи уәж','Жеке және ресми сөз'],
 ['Өзін сынау','Ортақтық','Азаматтық міндет'],
 ['Қаржылай қолдау','Ынта','Ортақ пайда'],
 ['Іздеу','Таңдау','Жол мен хабар'],
 ['Өнер бәсекесі','Еріксіздік','Тартыс шегі']
]
const pairScene=(b,n)=>eight?pairs8[b.id][n]:[[0,1,2],[1,2,2],[0,1,1],[0,2,2],[0,1,2],[0,1,2],[1,2,2],[2,1,2],[1,2,2],[0,2,2],[2,2,2],[0,1,2],[0,2,2],[1,2,2]][b.id][n]
function constellation(b,i){
 let t=ties[b.id]
 return '<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">'+['M16 14L84 14','M84 14L50 49','M16 14L50 49'].map((p,j)=>'<path d="'+p+'" class="'+(j===i?'chosen':'')+'"/>').join('')+'</svg>'+
 t.slice(0,3).map((a,j)=>'<b class="star s'+j+'">'+a+'</b>').join('')+
 [[0,1],[1,2],[0,2]].map(([a,c],j)=>'<button aria-label="'+t[a]+' және '+t[c]+'" aria-pressed="'+(i===j)+'" class="edge e'+j+'" onclick="showTie('+j+')">'+parallels[b.id][j]+'</button>').join('')
}
function syncLab(){
 if(!$('.lab'))return
 let wins=studio().wins
 if($('#labCount'))$('#labCount').textContent='Практикум · '+wins.filter(i=>i<7).length+' / 7'
 if($('.steps .now'))$('.steps .now').textContent=wins.includes(labIndex)?'✓':labIndex+1
}
