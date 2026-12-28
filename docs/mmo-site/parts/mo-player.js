/* MO 서버 게임 소개 판(12-03) — 시안 mo-server/player.js 를 옮김. NOX(#mo-intro) · 슈팅(#sh-intro) 두 판의 .gi[data-player] 를 다시 세운다.
   2D MMORPG 게임 소개(#mm-intro)는 12-29 부터 영상 한 편 + 장면 단추 판(아래 setupScenes)이다 — 12-09 ~ 12-29 는 녹스와 같은 구간 판이었다.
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
   · 소리는 끈 채 시작(자동 재생 규칙) — 녹스 액자의 .mo-snd 로 켠다. 슈팅 액자엔 소리 단추가 없다
   12-05 녹스는 구간 판(넷째 인자 chapters) — ②(카드 단추 셋)는 그대로 두되 단추 이름에 영상 수를 붙이고(「직업 3」 · 「대전 2」),
   ③ 아이콘 줄은 영상 위 오른쪽(소리 단추 옆 · .clip-bar)에 영상이 둘 이상인 묶음만 띄우고, 영상 밑엔 그 영상의 구간 칸(유튜브 챕터처럼 · 장면 띠 .clip-steps · 12-06 걷음 — 차례 계산만 남아 대전 아래 띠 서버 한 줄을 바꾼다)을 편다 —
   개요 · 직업 셋은 4칸, 대전 둘은 옛 6칸 그대로. 개요 구간 줄은 단추 안에 못 넣어 .gi-list 안 id 줄(단추의 data-steps)이다.
   지금 칸의 서버 한 줄(.mo-dt)은 띠 밑이 아니라 액자 아래 검은 띠(16:9 영상이 4:3 액자에 남기는 자리)에 — 그래서 묶음을 바꿔도 판 크기가 그대로다. 칸 자리는 intro.css.
   경위 — 사용자 12-04 「이 많은 영상들을 어떻게 소개를 해줘야할지」 → 영상 여섯을 한 벌로 펴고 카드 단추를 걷었다가
   12-05 「개요/직업3/대전2 버튼은 살아있고 각 영상에대한 래퍼런스가 남아있으면 한건데」 → 시안 「카드 단추 + 고른 묶음 사진만」(영상 사진 줄 .clip-list) →
   「개요도 영상 쪼개야지 … 유투브에서 저렇게 구간나누는것처럼 · 직업은 위에 아이콘 띄우고 직업별로 쪼개면되겠고 · 대전도 마찬가지고」 · 7칸 초안에 「화면 너무많지않아」 → 4칸.
   슈팅은 옛 짜임 그대로 */
(function(){
  function setupPlayer(prefix, project, groups, chapters){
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
    const extSteps=new Map();   // 단추(.gi-it) → 구간 줄 — 단추 안엔 줄을 못 넣어 data-steps 가 가리키는 id 줄(.gi-list 안 · 아래서 목록째 빠지기 전에 붙잡는다)
    sources.overview.forEach(item=>{
      const ol=item.dataset.steps&&document.getElementById(item.dataset.steps);
      if(ol){ ol.hidden=false; extSteps.set(item,ol); }
    });
    layout.querySelector('.gi-list').remove();
    const overview=layout.querySelector('.gi-lead');
    const clipCopies=overview.querySelectorAll('[data-clip-copy]');
    const sourceLinks=overview.querySelector('.gi-links');
    const credits=overview.querySelector('.gi-fine');
    const controls=document.createElement('div');
    controls.className='video-groups';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','영상 선택');
    for(const [key,label] of groups){
      const b=document.createElement('button');
      b.type='button'; b.dataset.videoGroup=key; b.textContent=label;
      if(chapters&&sources[key].length>1){ const n=document.createElement('b'); n.textContent=sources[key].length; b.append(n); }   // 영상 수 — 영상 위 아이콘 수와 같다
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
    if(chapters){   // 구간 판 — 아이콘 줄과 소리 단추를 오른쪽 위 한 줄(.clip-bar)로 묶는다. 왼쪽 위는 딱지(.mo-own) 자리
      const bar=document.createElement('div');
      bar.className='clip-bar';
      bar.append(clips,...(sound?[sound]:[]));
      frame.append(bar);
    }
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
    /* 장면 띠 — 영상 아래 구간 칸(칸마다 장면 사진 · 시각 · 화면 한 줄). 녹스는 영상마다(개요 · 직업 셋 4칸 · 대전 둘 6칸), 슈팅은 없다.
       세부(.gi-sub)나 개요 단추(data-steps)에 차례 줄(.mo-steps · panel-mo.html)이 있을 때만 띄운다. 지난 칸 .done · 지금 칸 .on + --p(그 칸 시작 ~ 다음 칸 시작, 마지막 칸은 영상 끝까지) */
    const strip=document.createElement('div');
    strip.className='clip-steps'; strip.hidden=true;
    /* 12-06 녹스(구간 판)는 칸을 화면에 안 붙인다(사용자 「시선이 분산되는거같아서」) — 칸 목록 · 차례 계산(markStep)은 그대로 두어
       대전 아래 띠의 서버 한 줄(.clip-cap .mo-dt)이 지금 칸을 따라 바뀐다. 칸을 눌러 장면을 건너뛰는 길은 같이 빠졌다 */
    if(!chapters) frame.after(strip);
    /* 지금 칸의 서버 한 줄(.mo-dt) · 작은 글(.mo-fine — 더미 방 · 촬영 대본 밝힘) — 구간 판은 액자 안 아래 검은 띠(.clip-cap)에, 아니면 띠 아래.
       둘 다 대전 세부에만 있다 — 개요 · 직업은 띠를 숨긴다 */
    const stepDetail=document.createElement('p');
    stepDetail.className='mo-dt';
    const cap=document.createElement('div');
    cap.className='clip-cap'; cap.hidden=true;
    if(chapters) frame.append(cap);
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
        const list=extSteps.get(item)||item.querySelector('.mo-steps');
        if(list) list.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
          video.currentTime=+b.dataset.t; play(); markStep();
        }));
        stepParts.set(item,[list,item.querySelector('.mo-fine')]);
      }
      const [list,fine]=stepParts.get(item);
      strip.hidden=!list;
      steps=list?[...list.querySelectorAll('button')]:[];
      lastStep=null;
      const tail=[stepDetail,...(fine?[fine]:[])];
      if(chapters){ cap.replaceChildren(...tail); cap.hidden=!(fine||steps.some(b=>b.querySelector('small'))); if(list) strip.replaceChildren(list); }
      else if(list) strip.replaceChildren(list,...tail);
      markStep();
    }
    const buttons=[...controls.children];
    function play(){ if(!video.hidden&&frame.getClientRects().length) video.play().catch(()=>{}); }
    function selectClip(group,index,fromButton){
      const data=sources[group][index].dataset;
      // 별도 설명이 없는 장면은 기본 개요로 돌아간다. 영상 선택 단추는 그대로 둔다.
      clipCopies.forEach(el=>{ el.hidden=el.dataset.clipCopy!==(data.copy||''); });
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
    function selectGroup(group,fromButton,index=0){
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.videoGroup===group)));
      clips.replaceChildren();
      clips.hidden=chapters?sources[group].length<2:group==='overview';   // 구간 판은 영상이 둘 이상인 묶음만(개요 1 은 고를 게 없다)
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
      selectClip(group,index,fromButton);
    }
    buttons.forEach(button=>{
      button.setAttribute('aria-controls',video.id);
      button.addEventListener('click',()=>selectGroup(button.dataset.videoGroup,true));
    });
    /* 판이 숨으면(다른 탭 · 다른 프로젝트 · 전체 구조 · 병목 개선) 멈추고, 다시 보이면 튼다 */
    new IntersectionObserver(entries=>{
      if(entries.at(-1).isIntersecting) play(); else video.pause();
    }).observe(frame);
    selectGroup('overview',false);
  }
  /* 장면 판(12-29 · 2D MMORPG) — 영상은 한 편이고, 카드 단추(.video-groups)와 영상 아래 띠(.sc)의 단추가 그 안의 시작 초(data-t)로 건너뛴다.
     띠에는 지금 묶음(data-scene)의 장면만 보이고 막대(--p)가 그 장면의 진행을 채운다. 거래를 직접 누르면 카드 글이 거래 저장 글로 바뀌고, 다른 단추를 누르면 돌아온다.
     좁은 화면(840 이하)은 액자 아래 빈 띠가 얇아 띠를 카드 맨 위로 옮긴다(intro.css .sc.nar) */
  function setupScenes(prefix, project){
    const intro=document.getElementById(prefix+'-intro');
    const layout=intro&&intro.querySelector('.gi[data-player]'); if(!layout) return;
    const chapter=document.createElement('section');
    chapter.className='intro-chapter';
    chapter.id=intro.id+'-overview';
    chapter.innerHTML='<h2 class="chapter-heading">게임 소개</h2>';
    intro.append(chapter);
    chapter.append(layout);
    layout.classList.add('media-fixed');
    const frame=layout.querySelector('.gi-fr'), cards=layout.querySelector('.gi-cards'), still=frame.querySelector('img'), bar=frame.querySelector('.sc');
    const shots=[...bar.children], groups=[...layout.querySelectorAll('.video-groups button')], copies=layout.querySelectorAll('[data-clip-copy]');
    const at=shots.map(b=>+b.dataset.t), ends=[...at.slice(1),+bar.dataset.end];
    const video=document.createElement('video');
    video.id=project+'-player';
    video.playsInline=video.muted=video.loop=true; video.preload='none';
    video.poster=still.getAttribute('src'); video.src=bar.dataset.vid;
    video.setAttribute('aria-label',still.alt);
    still.hidden=true; still.after(video);
    const narrow=matchMedia('(max-width:840px)');
    function place(){ bar.classList.toggle('nar',narrow.matches); if(narrow.matches) cards.prepend(bar); else frame.append(bar); }
    narrow.addEventListener('change',place); place();
    let now=-1, raf=0;
    function mark(){
      const t=video.currentTime; let k=0;
      at.forEach((a,i)=>{ if(t>=a) k=i; });
      if(k!==now){
        now=k; const scene=shots[k].dataset.scene;
        shots.forEach((b,i)=>{
          b.hidden=b.dataset.scene!==scene; b.classList.toggle('on',i===k); b.style.setProperty('--p',i<k?1:0);
          if(i===k) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
        });
        groups.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
      }
      shots[k].style.setProperty('--p',Math.max(0,Math.min(1,(t-at[k])/(ends[k]-at[k]))).toFixed(4));
    }
    function loop(){ raf=0; mark(); if(!video.paused) raf=requestAnimationFrame(loop); }
    ['timeupdate','seeked','loadedmetadata'].forEach(n=>video.addEventListener(n,mark));
    video.addEventListener('playing',()=>{ if(!raf) raf=requestAnimationFrame(loop); });
    function play(){ if(frame.getClientRects().length) video.play().catch(()=>{}); }
    function go(k){
      copies.forEach(el=>{ el.hidden=el.dataset.clipCopy!==(shots[k].dataset.copy||''); });
      video.currentTime=at[k]+.02;   // 딱 그 초면 앞 장면의 끝 그림이 한 번 비친다
      play(); mark();
    }
    shots.forEach((b,k)=>b.addEventListener('click',()=>go(k)));
    groups.forEach(b=>{
      b.setAttribute('aria-controls',video.id);
      b.addEventListener('click',()=>go(shots.findIndex(s=>s.dataset.scene===b.dataset.scene)));
    });
    /* 판이 숨으면 멈추고, 다시 보이면 튼다 */
    new IntersectionObserver(entries=>{ if(entries.at(-1).isIntersecting) play(); else video.pause(); }).observe(frame);
    mark();
  }
  setupPlayer('mo','nox',[['overview','개요'],['jobs','직업'],['matches','대전']],true);   // 단추 이름 뒤에 영상 수가 붙는다(직업 3 · 대전 2)
  setupPlayer('sh','shooter',[['overview','개요 영상'],['movement','이동 영상'],['combat','전투 영상']]);
  setupScenes('mm','mmo');
})();
