/* MO 서버 게임 소개 판(12-03) — 시안 mo-server/player.js 를 옮김. NOX(#mo-intro) · 슈팅(#sh-intro) 두 판의 .gi[data-player] 를 다시 세운다.
   마크업은 옛 소개 판 짜임(왼쪽 목록 .gi-it · 세부 카드 .gi-card 안 .gi-sub)을 그대로 들고 있고, 이 파일이 그걸 표로 읽어
   ① 목록을 걷고 ② 개요 카드 안에 「개요 영상 · ○○ 영상 · ○○ 영상」 단추를 달고 ③ 영상 아래 세부 아이콘 줄(.clip-picker)과
   대전 장면 띠(.clip-steps)를 붙인다. 그래서 intro.js 는 data-player 판을 건너뛴다(짝 검사 · 영상 이중 생성 방지).
   표 = 개요는 첫 .gi-it, 나머지 묶음은 둘째 카드부터 차례로 그 카드의 .gi-sub(data-label · data-img · data-vid · data-wip · data-alt · 첫 svg).
   시안과 다른 점 — 개요 카드 글은 마크업 그대로(녹스 11-29 · 슈팅 12-03 사용자 「권장대로」 = 지금 글 유지)라 카드 갈아 끼우기와
   「경기 규칙」 접기(시안 새 글 전용 — 지금 글에선 .gi-play 의 표만 빼 가 머리만 남는다)는 옮기지 않았다.
   옛 mo.js 영상 IIFE(11-25 ~ 12-03)에서 이어 온 규칙 —
   · 차례 줄(.mo-steps button)의 data-t = 영상 초. 영상을 다시 뽑으면 data-t · 시각 글자 · 장면 사진(media/mo-{normal,ranked}-s*.jpg)을 같이 고칠 것
   · 칸 막대(--p)는 영상이 도는 동안 화면 그릴 때마다 고친다 — timeupdate 만으론 1초에 4~5번이라 뚝뚝 끊겼다(사용자 「늘어나는것도 뚝뚝끊기는거같고」)
   · 직업 영상만 되풀지 않는다(검게 끝나고, 아이콘을 다시 누르면 처음부터)
   · 소리는 끈 채 시작(자동 재생 규칙) — 녹스 액자의 .mo-snd 로 켠다. 슈팅 액자엔 소리 단추가 없다 */
(function(){
  function setupPlayer(prefix, project, groups){
    const intro=document.getElementById(prefix+'-intro');
    const layout=intro&&intro.querySelector('.gi[data-player]'); if(!layout) return;
    const chapter=document.createElement('section');
    chapter.className='intro-chapter';
    chapter.id=intro.id+'-overview';
    chapter.innerHTML='<h2 class="chapter-heading">게임 소개</h2>';
    intro.append(chapter);
    chapter.append(layout);
    layout.classList.remove('gi-over');
    layout.classList.add('media-fixed');
    const sources={overview:[layout.querySelector('.gi-it')]};
    const detailCards=[...layout.querySelectorAll('.gi-cards > .gi-card')].slice(1);
    if(detailCards.length!==groups.length-1){ console.error('mo-player: '+prefix+' 세부 카드 수가 묶음 수와 다르다',detailCards.length,groups.length-1); return; }
    groups.slice(1).forEach(([key],i)=>{
      sources[key]=[...detailCards[i].querySelectorAll('.gi-sub')];
      detailCards[i].remove();
    });
    layout.querySelector('.gi-list').remove();
    const overview=layout.querySelector('.gi-lead');
    const sourceLinks=overview.querySelector('.gi-links');
    const credits=overview.querySelector('.gi-fine');
    const controls=document.createElement('div');
    controls.className='video-groups';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','영상 선택');
    for(const [key,label] of groups){
      const b=document.createElement('button');
      b.type='button'; b.dataset.videoGroup=key; b.textContent=label;
      controls.append(b);
    }
    overview.append(controls);
    overview.append(...[sourceLinks,credits].filter(Boolean));   // 링크 · 저작권 줄은 단추 아래로(시안 차례)
    const frame=layout.querySelector('.gi-fr');
    const video=document.createElement('video');
    video.id=project+'-player';
    video.playsInline=true; video.muted=true; video.preload='none';
    const still=frame.querySelector('img');
    still.hidden=true;
    frame.append(video);
    const clips=document.createElement('nav');
    clips.className='gi-menu clip-picker';
    clips.setAttribute('aria-label','세부 영상');
    frame.append(clips);
    const status=document.createElement('span');
    status.className='gi-wip'; status.hidden=true;
    frame.append(status);
    const sound=frame.querySelector('.mo-snd');
    if(sound){
      sound.hidden=false;
      sound.addEventListener('click',()=>{
        video.muted=!video.muted;
        sound.setAttribute('aria-pressed',String(!video.muted));
        const name=video.muted?'소리 켜기':'소리 끄기';   // 단추는 스피커 그림뿐 — 이름은 읽기 프로그램 · 마우스 올림 글로
        sound.setAttribute('aria-label',name); sound.title=name;
        sound.querySelector('[data-icon=mute]')?.toggleAttribute('hidden',!video.muted);
        sound.querySelector('[data-icon=sound]')?.toggleAttribute('hidden',video.muted);
        if(!video.muted) play();
      });
    }
    /* 장면 띠 — 대전 영상 아래 여섯 칸(칸마다 장면 사진 · 시각 · 화면 한 줄, 지금 칸의 서버 한 줄은 띠 아래 .mo-dt).
       세부(.gi-sub)에 차례 줄(.mo-steps · panel-mo.html)이 있을 때만 띄운다. 지난 칸 .done · 지금 칸 .on + --p(그 칸 시작 ~ 다음 칸 시작, 마지막 칸은 영상 끝까지) */
    const strip=document.createElement('div');
    strip.className='clip-steps'; strip.hidden=true;
    frame.after(strip);
    const stepDetail=document.createElement('p');
    stepDetail.className='mo-dt';
    const stepParts=new Map();   // 세부 → [차례 줄, 작은 글] — 줄을 띠로 옮기면 세부에서 빠지므로 처음 볼 때 붙잡아 둔다
    let steps=[], lastStep=null, raf=0;
    function markStep(){
      if(strip.hidden||!steps.length) return;
      const t=video.currentTime; let k=0;
      steps.forEach((b,i)=>{ if(t>=+b.dataset.t) k=i; });
      steps.forEach((b,i)=>{
        b.classList.toggle('on',i===k); b.classList.toggle('done',i<k);
        if(i===k) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
      });
      const a=+steps[k].dataset.t, e=k+1<steps.length?+steps[k+1].dataset.t:(video.duration||a);
      steps[k].style.setProperty('--p',(e>a?Math.max(0,Math.min(1,(t-a)/(e-a)))*100:0).toFixed(2)+'%');
      if(lastStep!==steps[k]){
        lastStep=steps[k];
        const small=steps[k].querySelector('small');
        stepDetail.innerHTML=small?small.innerHTML:'';
        stepDetail.classList.remove('in'); void stepDetail.offsetWidth; stepDetail.classList.add('in');
      }
    }
    function stepLoop(){ raf=0; markStep(); if(!strip.hidden&&!video.paused) raf=requestAnimationFrame(stepLoop); }
    ['timeupdate','seeked','loadedmetadata'].forEach(n=>video.addEventListener(n,markStep));
    video.addEventListener('playing',()=>{ if(!raf) raf=requestAnimationFrame(stepLoop); });
    function showSteps(item){
      if(!stepParts.has(item)){
        const list=item.querySelector('.mo-steps');
        if(list) list.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
          video.currentTime=+b.dataset.t; play(); markStep();
        }));
        stepParts.set(item,[list,item.querySelector('.mo-fine')]);
      }
      const [list,fine]=stepParts.get(item);
      strip.hidden=!list;
      steps=list?[...list.querySelectorAll('button')]:[];
      lastStep=null;
      if(list) strip.replaceChildren(list,stepDetail,...(fine?[fine]:[]));
      markStep();
    }
    const buttons=[...controls.children];
    function play(){ if(!video.hidden&&frame.getClientRects().length) video.play().catch(()=>{}); }
    function selectClip(group,index,fromButton){
      const data=sources[group][index].dataset;
      video.hidden=!data.vid;
      still.hidden=!!data.vid;
      status.hidden=!data.wip;
      status.textContent=data.wip||'';
      if(!data.vid){
        video.pause();
        still.src=data.img; still.alt=data.alt||'';
      }else if(video.getAttribute('src')!==data.vid){
        video.poster=data.img; video.src=data.vid;
      }else if(fromButton) video.currentTime=0;
      video.loop=group!=='jobs';
      video.setAttribute('aria-label',data.alt||'');
      showSteps(sources[group][index]);
      [...clips.children].forEach((button,i)=>{
        button.classList.toggle('act',i===index);
        button.setAttribute('aria-pressed',String(i===index));
      });
      play();
    }
    function selectGroup(group,fromButton){
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.videoGroup===group)));
      clips.replaceChildren();
      clips.hidden=group==='overview';
      if(!clips.hidden) sources[group].forEach((item,index)=>{
        const button=document.createElement('button');
        button.type='button'; button.className='gi-mi';
        const icon=document.createElement('span');
        icon.className='gi-mo';
        const svg=item.querySelector('svg'); if(svg) icon.append(svg.cloneNode(true));
        const label=document.createElement('span');
        label.className='gi-mt';
        label.textContent=(item.dataset.label||'').replace(/\n/g,' · ');
        button.append(icon,label);
        button.addEventListener('click',()=>selectClip(group,index,true));
        clips.append(button);
      });
      selectClip(group,0,fromButton);
    }
    buttons.forEach(button=>{
      button.setAttribute('aria-controls',video.id);
      button.addEventListener('click',()=>selectGroup(button.dataset.videoGroup,true));
    });
    /* 판이 숨으면(다른 탭 · 다른 프로젝트 · 구조·개선) 멈추고, 다시 보이면 튼다 */
    new IntersectionObserver(entries=>{
      if(entries.at(-1).isIntersecting) play(); else video.pause();
    }).observe(frame);
    selectGroup('overview',false);
  }
  setupPlayer('mo','nox',[['overview','개요 영상'],['jobs','직업 영상'],['matches','대전 영상']]);
  setupPlayer('sh','shooter',[['overview','개요 영상'],['movement','이동 영상'],['combat','전투 영상']]);
})();
