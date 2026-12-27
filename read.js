let flip=null,leaves=[],spread=0,one=false,resizeTimer,readSize=([16,18,21,24].includes(state.pt)?state.pt:18),opening=false,beginTimer,volumeWidth=0
let pinnedAt=0,currentText=null,buf=new Map(),fontMode=0,leading=1.53,paper='cream'
function readPrefs(){
 fontMode=[0,1,2].includes(state.face)?state.face:0
 leading=[1.32,1.53,1.78].includes(state.spacing)?state.spacing:1.53
 readSize=[15,16,18,20,21,23,24,26].includes(state.pt)?state.pt:18
 paper=['cream','snow','sage','night'].includes(state.paper)?state.paper:state.dark?'night':'cream'
}
readPrefs()
function loadText(b){if(!buf.has(b.id))buf.set(b.id,fetch((eight?'reader/eight-':'reader/text-')+b.id+'.json').then(r=>{if(!r.ok)throw Error('text');return r.json()}).catch(e=>{buf.delete(b.id);throw e}));return buf.get(b.id)}
function clearReader(){clearTimeout(resizeTimer);clearTimeout(beginTimer);if(flip)flip.destroy();flip=null;leaves=[];opening=false}
function bookCover(b){return '<div class="binding">'+pic(b)+'<div class="inscription"><span>'+b.author+'</span><strong>'+b.title+'</strong></div></div>'}
function textPages(src,w,h){
 const dummy=document.createElement('div'),t=src.text
 dummy.className='typearea testtype';dummy.style.cssText='width:'+w+'px;height:'+h+'px'
 document.body.append(dummy)
 let items=[],start=0,source=1,guess=800
 function fits(end){dummy.textContent=t.slice(start,end);return dummy.scrollHeight<=h}
 while(start<t.length){
  let a=start,c=Math.min(t.length,start+guess)
  while(fits(c)){a=c;if(c===t.length)break;c=Math.min(t.length,c+Math.ceil(guess*.25))}
  while(c-a>1){let m=(a+c)>>1;if(fits(m))a=m;else c=m}
  let end=Math.max(start+1,a)
  if(end<t.length){
   let part=t.slice(start,end),br=Math.max(part.lastIndexOf(' '),part.lastIndexOf('\n'))
   if(br>part.length*.5&&!/\s/.test(t[end]))end=start+br+1
   if(eight&&verse(active)){
    const line=t.lastIndexOf('\n',end-1)
    if(line>start+.78*(end-start)&&t[end]!=='\n')end=line+1
   }
   const last=t.lastIndexOf('\n',end-2)
   if(last>start+(end-start)*.94&&/^(?:[IVХІX]{1,6}|[А-ЯІӘҚҢӨҮҰҒҺ ]{4,30}|\d{1,2}|\S+:)$/.test(t.slice(last+1,end).trim()))end=last+1
   if(!eight&&t.length-end<Math.min(60,(end-start)*.15)){let cut=t.lastIndexOf(' ',Math.floor(start+(t.length-start)*.70));if(cut>start&&cut<end)end=cut+1}
  }
  while(source<src.starts.length&&src.starts[source]<=start)source++
  let endSource=source;while(endSource<src.starts.length&&src.starts[endSource]<end)endSource++
  items.push({source,endSource,start,limit:end,offset:start-src.starts[source-1],text:t.slice(start,end).trimEnd()})
  guess=Math.max(100,Math.ceil((end-start)*1.1))
  start=end
  while(start<t.length&&/\s/.test(t[start]))start++
 }
 dummy.remove()
 return items
}
function leafNumber(at){let n=leaves.findIndex(x=>x.limit>at&&x.source);return n<0?leaves.findLastIndex(x=>x.source):n}
function pageText(t,start){
 let v=paint(t,start)
 if(!eight&&[3,7].includes(active.id))v=v.replace(/^([А-ЯӘІҚҰҒӨҮ][а-яәіқғңөұүһ-]{1,17}(?: [а-яәіқғңөұүһ-]{1,12})?(?: \([^)\n]+\))?[.:])(?=\s|$)/gm,'<span class="speaker">$1</span>')
 return v
}
function getPage(p,index){if(p.cover)return bookCover(active);if(p.end)return '<div class="endpage"><b>Birge Oqiyq!</b><h3>'+active.question+'</h3><p>Ойыңды «Талдау» бөліміндегі пайыммен салыстыр.</p></div>'
return '<div class="leafInner">'+('<div class="running">'+(index%2?active.author:active.title)+'</div><div class="typearea">'+pageText(p.text,p.start)+'</div>')+'<div class="folio">'+index+'</div></div>'}
async function reader(b,p,rev){
let d=data(b),task=route[3]==='task'
main.innerHTML=`<section class="readingRoom"><div class="bookTop"><div><h2>${b.title}</h2><small>${b.author}${eight?' · '+b.genre:b.id===8?' · Үзінді':b.id===12?' · Жыр':''}</small></div><div class="tools">${round('highlighter','clipSheet()','Мәтінді белгіле')}${round('bookmark','bookmarkPage()','Бетбелгі','bm')}<button class="aa" title="Мәтінді баптау" aria-label="Мәтінді баптау" onclick="readerMenu()">Аа</button>${round('download',"exportWord('book')",'Word нұсқасын алу')}</div></div><div id="desk"><div id="mount"><div id="codex"></div></div><div id="load">Кітап ашылып жатыр…</div></div><div class="turnbar">${round('chevron-left','movePage(-1)','Алдыңғы бет','prev')}<button id="indicator" onclick="goDialog()">Бет</button>${round('chevron-right','movePage(1)','Келесі бет','next')}</div><div class="readFoot"><span id="hint">Парақты бұрышынан ұстап аудар немесе шетін бас.</span>${link(task?'Тапсырмаға оралу':'Талдауға өту',bookUrl(task&&/^from([0-9]|1[0-4])$/.test(route[4])?books[+route[4].slice(4)]:b,task?'mission':'analysis'),'btn primary')}</div><div class="underbook">${btn(ic('highlighter')+'Мәтінді белгіле','clipSheet()','textlink')}${focusLink(b)}${verse(b)?btn('Жаттау','recite(0,0)','textlink'):''}${btn(ic('pen-line')+'Оқу күнделігі','writeNote()','textlink')}</div>${task?'':'<div class="readcoach">'+editor(0,'Белгіленген сөзді басып, түсіндірмесін оқы. Мына сұраққа дәлел ізде. '+b.question+' '+link('Миссияға өту',bookUrl(b,'mission'),'textlink'))+'</div>'}${b.warning?'<div class="warn">'+b.warning+'</div>':''}</section>`
icons()
try{
let text=await loadText(b)
await Promise.all(['18px SerifK','18px Man'].map(x=>document.fonts.load(x,'Әдебиет Жарыс')));await document.fonts.ready
if(rev!==renderId)return
currentText=text;ink=inkList(b,text)
let root=document.documentElement
root.dataset.paper=paper;root.style.setProperty('--face',['SerifK, Georgia, serif','Man, Arial, sans-serif','Georgia, "Times New Roman", serif'][fontMode]);root.style.setProperty('--pt',readSize+'px');root.style.setProperty('--lead',leading)
volumeWidth=innerWidth
let desk=$('#desk'),room=desk.clientWidth
one=room<734
let width=Math.floor(Math.min(one?room-24:(room-64)/2,one?490:560,Math.max(one?300:365,(innerHeight-(one?265:333))/1.345)))
let height=Math.round(width*1.345)
if(one)height=Math.max(height,Math.min(680,innerHeight-310))

let mount=$('#mount'),el=$('#codex');bindInk(mount)
mount.style.width=width*(one?1:2)+'px';mount.style.height=height+'px'
mount.style.setProperty('--pt',readSize+'px');mount.style.setProperty('--pad',Math.round(width*.087)+'px')
mount.className=one?'solo':'spread'
let layout=[width,height,fontMode,readSize,leading].join('/')
if(text.layout!==layout){
 text.sheets=textPages(text,width-2*Math.round(width*.087),height-99)
 text.layout=layout
}
let sheets=text.sheets
leaves=[{cover:true},...sheets]
if(sheets.length%2)leaves.push({end:true})
leaves.push({end:true,back:true})
let to=Math.max(1,Math.min(text.starts.length,+(p||d.pos||1))),anchor=route[3]==='mark'?Number(route[4])||0:!p&&d.read?d.offset||0:0
pinnedAt=eight&&route[4]==='quote'?text.text.indexOf(folios[b.id].quote):route[4]==='sample'?text.sampleAt:eight&&route[5]!==undefined&&text.sceneAt[+route[5]]!=null?text.sceneAt[+route[5]]:route[3]==='ref'?Math.max(0,Math.min(text.text.length-1,Number(route[4])||0)):p&&route[3]!=='mark'&&text.targets?.[to]?text.targets[to]:text.starts[to-1]+anchor
let pos=leafNumber(pinnedAt)
let openFirst=route[4]!=='sample'&&!p&&!d.read&&!matchMedia('(prefers-reduced-motion: reduce)').matches
el.innerHTML=leaves.map((v,i)=>'<div data-i="'+i+'" class="leaf '+(v.cover?'bookfront':'')+'" '+(v.cover||v.back?'data-density="hard"':'')+'>'+getPage(v,i)+'</div>').join('')
let api=new St.PageFlip(el,{width,height,size:'fixed',minWidth:width,minHeight:height,maxWidth:width,maxHeight:height,usePortrait:one,autoSize:false,showCover:true,startPage:openFirst?0:pos,flippingTime:matchMedia('(prefers-reduced-motion: reduce)').matches?100:805,drawShadow:true,maxShadowOpacity:.32,showPageCorners:true,mobileScrollSupport:true,swipeDistance:24})
flip=api;opening=openFirst
api.on('flip',e=>{if(api===flip)onTurn(e.data)})
api.on('init',()=>{if(api!==flip)return;$('#load')?.remove();onTurn(api.getCurrentPageIndex());if(openFirst)beginTimer=setTimeout(()=>{if(flip===api&&api.getCurrentPageIndex()===0)api.flipNext('top')},530)})
api.loadFromHTML(el.querySelectorAll('.leaf'));
}catch(e){if(rev===renderId){$('#desk').innerHTML='<div>Бет ашылмады. '+btn('Қайта ашу','render(false)')+'</div>';console.error(e)}}
}
function onTurn(n){
spread=n
let last=leaves.length-1,cover=n===0,closing=n===last
let mt=$('#mount')
mt.classList.toggle('closed',cover);mt.classList.toggle('backclosed',closing)
if(cover||closing)mt.classList.add('shut');else mt.classList.remove('shut')
let max=last-(leaves[last-1].end?2:1),d=data(active),entry=leaves[n]
if(entry.source){
 let upper=one?entry.limit:leaves[n+1]?.limit||entry.limit
 if(pinnedAt<entry.start||pinnedAt>=upper)pinnedAt=entry.start
 let ix=currentText.starts.findLastIndex(start=>start<=pinnedAt)
 d.pos=ix+1;d.offset=pinnedAt-currentText.starts[ix];d.read=true;d.screen=n;state.last=active.id;save()
}
$('#indicator').textContent=cover?'Мұқаба':closing||n>max?'Соңы':n+(!one&&n<max?'–'+(n+1):'')+' / '+max
$('.prev').disabled=cover;$('.next').disabled=closing
let right=one?entry:leaves[n+1]?.source?leaves[n+1]:entry
let src=entry.source?(entry.source+(right.endSource!==entry.source?'–'+right.endSource:'')+'-бет'):''
$('#hint').textContent=src?(route[3]==='task'?'Үзіндіні оқып, тапсырмаға орал.':active.id===2?'Парақты бұрышынан ұстап аудар.':'Дереккөздегі '+src+' · Парақты бұрышынан ұстап аудар.'):(cover?'Мұқабаны ашу үшін шетін бас.':'Ойыңды талдаумен салыстыр.')
$('.bm').disabled=!entry.source;$('.bm').classList.toggle('saved',bookmarks(d).some(m=>matches(m,entry)))
}
function movePage(n){if(!flip)return;clearTimeout(beginTimer);if(n>0&&spread<leaves.length-1)flip.flipNext('bottom');if(n<0&&spread>0)flip.flipPrev('bottom')}
function jump(n){if(!flip)return;dialog.close();clearTimeout(beginTimer);flip.turnToPage(Math.min(leaves.length-1,Math.max(0,Math.floor(+n||0))))}
function jumpSource(n){pinnedAt=currentText.targets?.[n]||currentText.starts[n-1]||0;jump(leafNumber(pinnedAt))}
function goDialog(){
if(!flip)return
modal('Кітап ішінен',`<form class="jumpform"><label>Кітап беті<input type="number" id="jump" min="1" max="${leaves.length-2}" value="${Math.min(leaves.length-2,spread||1)}" required></label><button class="btn primary">Ашу</button></form><p class="muted">Талдауға қажет тұстар</p>${active.story.map(([p,h],i)=>btn(h,eight?'jumpScene('+i+')':'jumpSource('+p+')','line')).join('')}${btn('Мұқабаға оралу','jump(0)','line')}`)
$('.jumpform').onsubmit=e=>{e.preventDefault();jump($('#jump').value)}
}
function bookmarks(d){return d.marks??=d.pages.map(p=>[p,0,0])}
function matches(m,e){if(!e.source)return false;let point=(currentText.starts[m[0]-1]||0)+m[1];return point>=e.start&&point<(one?e.limit:(leaves[spread+1]?.limit||e.limit))}
function bookmarkPage(){let d=data(active),a=bookmarks(d),i=a.findIndex(m=>matches(m,leaves[spread]));if(i===-1)a.push([d.pos,d.offset||0,spread]);else a.splice(i,1);d.pages=Array.from(new Set(a.map(m=>m[0])));save();$('.bm').classList.toggle('saved',i===-1);toast(i<0?'Бет белгіленді':'Белгі алынды')}
let pendingStyle
function readerMenu(){
 pendingStyle=[fontMode,readSize,leading,['cream','snow','sage','night'].indexOf(paper)]
 styleDialog()
}
function styleDialog(){
 let [fontMode,readSize,leading,tone]=pendingStyle,paper=['cream','snow','sage','night'][tone]
 const choices=(k,items,v)=>'<div class="pickrow">'+items.map(([n,t])=>btn(t,'formatBook('+k+','+n+')','format '+(v===n?'selected':''))).join('')+'</div>'
 modal('Мәтінді баптау','<div class="paperDemo">Жақсы кітап ойға жетелейді.</div><div class="aapanel"><b>Қаріп</b>'+choices(0,[[0,'PT Serif'],[1,'Manrope'],[2,'Классика']],fontMode)+'<b>Қаріп өлшемі</b>'+choices(1,[15,16,18,20,21,23,24,26].map(x=>[x,x]),readSize)+'<b>Жол аралығы</b>'+choices(2,[[1.32,'Тығыз'],[1.53,'Орташа'],[1.78,'Кең']],leading)+'<b>Парақ түсі</b>'+choices(3,[[0,'Кілегей'],[1,'Ақ'],[2,'Жасыл'],[3,'Түнгі']],['cream','snow','sage','night'].indexOf(paper))+'</div>'+btn('Қолдану','applyFormat()','btn primary')+btn('Бетке өту','goDialog()','textlink'))
}
function formatBook(k,n){
 pendingStyle[k]=n;let sc=dialog.scrollTop;styleDialog();dialog.scrollTop=sc
 let [face,pt,lh,shade]=pendingStyle
 Object.assign($('.paperDemo').style,{fontFamily:['SerifK','Man','Georgia,Times New Roman,serif'][face],fontSize:pt+'px',lineHeight:String(lh),background:['#fffbf0','#fff','#e4eddf','#24282b'][shade],color:shade===3?'#e4dfd1':'#242420'})
}
function applyFormat(){
 const [f,p,l,c]=pendingStyle,change=f!==fontMode||p!==readSize||l!==leading
 state.face=f;state.pt=p;state.spacing=l;state.paper=['cream','snow','sage','night'][c];state.dark=c===3;readPrefs();save();dialog.close()
 if(!change){header();icons();document.documentElement.dataset.paper=paper;return}
 history.replaceState(null,'','#read/'+active.id+(route[3]==='task'?'//task'+(route[4]?.startsWith('from')?'/'+route[4]:''):''))
 render(false)
}
document.addEventListener('keydown',e=>{if(!flip||dialog.open||e.target.matches('input,textarea'))return;if(e.key==='ArrowRight')movePage(1);if(e.key==='ArrowLeft')movePage(-1)})
window.addEventListener('resize',()=>{if(flip&&Math.abs(volumeWidth-innerWidth)>8){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(flip){history.replaceState(null,'','#read/'+active.id+(route[3]==='task'?'//task'+(route[4]?.startsWith('from')?'/'+route[4]:''):''));render(false)}},240)}})
dialog.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()})
window.addEventListener('hashchange',()=>{dialog.close();render()})
render()
