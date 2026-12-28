/* NOX 병목 개선 — 게임 스레드가 1초에 쓰는 시간을 다섯 구간 블록으로, 버티는 방을 칸 416개로 그린다.
   값은 전부 잰 것이다(64방 · 5분 · 세 판 중 틱 합이 가운데인 판): 처음 = 부하 묶음 64방 판, 1~7차 = 비교 판 기록.
   sec = [이동, 바닥 물건, 사람, 틱 밖] · 그 외 = 틱 합에서 앞 셋을 뺀 것. rooms 가 없는 차수는 한계를 다시 안 쟀다. */
(() => {
  const root = document.getElementById('mo-bneck'), board = root && root.querySelector('.mbk-board'), card = document.getElementById('mbk-card');
  if (!board || !card) return;
  const D = [
    { name: '처음', tick: 288.39, sec: [89.19, 94.25, 70.16, 64.58], rooms: 192 },
    { name: '시야 거르기', tick: 276.89, sec: [89.75, 82.49, 69.31, 67.5], hit: 1,
      fix: '거리부터 보고 반경 안인 것만 「이미 소개했나」를 찾는다', at: '바닥 물건 소개 <code>AppendAoiStatics</code> — 틱의 21.4%', same: '패킷 종류별 개수 대조 폭 안 · 손실 0', git: 'b4d7a11' },
    { name: '장애물 칸 색인', tick: 232.12, sec: [36.47, 83.90, 77.28, 69.88], hit: 0, rooms: 224,
      fix: '걸음마다 장애물 303개를 다 보던 것을 칸 색인으로 둘레만', at: '걸음 <code>UpdatePlayerMovement</code> 안 장애물 고리 — 17.0%', same: '패킷 대조 폭 안 · 손실 0', git: '3740fd8' },
    { name: '바닥 물건 칸 색인', tick: 200.29, sec: [35.03, 60.04, 70.74, 69.19], hit: 1, rooms: 240,
      fix: '바닥 물건도 칸 색인 — 들어옴은 반경 칸만, 나감은 소개해 둔 것만', at: '<code>AppendAoiStatics</code> + <code>CollectAoiExits</code> — 21.4% + 12.0%', same: '시험 3,074자리 다름 0 · 일부러 틀린 판 7개 모두 걸림 · 패킷 대조 폭 안', git: '663d716' },
    { name: '별칭 찾기 묶음', tick: 154.92, sec: [35.31, 59.95, 25.13, 70.69], hit: 2, rooms: 272,
      fix: '별칭 칸을 번호별로 묶어 그 묶음만 찾는다', at: '<code>AliasTable::FindByObject</code> — <code>FillEntry</code> 13.4% 안', same: '시험 20만 걸음 다름 0 · 틀린 판 3개 걸림 · 패킷 대조 폭 안', git: '394e40e' },
    { name: '소개 배열', tick: 128.69, sec: [34.23, 37.34, 24.88, 77.44], hit: 1,
      fix: '소개 기록을 번호 오름차순 배열로 — 이분 찾기', at: '들어옴의 <code>introAt.count</code>(<code>std::map</code> 찾기) — 게임 스레드 20.4%', same: '시험 20만 번 다름 0 · 틀린 판 3개 걸림 · 패킷 대조 같음', git: 'f5980db' },
    { name: '인원 캐시', tick: 135.79, sec: [36.05, 38.55, 26.57, 29.32], hit: 3, busy: [221.8, 183.2],
      fix: '방별 인원을 세션표 고칠 때 같이 고쳐 두고 참조로', note: '틱 합은 128.7 → 135.8 로 올랐다 · 까닭은 아직 못 밝힘', at: '<code>CRoomManager::SeatCounts</code> — 틱 밖 빈 방 닫기 19.5%', same: '패킷 대조 같음 · 판정 값은 틱 밖까지 든 게임 바쁨', git: '78e24f6' },
    { name: '목록 재사용', tick: 117.46, sec: [34.99, 38.61, 14.63, 27.93], hit: 2, rooms: 416, roomNote: '부하 도구를 늘려 잰 한계 · 2026.11.18 측정',
      fix: '목록을 버리지 않고 비워서 다시 쓴다', at: '사람마다 · 틱마다 새로 잡던 목록 할당 — 할당 · 풀기 8.8%', same: '틀린 판 5개 걸림 · 패킷 대조 폭 안 · 손실 0', git: '4ec1f6b' },
  ];
  const LAST = D.length - 1, f = n => n.toFixed(1);
  const bars = d => { const [a, b, c, off] = d.sec; return [a, b, c, d.tick - a - b - c, off]; };   /* 이동 · 바닥 물건 · 사람 · 그 외 · 틱 밖 */
  const NAMES = ['이동', '바닥 물건', '사람', '그 외', '틱 밖'], HIT = [0, 1, 2, 4];
  const measured = i => { while (!D[i].rooms) i--; return i; }, roomsAt = i => D[measured(i)].rooms;   /* 마지막으로 한계를 잰 차수 */

  /* 투영 — ai-mmo.js 와 같은 값 */
  const YAW = -12, KX = .86, KY = .46, AXL = KX / Math.cos(Math.PI / 4), ELV = KY / (AXL * Math.sin(Math.PI / 4));
  const yu = (45 + YAW) * Math.PI / 180, yv = (135 + YAW) * Math.PI / 180;
  const ax = AXL * Math.cos(yu), ay = -AXL * Math.sin(yu) * ELV, bx = AXL * Math.cos(yv), by = -AXL * Math.sin(yv) * ELV;
  const X = (u, v) => ax * u + bx * v, Y = (u, v, z = 0) => ay * u + by * v - z;
  const pt = p => f(X(p[0], p[1])) + ',' + f(Y(...p));
  const poly = (ps, a) => `<polygon points="${ps.map(pt).join(' ')}" ${a}/>`;
  const line = (ps, a) => `<polyline points="${ps.map(pt).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;

  function floor(a, c, b, d) {
    let s = poly([[a - 10, c - 10], [b + 10, c - 10], [b + 10, d + 10], [a - 10, d + 10]], 'fill="#3f9be0" opacity=".13" filter="url(#mbkB2)"')
      + poly([[a, c, -12], [a, d, -12], [a, d, 0], [a, c, 0]], 'fill="#0a1728"') + poly([[a, c, -12], [b, c, -12], [b, c, 0], [a, c, 0]], 'fill="#0d1f35"')
      + poly([[a, c], [b, c], [b, d], [a, d]], 'fill="#10253d" stroke="#6cc7ff" stroke-width="1.4"');
    return s;
  }
  const word = (t, u, v, z) => `<text transform="matrix(${[ax, ay, -bx, -by].map(n => n.toFixed(4)).join(' ')} ${f(X(u, v))} ${f(Y(u, v))})" font-size="${z}" class="fw">${t}</text>`;

  /* 놓기 — 뒤 = 구간 블록, 앞 = 방 416칸(26줄 × 16칸 · 한 줄이 한계를 재는 눈금 16방) */
  const U = [58, 156, 254, 352, 470], V = 334, W = 60, DP = 56, SC = 1.5;
  const COLS = 26, ROWS = 16, TU = 19, TV = 10, RU = 13, RV = 42;
  let svg = floor(420, 250, 520, 400) + floor(0, 250, 404, 400) + word('TICK', 12, 260, 34) + floor(0, 0, 520, 212) + word('ROOMS', 12, 8, 30);
  for (let c = COLS - 1; c >= 0; c--) for (let r = ROWS - 1; r >= 0; r--) {
    const u = RU + c * TU, v = RV + r * TV;
    svg += poly([[u, v], [u + TU - 4, v], [u + TU - 4, v + TV - 3], [u, v + TV - 3]], `class="rm0" data-c="${c}"`);
  }
  U.forEach((u, k) => {
    const a = [[u, 212], [u, V - DP / 2]];
    svg += line(a, `class="wire" data-w="${k}"`) + line(a, `class="pu" data-w="${k}" stroke-dasharray="9 51" style="--t:${(1.1 + k * .17).toFixed(2)}s;--d:${(-k * .4).toFixed(1)}s"`);
  });
  svg += '<g class="tw"></g>';
  const x0 = X(0, 400) - 14, x1 = X(520, 0) + 14, y0 = Y(520, 400, 150), y1 = 26;
  board.style.setProperty('--ar', ((x1 - x0) / (y1 - y0)).toFixed(4));
  const DEFS = '<defs><filter id="mbkB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><filter id="mbkB2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter></defs>';
  board.innerHTML = `<svg viewBox="${[x0, y0, x1 - x0, y1 - y0].map(f).join(' ')}" aria-hidden="true">${DEFS}${svg}</svg>`
    + NAMES.map((n, k) => {
      const top = Math.max(bars(D[0])[k], k === 4 ? 77.44 : 0) * SC + 10;
      return `<div class="mbk-lab" style="left:${((X(U[k] + 2, V + 4) - x0) / (x1 - x0) * 100).toFixed(2)}%;top:${((Y(U[k] + W / 2, V + DP / 2, top) - y0) / (y1 - y0) * 100).toFixed(2)}%">${n}<b></b></div>`;
    }).join('') + '<div class="mbk-rooms"><span>동시에 버티는 방</span><strong></strong><small></small></div>';
  const tw = board.querySelector('.tw'), labs = [...board.querySelectorAll('.mbk-lab')], tiles = [...board.querySelectorAll('.rm0')], wires = [...board.querySelectorAll('[data-w]')];
  const big = board.querySelector('.mbk-rooms strong'), small = board.querySelector('.mbk-rooms small');

  function box(u, z0, z1, [t, l, r], a = '') {
    const p = u - W / 2, q = u + W / 2, c = V - DP / 2, d = V + DP / 2;
    return poly([[p, c, z0], [p, d, z0], [p, d, z1], [p, c, z1]], `fill="${l}" ${a}`) + poly([[p, c, z0], [q, c, z0], [q, c, z1], [p, c, z1]], `fill="${r}" ${a}`) + poly([[p, c, z1], [q, c, z1], [q, d, z1], [p, d, z1]], `fill="${t}" ${a}`);
  }
  const wireBox = (u, z0, z1) => {
    const p = u - W / 2, q = u + W / 2, c = V - DP / 2, d = V + DP / 2, a = 'stroke="#7f93b4" stroke-width="1.1" stroke-dasharray="4 4" opacity=".75"';
    return line([[p, c, z1], [q, c, z1], [q, d, z1], [p, d, z1], [p, c, z1]], a) + [[p, c], [q, c], [p, d]].map(([x, y]) => line([[x, y, z0], [x, y, z1]], a)).join('');
  };
  /* h = 지금 높이 · cut = 이번에 줄인 꼭대기(없으면 0) */
  const ON = ['#74bdf0', '#1b4870', '#2b6597'], DIM = ['#41739c', '#14314d', '#1d4568'];
  function draw(h, cut, hit) {
    const base = bars(D[0]); let s = '';
    for (let k = 4; k >= 0; k--) {
      const u = U[k], z = h[k] * SC, c = cut[k] * SC, g = base[k] * SC;
      s += poly([[u - W / 2 - 3, V - DP / 2 - 14], [u + W / 2 + 4, V - DP / 2 - 14], [u + W / 2 + 4, V + DP / 2], [u - W / 2 - 3, V + DP / 2]], 'fill="#02050b" opacity=".5" filter="url(#mbkB)"');
      s += box(u, 0, z, hit.includes(k) ? ON : DIM);
      if (c > z + .5) s += box(u, z, c, ['#ffb877', '#d9772b', '#ff9c4a'], 'fill-opacity=".3" stroke="#ffb877" stroke-width="1.2" stroke-opacity=".9"');
      if (g > Math.max(z, c) + 2) s += wireBox(u, Math.max(z, c), g);
    }
    tw.innerHTML = s;
  }

  /* 카드 */
  const CH = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  card.innerHTML = '<div class="bx-mid"><div class="bx-hero"><div class="bx-rw"></div><div class="bx-tx"><div class="bx-st"></div><div class="bx-nm"></div></div></div>'
    + '<div class="bx-kl"></div><div class="bx-ba"><s></s><span class="ar">→</span><span><b></b> <span class="u">ms/초</span></span></div><div class="bx-m"></div><div class="lnks"><a class="lnk t" href="https://feline-vacation-d6d.notion.site/42316a0b9f5981c9950cd34adf938b53" target="_blank" rel="noopener"><svg class="lg" aria-hidden="true"><use href="#lg-notion"/></svg>측정과 개선 기록</a></div><div class="bx-sub"></div>'
    + '<details class="mbk-why"><summary>병목 자리 · 검증</summary><dl><dt>병목 자리</dt><dd></dd><dt>같은 결과</dt><dd></dd><dt>커밋</dt><dd></dd></dl></details></div>'
    + `<div class="bx-foot"><div class="bx-pg"><button type="button" class="p">${CH('M10 3 5 8l5 5')}<span class="w"><span class="k">이전</span><span class="t"></span></span></button><button type="button" class="n"><span class="w"><span class="k">다음</span><span class="t"></span></span>${CH('m6 3 5 5-5 5')}</button></div>`
    + '<div class="bx-strip"><span class="bx-tag"></span></div><div class="bx-nums"></div></div>';
  const q = s => card.querySelector(s), strip = q('.bx-strip'), nums = q('.bx-nums'), tag = q('.bx-tag');
  const title = i => i ? `${i}차 ${D[i].name}` : '전체 결과';
  D.forEach((d, i) => {
    const b = document.createElement('i'), n = document.createElement('button');
    b.style.setProperty('--h', i ? d.tick / D[0].tick : 1); if (!i) b.className = 'all';
    n.type = 'button'; n.textContent = i || '전체'; n.setAttribute('aria-label', title(i));
    b.onclick = n.onclick = () => go(i);
    strip.insertBefore(b, tag); nums.append(n);
  });
  function ring(pct, whole) {
    const N = 40, k = Math.round(pct / 100 * N), p = (r, a) => { const t = (a - 90) * Math.PI / 180; return (90 + r * Math.cos(t)).toFixed(2) + ' ' + (90 + r * Math.sin(t)).toFixed(2); };
    let h = '<svg class="bx-ring" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="79" fill="none" stroke="#3a4863" stroke-width="1.2"/><circle cx="90" cy="90" r="53" fill="none" stroke="#2a3650"/>';
    for (let i = 0; i < N; i++) h += `<path d="M${p(66, i * 9 + 1.7)} A66 66 0 0 1 ${p(66, i * 9 + 7.3)}" fill="none" stroke="${i < k ? '#46b1ff' : '#2e3b56'}" stroke-width="17"/>`;
    const a = (k * 9 - 90) * Math.PI / 180;
    h += `<line x1="${90 + 53 * Math.cos(a)}" y1="${90 + 53 * Math.sin(a)}" x2="${90 + 79 * Math.cos(a)}" y2="${90 + 79 * Math.sin(a)}" stroke="#e8eef7" stroke-width="1.6"/>`;
    return h + `<text x="90" y="99" text-anchor="middle" style="fill:#46b1ff;font:800 27px var(--sans);letter-spacing:-.03em">−${whole || pct >= 50 ? Math.round(pct) : f(pct)}%</text></svg>`;
  }

  /* 표 — 한 줄에 한 차수. 처음 줄을 누르면 전체 결과 */
  const view = root.querySelector('.mbk'), table = root.querySelector('.mbk-rows');
  table.style.setProperty('--ar', board.style.getPropertyValue('--ar'));
  /* 구간별 시간 · 방 수는 그림이 맡고 여기는 이름 · 막대 · 합계만 둔다(12-18 사용자 「정보량이 너무 많아서 어지럽다」).
     6차는 틱 합이 줄지 않았다 — 주황 막대 없이 틱 밖에서 줄인 값만 적는다 */
  const FULL = 330, r0 = Math.round;   /* 막대 칸 끝 = 330ms — 처음 288 + 꼬리 숫자가 들어갈 자리 */
  table.innerHTML = D.map((d, i) => {
    const cut = i ? D[i - 1].tick - d.tick : 0, w = v => (v / FULL * 100).toFixed(1) + '%';
    return `<button type="button" class="mbk-r${i ? i === LAST ? ' last' : '' : ' first'}"><span class="n"><i>${i || ''}</i>${d.name}</span><span class="tr"><b style="width:${w(d.tick)}"></b>${cut > 0 ? `<u style="width:${w(cut)}"></u><small>−${r0(cut)}</small>` : ''}${d.busy ? `<small>틱 밖 −${r0(D[i - 1].sec[3] - d.sec[3])}</small>` : ''}</span><span class="v">${r0(d.tick)}</span></button>`;
  }).join('');
  const lines = [...table.children];
  lines.forEach((b, i) => { b.onclick = () => go(i); });
  const sw = [...root.querySelectorAll('.mbk-sw button')];
  sw.forEach(b => { b.onclick = () => { view.classList.toggle('tab', b.dataset.view === 'tab'); sw.forEach(x => x.setAttribute('aria-pressed', x === b)); }; });

  let now = -1, shown = bars(D[0]), raf = 0, cur;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  function go(i) {
    if (i < 0 || i > LAST || i === now) return;
    now = i;
    const all = i === 0, d = D[all ? LAST : i], from = D[all ? 0 : i - 1], h = bars(d), b = bars(from);
    const hit = all ? [0, 1, 2, 3, 4] : [HIT[d.hit]], cut = h.map((_, k) => hit.includes(k) ? b[k] : 0);
    /* 블록 */
    cancelAnimationFrame(raf);
    const s0 = shown.slice(), t0 = performance.now(), T = still.matches ? 1 : 520;
    const step = t => { const e = Math.min(1, (t - t0) / T), p = 1 - Math.pow(1 - e, 3); shown = h.map((v, k) => s0[k] + (v - s0[k]) * p); draw(shown, cut, hit); if (e < 1) raf = requestAnimationFrame(step); };
    draw(s0, cut, hit); raf = requestAnimationFrame(step);
    labs.forEach((l, k) => { const on = hit.includes(k); l.classList.toggle('hit', on); l.classList.toggle('all', all); l.querySelector('b').innerHTML = on ? `<s>${f(b[k])}</s> ${f(h[k])}` : f(h[k]); });
    wires.forEach(w => w.classList.toggle('hit', !all && hit.includes(+w.dataset.w)));
    /* 방 */
    const r1 = roomsAt(all ? LAST : i), r0 = all ? D[0].rooms : roomsAt(i - 1);
    tiles.forEach(t => { const c = +t.dataset.c, on = c < r1 / 16, nw = on && c >= r0 / 16; t.style.setProperty('--w', nw ? (c - r0 / 16) * 35 + 'ms' : '0ms'); t.classList.toggle('on', on); t.classList.toggle('new', nw); });
    big.innerHTML = (r1 > r0 ? `<i>+${r1 - r0}</i>` : '') + r1;
    small.textContent = all ? '처음 192방 · 2026.11.18 측정' : d.roomNote || (d.rooms ? `${i}차 뒤 다시 잰 한계` : `${measured(i) ? measured(i) + '차 뒤에' : '처음'} 잰 값 · ${i}차 뒤에는 안 쟀다`);
    /* 카드 */
    const [x, y] = d.busy && !all ? d.busy : [from.tick, d.tick];
    cur = { h, b, cut, hit, r0, r1, x, y };
    q('.bx-rw').innerHTML = ring((1 - y / x) * 100);
    q('.bx-st').textContent = all ? '1차 ~ 7차' : i + '차';
    q('.bx-nm').textContent = all ? '7번 고친 결과' : d.name;
    q('.bx-kl').textContent = d.busy && !all ? '게임 스레드가 바쁜 시간' : '틱 합 · 틱 안에서 쓴 시간';
    q('.bx-ba s').textContent = f(x); q('.bx-ba b').textContent = f(y);
    q('.bx-sub').textContent = all ? '' : d.note || ''; q('.bx-sub').hidden = all || !d.note;
    q('.lnks').hidden = !all;   /* 일곱 번을 한데 적은 쪽이라 「전체 결과」에서만 — 차수마다 두면 카드 높이가 누를 때마다 바뀐다(1920 실측 620 → 625~656) */
    q('.bx-m').textContent = all ? '한 번에 한 곳만 고치고 다시 쟀다. 패킷 대조를 통과한 것만 남겼다' : d.fix;
    if(all){ const w=document.createElement('div'); w.className='mbk-who'; w.textContent='목표·규칙 승인 본인 · 병목 찾기·수정 AI · 채택은 측정 기준 통과분만'; q('.bx-m').append(w); }
    const why = q('.mbk-why'), dd = why.querySelectorAll('dd'); why.hidden = all;
    if (!all) { dd[0].innerHTML = d.at; dd[1].textContent = d.same; dd[2].innerHTML = `<code>${d.git}</code>`; }
    const pv = q('.bx-pg .p'), nx = q('.bx-pg .n');
    pv.disabled = i === 0; nx.disabled = i === LAST;
    pv.querySelector('.k').textContent = i ? '이전' : '현재'; nx.querySelector('.k').textContent = i < LAST ? '다음' : '현재';
    pv.querySelector('.t').textContent = title(Math.max(0, i - 1)); nx.querySelector('.t').textContent = title(Math.min(LAST, i + 1));
    [...strip.querySelectorAll('i')].forEach((e, k) => e.classList.toggle('on', k === i));
    [...nums.children].forEach((e, k) => { e.classList.toggle('on', k === i); e.setAttribute('aria-pressed', k === i); });
    lines.forEach((e, k) => e.classList.toggle('act', k === i));
    /* 막대 위 꼬리표 — 칸 폭 1.5 + 7 */
    const cx = i ? (1.5 + i - .5) / 8.5 * 100 : 0;
    tag.style.cssText = `--h:1;--x:${cx.toFixed(1)}%;--tx:${i === 0 ? '0' : i === LAST ? '-78%' : '-50%'}`;
    tag.innerHTML = all ? '틱 합 <b>288.4 → 117.5</b>' : `틱 합 <b>${f(d.tick)}</b>`;
  }
  /* 등장(12-29) — 고치기 전 값만큼 블록이 솟은 뒤 지금 값으로 내려앉는다. 방 칸 · 방 수 · 줄어든 비율도 같은 박자로 센다.
     고른 차수는 그대로 두고 그 차수를 다시 보여 준다. 도중에 다른 차수를 누르면 go 가 끊고 바로 그 값으로 간다. */
  const UP = 640, DOWN = 720, ease = v => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
  function play() {
    if (still.matches || !root.getClientRects().length) return;
    const k0 = now; now = -1; go(k0); cancelAnimationFrame(raf);
    const c = cur, on = tiles.map(t => t.classList.contains('on')), nw = tiles.map(t => t.classList.contains('new'));
    const rooms = r => { big.innerHTML = (r > c.r0 ? `<i>+${r - c.r0}</i>` : '') + r; };
    const card0 = p => { q('.bx-rw').innerHTML = ring((1 - c.y / c.x) * 100 * p, true); q('.bx-ba b').textContent = f(c.x + (c.y - c.x) * p); };
    labs.forEach(l => l.classList.remove('hit', 'all'));
    tiles.forEach(t => { t.style.transition = 'none'; t.classList.remove('on', 'new'); });
    board.getBoundingClientRect();   /* 빈 칸을 한 번 그린 것으로 쳐야 채워지는 것이 보인다 */
    tiles.forEach((t, i) => { t.style.transition = ''; if (on[i] && !nw[i]) { t.style.setProperty('--w', t.dataset.c * 28 + 'ms'); t.classList.add('on'); } });
    [...strip.querySelectorAll('i')].forEach((e, k) => e.animate([{ transform: 'scaleY(0)', transformOrigin: '50% 100%' }, { transform: 'none', transformOrigin: '50% 100%' }], { duration: 360, delay: 120 + k * 45, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'backwards' }));
    table.querySelectorAll('.tr b').forEach((e, k) => e.animate([{ width: 0 }, {}], { duration: 420, delay: k * 45, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'backwards' }));
    const t0 = performance.now(); let fell = false;
    const step = t => {
      const ms = Math.max(0, t - t0);
      if (ms < UP) {
        shown = c.b.map((v, k) => v * ease((ms - k * 50) / (UP - 200)));
        draw(shown, [0, 0, 0, 0, 0], [0, 1, 2, 3, 4]); card0(0); rooms(Math.round(c.r0 * ease(ms / UP)));
        labs.forEach((l, k) => { l.querySelector('b').textContent = f(shown[k]); });
      } else {
        const p = ease((ms - UP) / DOWN);
        if (!fell) { fell = true;
          labs.forEach((l, k) => { l.classList.toggle('hit', c.hit.includes(k)); l.classList.toggle('all', now === 0); });
          tiles.forEach((t, i) => { if (nw[i]) { t.style.setProperty('--w', (t.dataset.c - c.r0 / 16) * 35 + 'ms'); t.classList.add('on', 'new'); } });
        }
        shown = c.h.map((v, k) => c.b[k] + (v - c.b[k]) * p);
        draw(shown, c.cut, c.hit); card0(p); rooms(Math.round(c.r0 + (c.r1 - c.r0) * p));
        labs.forEach((l, k) => { l.querySelector('b').innerHTML = c.hit.includes(k) ? `<s>${f(c.b[k])}</s> ${f(shown[k])}` : f(shown[k]); });
        if (p === 1) { q('.bx-rw').innerHTML = ring((1 - c.y / c.x) * 100); return; }
      }
      raf = requestAnimationFrame(step);
    };
    step(t0);
  }
  window.__mbkPlay = play;
  q('.bx-pg .p').onclick = () => go(now - 1);
  q('.bx-pg .n').onclick = () => go(now + 1);
  document.addEventListener('keydown', e => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !card.offsetParent) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    go(now + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  go(0);
})();

/* 액자 영상(11-25 ~ 12-03 · 직업 · 대전 흐름 카드 · 소리 단추)과 하위 탭 셋(#mosub data-mo · ?mo=)은 12-03 MO 서버 합치기로 옮겼다 —
   영상 · 장면 띠 · 소리는 mo-player.js(옛 규칙은 그 머리 주석), 하위 탭(게임 소개 · 전체 구조 · 병목 개선)과 옛 주소 ?mo=build · ?mo=bneck 은 tabs.js. */
