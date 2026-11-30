(() => {
  const projects = [...document.querySelectorAll('.rail .project')];
  const panels = {nox:['p-mo','mo'],shooter:['p-shooter','sh']};
  const sectionButton = document.querySelector('.mo-label');
  const projectList = document.getElementById('project-list');
  const narrow = matchMedia('(max-width:1279px)');
  const opener = document.querySelector('.compact-menu button');
  const closer = document.querySelector('.drawer-close');
  const backdrop = document.querySelector('.rail-backdrop');
  const main = document.querySelector('main');
  function toggleDrawer(open, returnFocus = true) {
    document.body.classList.toggle('menu-open', open);
    opener.setAttribute('aria-expanded', String(open));
    backdrop.hidden = !open;
    main.inert = open;
    if (open) closer.focus({preventScroll:true});
    else if (returnFocus && narrow.matches) opener.focus({preventScroll:true});
  }
  opener.addEventListener('click', () => toggleDrawer(true));
  closer.addEventListener('click', () => toggleDrawer(false));
  backdrop.addEventListener('click', () => toggleDrawer(false));
  narrow.addEventListener('change', () => toggleDrawer(false,false));
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('menu-open')) return;
    if (e.key === 'Escape') toggleDrawer(false);
    if (e.key === 'Tab') {
      const items = [...document.querySelectorAll('.rail button,.rail a')].filter(el => el.getClientRects().length);
      if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
    }
  });
  function setExpanded(expanded) {
    sectionButton.setAttribute('aria-expanded', String(expanded));
    projectList.hidden = !expanded;
  }
  sectionButton.addEventListener('click', () => setExpanded(projectList.hidden));
  function navigate(key, leaf) {
    if (document.body.classList.contains('menu-open')) toggleDrawer(false);
    const hash = '#' + key + '/' + leaf;
    if (location.hash !== hash) location.hash = hash;
    else render();
  }
  projects.forEach(project => {
    const key = project.dataset.project;
    project.querySelector('.project-name').addEventListener('click', () => navigate(key,'overview'));
    project.querySelector('[data-view=intro]').addEventListener('click', () => navigate(key,'overview'));
    project.querySelector('[data-view=tech]').addEventListener('click', () => navigate(key,'tech'));
  });
  let lastProject = '';
  function render() {
    const [projectKey, path] = location.hash.slice(1).split('/');
    const activeKey = projectKey === 'shooter' ? 'shooter' : 'nox';
    const technical = path === 'tech' || (activeKey === 'nox' && path === 'bottleneck');
    if (activeKey !== lastProject || projectList.hidden) setExpanded(true);
    lastProject = activeKey;
    document.body.dataset.project = activeKey;
    projects.forEach(project => {
      const key = project.dataset.project;
      const active = key === activeKey;
      const [id,prefix] = panels[key];
      const panel = document.getElementById(id);
      panel.hidden = !active;
      document.getElementById(prefix + '-intro').hidden = !active || technical;
      document.getElementById(prefix + '-build').hidden = !active || !technical;
      document.getElementById(prefix + '-bneck').hidden = !active || !technical || key === 'shooter';
      project.querySelector('.project-name').setAttribute('aria-expanded',String(active));
      project.querySelector('.project-name').classList.toggle('current',active);
      project.querySelector('.project-name + div').hidden = !active;
      project.querySelectorAll('[data-view]').forEach(button => {
        button.setAttribute('aria-pressed',String(active && ((button.dataset.view === 'tech') === technical)));
      });
      if (!active || technical) {
        panel.querySelectorAll('video').forEach(video => video.pause());
      }
    });
    if (!technical) {
      const controls = document.querySelector('#' + panels[activeKey][1] + '-intro .video-groups');
      const button = [...controls.children].find(b => b.dataset.videoGroup === path) || controls.firstElementChild;
      if (button.getAttribute('aria-pressed') !== 'true') button.click();
    }
    if (path === 'bottleneck' && activeKey === 'nox') {
      requestAnimationFrame(() => document.getElementById('mo-bneck').scrollIntoView());
    } else {
      window.scrollTo(0,0);
    }
  }
/* 구조 상자 고르기 — 자기 스크립트가 없는 판(슈팅 서버 전체 구조)용. 짜임은 녹스 판의 .ms(mo.css)를 빌린다.
   .ms[data-pick] 안 상자 .nd[data-n="k"] 를 누르면 같은 data-n 의 카드(.mo-card)만 보인다. 처음엔 마크업의 .nd.act */
document.querySelectorAll(".ms[data-pick]").forEach(function(ms){
  const nds=[].slice.call(ms.querySelectorAll(".nd[data-n]"));
  const cards=[].slice.call(ms.querySelectorAll(".mo-card[data-n]"));
  /* 카드가 없는 상자는 눌러도 빈 칸이 된다 — 조용히 넘기지 말고 콘솔에 남긴다 */
  nds.forEach(function(g){ if(!cards.some(function(c){ return c.dataset.n===g.dataset.n; })) console.error("구조 상자 카드 없음", g.dataset.n); });
  function pick(k){
    nds.forEach(function(g){ g.classList.toggle("act",g.dataset.n===k); });
    cards.forEach(function(c){ c.hidden=(c.dataset.n!==k); });
  }
  nds.forEach(function(g){ g.addEventListener("click",function(){ pick(g.dataset.n); }); });
  const first=ms.querySelector(".nd.act")||nds[0];
  if(first) pick(first.dataset.n);
});
  document.querySelectorAll('.ms-fig .nd').forEach(node => {
    node.setAttribute('role','button');
    node.setAttribute('tabindex','0');
    node.setAttribute('aria-label',node.querySelector('text').textContent);
    node.addEventListener('keydown',e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        node.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      }
    });
  });
  window.addEventListener('hashchange', render);
  document.querySelectorAll('.intro-chapter .gi-it').forEach(button => button.remove());
  render();
})();
