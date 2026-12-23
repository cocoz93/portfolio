/* AI 탭 「개요」 배선 — 자리를 재서 그린다. 파랑 = 인사이트를 꺼내 단계마다 넣는 줄 · 주황 = 단계마다 얻은 것을 되돌리는 줄 · 흰 줄 = 일의 차례 · 점선 = 새 모델 점검 */
(() => {
  const main = document.querySelector('#ov-case .aiov-main'); if (!main) return;
  const [svg, top] = main.querySelectorAll('.aiov-wire'), shelf = main.querySelector('.aiov-shelf'), lanes = [...main.querySelectorAll('.aiov-lane')], check = main.querySelector('.aiov-check');
  /* 꺾이는 자리를 45도로 깎은 길 */
  const path = (p, c) => p.map((q, i) => { if (!i || i === p.length - 1) return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    const cut = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(c, L / 2) / L; return (a[0] + (b[0] - a[0]) * k).toFixed(1) + ' ' + (a[1] + (b[1] - a[1]) * k).toFixed(1); };
    return 'L' + cut(q, p[i - 1]) + 'L' + cut(q, p[i + 1]); }).join('');
  function draw() {
    const M = main.getBoundingClientRect(); if (!M.width) return;
    const box = e => { const r = e.getBoundingClientRect(); return { l: r.left - M.left, r: r.right - M.left, t: r.top - M.top, b: r.bottom - M.top, x: (r.left + r.right) / 2 - M.left, y: (r.top + r.bottom) / 2 - M.top }; };
    const small = M.width < 1300, s = small ? 5.5 : 7, c = small ? 9 : 14, S = box(shelf), o = [], v = [];
    const line = (k, p, cut = c) => o.push(`<path class="${k}" d="${path(p, cut)}"/>`), pad = (k, x, y, r = small ? 2.6 : 3.2) => v.push(`<circle class="p ${k}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`);
    /* 줄 묶음 하나에 겹꺾쇠 하나 — 가는 쪽 */
    const arrow = (k, x, y, d) => { const a = s + (small ? 4 : 5), q = [0, small ? 8 : 10].map(g => `M${x + g * d} ${y - a}l${a * d} ${a}l${-a * d} ${a}`).join(''); o.push(`<path class="a0" d="${q}"/><path class="a ${k}" d="${q}"/>`); };
    /* 바깥 점선 — 새 모델 점검 */
    const w = M.width, h = M.height, k = small ? 18 : 26, T = box(check), e = 1;
    o.push(`<path class="board" d="M${k} ${e}H${w - k}L${w - e} ${k}V${h - k}L${w - k} ${h - e}H${k}L${e} ${h - k}V${k}z"/>`);
    o.push(`<path class="ck" d="M${T.l} ${e}H${k}L${e} ${k}V${h - k}L${k} ${h - e}H${w - k}L${w - e} ${h - k}V${k}L${w - k} ${e}H${T.r}"/>`);
    pad('g', T.l, e); pad('g', T.r, e);
    if (matchMedia('(max-width:1099px)').matches) stack(); else lanes.forEach(L => { const B = box(L), st = [...L.querySelectorAll('li')].map(box), O = box(L.querySelector('.aiov-out'));
      st.forEach((q, i) => { const up = B.t + (2 - i) * s + 4, dn = B.b - (2 - i) * s - 4;
        line('b', [[S.r, up], [q.x, up], [q.x, q.t]]); pad('b', S.r, up); pad('b', q.x, q.t);
        line('o', [[q.x, q.b], [q.x, dn], [S.r, dn]]); pad('o', S.r, dn); pad('o', q.x, q.b); });
      const ax = box(L.querySelector('.aiov-name')).l + 4; arrow('b', ax, B.t + s + 4, 1); arrow('o', ax + 22, B.b - s - 4, -1);
      const nx = [...st.slice(1), O]; st.forEach((q, i) => { const to = nx[i]; line('w', [[q.r, q.y], [to.l, q.y]]); pad('w', q.r, q.y); pad('w', to.l, q.y); });
      line('ck', [[O.r, O.y], [w - e, O.y]]); pad('g', O.r, O.y); pad('g', w - e, O.y);
    });
    /* 쌓은 짜임 — 파랑은 왼쪽 여백으로 내려가 첫 단계로, 주황은 결과에서 오른쪽 여백으로 올라간다 */
    function stack() {
      const g = M.width < 700 ? 5 : 7, r = 2.4, C = 6; lanes.forEach((L, i) => { const st = [...L.querySelectorAll('li')].map(box), O = box(L.querySelector('.aiov-out')), xb = S.l + 4 + (2 - i) * g, xo = S.r - 4 - (2 - i) * g, side = O.l > st[2].r;
        line('b', [[xb, S.b], [xb, st[0].y], [st[0].l, st[0].y]], C); pad('b', xb, S.b, r); pad('b', st[0].l, st[0].y, r);
        line('o', [[O.r, O.y], [xo, O.y], [xo, S.b]], C); pad('o', O.r, O.y, r); pad('o', xo, S.b, r);
        st.slice(1).forEach((q, k) => { line('w', [[st[k].r, st[k].y], [q.l, q.y]]); pad('w', st[k].r, st[k].y, r); pad('w', q.l, q.y, r); });
        const q = st[2]; if (side) { line('w', [[q.r, q.y], [O.l, q.y]]); pad('w', q.r, q.y, r); pad('w', O.l, q.y, r); } else { line('w', [[q.x, q.b], [q.x, O.t]]); pad('w', q.x, q.b, r); pad('w', q.x, O.t, r); } });
      const mark = (k, x, d) => { const a = g + 4, y = S.b + 21, q = [0, 7].map(n => `M${x - a} ${y + n * d}l${a} ${a * d}l${a} ${-a * d}`).join(''); o.push(`<path class="a0" d="${q}"/><path class="a ${k}" d="${q}"/>`); };
      mark('b', S.l + 4 + g, 1); mark('o', S.r - 4 - g, -1);
      line('ck', [[S.r, S.y], [w - e, S.y]]); pad('g', S.r, S.y, r); pad('g', w - e, S.y, r);
    }
    line('ck', [[e, S.y], [S.l, S.y]]); pad('g', e, S.y); pad('g', S.l, S.y);
    [svg, top].forEach(e => e.setAttribute('viewBox', `0 0 ${w} ${h}`)); svg.innerHTML = o.join(''); top.innerHTML = v.join('');
  }
  /* 공정 줄은 단추라 키보드로도 열린다(누르기는 tabs.js) */
  lanes.forEach(L => L.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); L.click(); } }));
  new ResizeObserver(draw).observe(main); document.fonts && document.fonts.ready.then(draw);
})();
