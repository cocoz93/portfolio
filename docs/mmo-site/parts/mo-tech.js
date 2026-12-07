/* MO 서버 녹스 「전체 구조」 · 「병목 개선」 — 녹스 전체 구조 입체 그림 + 구조 카드 · 병목 카드 꾸밈 · 슈팅 구조도 상자 키보드.
   mo.js 다음에 실린다(셸 차례). 병목 차수 카드(step)는 mo.js 가 쓰고, 여기는 그 뒤에 머리를 붙인다 — 같은 단추에 mo.js 가 먼저 건 클릭이 먼저 돈다.

   전체 구조(2026-12-07) — 12-01 평면 구역도 + 흐름 핀(1~5)을 걷고, 2D 전체 구조(scene.js)와 같은 그리기 방식의 입체 그림으로 바꿨다
   (사용자 「거의 상응하는 퀄리티였으면」 · 시안 _lab_noxiso.mjs 에서 옮김). 오른쪽 카드도 「한 일」 다섯 줄 → 2D 카드 틀의 구역 넷
   (사용자 「2D MMO처럼 구조 설명만」). 숫자 416 · −59% 는 게임 소개 카드와 아래 병목 개선에 있어 여기선 뺐다.
   사실 근거(Nox_MatchServer): 실행 파일 nox_auth · nox_router · nox_lobby · nox_chat · nox_server(CMakeLists) ·
   MySQL 링크 = 로그인 · 로비 · 채팅(게임 서버 없음) · ServerCore 링크 = nox_server 만(그래서 ServerCore 판은 게임 서버 밑에만) ·
   와이어 104개(Docs/CHECK_SHEET.md:5) · 30Hz · 서버 권위(README:16) · Game.exe 그대로(README:95) · PBKDF2(Docs/LOGIN_AUTH_DESIGN.md:39) ·
   판 결과 · DB 는 로비 하나(Docs/LOBBY_SPLIT_DESIGN.md 「사용자가 정한 것」 5).
   12-07 「클라이언트」 줄 — 게임 소개 카드에 글 넷(메시지 104개 재구현 · 방 만들기 DLL …)이 들어가 같은 말이던 「메시지 104 · 실행 파일 그대로 · 방 만들기는 DLL로」를
   접속 짜임으로 갈았다: 로비 TCP 4005 · 4000 / 게임 UDP 18590(Docs/LOBBY_DESIGN.md:12 · README:59) · hosts 로 우리 로비에(Docs/MO_DESIGN.md:11) · 입장 토큰은 wsock32.dll 이 싣는다(README:95). */
(() => {
  const fig = document.querySelector('#mo-build .ms-fig');
  const card = document.getElementById('ms-card');
  if (!fig || !card) return;

  /* 구조 카드 — 2D 전체 구조 카드(scene.js openAll)와 같은 틀: 구역 이름 · 수치 · 한 줄.
     한 줄은 그림 이름표에 없는 말만 쓴다 — 그림과 같은 말이면 지운다(2D 게임 루프 이름표의 「25fps」를 뺀 까닭과 같다) */
  const ZROWS = [
    { k: 1, nm: '클라이언트', v: 'TCP + UDP', d: 'hosts 파일로 우리 로비에 · 입장 토큰은 DLL이 실음', ac: '#a9bcda' },
    { k: 2, nm: '로비', v: '서버 4', d: '암호는 PBKDF2 · 입장은 로비 서명 토큰', ac: '#6cc7ff' },
    { k: 3, nm: '게임', v: '스레드 1', d: '서버 권위 판정 · 방 여럿을 한 스레드가', ac: '#ffb648' },
    { k: 4, nm: '데이터베이스', v: 'MySQL', d: '게임 서버는 DB 없음 · 판 결과는 로비가', ac: '#57d694' },
  ];

  /* 투영 — 2D 전체 구조(scene.js)와 같은 값 · 같은 자세(YAW −12, 폴더 CLAUDE.md 「씬 각도」) */
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a || {}) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const KX = .86, KY = .46, YAW = -12, AXL = KX / Math.cos(Math.PI / 4), ELV = KY / (AXL * Math.sin(Math.PI / 4));
  const YU = (45 + YAW) * Math.PI / 180, YV = (135 + YAW) * Math.PI / 180;
  const PJ = { ax: AXL * Math.cos(YU), bx: AXL * Math.cos(YV), ay: -AXL * Math.sin(YU) * ELV, by: -AXL * Math.sin(YV) * ELV, kz: 1 };
  const X = (u, v) => PJ.ax * u + PJ.bx * v, Y = (u, v, z) => PJ.ay * u + PJ.by * v - PJ.kz * (z || 0);
  const P = (u, v, z) => X(u, v).toFixed(1) + ',' + Y(u, v, z).toFixed(1);
  const PT = a => a.map(p => P(p[0], p[1], p[2] || 0)).join(' ');
  const DEPTH = (u, v) => PJ.ay * u + PJ.by * v;
  const poly = (pts, fill, ex) => el('polygon', Object.assign({ points: PT(pts), fill }, ex || {}));
  const line3 = (a, b, st, sw, op) => el('line', { x1: X(a[0], a[1]), y1: Y(a[0], a[1], a[2]), x2: X(b[0], b[1]), y2: Y(b[0], b[1], b[2]), stroke: st, 'stroke-width': sw, opacity: op ?? 1 });
  function prism(g, u, v, w, d, z0, h, c, o = {}) {
    const t = z0 + h;
    g.append(poly([[u, v, t], [u + w, v, t], [u + w, v, z0], [u, v, z0]], c[2]), poly([[u, v, t], [u, v + d, t], [u, v + d, z0], [u, v, z0]], c[1]));
    const top = poly([[u, v, t], [u + w, v, t], [u + w, v + d, t], [u, v + d, t]], c[0]); g.append(top);
    if (o.rim) g.append(el('polyline', { points: PT([[u + w, v, t], [u + w, v + d, t], [u, v + d, t]]), fill: 'none', stroke: o.rim, 'stroke-width': 1, opacity: .55 }));
    return top;
  }
  const floorMat = (u, v) => `matrix(${PJ.ax.toFixed(4)},${PJ.ay.toFixed(4)},${(-PJ.bx).toFixed(4)},${(-PJ.by).toFixed(4)},${X(u, v).toFixed(2)},${Y(u, v, 0).toFixed(2)})`;

  /* 팔레트 — 2D 전체 구조(scene.js)와 같은 값 */
  const GAME = ['#f4c862', '#7d5a1c', '#b3842a'], CROWD = ['#4f7cb4', '#1e3a54', '#2d5276'], NET = ['#63afe6', '#1b4870', '#2b6597'];
  const DBBOX = ['#3f8f68', '#154029', '#1f5f40'], SLAB = ['#20304e', '#101a2c', '#16233b'], DIM = ['#2a3450', '#141c30', '#1d2740'];
  const ZPAL = { net: { top: '#111a2b', side: '#0b111d', edge: '#6cc7ff' }, game: { top: '#1b1710', side: '#131009', edge: '#ffb648' }, store: { top: '#0f1b17', side: '#0a1210', edge: '#57d694' }, outside: { top: '#161d2b', side: '#0f1522', edge: '#93a5c2' } };
  const RECV = '#6cc7ff', SEND = '#ffb648', STORE = '#57d694';

  const svg = el('svg', { class: 'ms-iso', role: 'img', 'aria-label': '녹스 서버 전체 구조' });
  svg.innerHTML = '<defs><filter id="msSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter></defs>';
  const L = {}; ['zone', 'shad', 'lane', 'core', 'chipB', 'body', 'lbl'].forEach(k => svg.append(L[k] = el('g', { class: 'ly-' + k })));
  L.lbl.setAttribute('paint-order', 'stroke'); L.lbl.setAttribute('stroke', '#0b1120'); L.lbl.setAttribute('stroke-width', '3.2'); L.lbl.setAttribute('stroke-linejoin', 'round');
  /* data-k = 구역 번호(1 클라 · 2 로비 · 3 게임 · 4 DB) — 카드 줄을 고르면 그 번호가 든 요소만 남는다. 레일은 잇는 두 구역 */
  const tag = (g, ks) => { if (ks) g.setAttribute('data-k', ks); return g; };
  const ZK = { client: '1', launcher: '1', login: '2', chat: '2', lobby: '2', game: '3', rooms: '3', mysql: '4' };
  const ZZ = { outside: '1', net: '2', game: '3', store: '4' };
  const shadow = (u, v, w, d) => { L.shad.append(el('ellipse', { cx: X(u + w / 2, v + d / 2), cy: Y(u + w / 2, v + d / 2, 0) + 5, rx: (w + d) * .38, ry: (w + d) * .13, fill: '#04060c', opacity: .42, filter: 'url(#msSoft)' })); };

  /* ── 구역 바닥 ── u 오른쪽 위 · v 왼쪽 위 */
  const ZONES = [
    { u: -78, v: -112, w: 92, d: 344, c: 'outside', nm: 'CLIENT', lu: -112, lv: 150, ws: 30, dir: 'v' },
    { u: 34, v: -112, w: 222, d: 344, c: 'net', nm: 'LOBBY', lu: 50, lv: -150, ws: 40 },
    { u: 34, v: 256, w: 222, d: 92, c: 'store', nm: 'DATA BASE', lu: 40, lv: 384, ws: 28 },
    { u: 276, v: -112, w: 262, d: 222, c: 'game', nm: 'GAME', lu: 380, lv: -150, ws: 50 },
  ];
  ZONES.forEach(z => {
    const p = ZPAL[z.c], g = tag(el('g', { class: 'zn', 'data-z': z.c }), ZZ[z.c]);
    prism(g, z.u, z.v, z.w, z.d, -6, 6, [p.top, p.side, p.side]);
    g.append(line3([z.u, z.v + z.d, 0], [z.u + z.w, z.v + z.d, 0], p.edge, 1.6, .42), line3([z.u + z.w, z.v, 0], [z.u + z.w, z.v + z.d, 0], p.edge, 1.6, .42));
    const s = z.ws, wg = el('g', { transform: z.dir === 'v' ? `matrix(${(-PJ.bx).toFixed(4)},${(-PJ.by).toFixed(4)},${(-PJ.ax).toFixed(4)},${(-PJ.ay).toFixed(4)},${X(z.lu, z.lv).toFixed(2)},${Y(z.lu, z.lv, 0).toFixed(2)})` : floorMat(z.lu, z.lv) });
    wg.append(el('text', { x: 0, y: (s * .34).toFixed(1), 'font-size': s, 'font-weight': 900, 'letter-spacing': (s * .04).toFixed(2), 'font-family': 'var(--sans)', fill: p.edge, opacity: .3 }, z.nm));
    g.append(wg); L.zone.append(g);
  });

  /* ── 노드 ── c = 레일이 닿는 중심(u,v) · top = 이름표가 붙는 높이 */
  const N = {};
  const node = (name, c, top, draw) => { N[name] = { c, top, ks: ZK[name], draw }; };
  /* ServerCore 판 — 게임 서버 밑에만. 로그인 · 채팅 · 로비는 ServerCore 를 링크하지 않는다(CMakeLists · 시안 때 셋 밑에도 깔았던 것은 틀린 그림이었다) */
  const coreSlab = (u, v, w, d) => { const g = el('g', { 'data-k': '3', class: 'core' }); prism(g, u, v, w, d, -2, 3, SLAB, { rim: '#3b5584' }); L.core.append(g); };
  const BOX = (pal, u, v, w, d, h) => g => { shadow(u, v, w, d); prism(g, u, v, w, d, 0, h, pal, { rim: 'rgba(255,255,255,.5)' }); };
  /* 클라 무리 — 3열 × 10행, 정품 클라 */
  node('client', [-32, 10], 14, g => {
    const cubes = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 10; j++) cubes.push([-58 + i * 18, -96 + j * 20]);
    cubes.sort((a, b) => DEPTH(b[0], b[1]) - DEPTH(a[0], a[1]));
    cubes.forEach(p => { const top = prism(g, p[0], p[1], 11, 11, 0, 13, CROWD); top.setAttribute('class', 'cl'); });
  });
  node('launcher', [-32, 151], 12, BOX(DIM, -52, 136, 40, 30, 12));
  node('login', [92, 150], 38, BOX(NET, 60, 120, 64, 60, 38));
  node('chat', [196, 150], 30, BOX(NET, 168, 124, 56, 52, 30));
  node('lobby', [150, 4], 46, BOX(NET, 108, -36, 84, 80, 46));
  node('game', [328, -6], 82, g => {
    coreSlab(282, -50, 92, 92);
    shadow(290, -44, 76, 76); prism(g, 290, -44, 76, 76, 1, 82, GAME, { rim: '#ffe8b0' });
    const tx = X(328, -6), ty = Y(328, -6, 83);
    g.append(el('line', { x1: tx, y1: ty, x2: tx, y2: ty - 30, stroke: SEND, 'stroke-width': 2.8 }));
    g.append(el('circle', { class: 'ms-beacon', cx: tx, cy: ty - 36, r: 6.5, fill: '#ffe29a', stroke: '#ff9d2e', 'stroke-width': 1.4 }));
  });
  /* 방 칸 16 × 26 = 416 — 판 위 타일. 불이 한 줄씩 옮겨 다니며 방이 돈다 */
  const ROOMS = [];
  node('rooms', [458, -2], 3, g => {
    prism(g, 382, -104, 152, 206, -1, 3, ['#241d10', '#120e07', '#1a150b']);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 26; j++) {
      const u = 386 + i * 9, v = -99 + j * 7.7;
      const t = poly([[u, v, 2.4], [u + 6.6, v, 2.4], [u + 6.6, v + 5.5, 2.4], [u, v + 5.5, 2.4]], '#3a2c12');
      g.append(t); ROOMS.push(t);
    }
  });
  node('mysql', [146, 298], 33, g => { shadow(114, 272, 64, 52); for (let i = 0; i < 3; i++) prism(g, 114, 272, 64, 52, i * 11, 11, DBBOX, { rim: '#9fe6c0' }); });

  /* ── 레일 ── [이름, 길 점들(u,v), 색, 줄 수, data-k(잇는 구역)] */
  const RAILS = [
    ['r-https', [[-12, 151], [60, 151]], RECV, 1, '1 2'],
    ['r-lobby', [[-2, 4], [108, 4]], RECV, 1, '1 2'],
    ['r-chat', [[-2, 74], [196, 74], [196, 124]], RECV, 1, '1 2'],
    ['r-ctl', [[192, 4], [290, 4]], RECV, 1, '2 3'],
    ['r-udp', [[-2, -86], [328, -86], [328, -44]], SEND, 3, '1 3'],
    ['r-room', [[366, -6], [382, -6]], SEND, 1, '3'],
    ['r-db', [[150, 44], [150, 272]], STORE, 1, '2 4'],
    ['r-db2', [[92, 180], [92, 298], [114, 298]], STORE, 1, '2 4'],
    ['r-db3', [[196, 176], [196, 298], [178, 298]], STORE, 1, '2 4'],
  ];
  const LANE = 10, GAP = 4;
  const RG = {};
  RAILS.forEach(([nm, pts, col, nl, ks]) => {
    const g = tag(el('g', { class: 'rl' }), ks), tint = col === SEND ? '#2a2412' : col === STORE ? '#12281c' : '#16243a';
    const offs = []; for (let i = 0; i < nl; i++) offs.push((i - (nl - 1) / 2) * (LANE + GAP));
    const segs = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], du = B[0] - A[0], dv = B[1] - A[1], Ln = Math.hypot(du, dv); segs.push({ A, B, du, dv, L: Ln, pu: -dv / Ln, pv: du / Ln, s0: tot }); tot += Ln; }
    segs.forEach(s => offs.forEach(c => { const h = LANE / 2; g.append(poly([[s.A[0] + s.pu * (c + h), s.A[1] + s.pv * (c + h)], [s.B[0] + s.pu * (c + h), s.B[1] + s.pv * (c + h)], [s.B[0] + s.pu * (c - h), s.B[1] + s.pv * (c - h)], [s.A[0] + s.pu * (c - h), s.A[1] + s.pv * (c - h)]], tint)); }));
    const tw = nl * LANE + (nl - 1) * GAP;
    for (let i = 1; i < pts.length - 1; i++) { const q = pts[i], h = tw / 2; g.append(poly([[q[0] - h, q[1] - h], [q[0] + h, q[1] - h], [q[0] + h, q[1] + h], [q[0] - h, q[1] + h]], tint)); }
    segs.forEach(s => { const eu = s.du / s.L, ev = s.dv / s.L; for (let d = 22; d < s.L - 2; d += 22) { const cu = s.A[0] + eu * d, cv = s.A[1] + ev * d; offs.forEach(c => { const bu = cu + s.pu * c, bv = cv + s.pv * c, h = LANE / 2; g.append(el('polyline', { points: PT([[bu + s.pu * h, bv + s.pv * h], [bu + eu * 4, bv + ev * 4], [bu - s.pu * h, bv - s.pv * h]]), fill: 'none', stroke: '#4e6390', 'stroke-width': 1, opacity: .42 })); }); } });
    L.lane.append(g); RG[nm] = { segs, tot, offs, col, ks };
  });

  /* 몸통은 뒤 → 앞 */
  Object.keys(N).sort((a, b) => DEPTH(N[a].c[0], N[a].c[1]) - DEPTH(N[b].c[0], N[b].c[1])).forEach(k => { const g = tag(el('g', { class: 'nd', 'data-n': k }), N[k].ks); N[k].draw(g); L.body.append(g); });

  /* ── 이름표 ── [노드, 화면 dx, dy, 줄들[글, 크기, 색, 굵기, 줄 dy], 정렬]
     방 칸의 「봇 4,160명 · 30분」 줄은 뺐다(12-07) — 게임 소개 카드 · 병목 개선과 같은 말 */
  const W1 = '#eef2fb', S1 = '#9bb0cf';
  const LABELS = [
    ['client', -6, 64, [['정품 클라', 15, W1, 800, 0], ['2000년판 + DLL', 12.5, S1, 600, 16]], 'middle'],
    ['launcher', -34, -14, [['런처', 14, W1, 800, 0], ['WebView2', 12, S1, 600, 15]], 'middle'],
    ['login', 0, -46, [['로그인 서버', 15, W1, 800, 0], ['가입 · 토큰 발급', 12.5, S1, 600, 16]], 'middle'],
    ['chat', 8, -40, [['채팅 서버', 15, W1, 800, 0], ['귓속말', 12.5, S1, 600, 16]], 'middle'],
    ['lobby', 0, -54, [['라우터 → 로비', 15, W1, 800, 0], ['방 목록 · 랭크 매칭', 12.5, S1, 600, 16]], 'middle'],
    ['game', 58, -70, [['게임 서버 (스레드 1개)', 17, '#ffffff', 800, 0], ['30Hz 고정 틱', 13, SEND, 700, 20]], 'start'],
    ['rooms', 6, 2, [['방 416', 15, SEND, 800, 0]], 'middle'],
    ['mysql', 66, -12, [['MySQL', 15, W1, 800, 0], ['계정 · 점수 · 전적', 12.5, S1, 600, 16]], 'start'],
  ];
  LABELS.forEach(([n, dx, dy, lines, anch]) => {
    const c = N[n].c, ax = X(c[0], c[1]) + dx, ay = Y(c[0], c[1], N[n].top) + dy;
    const g = tag(el('g', { class: 'lb' }), ZK[n]);
    lines.forEach(l => g.append(el('text', { x: ax.toFixed(1), y: (ay + l[4]).toFixed(1), 'text-anchor': anch, 'font-size': l[1], 'font-weight': l[3], fill: l[2], 'font-family': 'var(--sans)' }, l[0])));
    L.lbl.append(g);
  });
  /* ServerCore 글자 — 판 바닥에 눕혀 */
  const sc = tag(el('g', { class: 'lb' }), '3');
  const scx = (X(378, -54) + 8).toFixed(1), scy = Y(378, -54, 0) + 16;
  sc.append(el('text', { x: scx, y: scy.toFixed(1), 'text-anchor': 'start', 'font-size': 11.5, 'font-weight': 700, 'font-family': 'var(--mono)', fill: '#8fb7ef' }, 'ServerCore'));
  sc.append(el('text', { x: scx, y: (scy + 14).toFixed(1), 'text-anchor': 'start', 'font-size': 11.5, 'font-weight': 600, 'font-family': 'var(--sans)', fill: '#8b9cba' }, '게임 서버 UDP 통신'));
  L.lbl.append(sc);
  /* 포트 — 레일 옆 작은 글자 */
  [['HTTPS 8443', 24, 164], ['4005→4000', 52, -10], ['4020', 70, 88], ['4010', 240, -10], ['UDP 18590', 160, -122]].forEach(([t, u, v]) =>
    L.lbl.append(el('text', { x: X(u, v).toFixed(1), y: Y(u, v, 0).toFixed(1), 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: '#8494b3', 'font-family': 'var(--mono)' }, t)));

  /* ── 한 바퀴(12-07) — 한 사람의 여정을 차례로: 로그인 → 로비 → 방 만들기 → 판(UDP) → 결과 저장 → 1초 쉼 ──
     차례는 녹스 서버 코드 기준(Docs/LOGIN_AUTH_DESIGN · LOBBY_SPLIT_DESIGN · LobbyClient::OnMatchResult —
     판 결과는 게임 서버 → 로비 연결 → 로비 DB 스레드 → MySQL). 칩 속도는 2D 와 같은 수(125)
     [레일, 방향(1 앞 · -1 뒤 · 0 = UDP 세 줄 — 가운데만 응답이라 뒤), 줄마다 칩 수, 앞선 다리(그게 끝나면 출발 · -1 = 바퀴 시작)] */
  const VC = 125, SP = 16, CS = 3;
  const LEGS = [
    ['r-https', 1, 2, -1],   // 0 런처 → 로그인 서버(암호는 TLS 안에서만)
    ['r-db2', 1, 2, 0],      // 1 로그인 서버 → MySQL 계정 확인
    ['r-lobby', 1, 2, 1],    // 2 클라 → 라우터 → 로비(로그인 토큰)
    ['r-chat', 1, 2, 1],     // 3 클라 → 채팅 서버(곁길 · 로비와 같이)
    ['r-db3', 1, 1, 3],      // 4 채팅 서버 → MySQL
    ['r-ctl', 1, 2, 2],      // 5 로비 → 게임 서버 방 만들기 · 입장 토큰
    ['r-udp', 0, 3, 5],      // 6 판 — UDP 왕복
    ['r-room', 1, 2, 5],     // 7 게임 서버 → 방
    ['r-ctl', -1, 2, 6],     // 8 판 결과 → 로비
    ['r-db', 1, 2, 8],       // 9 로비 → MySQL 결과 저장
  ];
  const at = (r, s) => { for (const g of r.segs) if (s <= g.s0 + g.L) { const t = (s - g.s0) / g.L; return [g.A[0] + g.du * t, g.A[1] + g.dv * t, g.pu, g.pv]; } const g = r.segs[r.segs.length - 1]; return [g.B[0], g.B[1], g.pu, g.pv]; };
  let curK = 0;
  const CYC = { legs: [], rest: -1 };
  /* 칩 40개를 미리 만들어 돌려 쓴다 — 한 바퀴에 동시에 뜨는 칩은 많아야 14개 */
  const cpool = []; for (let i = 0; i < 40; i++) { const e = poly([[0, 0], [0, 0], [0, 0], [0, 0]], '#fff', { opacity: .95 }); e.style.display = 'none'; e.free = true; L.chipB.append(e); cpool.push(e); }
  function cycStart() { cpool.forEach(e => { e.style.display = 'none'; e.free = true; }); CYC.legs = LEGS.map(([nm, dir, n, after]) => ({ r: RG[nm], dir, n, after, st: 0, chips: [] })); CYC.rest = -1; }
  function legGo(G) {
    G.st = 1; const r = G.r;
    r.offs.forEach((o, li) => { const dir = G.dir === 0 ? (r.offs.length > 1 && li === 1 ? -1 : 1) : G.dir;
      for (let i = 0; i < G.n; i++) { const e = cpool.find(x => x.free); if (!e) return; e.free = false; e.setAttribute('fill', r.col);
        e.setAttribute('data-k', r.ks);
        e.classList.toggle('on', !!curK && r.ks.split(' ').includes(String(curK)));
        G.chips.push({ e, d: -i * SP, o, dir }); } });
  }
  function cycStep(dt) {
    if (CYC.rest >= 0) { CYC.rest += dt; if (CYC.rest >= 1.0) cycStart(); return; }
    CYC.legs.forEach(G => { if (G.st === 0 && (G.after < 0 || CYC.legs[G.after].st === 2)) legGo(G); });
    CYC.legs.forEach(G => { if (G.st !== 1) return; let live = 0;
      G.chips.forEach(c => { c.d += VC * dt;
        if (c.d < 0 || c.d > G.r.tot) { c.e.style.display = 'none'; if (c.d <= G.r.tot) live++; return; }
        live++; const s = c.dir < 0 ? G.r.tot - c.d : c.d, [u, v, pu, pv] = at(G.r, s), uu = u + pu * c.o, vv = v + pv * c.o;
        c.e.style.display = ''; c.e.setAttribute('points', PT([[uu - CS, vv - CS, 1], [uu + CS, vv - CS, 1], [uu + CS, vv + CS, 1], [uu - CS, vv + CS, 1]])); });
      if (!live) { G.st = 2; G.chips.forEach(c => { c.e.style.display = 'none'; c.e.free = true; }); } });
    if (CYC.legs.every(G => G.st === 2)) CYC.rest = 0;
  }
  cycStart();
  const t0 = performance.now(); let pN = t0;
  function frame(now) {
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - pN) / 1000); pN = now;
    cycStep(dt);
    /* 방: 틱마다 한 줄씩 불이 지나간다 */
    const sweep = Math.floor(t * 9) % 26;
    ROOMS.forEach((e, i) => { const hot = (i % 26 - sweep + 26) % 26; e.setAttribute('fill', hot < 3 ? ['#ffcf73', '#c98c2e', '#7a5a22'][hot] : '#3a2c12'); });
  }

  /* ── 화면에 앉히기 ── */
  fig.append(svg);
  /* 판이 숨은 채(다른 탭 · 게임 소개로 열림) 로드되면 getBBox 가 0 이라 viewBox 가 28×28 로 잡혀 그림이 엄청 확대된다 → 처음 보일 때 잰다 */
  const m = 14; let bb = null;
  const place = () => { const b = svg.getBBox(); if (!b.width) return; bb = b; svg.setAttribute('viewBox', [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m].map(n => n.toFixed(1)).join(' ')); };
  /* 좁은 창 — 그림이 줄어도 글자는 덜 줄게(화면에서 11px 아래로 안 내려가게 · 최대 1.3배) */
  const items = [...L.lbl.children].map(n => { const t = n.tagName === 'text' ? n : n.querySelector('text'); return [n, +t.getAttribute('x'), +t.getAttribute('y')]; });
  const fit = () => { const sc = svg.getBoundingClientRect().width / (bb.width + 2 * m), k = Math.min(1.3, Math.max(1, .8 / sc)); items.forEach(([n, x, y]) => n.setAttribute('transform', k > 1 ? `translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})` : '')); };
  place(); new ResizeObserver(() => { if (!svg.getBoundingClientRect().width) return; if (!bb) place(); if (bb) fit(); }).observe(svg);

  /* ── 오른쪽 구조 카드 — 줄을 고르면 그림에 그 구역만 남는다 ── */
  card.innerHTML = '<h3>녹스 서버</h3>' + ZROWS.map(d => `<button type="button" class="ms-zr" data-k="${d.k}" style="--ac:${d.ac}"><span class="t">${d.nm}<em>${d.v}</em></span><span class="d">${d.d}</span></button>`).join('');
  function pick(k) {
    curK = k;
    svg.classList.toggle('sel', !!k);
    svg.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('on', !!k && e.dataset.k.split(' ').includes(String(k))));
    card.querySelectorAll('.ms-zr').forEach(b => b.classList.toggle('on', +b.dataset.k === k));
    /* 왼쪽 세로선은 전체일 때 중립색 — 2D 카드와 같은 까닭(구역 색 하나를 쓰면 그 구역만 켜진 화면으로 읽힌다) */
    card.style.setProperty('--ac', k ? ZROWS[k - 1].ac : '#8fa8cc');
  }
  let tour = null;
  const stopTour = () => { if (tour) { clearTimeout(tour); tour = null; } };
  card.querySelectorAll('.ms-zr').forEach(b => {
    b.addEventListener('mouseenter', () => { if (!tour) pick(+b.dataset.k); });
    b.addEventListener('mouseleave', () => { if (!tour) pick(0); });
    b.addEventListener('click', () => { stopTour(); pick(+b.dataset.k); });
  });
  /* 처음 보일 때 한 번 — 2D 전체 구조의 구역 순회처럼 넷을 2.2초씩 비추고 전체로 돌아온다. 화면 밖을 누르거나 굴리면 멈춘다 */
  function startTour() {
    let ti = 0; const step = () => { ti++; if (ti > ZROWS.length) { tour = null; pick(0); return; } pick(ti); tour = setTimeout(step, 2200); };
    tour = setTimeout(step, 1200);
    ['pointerdown', 'wheel', 'keydown'].forEach(ev => addEventListener(ev, e => { if (tour && !card.contains(e.target)) { stopTour(); pick(0); } }, { once: true }));
  }
  /* 화면에 보일 때만 돈다 — 숨은 판(다른 탭)이나 스크롤 밖에선 그리기를 멈춘다.
     움직임 줄이기를 켠 사람에겐 칩 · 방 불 · 순회를 돌리지 않고 멈춘 그림 한 장만(카드 줄 고르기는 그대로) */
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (RM) { frame(t0); return; }
  let vis = false, raf = 0, toured = false;
  const loop = now => { raf = 0; if (!vis) return; frame(now); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => {
    vis = es[es.length - 1].isIntersecting;
    if (!vis) return;
    if (!toured) { toured = true; startTour(); }
    if (!raf) { pN = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(svg);
})();

/* 병목 카드 — mo.js 가 쓴 차수 카드 머리를 MMO 병목 지도 카드 꼴로(둥근 눈금 · 큰 틱 합 · 이전/다음).
   값은 그 차수 줄(.mb-r)에서 읽는다 — 수치 표(B)는 mo.js 안에만 둔다(두 벌로 두지 않으려고) */
(() => {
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

/* 구조도 상자 키보드 고르기(시안 menu.js) — 슈팅 그림의 .nd 를 단추로 세운다. 클릭은 intro.js .ms[data-pick] 이 받는다.
   녹스는 12-07 입체 그림으로 바뀌며 상자 고르기가 없어졌다 — 구역은 카드 줄(단추)로 고른다 */
document.querySelectorAll('#p-shooter .ms-fig .nd').forEach(node => {
  node.setAttribute('role', 'button');
  node.setAttribute('tabindex', '0');
  const t = node.querySelector('text'); if (t) node.setAttribute('aria-label', t.textContent);
  node.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); node.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
});
