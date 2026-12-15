const $=selector=>document.querySelector(selector)
if($('.model')){
 const start=()=>import('./loop.js?v=4').catch(()=>{
  $('.rotate').hidden=true;$('.drag-label').hidden=true
  $('.model').removeAttribute('tabindex')
  $('.model').removeAttribute('aria-label')
 })
 const later=()=>(window.requestIdleCallback||setTimeout)(start)
 document.readyState==='complete'?later():addEventListener('load',later,{once:true})
 document.querySelectorAll('.offers details').forEach((item,i)=>item.addEventListener('toggle',()=>{
  if(item.open)$('.demo').dataset.view=i
 }))
}
const views=[
 'Scroll inside either screen to explore Streamlane.',
 'The example membership shows the creator, price and access period together.',
 'Explore the desktop layout. Scroll inside the preview to see the full page.',
 'Explore the phone layout. Scroll inside the preview to see the full page.'
]
const shot=$('.shot')
if(shot){
 const membership=shot.querySelector('picture')
 const page=new Image()
 shot.append(page)
 document.querySelectorAll('.views button').forEach((button,i,buttons)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
  $('.showroom').hidden=i!==0
  shot.hidden=i===0
  $('.featured-work-figure figcaption').textContent=views[i]
  if(!i)return
  membership.hidden=i!==1
  page.hidden=i===1
  shot.className='shot view'+(i-1)
  if(i>1){
   page.src=$(i===2?'.macbook-streamline img':'.iphone-streamline img').src
   page.alt=i===2?'Streamlane desktop homepage':'Streamlane phone homepage'
   shot.tabIndex=0
  }else shot.removeAttribute('tabindex')
  shot.scrollTop=shot.scrollLeft=0
 })
}

/* Showroom polish */
{
 const room=$('.showroom')
 if(room){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
  const scene=room.querySelector('.studio-scene')
  const screens=[...room.querySelectorAll('.device-preview')]
  const [deskScreen,phoneScreen]=screens
  const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e}

  // Spotlight + tilt that follow the pointer
  if(!reduce){
   room.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return
    const r=room.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
    room.classList.add('is-tracking')
    room.style.setProperty('--mx',x*100+'%');room.style.setProperty('--my',y*100+'%');room.style.setProperty('--glow',1)
    room.style.setProperty('--ry',((x-.5)*7).toFixed(2)+'deg');room.style.setProperty('--rx',((.5-y)*4).toFixed(2)+'deg')
   })
   room.addEventListener('pointerleave',()=>{
    room.classList.remove('is-tracking')
    room.style.setProperty('--glow',0);room.style.setProperty('--rx','0deg');room.style.setProperty('--ry','0deg')
   })
  }

  // Guided tour: both screens drift down and back up until the visitor takes over
  const hint=mk('div','hotspot desk','<i></i>Scroll the screens')
  const btn=mk('button','tour-btn','<svg viewBox="0 0 10 10"><path d="M1 0l9 5-9 5z"/></svg><span>Play tour</span>')
  btn.type='button'
  const bar=mk('div','progress','<b></b>')
  room.append(hint,btn,bar)
  const label=btn.querySelector('span'),icon=btn.querySelector('svg')
  const PLAY='<path d="M1 0l9 5-9 5z"/>',PAUSE='<path d="M1 0h3v10H1zM6 0h3v10H6z"/>'
  let playing=false,raf=0,t0=0,pausedAt=0
  const DUR=14000
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2
  const setP=p=>{
   const k=p<.5?ease(p*2):ease(2-p*2)
   screens.forEach(s=>s.scrollTop=k*(s.scrollHeight-s.clientHeight))
   bar.style.setProperty('--p',p)
  }
  const frame=now=>{
   if(!playing)return
   if(!t0)t0=now-pausedAt
   setP(((now-t0)%DUR)/DUR)
   raf=requestAnimationFrame(frame)
  }
  const stop=(touched)=>{
   if(playing){pausedAt=performance.now()-t0}
   playing=false;t0=0;cancelAnimationFrame(raf)
   label.textContent=pausedAt?'Resume tour':'Play tour';icon.innerHTML=PLAY
   if(touched)room.classList.add('touched')
  }
  const start=()=>{
   if(playing)return
   playing=true;label.textContent='Pause tour';icon.innerHTML=PAUSE
   room.classList.add('touched');raf=requestAnimationFrame(frame)
  }
  btn.onclick=()=>playing?stop():start()
  screens.forEach(s=>{
   ;['wheel','touchstart','pointerdown','keydown'].forEach(ev=>s.addEventListener(ev,()=>{if(playing)stop(true);else room.classList.add('touched');pausedAt=0;label.textContent='Play tour'},{passive:true}))
   s.addEventListener('scroll',()=>{if(!playing)bar.style.setProperty('--p',s.scrollTop/Math.max(1,s.scrollHeight-s.clientHeight)/2)},{passive:true})
  })
  // Auto-run once when the showroom first scrolls into view (skipped for reduced motion)
  if(!reduce&&'IntersectionObserver' in window){
   const io=new IntersectionObserver(([en])=>{
    if(en.isIntersecting&&en.intersectionRatio>.6&&!room.classList.contains('touched')){io.disconnect();setTimeout(()=>{if(!room.classList.contains('touched'))start()},900)}
   },{threshold:[.6]})
   io.observe(room)
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()})
 }
}

// Sliding tab underline + caption cross-fade
{
 const tabs=$('.views')
 if(tabs){
  const ink=document.createElement('i');ink.className='ink';tabs.append(ink)
  const move=()=>{
   const on=tabs.querySelector('[aria-pressed=true]');if(!on)return
   ink.style.setProperty('--x',on.offsetLeft+'px');ink.style.setProperty('--w',on.offsetWidth+'px')
  }
  move();addEventListener('resize',move);document.fonts&&document.fonts.ready.then(move)
  tabs.addEventListener('click',()=>{
   requestAnimationFrame(move)
   const cap=$('.featured-work-figure figcaption')
   if(cap){cap.classList.add('swap');setTimeout(()=>cap.classList.remove('swap'),120)}
  })
 }
}
