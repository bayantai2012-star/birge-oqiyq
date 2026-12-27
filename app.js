const eight=new URLSearchParams(location.search).get('grade')==='8',grade=eight?8:9
const $=q=>document.querySelector(q),main=$('main'),dialog=$('dialog'),head=$('header'),key=eight?'birge-oqiyq-8-v1':'birge-oqiyq-v1',esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),ic=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),btn=(s,f,c='btn')=>'<button class="'+c+'" onclick="'+f+'">'+s+'</button>',round=(n,f,t,c='')=>'<button class="round '+c+'" onclick="'+f+'" title="'+t+'" aria-label="'+t+'">'+ic(n)+'</button>',link=(s,to,c='')=>'<a class="'+c+'" href="#'+to+'">'+s+'</a>',art=b=>'style="--x:'+([.28,33.42,66.6,99.76][b.id%4])+'%;--y:'+([.25,33.42,66.55,99.8][Math.floor(b.id/4)])+'%"',pic=b=>'<div class="art" '+art(b)+'></div>',meta=b=>b.q+'-тоқсан · '+b.genre,bookUrl=(b,s='')=>s?'book/'+b.id+'/'+s:'read/'+b.id,nav=[['library','Кітапхана'],['missions','Миссиялар'],['notes','Жазбалар'],['words','Сөздігім'],['exam','Дайындық']]
let order=[];let state={v:1,grade,dark:false,data:{}},quarter=0,slide=0,toastTimer,db,sourceIds=[],zoom=1,renderId=0,route=[],active,libraryTarget=null,lastWarning=false
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
for(const d of Object.values(state.data))if(!d.studio&&d.done)d.legacy=true
function data(b){return state.data[b.id]??={pages:[],chosen:[],notes:'',essay:'',pos:1}}
function toast(t){$('#toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3800)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));lastWarning=false}catch{lastWarning=true;toast('Сақтау мүмкін болмады. Прогресті файлға жүктеп ал.')}}
function modal(title,body){dialog.innerHTML='<div class="between"><h2>'+title+'</h2>'+round('x','dialog.close()','Жабу')+'</div>'+body;if(!dialog.open)dialog.showModal();icons()}
function theme(){state.dark=!state.dark;state.paper=state.dark?'night':'cream';readPrefs();document.documentElement.dataset.paper=paper;save();header();icons()}
function search(){modal('Кітап іздеу','<input id="q" type="search" class="find" placeholder="Атауы, авторы, жанры…" oninput="results(this.value)"><div id="results"></div>');results('');$('#q').focus()}
function results(s){$('#results').innerHTML=books.filter(b=>[b.title,b.author,b.genre,...b.people.map(a=>a[0])].join(' ').toLowerCase().includes(s.toLowerCase().trim())).map(b=>bookLine(b)).join('')||'Ештеңе табылмады.'}
function bookLine(b,to=bookUrl(b),sub=b.author){return link(pic(b)+'<div><b>'+b.title+'</b><small>'+sub+'</small></div>',to,'line')}
function mark(i){let d=data(books[i]);d.saved=!d.saved;save();if(route[0]==='library')shelf();else render(false);toast(d.saved?'Бетбелгілерге қосылды':'Бетбелгіден алынды')}
function cards(list){return '<div class="grid">'+list.map(b=>`<article class="card"><a href="#${bookUrl(b)}"><div class="cover">${pic(b)}</div><div class="meta">${meta(b)}</div><h3>${b.title}</h3><p>${b.author}</p></a><button class="mark ${data(b).saved?'saved':''}" aria-pressed="${!!data(b).saved}" aria-label="Бетбелгі · ${b.title}" onclick="mark(${b.id})">${ic('bookmark')}</button></article>`).join('')+'</div>'}
const pageHead=(h,d='')=>'<div class="pagehead"><h1>'+h+'</h1><p>'+d+'</p></div>',back=(s='Кітапхана',to='library')=>link(ic('chevron-left')+s,to,'textlink'),readAt=(b,p,h)=>link(ic('book-open')+'Үзіндіге өту',eight?sceneUrl(b,b.story.find(x=>x[1]===h)):('read/'+b.id+'/'+p),'textlink')
function field(k,label){return `<div class="editor"><label for="${k}">${label}</label><textarea id="${k}" placeholder="Өз сөзіңмен жаз…" oninput="update('${k}',this.value)">${esc(data(active)[k])}</textarea></div>`}
function update(k,v){const d=data(active);d[k]=v;if(['reason','reply','thesis','argument','evidence','reading','evidence2','check','rubric','revision'].includes(k)){d.done=false;if($('#feedback'))$('#feedback').hidden=true;wordCount()}save()}
function listPage(k){
const done=books.filter(b=>graduated(data(b))).length
if(k==='progress'){main.innerHTML='<div class="mini">'+pageHead('Менің прогресім',done+' / '+books.length+' миссия аяқталды. Көрсеткіш тапсырманың орындалуын білдіреді.')+btn('Прогресті көшіру','settings()')+'<div class="gap">'+books.map(b=>{let d=data(b);return bookLine(b,bookUrl(b),[d.read?(d.screen||d.pos)+'-бет':'Оқу басталмады',graduated(d)?'Мақала дайын':progressOf(d)+' / 12 кезең'].join(' · '))}).join('')+'</div></div>';return}
let isNote=k==='notes',items=books.filter(b=>{let d=data(b);return isNote?d.notes||d.essay||d.thesis||d.evidence||d.reason||d.reply||d.studio?.argument||d.drafts?.find(Boolean):d.saved||d.pages.length})
main.innerHTML='<div class="mini">'+pageHead(isNote?'Менің жазбаларым':'Бетбелгілер')+(items.length?items.map(b=>{let d=data(b);return bookLine(b,bookUrl(b,isNote?'notes':''),isNote?esc((d.notes||d.essay||d.thesis||d.evidence||d.reason||d.reply||d.studio?.argument||d.drafts?.find(Boolean)).slice(0,160)):b.author)+'<div class="actions">'+(isNote?link('Миссиядағы жауап',bookUrl(b,'mission'),'textlink'):bookmarks(d).map(([p,o,n])=>link(n?n+'-бет':'Дереккөз · '+p,'read/'+b.id+'/'+p+'/mark/'+o,'chip')).join('')+(d.saved?btn('Тізімнен алу','mark('+b.id+')','textlink'):''))+'</div>'}).join(''):'<div class="empty"><p>'+(isNote?'Оқығанда жазған ойларың мен миссия жауаптарың осында сақталады.':'Кітап мұқабасындағы немесе оқып отырған беттегі бетбелгіні бас.')+'</p>'+link('Кітапханаға өту','library','btn primary')+'</div>')+'</div>'
}
function glossary(){if(eight)return classTerms();main.innerHTML='<div class="mini">'+pageHead('Әдеби сөздік','Тәсілді атаған соң, оның оқырманға қалай әсер ететінін түсіндір.')+[['Анафора','Тармақ не сөйлем басындағы қайталау. Қай сөз ортақ ырғақ жасап тұр?',0],['Композиция','Бөліктердің орналасуы мен өзара байланысы. Бастапқы көрініске неге қайта ораламыз?',0],['Психологиялық деталь','Ішкі күйді сездіретін ишара, зат не қимыл. Нені кейіпкер айтпайды?',4],['Ремарка','Драматургтің сахнадағы әрекет, кеңістік немесе дауыс жайлы нұсқауы.',3],['Антитеза','Қарама-қарсы ұғымдарды қатар қойып, айырмасын айқындау.',2],['Аллегория','Дерексіз не қоғамдық құбылысты нақты бейнелер арқылы тұспалдау.',10],['Метафора','Ұқсастық негізінде бір ұғымның мағынасын екіншісіне көшіру.',6],['Кейіптеу','Жансыз затқа, табиғатқа адамға тән әрекет беру.',6],['Ирония','Айтылған сөз бен астарлы бағаның арасындағы әдейі жасалған алшақтық.',8],['Эпилог','Негізгі оқиғадан кейінгі қорытынды бөлік. Баяндау кімге көшеді?',5],['Градация','Суреттеуді біртіндеп күшейту не бәсеңдету.',12],['Риторикалық сұрақ','Жауап күтпей, ойға жетелейтін сұраулы оралым.',11],['Қарсы уәж','Бір пікірге күмән келтіретін негізді дәлел.',13]].map(([n,t,i])=>bookLine(books[i],bookUrl(books[i],'analysis'),'<b>'+n+'</b>'+t)).join('')+'</div>'}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)}
function exportData(){download('birge-oqiyq-'+grade+'.json',JSON.stringify({...state,grade}),'application/json')}
function $backup(){$('#backup').click()}
function validate(raw){let s=JSON.parse(raw);if((s.grade??9)!==grade)throw Error('class');if(s.v!==1||!s.data||Array.isArray(s.data)||typeof s.data!=='object'||typeof s.dark!=='boolean')throw Error();let out={v:1,grade,dark:s.dark,data:{}}
for(let [id,d] of Object.entries(s.data)){if(!/^(?:[0-9]|1[0-4])$/.test(id)||!books[+id]||!d||typeof d!=='object'||![d.pages,d.chosen].every(a=>Array.isArray(a)&&a.every(Number.isSafeInteger))||d.pages.some(p=>p<1||p>10000)||d.chosen.some(p=>p<0||p>2)||!Number.isInteger(d.pos)||d.pos<1||d.pos>10000)throw Error()
let n=out.data[id]={pages:[...new Set(d.pages)],chosen:[...new Set(d.chosen)],pos:d.pos}
n.studio=cleanStudio(d.studio||{});n.legacy=d.legacy===true||(!d.studio&&d.done===true)
n.drafts=Array.from({length:8},(_,j)=>typeof d.drafts?.[j]==='string'?d.drafts[j]:'')
n.arranged={};for(let i of [1,4]){let size=i===1?3:language[id][3].split('-').length;n.arranged[i]=[...new Set((Array.isArray(d.arranged?.[i])?d.arranged[i]:[]).filter(t=>Number.isInteger(t)&&t>=0&&t<size))]}
const limit=(x,m)=>Number.isInteger(x)?Math.min(m,Math.max(0,x)):0
n.passed=limit(d.passed,8);n.resume=limit(d.resume,8);n.maxStep=limit(d.maxStep,3);n.unit=limit(d.unit,11)
if(Array.isArray(d.marks))n.marks=d.marks.filter(m=>Array.isArray(m)&&m.length===3&&m.every(x=>Number.isSafeInteger(x)&&x>=0&&x<100000)&&n.pages.includes(m[0]))
for(const k of ['notes','essay','reason','thesis','reply','evidence','evidence2','revision'])n[k]=typeof d[k]==='string'?d[k]:''
for(const k of ['done','read','saved'])n[k]=d[k]===true
for(let k of ["screen","step","offset","check","rubric","side","source"])if(Number.isSafeInteger(d[k])&&d[k]>=0&&d[k]<100000)n[k]=d[k];if(n.check>2)delete n.check;if(n.step>3)n.step=0;if([0,1,2].includes(d.reading))n.reading=d.reading
}out.exams=cleanExams(s.exams);if(!Object.keys(out.data).length&&!s.exams)throw Error();out.pt=s.pt;out.paper=s.paper;out.spacing=s.spacing;out.face=s.face;out.last=books[s.last]?.id;return out}
$('#backup').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value='';try{if(f.size>4e6)throw Error();let next=validate(await f.text());modal('Көшірмені ашу','<p>'+Object.values(next.data).filter(d=>d.done).length+' миссия аяқталған. Қазіргі жазбалар мен прогресс ауыстырылады. Кітаптар сақталады.</p><div class="actions">'+btn('Қазіргіні жүктеу','exportData()')+btn('Ауыстыру','replaceState()','btn primary')+btn('Бас тарту','dialog.close()')+'</div>');window.replaceState=()=>{try{localStorage.setItem(key,JSON.stringify(next));state=next;readPrefs();dialog.close();location.hash='progress';render();toast('Прогресс қалпына келді')}catch{modal('Жады жеткіліксіз','Файлды сақтау мүмкін болмады. Бұрынғы деректер сақталды.')}}}catch(e){if(e.message==='class')return modal('Сынып басқа','Алдымен '+(eight?9:8)+'-сыныпты таңдап, сол сыныптың көшірмесін жүкте. Қазіргі прогресс сақталды.');modal('Файл оқылмады','Birge Oqiyq! қолданбасынан жүктелген JSON көшірмесін таңда. Қазіргі прогресс өзгерген жоқ.')}}
function writeNote(){let d=data(active);modal('Кітап · '+(d.screen||d.pos)+'-бет · Жазба',field('notes','Оқу күнделігі')+btn('Бет нөмірін қосу','insertPage()')+btn('Дайын','dialog.close()','btn primary'))}
function insertPage(){let d=data(active);$('#notes').value+=(d.notes?'\n':'')+'Кітап · '+(d.screen||d.pos)+'-бет — ';update('notes',$('#notes').value);$('#notes').focus()}
function mapPanel(b){
 return '<h2>Байланыстар картасы</h2><p class="muted">Екі бейненің арасындағы байланысты бас. Сұраққа жауап беріп, төмендегі көріністен дәлел ізде.</p><div class="constellation">'+constellation(b,0)+'</div><div class="panel" id="tiePanel">'+tieBody(b,0)+'</div>'+sceneMap(b)
}
function tieBody(b,i){
 let t=ties[b.id],[a,c]=[[0,1],[1,2],[0,2]][i]
 return '<span class="tag">'+t[a]+' · '+t[c]+'</span><h3>'+t[3+i]+'</h3><details><summary>Түсіндірмені ашу</summary><p>'+t[6+i]+'</p></details>'
}
function showTie(i){$('.constellation').innerHTML=constellation(active,i);$('#tiePanel').innerHTML=tieBody(active,i);setScene(pairScene(active,i));icons()}
function header(){
document.documentElement.classList.toggle('dark',state.dark)
let studying=!!active&&['read','book'].includes(route[0])
head.innerHTML='<div class="wrap">'+link(ic('book-open')+'Birge Oqiyq!','library','logo')+(studying?'<nav class="trail">'+[['Оқу','read/'+active.id],['Талдау',bookUrl(active,'analysis')],['Миссия',bookUrl(active,'mission')]].map(([n,to],i)=>link('<span>'+(i+1)+'</span>'+n,to,(i===(route[0]==='read'?0:route[2]==='mission'?2:1)?'here':''))).join('')+'</nav>':'<nav class="nav">'+nav.map(([k,n])=>link(n,k,route[0]===k?'on':'')).join('')+'</nav>')+'<div class="tools">'+(studying?link(ic('library-big')+'Кітапхана','library','homeLink'):round('search','search()','Іздеу'))+round('menu','menu()','Мәзір')+'</div></div>'
}
function settings(){modal('Прогресті көшіру · '+grade+'-сынып','<p>Әр сыныптың көшірмесін бөлек жүкте. Жауаптар, жазбалар мен бетбелгілер осы браузерде сақталады. Басқа құрылғыда жалғастыру үшін көшірмені жүктеп ал да, сол құрылғыда импортта.</p><div class="actions">'+btn(ic('download')+'Экспорт','exportData()','btn primary')+btn(ic('upload')+'Импорт','$backup()')+'</div><p class="muted">JSON файлында жеке жазбаларың бар. Кітаптар сайтта ашылады.</p>')}
function menu(){
modal('Мәзір', gradeLinks()+[...nav,['saved','Бетбелгілер'],['progress','Менің прогресім'],['glossary','Әдеби сөздік']].map(([k,n])=>link(n,k,'line')).join('')+btn('Прогресті көшіру','settings()','line')+btn(state.dark?'Күндізгі режим':'Түнгі режим','theme();dialog.close()','line'))
}
function home(){
let b=books[state.last]||books[eight?5:2],resume=data(b).read
main.innerHTML=gradeLinks()+`<section class="hero ${(eight||b.id!==2)?'altbg':''}"><div class="heroArt ${(eight||b.id!==2)?'art':''}" ${(eight||b.id!==2)?art(b):''}></div><div class="heroContent"><div class="over">${resume?'Соңғы оқығаның':grade+'-сынып · Қазақ әдебиеті'}</div><h1 class="${b.title.length>8?'long':''}">${b.title}</h1><div class="author">${b.author}</div><p>${b.lead}</p>${link(ic('book-open')+(resume?'Оқуды жалғастыру':'Кітапты ашу'),'read/'+b.id,'btn primary')}</div></section><nav class="modes">${link(ic('book-open')+'Еркін оқу','library','on')}${link(ic('pen-line')+'Сюжеттік режим','missions')}${link(ic('graduation-cap')+'БЖБ · ТЖБ · МЭСК','exam')}</nav><div id="shelf"></div>`
shelf()
}
function shelf(){
$('#shelf').innerHTML='<div class="shelf between"><h2>Кітап сөресі</h2><div class="tabs">'+['Барлығы','1-тоқсан','2-тоқсан','3-тоқсан','4-тоқсан'].map((t,i)=>btn(t,'quarter='+i+';shelf()','chip '+(quarter===i?'selected':''))).join('')+'</div></div>'+cards(books.filter(b=>!quarter||b.q===quarter));icons();let t=$('.tabs .selected');if(t)t.parentNode.scrollLeft=t.offsetLeft-t.parentNode.offsetLeft-25
}
function notebook(b){main.innerHTML='<div class="mini">'+back(b.title,bookUrl(b)) +pageHead('Оқу күнделігі',b.author+' · '+b.title)+clipList(b)+(studio(b).argument?'<details class="clist"><summary>Әдеби пікірталас</summary><p>'+esc(studio(b).argument)+'</p></details>':'')+field('notes','Белгілер мен ойлар')+field('essay','Салыстырмалы эссе. '+b.compare)+'<div class="actions gap">'+btn('Жазбамды жүктеу · Word','downloadNotes()','btn primary')+link('Жұп шығарма · '+books[b.peer].title,bookUrl(books[b.peer],'analysis'),'textlink')+'</div></div>'}
function analysis(b){
let l=lessons[b.id]
main.innerHTML=`<div class="study"><div class="topic">${pic(b)}<div><div class="over">${b.author}</div><h1>${b.title}</h1><p>${b.question}</p></div></div>${b.warning?'<div class="warn">'+b.warning+'</div>':''}<article class="prose">${studyMore(b)}<h2>Мәтіннің өзегі</h2><p>${b.interpret}</p><div class="thread"><div class="tag">${b.craft}</div><p>${l[0]}</p></div><details><summary>Тілдік талдау</summary><div class="extract" id="studySample"></div><h3>Лексика</h3><p>${language[b.id][2]}</p><h3>Морфология · ${language[b.id][3]}</h3><p>${language[b.id][4]}</p><h3>Синтаксис</h3><p>${language[b.id][6]}</p></details><details><summary>Мазмұны мен композициясы</summary>${b.story.map(([p,h,t])=>'<section><h3>'+h+'</h3><p>'+t+'</p>'+readAt(b,p,h)+'</section>').join('')}</details><details ${route[2]==='people'?'open':''}><summary>Кейіпкерлер мен бейнелер</summary>${mapPanel(b)}${b.people.map(([n,t])=>'<h3>'+n+'</h3><p>'+t+'</p>').join('')}</details><details><summary>Екі түрлі түсіндірме</summary><p>${b.claim} ${b.other}</p><p>${l[5]}</p></details><details><summary>Басқа шығармамен салыстыру</summary><p>${b.compare}</p>${bookLine(books[b.peer],bookUrl(books[b.peer],'analysis'))}${link('Эссе жазу',bookUrl(b,'notes'),'textlink')}</details></article><div class="forward"><div><small>Келесі қадам</small><h3>Редактор Айшамен бірге · 12 кезең</h3></div>${link(progressOf(data(b))?'Жалғастыру':'Миссияны бастау',bookUrl(b,'mission'),'btn primary')}</div><div class="editions">${btn(ic('download')+'Шығарманы жүктеу · Word',"exportWord('book')",'textlink')}${modelLink(b)}</div></div>`
setScene(pairScene(b,0));loadText(b).then(t=>{if(active===b&&$('#studySample'))$('#studySample').textContent=t.sample})
}
function finalWorkshop(b){
const d=data(b),l=lessons[b.id],i=Math.min(3,d.step??(d.done?3:0)),a=b.story[l[1]],c=b.story[l[2]],tasks=['Дәлелді таңда','Екі тұсты салыстыр','Пікіріңді қорға','Жауапты тексер']
const ref=(x,j)=>`<section class="reference"><div class="between"><b>${x[1]}</b>${link(ic('book-open')+'Үзіндіні оқу',sceneUrl(b,x,true),'textlink')}</div><p>${l[3+j]}</p>${field(j?'evidence2':'evidence','Мәтіннен нақты деталь келтір. Оның әсерін 2–3 сөйлеммен түсіндір.')}</section>`
let part=''
if(i===0){
let shift=(b.id+1)%3
part='<p class="instructions">'+l[6]+' Ең дәл жауапты таңдап, түсіндірмені оқы.</p>'+[0,1,2].map(j=>{let k=(j+shift)%3;return btn(esc(l[7+k][0]),'inspectChoice('+k+')','option pick '+(d.check===k?'selected':''))}).join('')+'<div id="explain" aria-live="polite">'+(d.check!=null&&d.check<3?explain(d.check):'')+'</div>'
}else if(i===1){
part='<p class="instructions">Кітап белгісін басып, екі тұсты кезекпен оқы. Әрқайсысынан бір сөзді, қимылды не бейнені таңдап, мағынасын түсіндір. Оқып болғанда «Тапсырмаға оралу» түймесін бас.</p>'+ref(a,0)+ref(c,1)
}else if(i===2){
part=clipList(b)+(studio(b).argument?'<details class="clist"><summary>Пікірталастағы жауабым</summary><p>'+esc(studio(b).argument)+'</p></details>':'')+'<p class="instructions">Екі дәлеліңді байланыстырып, 120–160 сөздік шағын талдау жаз. Кемінде 120 сөз болсын. Мәтіннің мазмұнын қайталамай, автордың тәсілі қандай әсер тудырғанын аш.</p><details class="evidence"><summary>Жинаған дәлелдерім</summary><p>'+esc(d.evidence)+'</p><p>'+esc(d.evidence2)+'</p></details>'+field('thesis','1. Сұраққа бір сөйлеммен жауап бер.')+field('reason','2. '+b.task)+field('reply','3. '+l[5]+' Қарсы пікірді ескеріп, қорытындыңды нақтыла.')+'<div class="muted" id="words"></div>'
}else{
part='<h3>Сенің талдауың</h3><div class="break written">'+esc([d.thesis,d.evidence,d.evidence2,d.reason,d.reply].filter(Boolean).join('\n\n'))+'</div><h3>Салыстыруға арналған оқылым</h3><p>'+b.interpret+'</p><p class="muted">Өзге қорытынды жасауға болады. Әр өлшемді жауабыңнан тауып, белгіле. Бұл өзіндік бағалау.</p>'+['Сұраққа нақты, даулы тұжырым ұсындым.','Мәтіннің екі тұсынан орынды дәлел келтірдім.','Автор қолданған тәсілдің оқырманға әсерін түсіндірдім.','Баламалы пікірге жауап беріп, ойымды қорыттым.'].map((x,j)=>'<label class="option"><input type="checkbox" onchange="rubric('+j+',this.checked)" '+((d.rubric||0)&1<<j?'checked':'')+'>'+x+'</label>').join('')+field('revision','Қай тұсты жақсарттың? Қорытындыңның соңғы нұсқасын жаз.')+btn(ic('download')+'Жауаптарым · Word','downloadNotes()','textlink')+modelLink(b)
}
main.innerHTML=`<section class="work">${titlebar(b,i+8)}<h2>${b.question}</h2><h3 class="stageTitle">${tasks[i]}</h3>${part}<p id="warnstep" role="status"></p><div class="between footstep">${i?btn('Артқа','stage('+(i-1)+')','textlink'):btn('Артқа','jumpTask(7)','textlink')}${btn(i===3?'Аяқтау':tasks[i+1],'advance('+i+')','btn primary')}</div><small>Жауаптар осы браузерде сақталады.</small></section>`
icons();wordCount()
}
function explain(k){return '<div class="thread"><b>'+(k===0?'Дәлел сәйкес келеді.':'Қайта ойланып көр.')+'</b> '+lessons[active.id][7+k][1]+'</div>'}
function inspectChoice(k){update('check',k);mission(active);$('#explain').scrollIntoView({block:'nearest'})}
function rubric(j,on){let d=data(active);update('rubric',on?((d.rubric||0)|(1<<j)):((d.rubric||0)&~(1<<j)))}
function wordCount(){let w=$('#words');if(w){let d=data(active);w.textContent=[d.thesis,d.reason,d.reply].join(' ').trim().split(/\s+/).filter(Boolean).length+' сөз'}}
function stage(i){let d=data(active);d.maxStep=Math.max(i,d.maxStep||0);jumpTask(i+8)}
function advance(i){let d=data(active),err=t=>$('#warnstep').textContent=t
if(!i&&d.check!==0)return err('Дәлелді қайта таңда. Түсіндірмеге назар аудар.')
let f=[[],['evidence','evidence2'],['thesis','reason','reply'],['revision']][i]
for(let k of f)if(!d[k]?.trim()){$('#'+k).focus();return err('Белгіленген бөлімді толтыр.')}
for(let k of f){if((d[k].match(/\p{L}+/gu)||[]).length<({reason:8,reply:6,thesis:4,evidence:6,evidence2:6,revision:4}[k]||1)){$('#'+k).focus();return err('Ойыңды толық сөйлеммен түсіндір. Мәтіннен нақты мысал қос.')}} 
if(i===3&&(!d.evidence?.trim()||!d.evidence2?.trim()||d.check!==0||[d.thesis,d.reason,d.reply].join(' ').trim().split(/\s+/).length<60))return err('Алдыңғы кезеңдердегі дәлелдер мен талдауды толықтыр.')
if(i===1&&d.evidence.trim()===d.evidence2.trim())return err('Екі түрлі детальды салыстыр.')
if(i===2&&wordTotal([d.thesis,d.reason,d.reply].join(' '))<(d.legacy?60:120))return err('Талдауды 120 сөзге жеткіз. Екі дәлелдің бір-біріне қатысын ашып, қарсы пікірге жауап бер.')
if(i===3&&!d.legacy&&wordTotal([d.thesis,d.reason,d.reply].join(' '))<120)return err('Талдауды 120 сөзге жеткіз.')
if(i!==3)return stage(i+1)
if(!d.legacy&&!practiceDone(d))return practice(active)
if(d.rubric!==15)return err('Өзіңді төрт өлшем бойынша тексер. Қажет болса, артқа оралып жауабыңды толықтыр.')
d.done=true;save();mission(active);published(active)
}
function render(top=true){renderId++;clearReader();route=(location.hash.slice(1)||'library').split('/');active=books[Number(route[1])];if(!['read','book'].includes(route[0]))active=null
document.body.classList.toggle('studying',!!active);document.body.classList.toggle('reading',!!active&&route[0]==='read');header()
if(active&&route[0]==='read')reader(active,+route[2],renderId)
else if(active){if(route[2]==='lab')practice(active);else if(route[2]==='mission')mission(active);else if(route[2]==='notes')notebook(active);else analysis(active)}
else if(route[0]==='missions')campaign(+route[1]);else if(route[0]==='issue')issuePage(+route[1]);else if(route[0]==='words')wordShelf();else if(route[0]==='exam')examPage(+route[1],+route[2]);else if(['notes','progress','saved'].includes(route[0]))listPage(route[0]);else if(route[0]==='glossary')glossary();else home();icons();if(top)scrollTo(0,0)}
