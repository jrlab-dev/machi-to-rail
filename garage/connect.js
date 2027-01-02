(()=>{
 const link=document.getElementById('shared-workshop')
 const collection=new URLSearchParams(location.search).get('collection')
 if(collection)link.href='/garage/?collection='+encodeURIComponent(collection)
 const id=location.hash.match(/^#garage=(saved-[a-zA-Z0-9_-]{1,80})$/)?.[1]
 if(!id||sessionStorage.getItem('jr.garage.chosen.v1')!==id)return
 const start=Date.now()
 const timer=setInterval(async()=>{
  const select=document.getElementById('train'),play=document.getElementById('play')
  if(Date.now()-start>45000){clearInterval(timer);return}
  if(!select?.onchange||select.disabled||!play||play.disabled||!Array.from(select.options).some(o=>o.value===id&&!o.disabled))return
  clearInterval(timer)
  history.replaceState(null,'',location.pathname+location.search)
  select.value=id
  await select.onchange()
  if(select.value===id&&play.textContent.includes('発車')&&!play.disabled)play.click()
 },160)
})()
