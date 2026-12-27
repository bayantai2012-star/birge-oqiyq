const storyArc=[
 ['Жоғалған беттер','Журналдың баспаға кететін нұсқасында тек оқиға желісі қалыпты. Бірінші бетке оқырманды ойландыратын сұрақ керек. Оны бірге табайық.','Алғашқы нобай дайын. Енді оқиғаларды реттеп, автор қай тұста бағытын өзгерткенін көрсетейік.','Кейіпкердің орнына өзіміз шешім шығарып қоймадық па? Оның айтқаны мен біздің жорамалымызды ажырат.'],
 ['Бір сөздің салмағы','Тіл редакторы бір сөзді ауыстыруды ұсынды. Сол өзгерістен оқырман не жоғалтатынын анықтап бер.','Сөзді қалдыру үшін оның тұлғасы неге маңызды екенін де көрсетуіміз керек. Қосымшаларды орнына қойып көр.','Корректор сөйлемді жеңілдеткісі келеді. Түпнұсқа мен өзгерген нұсқаны дауыстап оқып, қайсын қалдыратыныңды шеш.'],
 ['Екі түрлі оқылым','Суретшіге мәтіннің әсерін бір ғана көрініспен жеткізу керек. Автор қолданған тәсілдің қалай жұмыс істейтінін түсіндір.','Көрші бетке екінші шығарма түсті. Екеуінің арасындағы байланысты оқырманға өзің көрсет.','Редакцияға үш пікір келді. Үшеуі де мәтінге қатысты, бірақ қайсысы сұраққа тікелей жауап береді?'],
 ['Соңғы түзету','Сыншы дәлеліміз жеткіліксіз дейді. Оған шығарманың екі тұсынан жауап дайындайық.','Екі үзіндің қолыңда. Мен қарсы пікір айтамын, ал сен оны ескеріп, өз ұстанымыңды қорға.','Баспаға берер алдындағы соңғы оқу. Жауабыңның қай сөйлемі ең маңызды? Оны тексеріп, қорытындыңды өз сөзіңмен қайта жаз.']
]
const marks=['Мәселе айқындалды','Тілдік талдау дайын','Екінші оқылым табылды','Мақала дайын']
function editor(n,custom=''){
 let a=storyArc[Math.min(3,Math.floor(n/3))]
 return '<aside class="mentor"><img src="aisha.svg" alt="Айша"><div><strong>Айша · редактор</strong><p>'+ (custom||a[1+n%3])+'</p></div></aside>'
}
function progressOf(d){return graduated(d)?12:Math.min(11,(d.passed||0)+(d.passed===8?(d.step||0):0))}
function graduated(d){return (d.legacy||practiceDone(d))&&d.passed===8&&d.maxStep===3&&d.done&&d.check===0&&d.rubric===15&&d.revision?.trim()&&d.drafts?.length===8&&Array.from(d.drafts).every(x=>x?.trim())&&['thesis','reply','reason','evidence','evidence2'].every(k=>d[k]?.trim())}
function available(d){return d.passed===8?8+(d.maxStep||0):(d.passed||0)}
function jumpTask(n){let d=data(active);if(n>available(d))return
 d.unit=n;if(n>=8)d.step=n-8;save();mission(active);scrollTo(0,0)}
function routeMap(b,n){
 const d=data(b),k=progressOf(d)
 return '<details class="atlas"><summary>'+ic('book-open')+' Оқиға желісі · '+k+' / 12</summary>'+storyArc.map(([title],j)=>'<div class="arc"><b>'+title+'</b>'+stageNames.slice(j*3,j*3+3).map((name,i)=>{let ix=j*3+i;return '<button class="station '+(n===ix?'now':'')+'" '+(ix>available(d)?'disabled':'')+' onclick="jumpTask('+ix+')">'+(k>ix?'✓ ':ix>available(d)?ic('lock-keyhole'):'')+name+'</button>'}).join('')+'</div>').join('')+'</details>'
}
function titlebar(b,n){
 return '<div class="between"><span class="tag">'+link('№ 0'+b.q+' · '+b.title,'missions/'+b.q)+'</span><small>'+(n+1)+' / 12</small></div><div class="bar"><i style="width:'+((n+1)*100/12)+'%"></i></div>'+routeMap(b,n)+editor(n)+'<div class="chapter">'+storyArc[Math.floor(n/3)][0]+'</div>'
}
function modelLink(b){let d=data(b);return graduated(d)?btn(ic('download')+'Талдау конспектісін жүктеу · Word','exportWord(\'model\')','btn primary'):'<div class="locked">'+ic('lock-keyhole')+'<span>Үлгі конспект 12 кезең мен практикумнан кейін ашылады. Қалғаны — '+(12-progressOf(d))+'.</span></div>'}
function mission(b){
 let d=data(b),n=Math.min(d.unit||0,available(d))
 if(n>=8){d.step=n-8;if(!d.legacy&&!practiceDone(d))return practice(b);return finalWorkshop(b)}
 let l=lessons[b.id],m=language[b.id],peer=books[b.peer],x=b.story[l[1]],y=b.story[l[2]],draft=(d.drafts||[])[n]||''
 let tasks=[
 [b.lead+' '+b.genre+' жанры осы мәселені қалай жеткізеді? Жанрға тән бір белгіні атап, негізгі қайшылық туралы өз сұрағыңды жаз.','Жанр белгісі мен даулы мәселенің байланысын көрсет.','Жанрдың белгісін нақты детальмен байланыстырдың ба? '+b.question],
 ['Мәтіндегі үш тұсты берілу ретімен белгіле. Содан кейін ортаңғы бөлікті алып тастаса, соңғы бөліктің мағынасы қалай өзгеретінін түсіндір.','Ортаңғы бөлік басы мен соңын қалай байланыстырады? ',b.story[1][2]],
 [m[7]+' Бір деталь келтіріп, оны екі түрлі түсіндіруге болатынын көрсет.','Кімнің көзқарасы берілген? Өз пайымың қай тұстан басталады?',b.people[0][1]],
 [m[1]+' Сөздің тура мағынасы мен осы контекстегі реңкін салыстыр.','Алмастырған сөз бен түпнұсқаға жеке баға бер.',m[2]],
 ['«'+m[0]+'» сөзінің бөлшектерін ретімен таңда. Әр бөлшектің қызметін атап, біреуін өзгертсең сөйлемнің мағынасы қалай ауысатынын көрсет.','Түбірді, қосымшаларды және олардың мағынасын түсіндір.',m[3]+'. '+m[4]],
 [m[5]+' Сөйлемнің грамматикалық негізін көрсетіп, өз нұсқаңды жаз.','Бастапқы құрылым мен жаңа нұсқаның әсерін салыстыр.',m[6]],
 ['«'+b.craft+'» деген талдаудан бір тәсілді таңда. Оны мәтіннен мысалмен көрсетіп, сол тәсілсіз үзіндіні бір сөйлеммен қайта жаз.','Оқырман нені бұрынғыдай сезіне алмайды? Неге?',l[0]],
 [b.compare+' Екі шығармадан бір-бір деталь келтір. Ортақ мәселені ашудағы бір айырмашылықты дәлелде.','Әр мәтіннен алған дәлеліңді бір тұжырыммен байланыстыр.',peer.interpret]
 ]
 if(eight)guide8(b,n,tasks,m,l,peer)
 let part='',labels=n===1?b.story.map(z=>z[1]):n===4?m[3].split('-'):null
 if(eight&&n===1)part+=btn('Оқиға өтетін тұстарды оқу','sceneList()','textlink')
 if(labels)part+='<div id="puzzle"></div>'
 if([3,4,5].includes(n)||eight&&n===6)part+='<div class="extract" id="excerpt">Үзінді ашылып жатыр…</div>'+link(ic('book-open')+'Мәтіннен оқу','read/'+b.id+'/1/task/sample','textlink')
 else if(n===7)part+='<div class="comparebox"><strong>'+peer.title+' · '+peer.author+'</strong><p>'+peer.story[1][2]+'</p>'+link(ic('book-open')+'Екінші шығарманы оқу',sceneUrl(peer,peer.story[1],true,b.id),'textlink')+'</div>'
 else if(eight&&n===2)part+=link(ic('book-open')+'Дәйексөзді мәтіннен оқу','read/'+b.id+'/1/task/quote','textlink')
 else if(eight&&n===0)part+='<div class="actions">'+openingLinks(b)+'</div>'
 else if(n!==1){let place=n===0?b.story[0]:n===2?x:y;part+=link(ic('book-open')+'Үзіндіні оқу · '+place[1],sceneUrl(b,place,true),'textlink')}
 main.innerHTML='<section class="work">'+titlebar(b,n)+'<h2>'+stageNames[n]+'</h2><p class="instructions">'+tasks[n][0]+'</p>'+part+(eight?'<div class="answerHint"><b>Жауап үлгісі</b> '+answer8[n]+'</div>':'')+clipList(b)+
 '<div class="editor"><label for="draft">'+tasks[n][1]+'</label><textarea id="draft" oninput="draftInput('+n+')" placeholder="Дәлеліңді 2–4 сөйлеммен жаз…">'+esc(draft)+'</textarea></div><small id="count"></small><p id="warnstep" role="status"></p><div id="response" hidden><div class="thread"><b>Редактордың ескертпесі</b><p>'+tasks[n][2]+'</p></div><label class="option"><input id="agree" type="checkbox">Жауабымды үлгімен салыстырып, дәлелімді тексердім.</label></div><div class="between footstep">'+(n?btn('Артқа','jumpTask('+(n-1)+')','textlink'):link('Талдау',bookUrl(b,'analysis'),'textlink'))+btn('Жауапты тексер','reviewUnit('+n+')','btn primary review')+'</div><small>Мәтінді өзің бағалайсың. Жазба автоматты түрде сақталады.</small></section>'
 if(labels)arrange(n,labels)
 if($('#excerpt'))loadText(b).then(s=>{if(active===b&&$('#excerpt'))$('#excerpt').innerHTML=esc(s.sample).replace(n===3?lexFocus[b.id]:n===4?m[0]:eight&&n===5?folios[b.id].syntax:'___','<mark>$&</mark>')}).catch(()=>{if($('#excerpt'))$('#excerpt').textContent='Кітапты ашып, «'+m[0]+'» сөзін тап.'})
 draftCount();icons()
}
function draftCount(){let length=($('#draft').value.match(/\p{L}+/gu)||[]).length;$('#count').textContent=length+' сөз · кемінде 12';return length}
function invalidate(d,n){if((d.passed||0)>n){d.resume=d.passed;d.passed=n;d.done=false;d.rubric=0}}
function draftInput(n){let d=data(active);d.drafts??=Array(8).fill('');d.drafts[n]=$('#draft').value;invalidate(d,n);save();draftCount();if(!$('#response').hidden){$('#response').hidden=true;$('.review').textContent='Жауапты тексер';$('#agree').checked=false}}
function pieces(n){return n===1?active.story.map(s=>s[1]):language[active.id][3].split('-')}
function arrange(n,labels=pieces(n)){
 let a=(data(active).arranged||{})[n]||[],mix=labels.map((_,i)=>i),shift=active.id%(labels.length-1)+1
 mix=mix.slice(shift).concat(mix.slice(0,shift))
 $('#puzzle').innerHTML=mix.map(j=>btn((a.includes(j)?(a.indexOf(j)+1)+'. ':'')+labels[j],'choosePiece('+n+','+j+')','piece '+(a.includes(j)?'selected':''))).join('')+'<div class="assembled">'+(a.length?esc(a.map(i=>labels[i]).join(n===1?'  /  ':'-')):'Ретімен бас. Қайта бассаң, таңдау алынады.')+'</div>'
}
function choosePiece(n,j){let d=data(active);d.arranged??={};let a=d.arranged[n]??=[];if(a.includes(j))a.splice(a.indexOf(j),1);else a.push(j);draftInput(n);arrange(n);$('#warnstep').textContent=''}
function reviewUnit(n){
 let d=data(active),msg=t=>$('#warnstep').textContent=t
 if(n===1||n===4){let a=d.arranged?.[n]||[],xs=pieces(n);if(a.length!==xs.length||a.some((x,i)=>xs[x]!==xs[i]))return msg(n===1?'Оқиғалардың берілу ретін қайта тексер. Алғашқы көріністен баста.':'Түбірді бірінші қойып, қосымшалардың жалғану ретін тексер.')}
 if(draftCount()<12||new Set(($('#draft').value.toLowerCase().match(/\p{L}+/gu)||[])).size<7)return msg('Кемінде 12 сөз жаз. Мәтіннен мысал келтіріп, оның әсерін түсіндір.')
 if(d.drafts?.some((x,j)=>j!==n&&x&&x.trim()===d.drafts[n].trim()))return msg('Бұл жауап басқа кезеңде бар. Жаңа сұраққа бөлек дәлел келтір.')
 msg('')
 if($('#response').hidden){$('#response').hidden=false;$('.review').textContent='Келесі кезең';$('#response').scrollIntoView({block:'nearest'});return}
 if(!$('#agree').checked)return msg('Ескертпемен салыстырып, тексергеніңді белгіле.')
 d.passed=Math.max(n+1,d.passed||0,d.resume||0);delete d.resume;jumpTask(n+1)
 if(n===2||n===5)toast(marks[(n-2)/3])
}
function published(b){
 const total=books.filter(x=>graduated(data(x))).length
 modal('Мақала дайын!',editor(11,'«'+b.title+'» туралы мақалаң журналға дайын. Сенің қорытындыңды үлгімен салыстырайық. Келесі шығармаға өзің редактор боласың!')+'<p>Дайын мақала саны — '+total+' / '+books.length+'. Өз бағалауың сақталды. Жазба ешкімге жіберілмейді.</p><div class="actions">'+modelLink(b)+btn('Жауаптарым · Word','downloadNotes()')+link('Журналға өту','missions/'+b.q,'textlink')+'</div>')
}
