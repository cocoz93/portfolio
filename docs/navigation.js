(()=>{
 const clip='<svg class="clip-mark" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 13.5 3-3M9.5 6.5l1.8-1.8a5.66 5.66 0 0 1 8 8l-2 2m-2.8 2.8-1.8 1.8a5.66 5.66 0 0 1-8-8l2-2"/></svg>'
 function set(){
   for(const el of document.querySelectorAll('#app .projects .group a,#app .mutelink,#app .foot a,#op-open-source,.movie-back')){
     if(el.querySelector('.clip-mark'))continue
     el.querySelector('svg')?.remove()
     if(el.classList.contains('movie-back'))el.textContent=el.textContent.replace('← ','')
     el.insertAdjacentHTML('afterbegin',clip)
   }
 }
 set()
 const app=document.getElementById('app')
 if(app)new MutationObserver(set).observe(app,{childList:true,subtree:true})
})()
