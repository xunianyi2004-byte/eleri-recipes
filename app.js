'use strict'
const $ = s=>document.querySelector(s)
const $$ = s=>[...document.querySelectorAll(s)]
const app = $('#app'), modal = $('#modal')
const symbols={
  search:'<circle cx="10.7" cy="10.7" r="7.4"/><path d="m16.3 16.3 5 5"/>',
  heart:'<path d="M20.7 5.7c-2.2-2.4-6.1-2.2-8.7.9-2.6-3.1-6.5-3.3-8.7-.9-2.4 2.7-1.6 6.6.4 8.9C6.1 17.4 12 21 12 21s5.9-3.6 8.3-6.4c2-2.3 2.8-6.2.4-8.9Z"/>',
  home:'<path d="M3 10 12 2.5 21 10v9a2 2 0 0 1-2 2h-4.5v-7h-5v7H5a2 2 0 0 1-2-2Z"/>',
  basket:'<path d="M3 10h18l-1.7 9A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.3-2ZM1.8 10h20.4M6 10l4-7m8 7-4-7M9 14v3m6-3v3"/>',
  die:'<g transform="rotate(-13 12 12)"><rect x="3" y="3" width="18" height="18" rx="4.3"/><path stroke-width="3" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/></g>',
  time:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6.7V12l3.6 2.2"/>',
  user:'<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  sun:'<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/><path stroke-width="2.3" d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4m11 11L20 20M4 20l2.4-2.4m11-11L20 4"/>',
  chef:'<path d="M5.4 14.5a5 5 0 1 1 2-9.7 5.3 5.3 0 0 1 9.3 0 5 5 0 1 1 2 9.7v5.1a1.5 1.5 0 0 1-1.5 1.5H6.9a1.5 1.5 0 0 1-1.5-1.5zM5.5 17.3h13"/>',
  pot:'<path d="M4 11v5a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-5M2 10h20M1 14h3m16 0h3M8 6c1-1.8-1-2.4 0-4m4 4c1-1.8-1-2.4 0-4m4 4c1-1.8-1-2.4 0-4"/>',
  refresh:'<path d="M20.8 10a9 9 0 0 0-15-4.5L3 8m0-5v5h5M3.2 14a9 9 0 0 0 15 4.5L21 16m0 5v-5h-5"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  left:'<path d="m15 5-7 7 7 7"/>',
  cross:'<path d="m6 6 12 12M6 18 18 6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  minus:'<path d="M5 12h14"/>',
  check:'<path d="m4 12 5.5 5.5L20 6.5"/>',
  trash:'<path d="M3.5 6h17M6 6l1 15h10l1-15M9.5 6V3h5v3m-4.5 4v7m4-7v7"/>',
  phone:'<rect x="5" y="1.8" width="14" height="20.4" rx="3.4"/><path d="M10.8 18.7h2.4"/>',
  bulb:'<path d="M8.5 17c0-4-3.5-4.6-3.5-9a7 7 0 0 1 14 0c0 4.4-3.5 5-3.5 9zm1.6 4h3.8"/>',
  lines:'<path stroke-width="2.7" d="M4 11 6 2m4 12 8-9m-3 15 7-2"/>',
  book:'<path d="M12 6c-3-2-6-2.3-10-1v14c4-1.3 7-1 10 1 3-2 6-2.3 10-1V5c-4-1.3-7-1-10 1zm0 0v14"/>',
  timer:'<circle cx="12" cy="13.7" r="8"/><path d="M12 10v4l3 1m-6-13h6M12 2v3m6 3 2-2"/>'
}
function icon(id,n=21) {
 return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>'
}
const escapeText = s=>String(s).replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]))
const byId = id=>recipes.find(r=>r.id===id)
const cat = id=>categories.find(c=>c.key===id)
function loadData(key,fallback) {
 try {return JSON.parse(localStorage.getItem('ft1'+key))??fallback} catch {return fallback}
}
function saveData(key,value){
 try {localStorage.setItem('ft1'+key,JSON.stringify(value));return true} catch {return false}
}
let favorites = loadData('fav',[]).filter(byId)
let basket = loadData('bag',[]).filter(entry=>byId(entry.id))
const serves = {}, prepared = {}
const features = ['cover','fit2','noodle1']
let slide = 0, route='', arg='', searchTime=0, searchFor='', notifyTimer
function toast(msg){
 $('#toast').textContent=msg
 $('#toast').classList.add('visible')
 clearTimeout(notifyTimer)
 notifyTimer=setTimeout(()=>$('#toast').classList.remove('visible'),1850)
}
function fraction(n){return String(n).replace(/^(\d+)\.5$/,(_,whole)=>whole==='0'?'½':whole+'½')}
const amount=(it,mult)=>it.qty?fraction(it.qty*mult)+' '+it.unit:it.unit
const actions=[['home','home','首页'],['random','die','吃什么'],['bag','basket','买菜清单'],['saved','heart','我的收藏']]
function menu(mobile){
 const active=['category','search'].includes(route)?'home':route
 return actions.slice(mobile?0:1).map(([key,im,label])=>`<button class="nav-btn ${active===key?'chosen':''}" data-action="${key}" ${active===key?'aria-current="page"':''}><span class="nav-ico">${icon(im,mobile?24:21)}${key==='bag'&&basket.length?'<b class="pin"></b>':''}</span>${label}</button>`).join('')
}
function header(){
 const small = route==='recipe'
 $('#head').innerHTML=`<div class="wrap bar">
   <button data-action="home" class="brand" aria-label="Eleri的懒人食谱首页"><img src="images/cat5.webp" alt=""><span><em>Eleri</em>的懒人食谱</span></button>
   <button class="search-entry" data-action="search" aria-label="搜索菜名、食材">${icon('search',20)}<span>搜索菜名、食材</span><span class="short-search">搜食谱</span></button>
   <nav class="desktop" aria-label="常用功能">${menu(false)}</nav></div>`
 $('#head').className=small?'detail-header':route==='search'?'search-header':''
 $('#bottom').innerHTML=small?'':menu(true)
 document.body.classList.toggle('detail',small)
}
function favBtn(r,extra=''){
 const on=favorites.includes(r.id)
 return `<button class="fav ${extra}" data-action="favorite" data-id="${r.id}" aria-pressed="${on}" aria-label="${on?'取消收藏':'收藏'}${r.name}">${icon('heart',20)}</button>`
}
function meta(r){
 return `<span>${icon('time',17)}${r.min} 分钟</span><i></i><span>${icon('user',17)}<span class="portion">${route==='recipe'?serves[r.id]||1:1} 人份</span></span><i></i><span>${icon('pot',18)}${r.tool}</span>`
}
function hero(){
 let r=byId(features[slide])
 return `<section class="hero ${slide?'alt':''}" aria-label="今日推荐" aria-roledescription="轮播">
   <img class="hero-img" src="${r.picture}" alt="${r.name}" fetchpriority="high">
   <div class="hero-veil"></div>
   <div class="hero-content">
     <div class="sun">${icon('sun',22)} 今日推荐</div>
     <h1>${r.name}<em>${icon('lines',27)}</em></h1>
     <div class="meta">${meta(r)}</div>
     <button class="primary hero-action" data-action="open" data-id="${r.id}">${icon('book',20)}查看做法</button>
   </div>
   <div class="dots">${features.map((id,i)=>`<button data-action="slide" data-id="${i}" aria-label="推荐${i+1}，${byId(id).name}" aria-pressed="${slide===i}"><span></span></button>`).join('')}</div>
   <button data-action="change" class="switch">${icon('refresh',16)} 换一道</button>
 </section>`
}
function categoryRow(active=''){
 return `<nav class="categories" aria-label="食谱分类">${categories.map(c=>`<button class="category ${c.key}" data-action="category" data-id="${c.key}" aria-pressed="${active===c.key}"><img src="${c.icon}" alt=""><span>${c.label}</span></button>`).join('')}</nav>`
}
function card(r,expanded=false){
 return `<article class="card ${expanded?'expanded':''}">
  <button class="food" data-action="open" data-id="${r.id}">
  <span class="photo"><img src="${r.picture}" alt="" loading="lazy" class="${r.id==='cover'?'cover':''}"></span>
  <span class="info"><strong>${r.name}</strong><span class="small-meta">${icon('time',16)}${r.min} 分钟<i></i>${r.tag}</span>${expanded?'<span class="desc">'+r.intro+'</span>':''}</span></button>${favBtn(r)}</article>`
}
function grid(list,expanded=false){
 return `<div class="${expanded?'long-list':'grid'}">${list.map(r=>card(r,expanded)).join('')}</div>`
}
function heading(title){return `<h2 class="section-title"><span>${title}</span></h2>`}
function home(){
 return `<div class="wrap home">${hero()}${categoryRow()}
  ${categories.map(c=>`<section class="module" id="${c.key}"><div class="module-title">${heading(c.title)}<button class="more" data-action="category" data-id="${c.key}">查看全部${icon('right',16)}</button></div>
  ${grid(recipes.filter(r=>r.cat===c.key&&r.id!=='cover'))}</section>`).join('')}
  <div class="end"><span>好好吃饭，明天见</span><button data-action="phone">${icon('phone',17)}手机上看</button></div>
 </div>`
}
function back(title='',right=''){
 return `<div class="back-bar"><button data-action="back" aria-label="返回" class="back-btn">${icon('left',22)}<span>返回</span></button><strong>${title}</strong><div>${right}</div></div>`
}
function categoryView(c){
 const list=recipes.filter(r=>r.cat===c.key)
 return `<div class="wrap inner">${back('食谱分类')}${categoryRow(c.key)}
 <div class="module-title">${heading(c.title)}<span>共 ${list.length} 道</span></div>${grid(list,true)}</div>`
}
function empty(title,text,action='home',label='去逛逛'){
 return `<div class="empty"><img src="images/cat5.webp" alt=""><h2>${title}</h2><p>${text}</p>
 <button class="primary" data-action="${action}">${label}</button></div>`
}
function saved(){
 return `<div class="wrap inner">${back('我的收藏')}${favorites.length?`<div class="module-title">${heading('想吃的菜')}<span>${favorites.length} 道食谱</span></div>${grid(favorites.map(byId))}`:empty('还没有收藏的食谱','遇到想吃的菜，点一下爱心就能存到这里。')}</div>`
}
function results(){
 let words=searchFor.trim().toLowerCase().split(/\s+/)
 let found=recipes.filter(r=>words.every(w=>r.keywords.toLowerCase().includes(w))&&(!searchTime||r.min<=searchTime))
 return `<div class="module-title">${heading(searchFor.trim()||searchTime?'搜索结果':'全部食谱')}<span>共 ${found.length} 道</span></div>${found.length?grid(found):empty('没找到合适的菜','试试换个食材，或者放宽做饭时间。','clear-all','查看全部食谱')}`
}
function search(){
 return `<div class="wrap inner search-view">
 <form id="search-form" role="search"><label>${icon('search')}<input type="search" autocomplete="off" aria-label="搜索菜名或食材" placeholder="搜索菜名、食材" value="${escapeText(searchFor)}"></label><button type="button" data-action="back">取消</button></form>
 <div class="filters"><strong>常搜</strong>${['鸡蛋','番茄','鸡胸肉','免开火','电饭煲'].map(x=>`<button data-action="term" data-id="${x}">${x}</button>`).join('')}</div>
 <div class="filters"><strong>用时</strong>${[0,10,20].map(x=>`<button data-action="time" data-id="${x}">${x?x+' 分钟内':'不限'}</button>`).join('')}</div>
 <div id="results">${results()}</div></div>`
}
function refreshSearch(){
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.action==='time'?searchTime===Number(b.dataset.id):searchFor===b.dataset.id))
 $('#results').innerHTML=results()
 history.replaceState({...history.state,searchFor,searchTime},'')
}
function recipeView(r){
 const count=serves[r.id]??=1
 prepared[r.id]??=new Set()
 return `<div class="wrap detail-wrap">
 ${back(cat(r.cat).title,favBtn(r,'standalone'))}
 <article class="recipe">
 <div class="recipe-intro">
 <div class="big-shot"><img src="${r.picture}" alt="${r.name}" class="${r.id==='cover'?'cover':''}"></div>
 <div class="summary"><h1>${r.name}</h1><div class="meta">${meta(r)}</div><p>${r.intro}</p>
 <button class="primary start" data-action="cook">${icon('chef')}开始做菜</button></div>
 </div>
 <div class="recipe-body">
 <section class="ingredients"><div class="module-title">${heading('准备食材')}
 <div class="counter"><button data-action="less" aria-label="减少人数" ${count===1?'disabled':''}>${icon('minus',17)}</button><b id="servings">${count} 人份</b><button data-action="more" aria-label="增加人数" ${count===6?'disabled':''}>${icon('plus',17)}</button></div></div>
 <div class="ingredient-list">${r.items.map((it,i)=>row(it,count,i,prepared[r.id].has(i))).join('')}</div>
 <p class="annotation">1 茶匙约 5 毫升，1 汤匙约 15 毫升</p>
 <button data-action="add-bag" class="soft-btn">${bagLabel(r)}</button>
 </section>
 <section class="steps"><div class="module-title">${heading('制作步骤')}<span>共 ${r.steps.length} 步</span></div>
 <ol>${r.steps.map(([heading,text,sec],i)=>`<li><b>${i+1}</b><div><h3>${heading}</h3><p>${text}</p>${sec?`<button class="timelink" data-action="step" data-id="${i}">${icon('timer',17)}计时 ${sec/60} 分钟</button>`:''}</div></li>`).join('')}</ol>
 <aside class="tip"><b>${icon('bulb',19)}厨房小贴士</b><p>${r.tip}</p></aside>
 ${['rice1','fit1','fit2','rice4','fit3'].includes(r.id)?'<a class="source" href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures" target="_blank" rel="noopener">熟度参考 · FoodSafety.gov</a>':''}
 </section></div>
 </article><div class="mobile-actions"><button class="soft-btn" data-action="add-bag">${bagLabel(r,true)}</button><button class="primary" data-action="cook">${icon('chef')}开始做菜</button></div></div>`
}
function bagLabel(r,short=false){
 const exists=basket.find(item=>r.id===item.id)
 const name=exists?(exists.count===serves[r.id]?'查看':'更新'):'加入'
 return icon('basket',20)+name+(short?'清单':'买菜清单')
}
function row(it,count,index,checked,id=''){
 return `<label class="ingredient"><input type="checkbox" data-index="${index}" data-recipe="${id}" ${checked?'checked':''}><span class="box">${icon('check',15)}</span><span class="ing-name">${it.food}</span><span class="qty">${amount(it,count)}</span></label>`
}
function changeServings(n){
 let r=byId(arg),count=serves[arg]=Math.min(6,Math.max(1,serves[arg]+n))
 $('#servings').textContent=count+' 人份'
 $('.portion').textContent=count+' 人份'
 $('[data-action="less"]').disabled=count===1
 $('[data-action="more"]').disabled=count===6
 $$('.qty').forEach((el,i)=>el.textContent=amount(r.items[i],count))
 $$('[data-action="add-bag"]').forEach((b,i)=>b.innerHTML=bagLabel(r,i===1))
}
function addToBag(){
 const old=basket.find(it=>it.id===arg)
 const count=serves[arg]
 if(old&&old.count===count){navigate('bag');return}
 if(old){old.count=count;old.ticked=[]}
 else basket.unshift({id:arg,count,ticked:[]})
 const ok=saveData('bag',basket)
 changeServings(0)
 header()
 toast((old?'已更新清单':'已加入买菜清单')+' · '+count+' 人份'+(ok?'':'（仅本次浏览）'))
}
function listProgress(){
 const total=basket.reduce((n,b)=>n+byId(b.id).items.length,0), done=basket.reduce((n,b)=>n+b.ticked.length,0)
 return done===total?'都备齐了，开饭吧':'已备齐 '+done+' / '+total+' 项'
}
function shopping(){
 return `<div class="wrap lists">${back('买菜清单')}
 ${!basket.length?empty('还没想好买什么？','在食谱里选好人数，点「加入买菜清单」就能在这里逐项打勾。'):`
 <div class="module-title">${heading('要买的食材')}<span id="progress">${listProgress()}</span></div>
 ${basket.map(({id,count,ticked})=>{
  const r=byId(id)
  return `<section class="shopping"><div class="group-title"><button data-action="open" data-id="${id}"><img src="${r.picture}" alt=""><span><strong>${r.name}</strong><small>${count} 人份</small></span></button>
  <button class="remove" aria-label="移除${r.name}" data-action="remove" data-id="${id}">${icon('trash',20)}</button></div>
  ${r.items.map((it,i)=>row(it,count,i,ticked.includes(i),id)).join('')}</section>`
 }).join('')}<button class="soft-btn" data-action="home">${icon('plus',18)}继续选菜</button>`}</div>`
}
function popup(content,css=''){
 modal.className=css
 modal.innerHTML='<button class="close" data-action="close" aria-label="关闭">'+icon('cross')+'</button>'+content
 if(!modal.open)modal.showModal()
}
let lastDraw, currentStep=0, timer=null, interval=0
function draw(){
 let pool=recipes.filter(r=>r.id!==lastDraw&&r.id!==arg)
 let r=pool[Math.floor(Math.random()*pool.length)]
 lastDraw=r.id
 popup(`<div class="random-img"><img src="${r.picture}" class="${r.id==='cover'?'cover':''}" alt="${r.name}"></div>
 <div class="roulette"><span>${icon('die',19)} 这顿吃什么？</span><h2>${r.name}</h2>
 <div class="meta">${meta(r)}</div>
 <div class="modal-row"><button class="soft-btn" data-action="random">${icon('refresh',18)}换一道</button><button class="primary" data-action="open" data-id="${r.id}">查看做法</button></div></div>`,'random')
}
function clearClock(){
 clearInterval(interval)
 timer=null
}
function countdown(seconds){
 return Math.floor(seconds/60).toString().padStart(2,'0')+':'+(seconds%60).toString().padStart(2,'0')
}
function tick(){
 if(!timer||!$('#clock')) return
 if(timer.end)timer.remaining=Math.max(0,Math.ceil((timer.end-Date.now())/1000))
 if(timer.remaining===0&&timer.end){
  timer.end=0;clearInterval(interval)
  if(navigator.vibrate)navigator.vibrate([200,100,200])
 }
 $('#clock').textContent=timer.remaining?countdown(timer.remaining):'时间到'
 $('#pause').textContent=timer.end?'暂停':timer.remaining===0?'重新计时':timer.remaining===timer.total?'开始计时':'继续'
}
function toggleTimer(){
 if(!timer)return
 if(timer.end){
  tick();timer.end=0;clearInterval(interval)
 }else {
  if(!timer.remaining)timer.remaining=timer.total
  timer.end=Date.now()+timer.remaining*1000
  interval=setInterval(tick,250)
 }
 tick()
}
function cook(index=0,run=false){
 clearClock()
 const r=byId(arg)
 currentStep=index
 if(index>=r.steps.length){
  popup(`<div class="empty done"><img src="images/cat5.webp" alt=""><h2>开饭啦！</h2><p>${r.name}，可以上桌了。</p><button class="primary" data-action="close">完成</button></div>`,'cooking')
  return
 }
 const [name,text,sec]=r.steps[index]
 popup(`<div class="cook-caption">${icon('chef')} ${r.name}</div>
 <div class="meter">${r.steps.map((s,i)=>`<i class="${i<=index?'filled':''}"></i>`).join('')}</div>
 <div class="step-no">第 ${index+1} / ${r.steps.length} 步</div><h2>${name}</h2><p class="guide">${text}</p>
 ${sec?`<div class="clock">${icon('timer',23)}<b id="clock">${countdown(sec)}</b><button id="pause" data-action="toggle">开始计时</button><button aria-label="重新开始" data-action="reset">${icon('refresh',18)}</button></div><small class="timer-note">请保持此页打开，切换步骤会结束当前计时。</small>`:''}
 <details><summary>查看食材用量 · ${serves[arg]} 人份</summary>${r.items.map(it=>`<div class="amount"><span>${it.food}</span><b>${amount(it,serves[arg])}</b></div>`).join('')}</details>
 <div class="modal-row"><button data-action="prev" class="soft-btn" ${index===0?'disabled':''}>上一步</button><button data-action="next" class="primary">${index===r.steps.length-1?'做完了':'下一步'}</button></div>`,'cooking')
 if(sec){timer={remaining:sec,total:sec,end:0};if(run)toggleTimer()}
 modal.scrollTop=0
}
modal.addEventListener('close',clearClock)
modal.addEventListener('click',e=>{
 if(e.target===modal){
  const b=modal.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()
 }
})
function favorite(id){
 if(favorites.includes(id))favorites=favorites.filter(x=>x!==id)
 else favorites.unshift(id)
 const on=favorites.includes(id)
 let ok=saveData('fav',favorites)
 if(route==='saved')app.innerHTML=saved()
 else $$('button[data-action="favorite"]').filter(b=>b.dataset.id===id).forEach(b=>{
   b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'取消收藏':'收藏')+byId(id).name)
 })
 toast((on?'已收藏':'已取消收藏')+(ok?'':'（仅本次浏览）'))
}
function render(){
 if(modal.open)modal.close()
 let [page,id]=location.hash.substring(1).split('/')
 route=page||'home';arg=id||''
 if(route==='recipe'&&!byId(arg)||route==='category'&&!cat(arg))route='home'
 const views={home,recipe:()=>recipeView(byId(arg)),category:()=>categoryView(cat(arg)),bag:shopping,saved,search}
 if(!Object.hasOwn(views,route))route='home'
 if(route==='search'){
  searchFor=history.state?.searchFor||''
  searchTime=history.state?.searchTime||0
 }
 if(route==='recipe'&&history.state?.count&&!serves[arg])serves[arg]=history.state.count
 header()
 app.innerHTML=views[route]()
 if(route==='search'){refreshSearch();if(!searchFor)$('#search-form input').focus({preventScroll:true})}
 const label={category:cat(arg)?.title,recipe:byId(arg)?.name,saved:'我的收藏',bag:'买菜清单',search:'搜索食谱'}[route]
 document.title=label?label+' · Eleri的懒人食谱':'Eleri的懒人食谱'
 window.scrollTo({top:history.state?.y||0,behavior:'instant'})
}
function navigate(page,id='',extra={}){
 if(modal.open)modal.close()
 const dest='#'+page+(id?'/'+id:'')
 if(dest===location.hash||(page==='home'&&route==='home')){scrollTo({top:0,behavior:'smooth'});return}
 history.replaceState({...history.state,y:window.scrollY},'')
 const action=route==='category'&&page==='category'?'replaceState':'pushState'
 history[action]({within:true,...extra},'',dest)
 render()
}
function goBack(){
 if(history.state?.within)history.back()
 else navigate('home')
}
function showSlide(i){
 slide=(i+features.length)%features.length
 $('.hero').outerHTML=hero()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]')
 if(!b||b.disabled)return
 const {action,id}=b.dataset
 switch(action){
 case 'open':navigate('recipe',id,{count:basket.find(it=>it.id===id)?.count});break
 case 'category':navigate('category',id);break
 case 'home':case 'search':case 'saved':case 'bag':navigate(action);break
 case 'back':goBack();break
 case 'random':draw();break
 case 'phone':popup('<h2>手机上看食谱</h2><img src="phone.png" alt="Eleri的懒人食谱二维码"><p>用手机相机扫码，即可查看食谱。</p>','phone');break
 case 'close':modal.close();break
 case 'change':showSlide(slide+1);break
 case 'slide':showSlide(Number(id));break
 case 'favorite':favorite(id);break
 case 'more':case 'less':changeServings(action==='more'?1:-1);break
 case 'add-bag':addToBag();break
 case 'remove':{
  let r=byId(id)
  popup(`<h2>从清单移除？</h2><p>将移除「${r.name}」的食材和勾选记录。</p><div class="modal-row"><button class="soft-btn" data-action="close">取消</button><button data-action="confirm-remove" data-id="${id}" class="primary">移除</button></div>`,'confirm');break
 }
 case 'confirm-remove':basket=basket.filter(it=>it.id!==id);saveData('bag',basket);modal.close();header();app.innerHTML=shopping();break
 case 'term':searchFor=searchFor===id?'':id;$('#search-form input').value=searchFor;refreshSearch();break
 case 'time':searchTime=Number(id);refreshSearch();break
 case 'clear-all':searchFor='';searchTime=0;$('#search-form input').value='';refreshSearch();break
 case 'cook':cook();break
 case 'step':cook(Number(id),true);break
 case 'next':cook(currentStep+1);break
 case 'prev':cook(currentStep-1);break
 case 'toggle':toggleTimer();break
 case 'reset':clearInterval(interval);timer.remaining=timer.total;timer.end=0;tick();break
 }
})
document.addEventListener('input',e=>{
 if(e.target.type==='search'){searchFor=e.target.value;refreshSearch()}
})
document.addEventListener('submit',e=>{if(e.target.id==='search-form'){e.preventDefault();$('#search-form input').blur()}})
document.addEventListener('change',e=>{
 let el=e.target
 if(el.type!=='checkbox')return
 const index=Number(el.dataset.index)
 if(route==='recipe')prepared[arg][el.checked?'add':'delete'](index)
 else if(route==='bag'){
  const item=basket.find(it=>it.id===el.dataset.recipe)
  if(el.checked)item.ticked.push(index)
  else item.ticked=item.ticked.filter(j=>j!==index)
  saveData('bag',basket)
  $('#progress').textContent=listProgress()
 }
})
let finger
app.addEventListener('touchstart',e=>{
 if(e.target.closest('.hero'))finger=e.touches[0]
},{passive:true})
app.addEventListener('touchend',e=>{
 if(!finger)return
 const t=e.changedTouches[0],dx=t.clientX-finger.clientX,dy=t.clientY-finger.clientY
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6&&$('.hero'))showSlide(slide+(dx<0?1:-1))
 finger=null
},{passive:true})
app.addEventListener('touchcancel',()=>{finger=null})
history.scrollRestoration='manual'
window.addEventListener('popstate',render)
render()
