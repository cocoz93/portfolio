(() => {
  function setupPlayer(prefix, project, groups, cardContent) {
    const intro = document.getElementById(prefix + '-intro');
    const layout = intro.querySelector('.gi');
    const chapter = document.createElement('section');
    chapter.className = 'intro-chapter';
    chapter.id = intro.id + '-overview';
    chapter.innerHTML = '<h2 class="chapter-heading">게임 소개</h2>';
    intro.append(chapter);
    chapter.append(layout);
    layout.classList.remove('gi-over');
    layout.classList.add('media-fixed');
    const sources = {overview: [layout.querySelector('.gi-it')]};
    const detailCards = [...layout.querySelectorAll('.gi-cards > .gi-card')].slice(1);
    groups.slice(1).forEach(([key], index) => {
      sources[key] = [...detailCards[index].querySelectorAll('.gi-sub')];
      detailCards[index].remove();
    });
    layout.querySelector('.gi-list').remove();
    const overview = intro.querySelector('.gi-lead');
    const sourceLinks = overview.querySelector('.gi-links');
    const credits = overview.querySelector('.gi-fine');
    const gameRules = overview.querySelector('.gi-play dl');
    /* cardContent 가 null 이면 마크업 카드 글을 그대로 둔다 — 녹스 카드는 사용자가 확정한 문구(panel-mo.html 머리 주석 · 11-29)라 갈아 끼우지 않는다 */
    if (cardContent) {
      overview.classList.add('media-summary');
      overview.innerHTML = cardContent;
    }
    const controls = document.createElement('div');
    controls.className = 'video-groups';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', '영상 선택');
    for (const [key, label] of groups) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.videoGroup = key;
      b.textContent = label;
      controls.append(b);
    }
    overview.append(controls);
    if (gameRules) {
      const details = document.createElement('details');
      details.className = 'match-rules';
      details.innerHTML = '<summary>경기 규칙</summary>';
      details.append(gameRules);
      overview.append(details);
    }
    overview.append(sourceLinks,credits);
    const frame = layout.querySelector('.gi-fr');
    const video = document.createElement('video');
    video.id = project + '-player';
    video.playsInline = true;
    video.muted = true;
    video.preload = 'none';
    const still = frame.querySelector('img');
    still.hidden = true;
    frame.append(video);
    const clips = document.createElement('nav');
    clips.className = 'gi-menu clip-picker';
    clips.setAttribute('aria-label', '세부 영상');
    frame.append(clips);
    const status = document.createElement('span');
    status.className = 'gi-wip';
    status.hidden = true;
    frame.append(status);
    const sound = frame.querySelector('.mo-snd');
    if (sound) {
      sound.hidden = false;
      sound.addEventListener('click', () => {
        video.muted = !video.muted;
        sound.setAttribute('aria-pressed', String(!video.muted));
        sound.textContent = video.muted ? '소리 켜기' : '소리 끄기';
      });
    }
    /* 장면 띠 — 대전 영상 아래 여섯 칸(칸마다 장면 사진 · 시각 · 화면 한 줄, 지금 칸의 서버 한 줄은 띠 아래 .mo-dt).
       세부(.gi-sub)에 차례 줄(.mo-steps · panel-mo.html)이 있을 때만 띄운다. 칸 켜기 · 막대(--p) · 누르면 그 시각으로는 parts/mo.js 흐름 카드와 같은 규칙.
       mo.js 의 흐름 카드 코드는 여기서 못 쓴다 — 이 파일이 대전 카드(#mo-vs-card)를 떼어 내 mo.js 가 일찍 끝나고, 되살리면 소리 단추 클릭이 두 번 걸린다 */
    const strip = document.createElement('div');
    strip.className = 'clip-steps';
    strip.hidden = true;
    frame.after(strip);
    const stepDetail = document.createElement('p');
    stepDetail.className = 'mo-dt';
    const stepParts = new Map();   // 세부 → [차례 줄, 작은 글] — 줄을 띠로 옮기면 세부에서 빠지므로 처음 볼 때 붙잡아 둔다
    let steps = [], lastStep = null, raf = 0;
    function markStep() {
      if (strip.hidden || !steps.length) return;
      const t = video.currentTime;
      let k = 0;
      steps.forEach((b,i) => { if (t >= +b.dataset.t) k = i; });
      steps.forEach((b,i) => {
        b.classList.toggle('on',i===k);
        b.classList.toggle('done',i<k);
        if (i === k) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
      });
      const a = +steps[k].dataset.t, e = k + 1 < steps.length ? +steps[k + 1].dataset.t : (video.duration || a);
      steps[k].style.setProperty('--p',(e > a ? Math.max(0,Math.min(1,(t - a) / (e - a))) * 100 : 0).toFixed(2) + '%');
      if (lastStep !== steps[k]) {
        lastStep = steps[k];
        const small = steps[k].querySelector('small');
        stepDetail.innerHTML = small ? small.innerHTML : '';
        stepDetail.classList.remove('in'); void stepDetail.offsetWidth; stepDetail.classList.add('in');
      }
    }
    function stepLoop() { raf = 0; markStep(); if (!strip.hidden && !video.paused) raf = requestAnimationFrame(stepLoop); }
    ['timeupdate','seeked','loadedmetadata'].forEach(n => video.addEventListener(n,markStep));
    video.addEventListener('playing',() => { if (!raf) raf = requestAnimationFrame(stepLoop); });
    function showSteps(item) {
      if (!stepParts.has(item)) {
        const list = item.querySelector('.mo-steps');
        if (list) list.querySelectorAll('button').forEach(b => b.addEventListener('click',() => {
          video.currentTime = +b.dataset.t;
          play();
          markStep();
        }));
        stepParts.set(item,[list,item.querySelector('.mo-fine')]);
      }
      const [list,fine] = stepParts.get(item);
      strip.hidden = !list;
      steps = list ? [...list.querySelectorAll('button')] : [];
      lastStep = null;
      if (list) strip.replaceChildren(list,stepDetail,...(fine ? [fine] : []));
      markStep();
    }
    const buttons = [...overview.querySelectorAll('[data-video-group]')];
    function play() { if (!video.hidden) video.play().catch(() => {}); }
    function selectClip(group, index, fromButton) {
      const data = sources[group][index].dataset;
      video.hidden = !data.vid;
      still.hidden = !!data.vid;
      status.hidden = !data.wip;
      status.textContent = data.wip || '';
      if (!data.vid) {
        video.pause();
        still.src = data.img;
        still.alt = data.alt;
      } else if (video.getAttribute('src') !== data.vid) {
        video.poster = data.img;
        video.src = data.vid;
      } else if (fromButton) video.currentTime = 0;
      video.loop = group !== 'jobs';
      video.setAttribute('aria-label', data.alt);
      showSteps(sources[group][index]);
      [...clips.children].forEach((button,i) => {
        button.classList.toggle('act',i===index);
        button.setAttribute('aria-pressed',String(i===index));
      });
      if (frame.getClientRects().length) play();
    }
    function selectGroup(group, fromButton) {
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.videoGroup===group)));
      clips.replaceChildren();
      clips.hidden = group === 'overview';
      if (!clips.hidden) sources[group].forEach((item,index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'gi-mi';
        const icon = document.createElement('span');
        icon.className = 'gi-mo';
        icon.append(item.querySelector('svg').cloneNode(true));
        const label = document.createElement('span');
        label.className = 'gi-mt';
        label.textContent = item.dataset.label.replace(/\n/g, ' · ');
        button.append(icon,label);
        button.addEventListener('click', () => selectClip(group,index,true));
        clips.append(button);
      });
      selectClip(group,0,fromButton);
    }
    buttons.forEach(button => {
      button.setAttribute('aria-controls',video.id);
      button.addEventListener('click', () => selectGroup(button.dataset.videoGroup,true));
    });
    new IntersectionObserver(entries => {
      if (entries.at(-1).isIntersecting) play(); else video.pause();
    }).observe(frame);
    selectGroup('overview',false);
  }
  setupPlayer('mo', 'nox', [['overview','개요 영상'],['jobs','직업 영상'],['matches','대전 영상']], null);
  setupPlayer('sh', 'shooter', [['overview','개요 영상'],['movement','이동 영상'],['combat','전투 영상']], `
    <div class="gi-k">MO_Shooter · 언리얼 Lyra</div>
    <h3>Lyra와 연동한<br>C++ 슈팅 서버</h3>
    <p>5대5 경기에서 각 플레이어의 이동과 명중을 자체 서버가 판정합니다.</p>
    <div class="media-results"><span><b>서버 고정 틱 60Hz</b>방마다 초당 60회</span><span><b>최대 0.3초 되감기</b>사격자의 시점 기준</span></div>`);
})();
