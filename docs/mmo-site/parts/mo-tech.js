/* MO 서버 「구조·개선」(12-03 시안 mo-server/tech.js 를 옮김) — 녹스 구조도 흐름 핀 · 병목 카드 꾸밈(12-01 사용자 「B+ 지도 + MMO 병목식 핀 · 카드」)
   + 두 구조도(녹스 · 슈팅) 상자의 키보드 고르기(시안 menu.js 에 있던 것).
   mo.js 다음에 실린다(셸 차례). 상자 설명(node) · 병목 차수(step)는 mo.js 가 카드에 쓰고, 여기는 그 뒤에 붙는다 —
   같은 단추에 mo.js 가 먼저 건 클릭이 먼저 돈다.

   흐름 — 핀(.pin data-s)을 누르면 그 단계가 든 상자 · 선(data-s 에 그 번호)만 남기고 나머지를 흐린다(.ms-fig.flow).
   단계 글의 근거(Nox_MatchServer): 1 launcher_main.cpp 머리(로그인 → 게임 띄움) · AuthService.cpp(시도 제한 · 정지)
   2 router_main.cpp 머리(605 로 주소만) · 3 Lobby.h 「새 방」(묻고 기다린다) · lobby_main.cpp 머리(4010 · 기본 127.0.0.1)
   5 LobbyClient.cpp 「쥔 판 결과」(SAVED 를 기다림 · 끊긴 동안 쥠) */
(() => {
  const build = document.getElementById('mo-build');
  const fig = build && build.querySelector('.ms-fig');
  const card = document.getElementById('ms-card');
  if (!fig || !card) return;
  const F = [
    null,
    ['로그인', '런처가 HTTPS로 로그인 서버에 아이디 · 암호를 묻고, 서명된 로그인 토큰을 받아 정품 클라를 띄운다.', '로그인 시도 제한 · 계정 정지도 로그인 서버가 막는다'],
    ['로비 입장', '정품 클라가 라우터(4005)에서 로비 주소를 받아 로비(4000)에 붙는다. 로비는 로그인 토큰의 서명을 보고 들인다.', '원작 로비 형식 그대로 — 대화방 · 방 목록 · 랭크 매칭'],
    ['방 만들기', '방을 만들면 로비가 게임 서버에 새 방을 묻고(4010), 답이 오면 기다리게 해 둔 참가 답을 마저 보낸다.', '로비와 게임 서버는 다른 프로세스 — 4010은 기본값으로 같은 PC 안에서만 연다'],
    ['게임 입장', '클라가 로비가 서명한 입장 토큰을 들고 게임 서버(UDP 18590)에 들어간다. 게임 서버는 30Hz 고정 틱으로 방 N개를 돌린다.', '원작은 방장 PC가 서버였다'],
    ['결과 저장', '판이 끝나면 게임 서버가 결과를 로비에 보내고(4010), 로비가 MySQL에 적은 뒤 저장됐다고 답한다. 게임 서버는 DB를 직접 만지지 않는다.', '로비 연결이 끊긴 동안 끝난 판은 쥐고 있다가 다시 붙으면 보낸다']
  ];
  const last = F.length - 1;
  const has = (el, k) => (el.dataset.s || '').split(' ').includes(String(k));
  const navBtn = (k, dir) => k < 1 || k > last
    ? `<button type="button" data-go="0"><small>${dir}</small>전체 구조</button>`
    : `<button type="button" data-go="${k}"><small>${dir}</small>${k}. ${F[k][0]}</button>`;
  function wireNav() {
    card.querySelectorAll('.fl-nav [data-go]').forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.go;
      if (k) flow(k); else plain(true);
    }));
  }
  /* 흐름 끄기 — mo.js 가 쓴 상자 카드에 「흐름 따라가기」 하나만 단다. 이전 · 다음에서 「전체 구조」로 오면 게임 서버 카드로 */
  function plain(back) {
    fig.classList.remove('flow');
    fig.querySelectorAll('.in,.on').forEach(el => el.classList.remove('in', 'on'));
    if (back) { const g = fig.querySelector('.nd[data-n="game"]'); if (g) g.dispatchEvent(new MouseEvent('click')); return; }
    card.insertAdjacentHTML('beforeend', `<nav class="fl-nav one">${navBtn(1, '흐름 따라가기 ›')}</nav>`);
    wireNav();
  }
  function flow(k) {
    fig.classList.add('flow');
    fig.querySelectorAll('[data-s]').forEach(el => el.classList.toggle('in', has(el, k)));
    fig.querySelectorAll('.pin').forEach(p => p.classList.toggle('on', has(p, k)));
    fig.querySelectorAll('.nd').forEach(g => g.classList.remove('act'));
    const d = F[k];
    card.innerHTML = `<div class="mo-k">한 판의 흐름 · ${k} / ${last}</div><h3>${d[0]}</h3><p>${d[1]}</p><div class="sv">${d[2]}</div>`
      + `<nav class="fl-nav">${navBtn(k - 1, '‹ 이전')}${navBtn(k + 1, '다음 ›')}</nav>`;
    wireNav();
  }
  fig.querySelectorAll('.pin').forEach(p => {
    const k = +p.dataset.s;
    p.setAttribute('tabindex', '0');
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', `${k}. ${F[k][0]}`);
    p.addEventListener('click', () => flow(k));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flow(k); } });
  });
  fig.querySelectorAll('.nd').forEach(g => g.addEventListener('click', () => plain(false)));
  plain(false);

  /* 병목 카드 — mo.js 가 쓴 차수 카드 머리를 MMO 병목 지도 카드 꼴로(둥근 눈금 · 큰 틱 합 · 이전/다음).
     값은 그 차수 줄(.mb-r)에서 읽는다 — 수치 표(B)는 mo.js 안에만 둔다(두 벌로 두지 않으려고) */
  const rows = document.getElementById('mb-rows'), mbc = document.getElementById('mb-card');
  if (!rows || !mbc) return;
  const all = [...rows.querySelectorAll('.mb-r')];
  function ring(pct, color) {
    const n = 48, lit = Math.round(Math.min(1, Math.abs(parseFloat(pct.replace('−', '-'))) / 100) * n);
    let t = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * Math.PI - Math.PI / 2;
      t += `<line x1="${(56 + Math.cos(a) * 40).toFixed(1)}" y1="${(56 + Math.sin(a) * 40).toFixed(1)}" x2="${(56 + Math.cos(a) * 52).toFixed(1)}" y2="${(56 + Math.sin(a) * 52).toFixed(1)}" style="stroke:${i < lit ? color : '#26324a'}"/>`;
    }
    return `<svg class="bk-ring" viewBox="0 0 112 112" aria-hidden="true">${t}<text x="56" y="63" style="fill:${color}">${pct}</text></svg>`;
  }
  function deco() {
    const act = rows.querySelector('.mb-r.act');
    if (!act || mbc.querySelector('.bk-hd')) return;
    const i = +act.dataset.i;
    const val = r => r.querySelector('.v').firstChild.textContent;
    const chg = act.querySelector('.v small').textContent;
    const m = chg.match(/[−-]?\d+(?:\.\d+)?%/);
    const pct = m ? m[0] : '', tag = chg.replace(pct, '').trim();
    const rm = act.querySelector('.rm');
    const name = act.querySelector('.nm').lastChild.textContent, kick = act.querySelector('.nm i').textContent;
    const color = act.classList.contains('up') ? 'var(--game)' : 'var(--net)';
    mbc.querySelectorAll(':scope > .mo-k, :scope > h3').forEach(el => el.remove());
    mbc.querySelectorAll('dt').forEach(dt => { if (dt.textContent === '틱 합') { dt.nextElementSibling.remove(); dt.remove(); } });
    mbc.insertAdjacentHTML('afterbegin', `<div class="bk-hd">${ring(pct, color)}<div class="t"><small>${kick}${rm ? ' · ' + rm.textContent.replace('→ ', '') : ''}${tag ? ' · ' + tag : ''}</small><b>${name}</b></div></div>`
      + `<div class="bk-big">틱 합 <s>${val(all[i - 1])}</s> → <b>${val(act)}</b>ms/초</div>`);
    const nb = (j, dir) => j >= 1 && j < all.length
      ? `<button type="button" data-j="${j}"><small>${dir}</small>${all[j].querySelector('.nm i').textContent} ${all[j].querySelector('.nm').lastChild.textContent}</button>`
      : '<span></span>';
    mbc.insertAdjacentHTML('beforeend', `<nav class="fl-nav">${nb(i - 1, '‹ 이전')}${nb(i + 1, '다음 ›')}</nav>`);
    mbc.querySelectorAll('.fl-nav [data-j]').forEach(b => b.addEventListener('click', () => all[+b.dataset.j].click()));
  }
  all.forEach(b => b.addEventListener('click', deco));
  deco();
})();

/* 구조도 상자 키보드 고르기(시안 menu.js) — 녹스 · 슈팅 두 그림의 .nd 를 단추로 세운다. 클릭은 mo.js(녹스) · intro.js .ms[data-pick](슈팅)이 받는다 */
document.querySelectorAll('#p-mo .ms-fig .nd, #p-shooter .ms-fig .nd').forEach(node => {
  node.setAttribute('role', 'button');
  node.setAttribute('tabindex', '0');
  const t = node.querySelector('text'); if (t) node.setAttribute('aria-label', t.textContent);
  node.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); node.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
});
