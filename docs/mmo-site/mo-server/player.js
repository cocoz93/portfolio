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
    overview.classList.add('media-summary');
    overview.innerHTML = cardContent;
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
  setupPlayer('mo', 'nox', [['overview','개요 영상'],['jobs','직업 영상'],['matches','대전 영상']], `
    <div class="gi-k">NOX · 쿼터뷰 액션 RPG</div>
    <h3>정품 클라이언트에 붙인<br>C++ 대전 서버</h3>
    <p>방장 PC가 맡던 대전을 자체 서버로 옮기고, 로비·랭크 매칭·전적 검색을 구현했습니다.</p>
    <div class="media-results"><span><b>동시 416방</b>게임 스레드 1개</span><span><b>틱 처리 시간 59% 감소</b>64방 부하 측정</span></div>`);
  setupPlayer('sh', 'shooter', [['overview','개요 영상'],['movement','이동 영상'],['combat','전투 영상']], `
    <div class="gi-k">MO_Shooter · 언리얼 Lyra</div>
    <h3>Lyra와 연동한<br>C++ 슈팅 서버</h3>
    <p>5대5 경기에서 각 플레이어의 이동과 명중을 자체 서버가 판정합니다.</p>
    <div class="media-results"><span><b>서버 고정 틱 60Hz</b>방마다 초당 60회</span><span><b>최대 0.3초 되감기</b>사격자의 시점 기준</span></div>`);
})();
