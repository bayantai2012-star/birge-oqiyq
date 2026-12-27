const xmlEscape=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const stageNames=['Жанр мен мәселе','Композиция','Кейіпкер мен дауыс','Лексика','Морфология','Синтаксис','Көркемдік тәсіл','Салыстыру','Дәлелді таңдау','Екі үзінді','Пікірталас','Редакциялау']
function documentBytes(b,mode,source,d={}){
 const pack=fflate.unzipSync(Uint8Array.from(atob(wordBase),c=>c.charCodeAt(0))),path='word/document.xml'
 let a=[],l=lessons[b.id],m=language[b.id]
 function para(t,style='Normal',bold='',keep=false){if(!t)return
 let run=(s,heavy)=>'<w:r>'+(heavy?'<w:rPr><w:b/><w:color w:val="783729"/></w:rPr>':'')+'<w:t xml:space="preserve">'+xmlEscape(s)+'</w:t></w:r>'
 a.push('<w:p><w:pPr><w:pStyle w:val="'+style+'"/>'+(keep?'<w:keepNext/>':'')+'</w:pPr>'+(bold?run(bold,true):'')+run(t.slice(bold.length),false)+'</w:p>')}
 const h=t=>para(t,'Heading2'),sub=t=>para(t,'Heading3'),p=t=>String(t||'').split(/\n/).forEach(x=>para(x)),book=mode==='book',model=mode==='model'
 para(b.exam?'БАҒАЛАУҒА ДАЙЫНДЫҚ':b.q+'-ТОҚСАН     /     '+(book?b.genre.toUpperCase():model?'ТАЛДАУ ҮЛГІСІ':'ОҚУ КҮНДЕЛІГІ'),'CaptionLine')
 para(b.title,'Heading1');para(b.author,'Byline')
 if(b.warning)para(b.warning,'Direction')
 if(book){
 let verse=(eight?[4,5,12]:[0,6,10,12,13]).includes(b.id),drama=!eight&&[3,7].includes(b.id)
 let lines=source.text.split('\n')
 lines.forEach((t,k)=>{
 if(!t)return
 if(eight&&b.id===12&&k>=lines.indexOf('Түсініктеме')&&lines.includes('Түсініктеме')){if(t==='Түсініктеме')h(t);else p(t);return}
 if(/^(?:[IVІXХ]{1,5}|\d{1,2}|[А-ЯӘӨҮҚҰІҢҒҺ ]{4,40}|\*{3}|Алғысөз орнына|БАСТАУ .*|ЭПИЛОГ .*|Шымылдық\.?)$/.test(t)&&k<lines.length-1){h(t);return}
 let label=drama?t.match(/^([А-ЯӘІҚҰҒӨҮ][а-яәіқғңөұүһ-]{1,17}(?: [а-яәіқғңөұүһ-]{1,12})?(?: \([^)]+\))?[.:])(?:\s|$)/)?.[1]:''
 if(verse&&t.endsWith(':')){sub(t);return}
 if(drama&&t.startsWith('('))para(t,'Direction')
 else if(verse)para(t,'Poetry','',!!lines[k+1]&&k%4!==3)
 else para(t,drama||t.startsWith('—')?'Normal':'Narrative',label||'',!!label&&t.length===label.length)
 })
 }else if(model){
 h('Тақырып пен негізгі мәселе');p(b.genre+' · '+b.lead);sub(b.question);p(b.interpret)
 for(const [a,z] of dossier(b)){sub(a);p(z)}
 h('Композиция');for(let [,title,desc]of b.story){sub(title);p(desc)}
 h('Кейіпкерлер мен бейнелер');for(let [name,body]of b.people)para(name+'. '+body,'Normal',name+'. ')
 h('Тілдік талдау');sub('Мәтіннен алынған үзінді');para(source.sample,'Direction');sub('Лексика');p(m[2]);sub('Морфология · '+m[0]);p(m[3]+' — '+m[4]);sub('Синтаксис');p(m[6])
 h(b.craft);p(l[0]);h('Екі көзқарас');p(b.claim);p(b.other)
 h('Салыстыру · '+books[b.peer].title);p(b.compare);p(books[b.peer].interpret)
 h('Дәлелді қорытынды үлгісі');p(endings[b.id]);para('Бұл — ықтимал оқылымның бірі. Өз пайымыңды үзінділермен негізде.','Direction')
 }else{
 if(d.studio?.argument){h('Әдеби пікірталас');p(d.studio.side?b.other:b.claim);p(d.studio.argument)}
 if(d.studio?.deck?.length){h('Сөздігім');for(let x of d.studio.deck){sub(x.text);p(x.def)}}
 if(d.notes){h(b.exam?'Мәтіндер мен жауаптар':'Оқыған кездегі жазбалар');p(d.notes)}
 if(d.essay){h('Салыстырмалы эссе');p(d.essay)}
 for(let j=0;j<8;j++){let t=d.drafts?.[j];if(t){h(stageNames[j]);p(t)}}
 if(d.check!=null){h(stageNames[8]);p(l[7+d.check]?.[0])}
 for(let [k,title]of [['evidence','Бірінші дәлел'],['evidence2','Екінші дәлел'],['thesis','Тезис'],['reason','Талдау'],['reply','Қарсы уәж'],['revision','Қорытынды']])if(d[k]){h(title);p(d[k])}
 if(a.length<4)para('Оқу күнделігі','Heading2')
 }
 let doc=fflate.strFromU8(pack[path]).replace('<w:p><w:r><w:t>CONTENTBLOCK</w:t></w:r></w:p>',()=>a.join(''))
 if(doc.includes('CONTENTBLOCK'))throw Error('Word template')
 pack[path]=fflate.strToU8(doc)
 return fflate.zipSync(pack,{level:5})
}
async function exportWord(mode,b=active){
 let d=data(b)
 if(mode==='model'&&!graduated(d))return toast('Алдымен 12 кезеңді аяқта.')
 try{
 let source=await loadText(b)
 let blob=new Blob([documentBytes(b,mode,source,d)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
 let el=document.createElement('a');el.href=URL.createObjectURL(blob);el.download=b.title.replace(/[?:"<>|/\\*]/g,'')+' — '+({book:'Шығарма',model:'Талдау үлгісі',notes:'Жауаптарым'}[mode])+'.docx'
 document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),60000)
 }catch(e){console.error(e);toast('Word құжаты жасалмады. Қайта көр.')}
}
function downloadNotes(){exportWord('notes')}
