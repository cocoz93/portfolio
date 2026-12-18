/* AI 파이프라인 「MMO 성능 공정」 — 구역 넷(시험 · 서버 · 코드 · 부하) 입체 그림과 단계 카드.
   단계를 넘기면 그 단계에 쓰는 구역만 켜진다: data-on = 켜지는 단계들 · data-show = 그 단계에만 보이는 것.
   그림은 2D 전체 구조(scene.js) · 녹스 전체 구조(mo-tech.js)와 같은 투영 값(YAW −12)으로 여기서 다 그린다.
   색은 ai-mmo.css 의 .st(꺼짐) · .st.act(켜짐) 변수가 정한다. 카드 글은 panel-ai.html 의 .amc-step 이 들고 있다. */
(() => {
  const root = document.getElementById('ai-mmo-case');
  const board = root && root.querySelector('.amc-board');
  if (!board) return;

  /* 투영 */
  const YAW = -12, KX = .86, KY = .46, AXL = KX / Math.cos(Math.PI / 4), ELV = KY / (AXL * Math.sin(Math.PI / 4));
  const yu = (45 + YAW) * Math.PI / 180, yv = (135 + YAW) * Math.PI / 180;
  const ax = AXL * Math.cos(yu), ay = -AXL * Math.sin(yu) * ELV, bx = AXL * Math.cos(yv), by = -AXL * Math.sin(yv) * ELV;
  const X = (u, v) => ax * u + bx * v, Y = (u, v, z = 0) => ay * u + by * v - z, f1 = n => n.toFixed(1);

  /* 그린 것은 out 에 차례로 쌓고(뒤 → 앞), 좌표가 지나간 범위 box 로 마지막에 viewBox 를 정한다 */
  const out = [], box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  const P = (u, v, z = 0) => {
    const x = X(u, v), y = Y(u, v, z);
    box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y);
    return f1(x) + ',' + f1(y);
  };
  const raw = s => out.push(s);
  const poly = (pts, a) => raw(`<polygon points="${pts.map(p => P(...p)).join(' ')}" ${a}/>`);
  const line = (pts, a) => raw(`<polyline points="${pts.map(p => P(...p)).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${a}/>`);
  const group = (attr, fn) => { raw(`<g ${attr}>`); fn(); raw('</g>'); };
  const on = (steps, fn) => group(`class="st" data-on="${steps}"`, fn);
  const show = (steps, fn) => group(`class="sh" data-show="${steps}"`, fn);
  const far = a => a.sort((p, q) => Y(p[0], p[1]) - Y(q[0], q[1]));   /* 먼 것부터 */

  /* 면 색 [윗면 · 왼쪽 · 오른쪽] */
  const BODY = ['var(--t)', 'var(--l)', 'var(--r)'];
  const HOT = ['#ffb877', '#a3561c', '#ff9c4a'], FIX = ['#a5f2d7', '#2f8468', '#74e4bf'];

  function prism(u, v, w, d, z0, h, [t, l, r]) {
    const z1 = z0 + h;
    poly([[u, v, z0], [u, v + d, z0], [u, v + d, z1], [u, v, z1]], `fill="${l}"`);
    poly([[u, v, z0], [u + w, v, z0], [u + w, v, z1], [u, v, z1]], `fill="${r}"`);
    poly([[u, v, z1], [u + w, v, z1], [u + w, v + d, z1], [u, v + d, z1]], `fill="${t}"`);
  }
  const shadow = (u, v, w, d, s) =>
    poly([[u - 3, v - s, 0], [u + w + 4, v - s, 0], [u + w + 4, v + d, 0], [u - 3, v + d, 0]], 'fill="#02050b" opacity=".55" filter="url(#amcBlur)"');

  /* 구역 바닥 — 이름은 바닥에 눕혀 쓴다 */
  function floor(a, c, b, d) {
    const T = 12, step = 30;
    poly([[a - 10, c - 10, 0], [b + 10, c - 10, 0], [b + 10, d + 10, 0], [a - 10, d + 10, 0]], 'class="glow" fill="#3f9be0" filter="url(#amcBlur2)"');
    poly([[a, c, -T], [a, d, -T], [a, d, 0], [a, c, 0]], 'fill="var(--pl)"');
    poly([[a, c, -T], [b, c, -T], [b, c, 0], [a, c, 0]], 'fill="var(--pr)"');
    poly([[a, c], [b, c], [b, d], [a, d]], 'fill="var(--pt)" stroke="var(--pe)" stroke-width="1.4"');
    for (let u = a + step; u < b - 4; u += step) line([[u, c], [u, d]], 'stroke="var(--pg)" stroke-width=".8"');
    for (let v = c + step; v < d - 4; v += step) line([[a, v], [b, v]], 'stroke="var(--pg)" stroke-width=".8"');
  }
  const word = (t, u, v) => {
    raw(`<text transform="matrix(${[ax, ay, -bx, -by].map(n => n.toFixed(4)).join(' ')} ${f1(X(u, v))} ${f1(Y(u, v))})" font-size="40" class="fw">${t}</text>`);
    P(u, v - 2);
  };

  /* 더미 · 아직 안 들어온 더미의 빈자리 */
  const pawn = (u, v, k) => {
    prism(u - 5.5 * k, v - 5.5 * k, 11 * k, 11 * k, 0, 13 * k, BODY);
  };
  const seat = (u, v, k) =>
    poly([[u - 5.5 * k, v - 5.5 * k], [u + 5.5 * k, v - 5.5 * k], [u + 5.5 * k, v + 5.5 * k], [u - 5.5 * k, v + 5.5 * k]], 'fill="none" stroke="var(--t)" stroke-width="1" opacity=".7"');

  /* 서버 — 판을 쌓은 랙. hot 번째 판이 2단계엔 부하 지점(주황), 3단계엔 고친 자리(민트) */
  function server(u, v, s, n, hot) {
    const H = 16, G = 4;
    const slab = (k, pal) => {
      const z = 4 + k * (H + G), zz = z + H / 2, dark = pal === BODY;
      prism(u - s, v - s, 2 * s, 2 * s, z, H, pal);
      line([[u - s + 8, v - s, zz], [u + s * .42, v - s, zz]], `stroke="${dark ? 'var(--s2)' : '#00000055'}" stroke-width="${H * .24}"`);
      line([[u - s, v - s + 8, zz], [u - s, v + s - 8, zz]], `stroke="${dark ? 'var(--s1)' : '#00000044'}" stroke-width="${H * .24}"`);
      for (const q of [.62, .8]) raw(`<circle cx="${f1(X(u + s * q, v - s))}" cy="${f1(Y(u + s * q, v - s, zz))}" r="${f1(H * .13)}" fill="${dark ? 'var(--g)' : '#fff'}"/>`);
    };
    shadow(u - s, v - s, 2 * s, 2 * s, 18);
    for (let k = 0; k < n; k++) {
      if (k !== hot) { slab(k, BODY); continue; }
      show('1', () => slab(k, BODY));
      show('2', () => group('filter="url(#amcHot)"', () => slab(k, HOT)));
      show('3', () => group('filter="url(#amcHot)"', () => slab(k, FIX)));
    }
  }

  /* 회로 — 길마다 빛 한 점이 꼬리를 끌고 달린다. back 은 서버에서 나오는 쪽, 속도 · 출발은 길마다 다르다 */
  const trace = (pts, k, gap, back = false, cls = '') => {
    line(pts, 'class="wire"');
    const t = (gap * (.0125 + (k * 7 % 5) * .0014)).toFixed(2), d = (-(k * 11 % 7) * .31).toFixed(2);
    group(`class="pulse ${back ? 'back' : ''} ${cls}" style="--t0:${t}s;--d0:${d}s;--gap:${-gap}px"`, () => {
      if (cls) line(pts, 'class="p0"');
      for (const [len, c] of [[26, 'p1'], [15, 'p2'], [6, 'p3']])
        line(pts, `class="${c}" stroke-dasharray="${len} ${gap - len}" style="--o:${back ? 0 : len - 26}px"`);
    });
  };
  const via = (u, v) => poly(Array.from({ length: 12 }, (_, i) => [u + 3.6 * Math.cos(i * Math.PI / 6), v + 3.6 * Math.sin(i * Math.PI / 6)]), 'fill="var(--pt)" stroke="var(--pe)" stroke-width="1.6"');
  const pin = (u, v, w, d) => poly([[u, v], [u + w, v], [u + w, v + d], [u, v + d]], 'fill="var(--t)"');
  const bridge = (step, a, c, b, d, [ea, ec, eb, ed]) => {
    const side = b - a < d - c;   /* u 쪽 틈이면 위아래 변만, v 쪽 틈이면 좌우 변만 긋는다 */
    show(step, () => { poly([[a, c, -7], [b, c, -7], [b, c, 0], [a, c, 0]], 'fill="var(--pr)"'); poly([[a, c, -7], [a, d, -7], [a, d, 0], [a, c, 0]], 'fill="var(--pl)"'); });
    poly([[a, c], [b, c], [b, d], [a, d]], 'fill="var(--pt)"');
    show(step, () => poly([[a - ea, c - ec], [b + eb, c - ec], [b + eb, d + ed], [a - ea, d + ed]], 'fill="var(--pt)"'));
    (side ? [[[a, c], [b, c]], [[a, d], [b, d]]] : [[[a, c], [a, d]], [[b, c], [b, d]]]).forEach(p => line(p, 'stroke="var(--pe)" stroke-width="1.4"'));
  };

  /* 놓기 — 뒤에서 앞으로. 소스 파일은 0 번이 맨 뒤(위) */
  on('3', () => { floor(440, 0, 640, 400); word('CODE', 452, 12); });
  on('1 2 3', () => floor(214, 196, 424, 400));
  on('1', () => { floor(0, 196, 198, 400); word('TEST', 10, 208); });
  on('2', () => { floor(0, 0, 424, 180); word('LOAD', 10, 12); });
  const FILES = 5, fileAt = i => 70 + (FILES - 1 - i) * 48, C = 6;   /* C = 45도로 꺾는 길이 */
  on('3', () => { bridge('3', 424, 260, 440, 308, [1.5, 0, 1.5, 0]);
    for (let i = 0; i < FILES; i++) { const v = fileAt(i), u = 478 - i * 7, w = 300 - i * 8;
      trace([[486, v], [u + C, v], [u, v + C], [u, w - C], [u - C, w], [371, w]], i, 80, false, 'file'); via(486, v); } });
  /* 시험은 드문드문, 실측은 빽빽하게 흐른다 */
  on('1', () => { bridge('1', 198, 268, 214, 328, [1.5, 0, 1.5, 0]);
    [[-35, -22], [-11, -11], [11, 11], [35, 22]].forEach(([a, m], k) => { const p = Math.abs(a - m);
      trace([[114, 298 + a], [186 - p, 298 + a], [186, 298 + m], [226, 298 + m], [226 + p, 298 + a], [259, 298 + a]], k, 110, k % 2 === 1); via(114, 298 + a); }); });
  on('2', () => { bridge('2', 271, 180, 367, 196, [0, 1.5, 0, 1.5]);
    [-40, -24, -8, 8, 24, 40].forEach((d, k) => { trace([[319 + d, 161], [319 + d, 238]], k, 46, k % 2 === 1); via(319 + d, 161); }); });
  /* 서버 밑 핀 — 보이는 두 변에만 */
  on('1 2 3', () => { for (const d of [-35, -11, 11, 35]) pin(257, 298 + d - 2.5, 12, 5); for (const d of [-40, -24, -8, 8, 24, 40]) pin(319 + d - 2.5, 236, 5, 12); });

  /* 소스 파일 다섯 장 — 개선에 들어올 때마다 다음 파일이 민트로 솟는다(.fl.up) */
  const CODE = [
    ['void Zone::Tick() {', '  for (auto& p : players)', '    p->Update(dt);', '  Flush();', '}'],
    ['while (queue.Pop(job)) {', '  job->Run();', '  ++done;', '}', 'Report(done);'],
    ['for (auto* s : dirty) {', '  batch.Add(s);', '  s->ClearDirty();', '}', 'Send(batch);'],
    ['switch (header.type) {', '  case MOVE: OnMove();', '  case HIT: OnHit();', '  case CHAT: OnChat();', '}'],
    ['bool Server::Start() {', '  if (!Listen(port))', '    return false;', '  workers.Run();', '  return true;'],
  ];
  const KEY = /\b(void|for|auto|while|if|return|false|true|switch|case|bool)\b/;
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function sheet(i, up, fix) {
    const u = 490, v = fileAt(i), w = 136, h = 56;
    prism(u, v, w, 1, up, h, fix ? FIX : BODY);
    poly([[u + 1.1, v, up + 1.1], [u + w - 1.1, v, up + 1.1], [u + w - 1.1, v, up + h - 1.1], [u + 1.1, v, up + h - 1.1]], `fill="${fix ? '#06281d' : 'var(--gf)'}"`);
    /* 뒤 파일은 앞 파일 위로 다 보이는 세 줄만 — 더 쓰면 아래 글자가 반쯤 잘린다 */
    CODE[i].slice(0, fix || i === FILES - 1 ? 5 : 3).forEach((t, k) => {
      const z = up + h - 11.8 - k * 9.1, ink = fix ? '#a5f2d7' : 'var(--ci)', key = fix ? '#ffffff' : 'var(--ck)';
      raw(`<text transform="matrix(${ax.toFixed(4)} ${ay.toFixed(4)} 0 1 ${f1(X(u + 9, v))} ${f1(Y(u + 9, v, z))})" font-size="8.4" class="cd" fill="${ink}">${t.split(KEY).map((s, n) => n % 2 ? `<tspan fill="${key}">${s}</tspan>` : esc(s)).join('')}</text>`);
    });
  }
  on('3', () => {
    shadow(490, fileAt(FILES - 1), 136, (FILES - 1) * 48 + 14, 14);
    for (let i = 0; i < FILES; i++) group('class="fl"', () => {
      group('class="blue"', () => sheet(i, 0, false));
      group('class="mint"', () => group('filter="url(#amcHot)"', () => sheet(i, 34, true)));
    });
  });
  on('1 2 3', () => server(319, 298, 52, 3, 1));
  on('1', () => far([0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map(j => [24 + i * 22.5, 264 + j * 21]))).forEach(([u, v]) => pawn(u, v, 1.28)));
  on('2', () => far(Array.from({ length: 18 }, (_, i) => [0, 1, 2, 3, 4].map(j => [24 + i * 22.5, 62 + j * 21, i])).flat())
    .forEach(([u, v, i]) => (i < 16 ? pawn : seat)(u, v, 1.28)));

  /* 이름표 [단계 · 글 · 붙는 자리 u v z · 화면에서 밀기 dx dy · 꼴] — hot · fix 는 그 단계에만 뜨는 딱지 */
  const LABELS = [
    ['1 2 3', '서버', 371, 350, 60, 0, -10],
    ['1', '테스트 더미', 60, 392, 34, 0, -8, 'in-l'],
    ['2', '실측 더미', 0, 92, 0, -20, 4, 'side'],
    ['3', '소스 코드', 558, 273, 90, 0, -10],
    ['2', '부하 지점', 371, 246, 32, 14, 0, 'hot'],
    ['3', 'AI 개선', 626, 262, 70, 12, 0, 'fix'],
  ];
  const vb = { x: box.x0 - 16, y: box.y0 - 40, w: box.x1 - box.x0 + 32, h: box.y1 - box.y0 + 74 };
  const DEFS = '<defs><filter id="amcBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><filter id="amcBlur2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter><filter id="amcHot" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  board.innerHTML = `<svg class="amc-svg" viewBox="${[vb.x, vb.y, vb.w, vb.h].map(f1).join(' ')}" aria-hidden="true">${DEFS}${out.join('\n')}</svg>` +
    LABELS.map(([s, t, u, v, z, dx, dy, k = '']) => {
      const tag = k === 'hot' || k === 'fix';
      return `<div class="${tag ? 'amc-tag' : 'amc-lab'} ${k}" data-${tag ? 'show' : 'on'}="${s}" style="left:${((X(u, v) + dx - vb.x) / vb.w * 100).toFixed(2)}%;top:${((Y(u, v, z) + dy - vb.y) / vb.h * 100).toFixed(2)}%">${t}</div>`;
    }).join('');

  /* 단계 넘기기 — 개선 다음은 처음이 아니라 실측으로 돌아간다(실측 ⇄ 개선 되풀이) */
  const all = s => Array.from(root.querySelectorAll(s));
  const steps = all('.amc-step'), names = steps.map(s => s.querySelector('h2').textContent);
  const prev = root.querySelector('.amc-pg .p'), next = root.querySelector('.amc-pg .n');
  let now = 0, turn = -1;   /* turn = 이번에 솟은 파일 */
  const files = all('.fl'), fixTag = root.querySelector('.amc-tag.fix');
  const prevOf = i => Math.max(i - 1, 0), nextOf = i => i === 2 ? 1 : i + 1;
  const label = (button, k, t) => { button.querySelector('.k').textContent = k; button.querySelector('.t').textContent = t; };
  function go(i) {
    if (i === 2 && now !== 2) {
      turn = (turn + 1) % files.length;
      fixTag.style.left = 'min(' + ((X(626, fileAt(turn)) + 12 - vb.x) / vb.w * 100).toFixed(2) + '%, 100% - 33px)';   /* 휴대폰에서 맨 앞 장 딱지가 화면 밖으로 안 나가게 */
      fixTag.style.top = ((Y(626, fileAt(turn), 70) - vb.y) / vb.h * 100).toFixed(2) + '%';
    }
    files.forEach((f, k) => f.classList.toggle('up', i === 2 && k === turn));
    all('.pulse.file').forEach((f, k) => f.classList.toggle('up', i === 2 && k === turn));
    now = i;
    const me = String(i + 1), has = v => v.split(' ').includes(me);
    all('[data-on]').forEach(e => e.classList.toggle('act', has(e.dataset.on)));
    all('[data-show]').forEach(e => e.classList.toggle('vis', has(e.dataset.show)));
    all('[data-go]').forEach(e => e.setAttribute('aria-pressed', e.dataset.go === me));
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    prev.disabled = i === 0;
    label(prev, i ? '이전' : '현재', names[prevOf(i)]);
    label(next, i === 2 ? '반복' : '다음', names[nextOf(i)]);
    next.classList.toggle('loop', i === 2);
  }
  prev.addEventListener('click', () => go(prevOf(now)));
  next.addEventListener('click', () => go(nextOf(now)));
  all('[data-go]').forEach(e => e.addEventListener('click', () => go(e.dataset.go - 1)));
  go(0);
})();
