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
 [null,'Scroll inside either screen to explore Streamline.'],
 ['streamline-coastal-preview.jpg','A sample creator page pairs the film artwork with the price of a 30-day membership.'],
 ['streamline-home-desktop.jpg','Explore the desktop layout. Scroll inside the preview to see the full page.'],
 ['streamline-home-mobile.jpg','On mobile, search comes first. Scroll inside the preview to see the membership details.']
]
document.querySelectorAll('.views button').forEach((button,i,buttons)=>button.onclick=()=>{
 buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
 const shot=$('.shot'), image=$('.shot img')
 $('.showroom').hidden=i!==0
 shot.hidden=i===0
 $('figcaption').textContent=views[i][1]
 if(!i)return
 shot.className='shot view'+(i-1)
 shot.scrollTop=0
 if(i>1||matchMedia("(max-width:820px)").matches)shot.tabIndex=0
 else shot.removeAttribute('tabindex')
 image.src='/assets/'+views[i][0]
 image.alt=['Streamline creator membership','Streamline desktop homepage','Streamline phone homepage'][i-1]
 $('figcaption').textContent=views[i][1]
})


// Frame the creator artwork initially and leave both pages fully scrollable.
document.querySelectorAll('.device-preview').forEach(screen=>{
 const frame=()=>{
  if(!screen.clientWidth)return
  screen.scrollTop=screen.clientWidth*(screen.classList.contains('macbook-streamline')?.46:1.58)
  observer.disconnect()
 }
 const observer=new ResizeObserver(frame)
 observer.observe(screen)
})
