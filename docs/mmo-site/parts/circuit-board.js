/* 성능 공정과 무점검 이전 그림에서 좌표, 구역, 회로를 함께 쓴다. SVG 필터 번호는 그림별로 나눈다. */
const createCircuitBoard = id => {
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
    poly([[u - 3, v - s, 0], [u + w + 4, v - s, 0], [u + w + 4, v + d, 0], [u - 3, v + d, 0]], `fill="#02050b" opacity=".55" filter="url(#${id}Blur)"`);

  /* 구역 바닥 — 이름은 바닥에 눕혀 쓴다 */
  function floor(a, c, b, d) {
    const T = 12, step = 30;
    poly([[a - 10, c - 10, 0], [b + 10, c - 10, 0], [b + 10, d + 10, 0], [a - 10, d + 10, 0]], `class="glow" fill="#3f9be0" filter="url(#${id}Blur2)"`);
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
      show('2', () => group(`filter="url(#${id}Hot)"`, () => slab(k, HOT)));
      show('3', () => group(`filter="url(#${id}Hot)"`, () => slab(k, FIX)));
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

  const DEFS = `<defs><filter id="${id}Blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><filter id="${id}Blur2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter><filter id="${id}Hot" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  return { ax, ay, bx, by, X, Y, f1, box, out, raw, poly, line, group, on, far, BODY, FIX,
    prism, shadow, floor, word, pawn, seat, server, trace, via, pin, bridge, DEFS };
};
