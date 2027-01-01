(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
for(const job of document.querySelectorAll('#career .job')){
   const work=document.createElement('div'),result=document.createElement('div')
   work.className='work';result.className='result'
   work.append(job.querySelector('.job-h'),job.querySelector('ul'),job.querySelector('.chips'))
   result.append(job.querySelector('.win'),job.querySelector('.explain'))
   job.querySelector('.jgo').before(work,result)
 }
for(const job of document.querySelectorAll('#career .job')){
 const cover=document.createElement('div');cover.className='cover'
 cover.append(job.querySelector('.jart'),job.querySelector('.job-h'), job.querySelector('.jgo'))
 job.prepend(cover)
 job.insertBefore(job.querySelector('.result'),job.querySelector('.work'))
}

function initProjects(root){
  const {films,cuts}=window.portfolioFilms
  const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
  const cards=all('.pd-short'),dots=all('.pd-dots button'),feature=q('.pd-feature')
  const video=q('.pd-v'),pause=q('.pd-pause'),stamp=q('.pd-stamp'),lines=q('.pd-lines'),link=q('.pd-full')
  const key=()=>cards[current].dataset.key
  const format=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
  let current=0,position=0,active=[],file=null,visible=false,stopped=reduce,frame=0,version=0,failed=false
  const strip=q('.scenes'),wipe=q('.wipe'),toggle=q('.togglecut')
  let left=0,right=1,side=1
  const img=i=>films[active[i][0]].poster
  const label=i=>(active[i][3]||films[active[i][0]].title).split(' · ').at(-1)
  const isWipe=()=>feature.dataset.compare==='yes'
  const group=()=>key()==='art'&&position>=4?4:0
  function screen(){
    const low=group(),art=key()==='art'
    const options=art?active.slice(low,low+4):active
    const code=key()+low
    if(strip.dataset.key!==code){
      strip.dataset.key=code
      strip.style.setProperty('--count',options.length)
      strip.replaceChildren(...options.map((seg,i)=>{
        const b=document.createElement('button'),pic=document.createElement('img'),span=document.createElement('span')
        const x=i+low
        b.type='button';pic.src=films[seg[0]].poster;pic.alt='';span.textContent=label(x);b.append(pic,span)
        b.onclick=()=>{
          if(isWipe()){
            if(x===left||x===right)[left,right]=[right,left];else if(side)right=x;else left=x
            screen()
          }else{stopped=false;show(x)}
        }
        return b
      }))
    }
    all('.switchfilm button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===file)))
    Array.from(strip.children).forEach((b,i)=>{
      const x=i+low
      b.setAttribute('aria-pressed',String(isWipe()?x===left||x===right:position===x))
      b.dataset.side=isWipe()?(x===left?'왼쪽':x===right?'오른쪽':''):''
      b.title=isWipe()?(b.dataset.side?'좌우 바꾸기':label(x)+(side?' 오른쪽에 표시':' 왼쪽에 표시')):label(x)
      b.setAttribute('aria-label',label(x)+' '+b.title)
    })
    if(q('.summary'))q('.summary').textContent=cards[current].querySelector(file==='belt'?'.beltcopy p':'.fpscopy p').textContent
    if(!wipe)return
    toggle.hidden=!art
    toggle.querySelector('span').textContent=isWipe()?'하이라이트 재생':'두 장면 비교'
    if(!isWipe())return
    q('.leftpic').src=img(left);q('.rightpic').src=img(right)
    const badges=all('.wipe button')
    badges.forEach((b,i)=>{b.textContent=label(i?right:left);b.setAttribute('aria-pressed',String(i===side));b.title=(i?'오른쪽':'왼쪽')+' 그림 바꾸기';b.onclick=()=>{side=i;screen()}})
    q('.wipe input').setAttribute('aria-label',label(left)+' 및 '+label(right)+' 비교 위치')
  }
  function compare(on){
    feature.dataset.compare=on?'yes':'no'
    if(on){side=1;left=group();right=left+(left===4?1:3)}
  }
  if(wipe){
    const range=q('.wipe input')
    range.oninput=()=>wipe.style.setProperty('--x',range.value+'%')
    toggle.onclick=()=>{compare(!isWipe());stopped=false;screen();sync()}
  }
  all('.switchfilm button').forEach(b=>b.onclick=()=>{
    const pos=b.dataset.mode==='fps'?0:4
    if(isWipe()){left=pos;right=pos+(pos?1:3)}
    stopped=false;show(pos)
  })
  const wantsPlay=()=>visible&&!document.hidden&&!stopped&&!failed&&!isWipe()
  function controls(){
    const moving=!stopped&&!failed
    pause.classList.toggle('playing',moving)
    pause.setAttribute('aria-label',moving?'영상 일시정지':'영상 재생')
    pause.title=pause.getAttribute('aria-label')
  }
  function paint(){
    const [id,start,end]=active[position]
    const p=Math.min(1,Math.max(0,(video.currentTime-start)/(end-start)))
    lines.children[position].firstChild.style.transform='scaleX('+p+')'
  }
  function advance(){
    cancelAnimationFrame(frame)
    if(!wantsPlay()||video.seeking||video.paused)return
    if(video.currentTime>=active[position][2]-.012){show(key()==='art'&&position%4===3?position-3:position+1);return}
    paint()
    frame=requestAnimationFrame(advance)
  }
  function sync(){
    controls()
    if(!wantsPlay()){cancelAnimationFrame(frame);video.pause();return}
    if(!video.getAttribute('src')){video.src=films[file].src;video.load();return}
    if(video.readyState<1||video.seeking)return
    if(video.currentTime>=active[position][2]){show(key()==='art'&&position%4===3?position-3:position+1);return}
    if(video.paused){
      const token=version
      video.play().catch(err=>{
        if(token!==version||!wantsPlay()||err.name==='AbortError')return
        stopped=true;controls()
      })
    }else advance()
  }
  function show(index){
    cancelAnimationFrame(frame)
    version++

    position=(index+active.length)%active.length
    const [id,start,end,caption]=active[position],film=films[id]
    const changed=file!==id||failed
    file=id;failed=false;pause.hidden=false
    stamp.textContent=caption||film.title
    feature.dataset.film=id
    feature.dataset.scene=position;screen()
    link.href='mmo-site/?film='+id+'#'+film.tab
    link.querySelector('time').textContent=format(film.duration)
    link.setAttribute('aria-label',film.title+' 전체 영상 보기')
    video.setAttribute('aria-label',film.title+' 하이라이트')
    Array.from(lines.children).forEach((button,i)=>{
      button.hidden=key()==='art'&&Math.floor(i/4)!==Math.floor(position/4)
      button.setAttribute('aria-pressed',String(position===i))
      button.firstChild.style.transform='scaleX('+(i<position?1:0)+')'
    })
    if(changed){
      video.pause()
      video.poster=film.poster
      video.removeAttribute('src')
      video.load()
      if(!isWipe()&&visible&&!document.hidden&&(!stopped||start>0&&position!==0)){
        video.src=film.src;video.load()
      }
    }else if(video.readyState>=1)video.currentTime=start
    sync()
  }
  video.addEventListener('loadedmetadata',()=>{
    if(video.getAttribute('src')!==films[file].src)return
    const start=active[position][1]
    if(start>.001)video.currentTime=start
    sync()
  })
  video.addEventListener('seeked',()=>{paint();sync()})
  video.addEventListener('playing',advance)
  video.addEventListener('ended',()=>{if(wantsPlay())show(key()==='art'&&position%4===3?position-3:position+1)})
  video.addEventListener('error',()=>{
    if(!video.error)return
    failed=true;pause.hidden=true;stamp.textContent='미리보기 이미지'
  })
  pause.addEventListener('click',()=>{stopped=!stopped;sync()})
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('pageshow',sync)
  function select(index,dir){
    current=(index+cards.length)%cards.length
    const card=cards[current]
    active=cuts[key()]
    feature.dataset.key=key();compare(wipe&&key()==='art')
    cards.forEach((el,i)=>el.hidden=i!==current)
    dots.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===current)))
    lines.replaceChildren(...active.map(([id,start,end,name],i)=>{
      const btn=document.createElement('button')
      btn.type='button';btn.style.flex=String(end-start)
      btn.title=name||films[id].title;btn.setAttribute('aria-label',btn.title+' 미리보기')
      btn.append(document.createElement('i'))
      btn.onclick=()=>{stopped=false;show(i)}
      return btn
    }))
    show(0)
    if(dir){
      q('.pd-status').textContent=dots[current].textContent+' · '+card.querySelector('h3').textContent
      if(!reduce)feature.animate([{opacity:.38,transform:'translateX('+(dir*12)+'px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
    }
  }
  dots.forEach((btn,i)=>btn.onclick=()=>{if(i!==current)select(i,i>current?1:-1)})
  root.addEventListener('keydown',e=>{
    if(e.target.closest('.wipe'))return
    if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const dx=e.key==='ArrowRight'?1:-1
    if(e.target.closest('.pd-lines')){
      show(key()==='art'?group()+((position+dx+4)%4):position+dx);lines.children[position].focus({preventScroll:true})
    }else{select(current+dx,dx);dots[current].focus({preventScroll:true})}
  })
  let touch=null
  root.addEventListener('touchstart',e=>{touch=!e.target.closest('.wipe')&&e.touches.length===1?e.touches[0]:null},{passive:true})
  root.addEventListener('touchcancel',()=>{touch=null})
  root.addEventListener('touchend',e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
    touch=null
    if(Math.abs(dx)>45&&Math.abs(dx)>1.35*Math.abs(dy)){
      if(e.cancelable)e.preventDefault()
      const step=dx<0?1:-1;select(current+step,step)
    }
  },{passive:false})
  const search=new URLSearchParams(location.search)
  const target=search.get('project')
  select(Math.max(0,cards.findIndex(el=>el.dataset.key===target)),0)
  const back=active.findIndex(seg=>seg[0]===search.get('clip'))
  if(back>0){if(isWipe()){left=4;right=5}show(back)}
  q('.pd-under').hidden=false;q('.pd-dots').hidden=false
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries[0].intersectionRatio>=.24;sync()
    },{threshold:.24}).observe(q('.pd-stage'))
  }else{visible=true;sync()}
}

initProjects(document.querySelector('#rnd .rd-wrap'));
})();
;
(()=>{const jobs=document.querySelectorAll('#career .job')
for(const job of jobs){
 const marker=document.createElement('span')
 marker.className='company-divider';marker.setAttribute('aria-hidden','true');job.append(marker)
 const cover=job.querySelector('.cover')
 const set=()=>job.style.setProperty('--cover-height',cover.offsetHeight+'px')
 set();new ResizeObserver(set).observe(cover)
}
})()
