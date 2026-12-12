const $=selector=>document.querySelector(selector)
if($('.model')){
 import('./loop.js').catch(()=>{
  $('.rotate').hidden=true;$('.drag-label').hidden=true
  $('.model').removeAttribute('tabindex')
  $('.model').removeAttribute('aria-label')
 })
 document.querySelectorAll('.offers details').forEach((item,i)=>item.addEventListener('toggle',()=>{
  if(item.open)$('.demo').dataset.view=i
 }))
}
const views=[
 'Scroll inside either screen to explore Streamline.',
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
   page.alt=i===2?'Streamline desktop homepage':'Streamline phone homepage'
   shot.tabIndex=0
  }else shot.removeAttribute('tabindex')
  shot.scrollTop=shot.scrollLeft=0
 })
}
